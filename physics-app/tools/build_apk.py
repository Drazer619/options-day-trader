#!/usr/bin/env python3
"""Build PhyQuest APK without the Android SDK / Gradle.

Pipeline: javac (against tiny API stubs) -> dx -> hand-written binary
AndroidManifest.xml + resources.arsc -> aligned zip -> apksig (v1+v2).
Needs: JDK 17+, dalvik-dx and apksig jars (Maven Central), Pillow.
"""
import os, struct, subprocess, sys, zipfile, shutil, tempfile, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TOOLS = os.environ.get("ABT", "/opt/abt")
DX = f"{TOOLS}/dalvik-dx-16.0.1.jar"
APKSIG = f"{TOOLS}/apksig-2.3.0.jar"

# Overridable so the same script builds other apps on this WebView shell (e.g. SciQuest 12).
PKG = os.environ.get("APP_PKG", "com.phyquest.app")
LABEL = os.environ.get("APP_LABEL", "PhyQuest 12")
WEB_DIR = os.environ.get("APP_WEB", os.path.join(ROOT, "web"))
OUT_APK = os.environ.get("APP_OUT", os.path.join(ROOT, "dist", "PhyQuest12.apk"))
ICON_BG = tuple(int(os.environ.get("APP_ICON_BG", "91,75,219").split(",")[i]) for i in range(3))
ACTIVITY = "com.phyquest.app.MainActivity"  # the shared Java shell class
SKIP = ("test-", "validate.js", "labs-ids.txt")
VERSION_CODE, VERSION_NAME = int(os.environ.get("APP_VERSION_CODE", "1")), os.environ.get("APP_VERSION_NAME", "1.0")
MIN_SDK, TARGET_SDK = 24, 34
ICON_ID = 0x7F010000  # drawable/ic_launcher

# ---------------- binary XML (AXML) ----------------
ANDROID_NS = "http://schemas.android.com/apk/res/android"
ATTR_IDS = {
    "label": 0x01010001, "icon": 0x01010002, "name": 0x01010003,
    "exported": 0x01010010, "screenOrientation": 0x0101001E,
    "configChanges": 0x0101001F, "minSdkVersion": 0x0101020C,
    "versionCode": 0x0101021B, "versionName": 0x0101021C,
    "targetSdkVersion": 0x01010270, "hardwareAccelerated": 0x010102D3,
    "allowBackup": 0x01010280,
}
T_REF, T_STR, T_INT, T_HEX, T_BOOL = 0x01, 0x03, 0x10, 0x11, 0x12


def string_pool(strings, utf8=False):
    offs, data = [], b""
    for s in strings:
        offs.append(len(data))
        if utf8:
            b = s.encode("utf-8")
            assert len(s) < 128 and len(b) < 128
            data += bytes([len(s), len(b)]) + b + b"\0"
        else:
            data += struct.pack("<H", len(s)) + s.encode("utf-16-le") + b"\0\0"
    while len(data) % 4:
        data += b"\0"
    hdr = 28
    start = hdr + 4 * len(strings)
    size = start + len(data)
    flags = 0x100 if utf8 else 0
    return (struct.pack("<HHIIIIII", 0x0001, hdr, size, len(strings), 0, flags, start, 0)
            + b"".join(struct.pack("<I", o) for o in offs) + data)


# manifest tree: (tag, [(ns?, name, type, value)], children)
def manifest_tree():
    A = lambda n, t, v: (True, n, t, v)
    act = ("activity", [A("name", T_STR, ACTIVITY), A("exported", T_BOOL, True),
                        A("screenOrientation", T_INT, 1), A("configChanges", T_HEX, 0x4A0)],
           [("intent-filter", [], [
               ("action", [A("name", T_STR, "android.intent.action.MAIN")], []),
               ("category", [A("name", T_STR, "android.intent.category.LAUNCHER")], [])])])
    app = ("application", [A("label", T_STR, LABEL), A("icon", T_REF, ICON_ID),
                           A("allowBackup", T_BOOL, True), A("hardwareAccelerated", T_BOOL, True)], [act])
    sdk = ("uses-sdk", [A("minSdkVersion", T_INT, MIN_SDK), A("targetSdkVersion", T_INT, TARGET_SDK)], [])
    return ("manifest", [A("versionCode", T_INT, VERSION_CODE), A("versionName", T_STR, VERSION_NAME),
                         (False, "package", T_STR, PKG)], [sdk, app])


