# PhyQuest 12 — bite-sized Class 12 Physics for Android

A gamified, fully offline Android app for **CBSE / NCERT Class 12 Physics** (rationalised syllabus).
It is inspired by the general learning design of apps like Duolingo: short lessons, instant feedback, XP, streaks and hearts.
The code, artwork, mascot ("Ion") and content are all original.

**Install:** copy `dist/PhyQuest12.apk` to an Android phone (Android 7.0 or newer), open it, and allow
"Install unknown apps" when prompted.

## What's inside

| | |
|---|---|
| **14 chapters** | Electric Charges & Fields → Semiconductor Electronics |
| **34 lessons** | Each lesson opens with a short *Learn* card (key idea + formula), then 4–7 questions |
| **189 questions** | Multiple choice, true/false, typed numerical answers, tap-to-match pairs. Every answer comes with an explanation |
| **27 numerical generators** | Fresh numbers every time (Coulomb force, capacitors, LCR resonance, lens formula, YDSE, photoelectric effect, binding energy, …) |
| **Chapter tests** | 10 mixed questions. Score 70% to earn the chapter trophy |
| **Practice** | *Fix my mistakes* (saved automatically), *Numericals drill*, *Mixed revision*, and practice for each chapter |
| **Formula sheet** | Searchable formulas for every chapter |
| **Motivation** | XP, daily goal, day streak, 3-star lesson ratings, 5 hearts that refill every 20 min or after a practice session |
| **Progress** | Saved on the phone (Android SharedPreferences). No internet or account needed |
| **Themes** | Light / dark / follow system |

## Project layout

```
physics-app/
├── web/                 the app itself (HTML/CSS/JS, no frameworks)
│   ├── content.js       ← all chapters, lessons, questions and generators (edit this to add content)
│   ├── app.js           lesson engine, path, practice, profile, storage
│   ├── style.css
│   └── index.html
├── android/             native shell (one WebView activity) + Gradle project for Android Studio
├── tools/build_apk.py   builds a signed APK without the Android SDK
└── dist/PhyQuest12.apk  ready-to-install build
```

## Adding questions

In `web/content.js`, add to a lesson's `qs` list:

```js
M('Question?', ['option A', 'option B', 'option C'], 1, 'Explanation'),   // multiple choice (index of correct option)
TF('Statement.', false, 'Explanation'),                                    // true / false
N('Numerical question?', 4.5, 'V', 'Worked solution', 0.02),              // typed answer, 2% tolerance
P('Match these', [['left 1', 'right 1'], ['left 2', 'right 2'], ['left 3', 'right 3']]),
G(GEN.coulomb),                                                            // random-value numerical
```

To try changes quickly, open `web/index.html` in a browser.

## Building the APK

**Option A: Android Studio / Gradle.** Open the `android/` folder in Android Studio and run it, or run
`gradle assembleDebug`. The `copyWeb` task packages `web/` as `assets/www`.

**Option B: no Android SDK** (how `dist/PhyQuest12.apk` was built):

```
python3 tools/build_apk.py
```

It needs JDK 17+, Python 3 with Pillow, and two jars from Maven Central placed in `/opt/abt` (or set `ABT=<dir>`):
`com.jakewharton.android.repackaged:dalvik-dx:16.0.1` and `com.android.tools.build:apksig:2.3.0`.
The script compiles `MainActivity` against small API stubs, dexes it, writes the binary manifest and
resources by hand, then aligns and signs the APK (v2 signature, minSdk 24, targetSdk 34).

The included build is signed with a throwaway **debug key**. A build made on another machine gets a different key,
so Android will ask you to uninstall the old version first. For a Play Store release, sign with your own key
(`KEYSTORE=/path/to/key.p12`, password and alias in `tools/build_apk.py`).