def build_axml(tree):
    # attribute names that map to resource ids must come first in the pool
    attr_names = []
    others = []

    def collect(node):
        tag, attrs, kids = node
        for ns, n, t, v in attrs:
            if ns and n not in attr_names: attr_names.append(n)
        for ns, n, t, v in attrs:
            if not ns and n not in others: others.append(n)
            if t == T_STR and v not in others: others.append(v)
        if tag not in others: others.append(tag)
        for k in kids: collect(k)
    collect(tree)
    attr_names.sort(key=lambda n: ATTR_IDS[n])
    for extra in ("android", ANDROID_NS):
        if extra not in others: others.append(extra)
    pool = attr_names + [s for s in others if s not in attr_names]
    idx = {s: i for i, s in enumerate(pool)}

    chunks = [string_pool(pool)]
    rmap = b"".join(struct.pack("<I", ATTR_IDS[n]) for n in attr_names)
    chunks.append(struct.pack("<HHI", 0x0180, 8, 8 + len(rmap)) + rmap)
    NONE = 0xFFFFFFFF
    line = [1]

    def node_hdr(typ, body):
        line[0] += 1
        return struct.pack("<HHIII", typ, 16, 16 + len(body), line[0], NONE) + body

    chunks.append(node_hdr(0x0100, struct.pack("<II", idx["android"], idx[ANDROID_NS])))

    def emit(node):
        tag, attrs, kids = node
        attrs = sorted(attrs, key=lambda a: ATTR_IDS.get(a[1], 0) if a[0] else -1)
        ab = b""
        for ns, n, t, v in attrs:
            raw = idx[v] if t == T_STR else NONE
            if t == T_BOOL: data = 0xFFFFFFFF if v else 0
            elif t == T_STR: data = idx[v]
            else: data = v
            ab += struct.pack("<IIIHBBI", idx[ANDROID_NS] if ns else NONE, idx[n], raw, 8, 0, t, data)
        body = struct.pack("<IIHHHHHH", NONE, idx[tag], 20, 20, len(attrs), 0, 0, 0) + ab
        chunks.append(node_hdr(0x0102, body))
        for k in kids: emit(k)
        chunks.append(node_hdr(0x0103, struct.pack("<II", NONE, idx[tag])))
    emit(tree)
    chunks.append(node_hdr(0x0101, struct.pack("<II", idx["android"], idx[ANDROID_NS])))
    body = b"".join(chunks)
    return struct.pack("<HHI", 0x0003, 8, 8 + len(body)) + body


# ---------------- resources.arsc (one drawable) ----------------
def build_arsc(icon_path):
    gpool = string_pool([icon_path], utf8=True)
    tpool = string_pool(["drawable"], utf8=True)
    kpool = string_pool(["ic_launcher"], utf8=True)
    spec = struct.pack("<HHIBBHI", 0x0202, 16, 16 + 4, 1, 0, 0, 1) + struct.pack("<I", 0)
    config = struct.pack("<I", 64) + b"\0" * 60
    entry = struct.pack("<HHI", 8, 0, 0) + struct.pack("<HBBI", 8, 0, T_STR, 0)
    thdr = 20 + len(config)
    entries_start = thdr + 4
    ttype = (struct.pack("<HHIBBHII", 0x0201, thdr, entries_start + len(entry), 1, 0, 0, 1, entries_start)
             + config + struct.pack("<I", 0) + entry)
    name = PKG.encode("utf-16-le").ljust(256, b"\0")
    phdr = 288
    type_off = phdr
    key_off = phdr + len(tpool)
    pbody = tpool + kpool + spec + ttype
    pkg = struct.pack("<HHII", 0x0200, phdr, phdr + len(pbody), 0x7F) + name + \
        struct.pack("<IIIII", type_off, 1, key_off, 1, 0) + pbody
    body = gpool + pkg
    return struct.pack("<HHII", 0x0002, 12, 12 + len(body), 1) + body


# ---------------- aligned zip ----------------
def write_zip(out, entries):
    """entries: list of (name, bytes, stored). Stored entries are 4-byte aligned."""
    with zipfile.ZipFile(out, "w") as z:
        for name, data, stored in entries:
            zi = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            zi.create_system = 0
            if stored:
                zi.compress_type = zipfile.ZIP_STORED
                hdr_end = z.fp.tell() + 30 + len(name.encode())
                zi.extra = b"\0" * ((-hdr_end) % 4)
            else:
                zi.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(zi, data)


def run(cmd):
    print("+", " ".join(cmd)); subprocess.check_call(cmd)


def main():
    out_apk = OUT_APK
    os.makedirs(os.path.dirname(out_apk), exist_ok=True)
    tmp = tempfile.mkdtemp()
    # 1. compile
    stubs = glob.glob(f"{HERE}/stubs/**/*.java", recursive=True)
    srcs = glob.glob(f"{ROOT}/android/app/src/main/java/**/*.java", recursive=True)
    run(["javac", "-nowarn", "--release", "8", "-d", f"{tmp}/stubcls"] + stubs)
    run(["javac", "-nowarn", "--release", "8", "-cp", f"{tmp}/stubcls", "-d", f"{tmp}/cls"] + srcs)
    # 2. dex
    run(["java", "-cp", DX, "com.android.dx.command.Main", "--dex", "--min-sdk-version=24", f"--output={tmp}/classes.dex", f"{tmp}/cls"])
    # 3. icon
    sys.path.insert(0, HERE)
    from make_icon import make_icon
    icon = f"{tmp}/ic_launcher.png"; make_icon(icon, 192, ICON_BG)
    entries = [("AndroidManifest.xml", build_axml(manifest_tree()), False),
               ("classes.dex", open(f"{tmp}/classes.dex", "rb").read(), False),
               ("resources.arsc", build_arsc("res/drawable/ic_launcher.png"), True),
               ("res/drawable/ic_launcher.png", open(icon, "rb").read(), True)]
    web = WEB_DIR
    for dp, _, fs in os.walk(web):
        for f in sorted(fs):
            if f.startswith(SKIP[0]) or f in SKIP[1:]:
                continue
            p = os.path.join(dp, f)
            entries.append(("assets/www/" + os.path.relpath(p, web).replace(os.sep, "/"), open(p, "rb").read(), False))
    unsigned = f"{tmp}/unsigned.apk"; write_zip(unsigned, entries)
    # 4. sign
    ks = os.environ.get("KEYSTORE", os.path.join(HERE, "phyquest-debug.p12"))
    if not os.path.exists(ks):
        run(["keytool", "-genkeypair", "-keystore", ks, "-storetype", "PKCS12", "-storepass", "android",
             "-alias", "phyquest", "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
             "-dname", "CN=PhyQuest Debug"])
    run(["javac", "-nowarn", "-cp", APKSIG, "-d", f"{tmp}/signcls", f"{HERE}/Sign.java"])
    run(["java"] + [f"--add-exports=java.base/sun.security.{m}=ALL-UNNAMED" for m in ("x509", "pkcs", "util")] + ["-cp", f"{APKSIG}:{tmp}/signcls", "Sign", ks, "android", "phyquest", unsigned, out_apk])
    shutil.rmtree(tmp)
    print("APK:", out_apk, os.path.getsize(out_apk), "bytes")


if __name__ == "__main__":
    main()
