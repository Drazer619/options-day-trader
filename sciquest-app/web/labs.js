/* SciQuest 12 — virtual labs. Each lab renders into a container and calls `touched()` the first time
 * the learner changes something (used by predict → observe → explain steps). */
(function () {
  'use strict';
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function sci(x, p = 3) {
    if (!isFinite(x)) return '∞';
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 0.01 && a < 1e5) return String(+x.toPrecision(p));
    const e = Math.floor(Math.log10(a)), m = +(x / Math.pow(10, e)).toPrecision(p);
    return `${m}×10${String(e).split('').map((c) => SUP[c]).join('')}`;
  }
  function wl2rgb(l, a = 1) {
    let r = 0, g = 0, b = 0;
    if (l >= 380 && l < 440) { r = -(l - 440) / 60; b = 1; } else if (l >= 440 && l < 490) { g = (l - 440) / 50; b = 1; }
    else if (l >= 490 && l < 510) { g = 1; b = -(l - 510) / 20; } else if (l >= 510 && l < 580) { r = (l - 510) / 70; g = 1; }
    else if (l >= 580 && l < 645) { r = 1; g = -(l - 645) / 65; } else if (l >= 645 && l <= 780) { r = 1; }
    let f = 1; if (l > 700) f = 0.3 + 0.7 * (780 - l) / 80; else if (l < 420) f = 0.3 + 0.7 * (l - 380) / 40;
    if (l < 380 || l > 780) return `rgba(160,160,170,${a})`;
    return `rgba(${Math.round(255 * r * f)},${Math.round(255 * g * f)},${Math.round(255 * b * f)},${a})`;
  }
  function arrow(g, x1, y1, x2, y2, col, w = 3) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 2) return;
    g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    const h = Math.min(10, L * 0.5);
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45));
    g.lineTo(x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)); g.closePath(); g.fill();
  }
  function text(g, s, x, y, col, size = 13, align = 'center', weight = 700) {
    g.fillStyle = col; g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
  }
  // simple x-y plot frame; returns mapping helpers
  function plot(g, W, H, xr, yr, xl, yl, pad = { l: 38, r: 10, t: 10, b: 26 }) {
    const X = (x) => pad.l + (x - xr[0]) / (xr[1] - xr[0]) * (W - pad.l - pad.r);
    const Y = (y) => H - pad.b - (y - yr[0]) / (yr[1] - yr[0]) * (H - pad.t - pad.b);
    g.strokeStyle = css('--line-d'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(pad.l, pad.t); g.lineTo(pad.l, H - pad.b); g.lineTo(W - pad.r, H - pad.b); g.stroke();
    text(g, xl, (pad.l + W - pad.r) / 2, H - 8, css('--muted'), 11);
    g.save(); g.translate(11, (pad.t + H - pad.b) / 2); g.rotate(-Math.PI / 2); text(g, yl, 0, 0, css('--muted'), 11); g.restore();
    return { X, Y };
  }
  function curve(g, fn, x0, x1, X, Y, col, w = 2.5, dash) {
    g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath();
    for (let i = 0; i <= 200; i++) { const x = x0 + (x1 - x0) * i / 200, y = fn(x); if (!isFinite(y)) continue; i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
    g.stroke(); g.setLineDash([]);
  }

  /* Generic slider + canvas lab */
  function frame(root, touched, o) {
    root.innerHTML = '<div class="lab"><canvas></canvas><div class="lab-read"></div><div class="lab-ctrl"></div></div>';
    const cv = root.querySelector('canvas'), read = root.querySelector('.lab-read'), ctrl = root.querySelector('.lab-ctrl');
    const v = {};
    let first = true;
    const changed = () => { if (first) { first = false; touched && touched(); } if (!o.anim) draw(); };
    (o.controls || []).forEach((c) => {
      v[c.k] = c.v;
      const row = document.createElement('div'); row.className = 'lab-row';
      if (c.opts) {
        row.innerHTML = `<label>${c.label}</label><div class="seg">${c.opts.map((p) => `<button data-v="${p[0]}" class="${p[0] == c.v ? 'on' : ''}">${p[1]}</button>`).join('')}</div>`;
        row.querySelectorAll('button').forEach((b) => b.onclick = () => {
          row.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on');
          v[c.k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; changed();
        });
      } else {
        const show = () => (c.fmt ? c.fmt(v[c.k]) : v[c.k]) + (c.unit ? ' ' + c.unit : '');
        row.innerHTML = `<label>${c.label} <b>${show()}</b></label><input type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.v}">`;
        const inp = row.querySelector('input'), lb = row.querySelector('b');
        inp.addEventListener('input', () => { v[c.k] = +inp.value; lb.textContent = show(); changed(); });
      }
      ctrl.appendChild(row);
    });
    const H = o.h || 220;
    let W = 300, g;
    function size() {
      W = Math.max(240, root.clientWidth || 300);
      const dpr = window.devicePixelRatio || 1;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const st = o.init ? o.init() : {};
    let last = performance.now();
    function draw(t) {
      g.clearRect(0, 0, W, H);
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      const r = o.draw(g, W, H, v, st, dt, now / 1000);
      if (r != null && read.innerHTML !== r) read.innerHTML = r;
    }
    size(); draw();
    let raf;
    if (o.anim) { const loop = () => { if (!cv.isConnected) return; draw(); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
    const onR = () => { if (!cv.isConnected) return window.removeEventListener('resize', onR); size(); draw(); };
    window.addEventListener('resize', onR);
    if (o.click) cv.addEventListener('click', (e) => { const b = cv.getBoundingClientRect(); o.click(e.clientX - b.left, e.clientY - b.top, v, st); changed(); draw(); });
    return { values: v };
  }

  const LABS = {};
  const def = (id, meta, make) => { LABS[id] = Object.assign({ id, make }, meta); };

  /* ======================= PHYSICS ======================= */
  def('coulomb', { s: 'phy', title: 'Coulomb’s law', icon: '⚡', desc: 'Change charges and distance; watch the force.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'q1', label: 'Charge q₁', min: -5, max: 5, v: 3, unit: 'μC' }, { k: 'q2', label: 'Charge q₂', min: -5, max: 5, v: 2, unit: 'μC' },
      { k: 'r', label: 'Distance r', min: 10, max: 100, step: 5, v: 50, unit: 'cm' }],
    draw(g, W, H, v) {
      const F = 9e9 * Math.abs(v.q1 * v.q2) * 1e-12 / Math.pow(v.r / 100, 2);
      const sep = 50 + (v.r - 10) / 90 * (W * 0.55), cx = W / 2, y = H / 2, x1 = cx - sep / 2, x2 = cx + sep / 2;
      g.strokeStyle = css('--line'); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x1, y + 34); g.lineTo(x2, y + 34); g.stroke(); g.setLineDash([]);
      text(g, `r = ${v.r} cm`, cx, y + 46, css('--muted'), 12);
      const L = F ? 10 + 75 * Math.sqrt(F / 22.5) : 0, sgn = v.q1 * v.q2;
      if (sgn) { const d = sgn > 0 ? -1 : 1; arrow(g, x1, y - 30, x1 + d * L, y - 30, '#FFB020', 4); arrow(g, x2, y - 30, x2 - d * L, y - 30, '#FFB020', 4); }
      [[x1, v.q1], [x2, v.q2]].forEach(([x, q]) => {
        g.fillStyle = q > 0 ? '#EF4444' : q < 0 ? '#3B82F6' : '#9CA3AF'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill();
        text(g, (q > 0 ? '+' : '') + q, x, y, '#fff', 14);
      });
      return `<b>F = ${sci(F)} N</b> · ${sgn > 0 ? 'repulsive (like charges)' : sgn < 0 ? 'attractive (unlike charges)' : 'no force (a charge is zero)'}`;
    },
  }));

  def('capacitor', { s: 'phy', title: 'Parallel-plate capacitor', icon: '🔋', desc: 'Plate area, gap and dielectric decide capacitance.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'A', label: 'Plate area A', min: 20, max: 400, step: 10, v: 200, unit: 'cm²' }, { k: 'd', label: 'Gap d', min: 1, max: 10, v: 4, unit: 'mm' },
      { k: 'K', label: 'Dielectric constant K', min: 1, max: 10, v: 1 }, { k: 'V', label: 'Battery V', min: 0, max: 100, step: 5, v: 50, unit: 'V' }],
    draw(g, W, H, v) {
      const C = v.K * 8.854e-12 * v.A * 1e-4 / (v.d * 1e-3), Q = C * v.V, U = 0.5 * C * v.V * v.V;
      const ph = 30 + Math.sqrt(v.A) * 7.5, gap = 14 + v.d * 13, cx = W / 2, cy = H / 2;
      if (v.K > 1) { g.fillStyle = `rgba(124,110,240,${0.08 + v.K * 0.04})`; g.fillRect(cx - gap / 2, cy - ph / 2, gap, ph); text(g, `K=${v.K}`, cx, cy + ph / 2 + 12, css('--pri'), 11); }
      g.fillStyle = '#EF4444'; g.fillRect(cx - gap / 2 - 8, cy - ph / 2, 8, ph); g.fillStyle = '#3B82F6'; g.fillRect(cx + gap / 2, cy - ph / 2, 8, ph);
      const n = Math.min(12, Math.round(12 * Math.sqrt(Q / 3.5e-7)));
      for (let i = 0; i < n; i++) {
        const yy = cy - ph / 2 + (i + 0.5) * ph / n;
        text(g, '+', cx - gap / 2 - 16, yy, '#EF4444', 13); text(g, '−', cx + gap / 2 + 16, yy, '#3B82F6', 13);
        arrow(g, cx - gap / 2 + 3, yy, cx + gap / 2 - 3, yy, css('--muted'), 1.2);
      }
      return `C = <b>${sci(C * 1e12)} pF</b> · Q = <b>${sci(Q * 1e9)} nC</b> · U = <b>${sci(U * 1e6)} μJ</b>`;
    },
  }));

  def('circuit', { s: 'phy', title: 'Cell, resistor & bulb', icon: '💡', desc: 'EMF, internal resistance and terminal voltage.' }, (root, t) => frame(root, t, {
    anim: true, init: () => ({ ph: 0 }),
    controls: [{ k: 'E', label: 'EMF E', min: 1, max: 12, v: 6, unit: 'V' }, { k: 'r', label: 'Internal resistance r', min: 0, max: 4, step: 0.5, v: 1, unit: 'Ω' },
      { k: 'R', label: 'Load R', min: 1, max: 20, v: 5, unit: 'Ω' }],
    draw(g, W, H, v, st, dt) {
      const I = v.E / (v.R + v.r), V = v.E - I * v.r, P = I * I * v.R;
      const x0 = 40, x1 = W - 40, y0 = 40, y1 = H - 40;
      st.ph = (st.ph + dt * I * 40) % 1e6;
      g.strokeStyle = css('--muted'); g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = css('--surface'); g.fillRect(x0 - 14, H / 2 - 22, 28, 44);
      g.fillStyle = css('--text'); g.fillRect(x0 - 12, H / 2 - 6, 24, 3); g.fillRect(x0 - 7, H / 2 + 4, 14, 3);
      text(g, `${v.E} V, r=${v.r}Ω`, x0 + 10, H / 2 - 32, css('--muted'), 11, 'left');
      const glow = Math.min(1, P / 20);
      g.fillStyle = `rgba(255,190,40,${0.15 + 0.85 * glow})`; g.shadowColor = '#FFB020'; g.shadowBlur = 40 * glow;
      g.beginPath(); g.arc(x1, H / 2, 18, 0, 7); g.fill(); g.shadowBlur = 0; text(g, `R=${v.R}Ω`, x1 - 26, H / 2, css('--muted'), 11, 'right');
      const per = 2 * (x1 - x0 + y1 - y0), n = 16;
      for (let i = 0; i < n; i++) {
        let s = ((per - (st.ph + i * per / n) % per)) % per, x, y; // electrons move opposite to conventional current
        if (s < x1 - x0) { x = x0 + s; y = y0; } else if ((s -= x1 - x0) < y1 - y0) { x = x1; y = y0 + s; }
        else if ((s -= y1 - y0) < x1 - x0) { x = x1 - s; y = y1; } else { s -= x1 - x0; x = x0; y = y1 - s; }
        g.fillStyle = '#3B82F6'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
      }
      return `I = E/(R+r) = <b>${sci(I)} A</b> · Terminal V = <b>${sci(V)} V</b> · Bulb power = <b>${sci(P)} W</b>`;
    },
  }));

  def('lorentz', { s: 'phy', title: 'Charge in a magnetic field', icon: '🌀', desc: 'Speed and field decide the circle; the period does not change with speed.' }, (root, t) => frame(root, t, {
    anim: true, init: () => ({ th: 0 }),
    controls: [{ k: 'v', label: 'Speed v', min: 1, max: 10, v: 5 }, { k: 'B', label: 'Field B (out of screen)', min: 1, max: 5, step: 0.5, v: 2 },
      { k: 'q', label: 'Charge', opts: [[1, 'Positive'], [-1, 'Negative']], v: 1 }],
    draw(g, W, H, v, st, dt) {
      g.fillStyle = css('--line-d');
      for (let x = 20; x < W; x += 34) for (let y = 18; y < H; y += 34) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
      const r = Math.min(H / 2 - 12, 11 * v.v / v.B), w = 0.9 * v.B;
      st.th += w * dt * v.q;
      const cx = W / 2, cy = H / 2, x = cx + r * Math.cos(st.th), y = cy + r * Math.sin(st.th);
      g.strokeStyle = css('--line-d'); g.setLineDash([5, 5]); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.setLineDash([]);
      const tx = -Math.sin(st.th) * v.q, ty = Math.cos(st.th) * v.q;
      arrow(g, x, y, x + tx * 26, y + ty * 26, '#2BB673', 3);
      arrow(g, x, y, x + (cx - x) / r * 22, y + (cy - y) / r * 22, '#FFB020', 3);
      g.fillStyle = v.q > 0 ? '#EF4444' : '#3B82F6'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
      text(g, '⊙ B out of screen', 8, H - 10, css('--muted'), 11, 'left');
      return `radius r = mv/qB ∝ <b>${(v.v / v.B).toFixed(2)}</b> · period T = 2πm/qB ∝ <b>${(1 / v.B).toFixed(2)}</b> (same for any speed) · <span style="color:#2BB673">velocity</span>, <span style="color:#D98E00">force</span>`;
    },
  }));

  def('wirefield', { s: 'phy', title: 'Field around a current', icon: '🧲', desc: 'Right-hand rule and B = μ₀I/2πr.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'I', label: 'Current I', min: -20, max: 20, v: 10, unit: 'A' }, { k: 'r', label: 'Distance of probe', min: 1, max: 10, v: 4, unit: 'cm' }],
    draw(g, W, H, v) {
      const cx = W / 2, cy = H / 2, B = 2e-7 * Math.abs(v.I) / (v.r / 100);
      for (let k = 1; k <= 4; k++) { g.strokeStyle = css('--line-d'); g.lineWidth = Math.max(0.5, Math.abs(v.I) / 8 / k); g.beginPath(); g.arc(cx, cy, k * 24, 0, 7); g.stroke();
        if (v.I) { const a = -Math.PI / 4; const px = cx + k * 24 * Math.cos(a), py = cy + k * 24 * Math.sin(a), s = v.I > 0 ? -1 : 1;
          arrow(g, px, py, px - s * 10 * Math.sin(a), py + s * 10 * Math.cos(a), css('--pri'), 2); } }
      g.fillStyle = '#B87333'; g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fill();
      text(g, v.I > 0 ? '⊙' : v.I < 0 ? '⊗' : '', cx, cy, '#fff', 14);
      const px = cx + v.r * 10; g.fillStyle = '#2BB673'; g.beginPath(); g.arc(px, cy, 5, 0, 7); g.fill(); text(g, 'probe', px, cy + 14, '#2BB673', 11);
      text(g, v.I > 0 ? 'Current out of screen → field anticlockwise' : v.I < 0 ? 'Current into screen → field clockwise' : 'No current, no field', W / 2, H - 12, css('--muted'), 11);
      return `B = μ₀I/(2πr) = <b>${sci(B * 1e6)} μT</b> at the probe`;
    },
  }));

  def('galvanometer', { s: 'phy', title: 'Galvanometer → ammeter / voltmeter', icon: '🎛️', desc: 'Find the shunt or series resistance needed.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'mode', label: 'Convert to', opts: [['A', 'Ammeter'], ['V', 'Voltmeter']], v: 'A' }, { k: 'G', label: 'Coil resistance G', min: 10, max: 200, step: 10, v: 100, unit: 'Ω' },
      { k: 'Ig', label: 'Full-scale current Ig', min: 1, max: 10, v: 1, unit: 'mA' }, { k: 'rng', label: 'Desired range', min: 1, max: 20, v: 5, fmt: (x) => x }],
    draw(g, W, H, v) {
      const Ig = v.Ig / 1000, G = v.G;
      g.strokeStyle = css('--text'); g.lineWidth = 2.5;
      g.beginPath(); g.arc(W / 2, H / 2 - 10, 34, 0, 7); g.stroke(); text(g, 'G', W / 2, H / 2 - 10, css('--text'), 20);
      let res;
      if (v.mode === 'A') {
        const I = v.rng, S = Ig * G / (I - Ig);
        g.strokeRect(W / 2 - 70, H / 2 + 34, 140, 40); text(g, `shunt S = ${sci(S)} Ω (parallel)`, W / 2, H / 2 + 54, '#2BB673', 12);
        res = `For a 0–${I} A ammeter: S = I<sub>g</sub>G/(I − I<sub>g</sub>) = <b>${sci(S)} Ω</b> in <b>parallel</b>. Ammeter resistance ≈ ${sci(S * G / (S + G))} Ω (very low)`;
      } else {
        const V = v.rng, R = V / Ig - G;
        g.strokeRect(W / 2 - 70, H / 2 + 34, 140, 40); text(g, `R = ${sci(R)} Ω (series)`, W / 2, H / 2 + 54, '#EF4444', 12);
        res = `For a 0–${V} V voltmeter: R = V/I<sub>g</sub> − G = <b>${sci(R)} Ω</b> in <b>series</b>. Total ≈ ${sci(R + G)} Ω (very high)`;
      }
      return res;
    },
  }));

  def('induction', { s: 'phy', title: 'Magnet and coil (Faraday & Lenz)', icon: '🧲', desc: 'Emf appears only while flux changes.' }, (root, t) => frame(root, t, {
    anim: true, init: () => ({ tt: 0, nd: 0 }),
    controls: [{ k: 'sp', label: 'Magnet speed', min: 0, max: 5, step: 0.5, v: 2 }, { k: 'N', label: 'Turns in coil', min: 1, max: 5, v: 2, fmt: (x) => x * 100 }],
    draw(g, W, H, v, st, dt) {
      st.tt += dt * v.sp * 0.8;
      const A = W * 0.2, xc = W * 0.35, x = xc + A * Math.sin(st.tt), vel = A * Math.cos(st.tt) * v.sp * 0.8;
      const coilX = W * 0.68, tip = x + 40, near = Math.exp(-Math.pow((coilX - tip) / 70, 2));
      const emf = -v.N * vel * near / 60;
      st.nd += (emf - st.nd) * Math.min(1, dt * 10);
      for (let i = 0; i < v.N * 2 + 2; i++) { g.strokeStyle = '#B87333'; g.lineWidth = 3; g.beginPath(); g.ellipse(coilX + i * 6 - v.N * 6, H * 0.62, 7, 30, 0, 0, 7); g.stroke(); }
      g.fillStyle = '#3B82F6'; g.fillRect(x - 40, H * 0.62 - 12, 40, 24); g.fillStyle = '#EF4444'; g.fillRect(x, H * 0.62 - 12, 40, 24);
      text(g, 'S', x - 20, H * 0.62, '#fff', 13); text(g, 'N', x + 20, H * 0.62, '#fff', 13);
      const gx = W * 0.68, gy = 52;
      g.strokeStyle = css('--text'); g.lineWidth = 2; g.beginPath(); g.arc(gx, gy, 34, Math.PI, 0); g.stroke();
      const ang = -Math.PI / 2 + Math.max(-1.3, Math.min(1.3, st.nd * 0.5));
      g.strokeStyle = '#EF4444'; g.lineWidth = 3; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + 30 * Math.cos(ang), gy + 30 * Math.sin(ang)); g.stroke();
      text(g, 'galvanometer', gx, gy + 12, css('--muted'), 10);
      const approaching = vel > 0 && tip < coilX + 20;
      return Math.abs(st.nd) < 0.05 ? 'Needle at zero: <b>no change in flux → no emf</b>'
        : `Induced emf ∝ <b>${Math.abs(st.nd).toFixed(2)}</b> · magnet ${vel > 0 ? 'approaching' : 'moving away'} → near face of coil acts as <b>${approaching ? 'N (repels)' : 'S (attracts back)'}</b> (Lenz)`;
    },
  }));

  def('acgen', { s: 'phy', title: 'AC generator', icon: '🔄', desc: 'A rotating coil makes sinusoidal emf.' }, (root, t) => frame(root, t, {
    anim: true, init: () => ({ th: 0 }), h: 200,
    controls: [{ k: 'w', label: 'Rotation speed ω', min: 1, max: 6, v: 2, unit: 'rad/s' }, { k: 'N', label: 'Turns N', min: 1, max: 5, v: 2, fmt: (x) => x * 50 }],
    draw(g, W, H, v, st, dt) {
      st.th += v.w * dt;
      const cx = 60, cy = H / 2, c = Math.cos(st.th);
      g.strokeStyle = '#B87333'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, Math.abs(c) * 34 + 2, 40, 0, 0, 7); g.stroke();
      text(g, 'N', cx - 52, cy, '#EF4444', 16); text(g, 'S', cx + 52, cy, '#3B82F6', 16);
      const { X, Y } = plot(g, W, H, [0, 4 * Math.PI], [-1.2, 1.2], 'ωt', 'emf', { l: 130, r: 10, t: 10, b: 24 });
      curve(g, (x) => Math.sin(x), 0, 4 * Math.PI, X, Y, css('--pri'));
      const ph = st.th % (4 * Math.PI);
      g.fillStyle = '#FFB020'; g.beginPath(); g.arc(X(ph), Y(Math.sin(ph)), 6, 0, 7); g.fill();
      return `ε = NBAω sin ωt · peak ε₀ = NBAω ∝ <b>${v.N * 50 * v.w}</b> (doubles if ω or N doubles)`;
    },
  }));

  def('lcr', { s: 'phy', title: 'Series LCR resonance', icon: '〰️', desc: 'Tune frequency to find the resonance peak.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'f', label: 'Frequency f', min: 10, max: 500, step: 5, v: 100, unit: 'Hz' }, { k: 'R', label: 'R', min: 5, max: 100, step: 5, v: 20, unit: 'Ω' },
      { k: 'L', label: 'L', min: 10, max: 200, step: 10, v: 100, unit: 'mH' }, { k: 'C', label: 'C', min: 2, max: 100, step: 2, v: 20, unit: 'μF' }],
    draw(g, W, H, v) {
      const L = v.L / 1000, C = v.C * 1e-6, Vr = 10;
      const I = (f) => { const w = 2 * Math.PI * f; return Vr / Math.sqrt(v.R * v.R + Math.pow(w * L - 1 / (w * C), 2)); };
      const { X, Y } = plot(g, W, H, [10, 500], [0, Vr / 5], 'frequency (Hz)', 'I rms (A)');
      curve(g, I, 10, 500, X, (y) => Y(Math.min(y, Vr / 5)), css('--pri'));
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      if (f0 <= 500) { g.strokeStyle = '#2BB673'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(f0), Y(0)); g.lineTo(X(f0), Y(Vr / 5)); g.stroke(); g.setLineDash([]); }
      const i = I(v.f); g.fillStyle = '#FFB020'; g.beginPath(); g.arc(X(v.f), Y(Math.min(i, Vr / 5)), 6, 0, 7); g.fill();
      const w = 2 * Math.PI * v.f, XL = w * L, XC = 1 / (w * C), Z = Math.sqrt(v.R * v.R + Math.pow(XL - XC, 2));
      return `X<sub>L</sub> = ${sci(XL)} Ω · X<sub>C</sub> = ${sci(XC)} Ω · Z = <b>${sci(Z)} Ω</b> · I = <b>${sci(i)} A</b> · f₀ = <b>${sci(f0)} Hz</b> · ${Math.abs(XL - XC) < 0.05 * Z ? 'at resonance! cos φ ≈ 1' : XL > XC ? 'inductive: current lags' : 'capacitive: current leads'}`;
    },
  }));

  def('transformer', { s: 'phy', title: 'Transformer', icon: '🔌', desc: 'Turns ratio sets the output voltage.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'Np', label: 'Primary turns', min: 50, max: 1000, step: 50, v: 200 }, { k: 'Ns', label: 'Secondary turns', min: 50, max: 2000, step: 50, v: 400 },
      { k: 'Vp', label: 'Input voltage', min: 10, max: 240, step: 10, v: 220, unit: 'V' }, { k: 'Ip', label: 'Input current', min: 1, max: 10, v: 2, unit: 'A' }],
    draw(g, W, H, v) {
      const Vs = v.Vp * v.Ns / v.Np, Is = v.Ip * v.Np / v.Ns;
      g.strokeStyle = css('--muted'); g.lineWidth = 10; g.strokeRect(W / 2 - 60, 30, 120, H - 60);
      const coil = (x, n, col) => { const k = Math.min(14, Math.round(n / 70) + 2); for (let i = 0; i < k; i++) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 40 + i * (H - 80) / k + 6, 16, 4, 0, 0, 7); g.stroke(); } };
      coil(W / 2 - 60, v.Np, '#EF4444'); coil(W / 2 + 60, v.Ns, '#2BB673');
      text(g, `${v.Vp} V`, W / 2 - 100, H / 2, '#EF4444', 14); text(g, `${sci(Vs)} V`, W / 2 + 104, H / 2, '#2BB673', 14);
      return `<b>${v.Ns > v.Np ? 'Step-up' : v.Ns < v.Np ? 'Step-down' : 'Isolation (1:1)'}</b> · V<sub>s</sub> = V<sub>p</sub>N<sub>s</sub>/N<sub>p</sub> = <b>${sci(Vs)} V</b> · I<sub>s</sub> = <b>${sci(Is)} A</b> · power in = power out = ${sci(v.Vp * v.Ip)} W (ideal)`;
    },
  }));

  def('emspec', { s: 'phy', title: 'Electromagnetic spectrum', icon: '📡', desc: 'Slide through wavelengths from γ-rays to radio.' }, (root, t) => frame(root, t, {
    h: 150, controls: [{ k: 'lg', label: 'Wavelength (log scale)', min: -13, max: 2, step: 0.1, v: -6.3, fmt: (x) => sci(Math.pow(10, x)), unit: 'm' }],
    draw(g, W, H, v) {
      const lam = Math.pow(10, v.lg), f = 3e8 / lam;
      const bands = [[-20, -12, 'γ-rays', '#8B5CF6', 'From nuclei; cancer treatment, sterilising'], [-12, -9, 'X-rays', '#6366F1', 'Medical imaging of bones'],
        [-9, Math.log10(4e-7), 'Ultraviolet', '#A855F7', 'Sterilisation; mostly absorbed by ozone'], [Math.log10(4e-7), Math.log10(7e-7), 'Visible', 'vis', 'Seeing; photosynthesis'],
        [Math.log10(7e-7), -3, 'Infrared', '#EF4444', 'Remote controls, heat, night vision'], [-3, -1, 'Microwaves', '#F59E0B', 'Radar, ovens, mobile phones'], [-1, 5, 'Radio', '#10B981', 'Radio & TV broadcasting']];
      const X = (lg) => 10 + (lg + 13) / 15 * (W - 20);
      bands.forEach((b) => {
        const x0 = X(Math.max(-13, b[0])), x1 = X(Math.min(2, b[1]));
        if (b[3] === 'vis') { for (let x = x0; x < x1; x++) { g.fillStyle = wl2rgb(400 + (x - x0) / (x1 - x0) * 300); g.fillRect(x, 30, 1, 40); } }
        else { g.fillStyle = b[3]; g.globalAlpha = 0.75; g.fillRect(x0, 30, x1 - x0, 40); g.globalAlpha = 1; }
      });
      const band = bands.find((b) => v.lg >= b[0] && v.lg < b[1]);
      arrow(g, X(v.lg), 92, X(v.lg), 74, css('--text'), 3);
      text(g, '← high frequency', 10, 16, css('--muted'), 11, 'left'); text(g, 'long wavelength →', W - 10, 16, css('--muted'), 11, 'right');
      text(g, band[2], X(v.lg), 108, css('--text'), 15);
      return `λ = <b>${sci(lam)} m</b> · f = <b>${sci(f)} Hz</b> · <b>${band[2]}</b>: ${band[4]}`;
    },
  }));

  def('lens', { s: 'phy', title: 'Convex lens ray diagram', icon: '🔍', desc: 'Move the object; watch the image form.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'u', label: 'Object distance', min: 3, max: 60, v: 30, unit: 'cm' }, { k: 'f', label: 'Focal length f', min: 5, max: 20, v: 10, unit: 'cm' }],
    draw(g, W, H, v) {
      const s = W / 140, cx = W / 2, cy = H / 2 + 10, h = 4, X = (x) => cx + x * s, Y = (y) => cy - y * s * 2.2;
      g.strokeStyle = css('--line-d'); g.lineWidth = 1; g.beginPath(); g.moveTo(0, cy); g.lineTo(W, cy); g.stroke();
      g.strokeStyle = css('--pri'); g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, 6, H * 0.42, 0, 0, 7); g.stroke();
      [-1, 1].forEach((k) => { g.fillStyle = css('--text'); g.beginPath(); g.arc(X(k * v.f), cy, 3, 0, 7); g.fill(); text(g, 'F', X(k * v.f), cy + 12, css('--muted'), 11);
        g.beginPath(); g.arc(X(2 * k * v.f), cy, 2.5, 0, 7); g.fill(); text(g, '2F', X(2 * k * v.f), cy + 12, css('--muted'), 10); });
      arrow(g, X(-v.u), cy, X(-v.u), Y(h), '#2BB673', 3);
      const inf = Math.abs(v.u - v.f) < 0.01;
      const vv = inf ? Infinity : 1 / (1 / v.f - 1 / v.u), m = -vv / v.u, hi = m * h;
      g.lineWidth = 1.8; g.strokeStyle = '#FFB020';
      // ray 1: parallel then through F
      g.beginPath(); g.moveTo(X(-v.u), Y(h)); g.lineTo(cx, Y(h)); const k1 = -h / v.f; g.lineTo(X(70), Y(h + k1 * 70)); g.stroke();
      // ray 2: through optical centre
      g.strokeStyle = '#EF4444'; g.beginPath(); g.moveTo(X(-v.u), Y(h)); const k2 = -h / v.u; g.lineTo(X(70), Y(h + k2 * (70 + v.u))); g.stroke();
      if (!inf && vv < 0) {
        g.setLineDash([5, 5]); g.strokeStyle = '#FFB020'; g.beginPath(); g.moveTo(cx, Y(h)); g.lineTo(X(vv), Y(hi)); g.stroke();
        g.strokeStyle = '#EF4444'; g.beginPath(); g.moveTo(X(-v.u), Y(h)); g.lineTo(X(vv), Y(hi)); g.stroke(); g.setLineDash([]);
      }
      if (!inf && Math.abs(vv) < 70) arrow(g, X(vv), cy, X(vv), Y(hi), vv > 0 ? '#3B82F6' : 'rgba(59,130,246,.55)', 3);
      const nature = inf ? 'Image at infinity (object at F)' : vv > 0 ? `Real & inverted, ${Math.abs(m) > 1.02 ? 'magnified' : Math.abs(m) < 0.98 ? 'diminished' : 'same size'}` : 'Virtual, erect & magnified (magnifying glass!)';
      return inf ? `<b>${nature}</b>` : `v = <b>${sci(vv)} cm</b> · m = <b>${sci(m)}</b> · <b>${nature}</b>`;
    },
  }));

  def('refraction', { s: 'phy', title: 'Refraction & total internal reflection', icon: '💧', desc: 'Increase the angle until light cannot escape.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'i', label: 'Angle in glass', min: 0, max: 89, v: 30, unit: '°' }, { k: 'n', label: 'Refractive index of lower medium', min: 1.1, max: 2.4, step: 0.05, v: 1.5 }],
    draw(g, W, H, v) {
      const cx = W / 2, cy = H / 2, R = Math.min(W / 2, H / 2) - 6;
      g.fillStyle = 'rgba(59,130,246,.15)'; g.fillRect(0, cy, W, H / 2);
      text(g, `glass/water n = ${v.n}`, 8, H - 10, css('--muted'), 11, 'left'); text(g, 'air n = 1', 8, 12, css('--muted'), 11, 'left');
      g.strokeStyle = css('--line-d'); g.setLineDash([3, 4]); g.beginPath(); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke(); g.setLineDash([]);
      const a = v.i * Math.PI / 180, C = Math.asin(1 / v.n) * 180 / Math.PI;
      const sx = cx - R * Math.sin(a), sy = cy + R * Math.cos(a);
      g.strokeStyle = '#EF4444'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(cx, cy); g.stroke();
      const sr = v.n * Math.sin(a);
      const refl = Math.min(1, sr >= 1 ? 1 : 0.15 + 0.85 * Math.pow(sr, 8));
      g.strokeStyle = `rgba(239,68,68,${refl})`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(a), cy + R * Math.cos(a)); g.stroke();
      if (sr < 1) { const r = Math.asin(sr); g.strokeStyle = `rgba(239,68,68,${1 - refl * 0.6})`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(r), cy - R * Math.cos(r)); g.stroke(); }
      return sr < 1 ? `Refracted angle in air = <b>${(Math.asin(sr) * 180 / Math.PI).toFixed(1)}°</b> (bends away from normal) · critical angle C = <b>${C.toFixed(1)}°</b>`
        : `<b>Total internal reflection!</b> Angle ${v.i}° > critical angle ${C.toFixed(1)}° — no light escapes. (Optical fibres, diamonds)`;
    },
  }));

  def('prism', { s: 'phy', title: 'Prism & dispersion', icon: '🌈', desc: 'White light splits because n depends on colour.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'i', label: 'Angle of incidence', min: 30, max: 70, v: 48, unit: '°' }],
    draw(g, W, H, v) {
      const A = 60 * Math.PI / 180, s = Math.min(W, H * 1.6) * 0.55, cx = W / 2, top = 20;
      const P = [[cx, top], [cx - s / 2, top + s * 0.866], [cx + s / 2, top + s * 0.866]];
      g.fillStyle = 'rgba(124,110,240,.14)'; g.strokeStyle = css('--pri'); g.lineWidth = 2; g.beginPath(); g.moveTo(...P[0]); g.lineTo(...P[1]); g.lineTo(...P[2]); g.closePath(); g.fill(); g.stroke();
      const hit = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], nAng = -150 * Math.PI / 180;
      const i = v.i * Math.PI / 180, inDir = nAng + Math.PI - i;
      g.strokeStyle = '#fff'; g.lineWidth = 4; g.shadowColor = '#999'; g.shadowBlur = 4;
      g.beginPath(); g.moveTo(hit[0] - 120 * Math.cos(inDir), hit[1] - 120 * Math.sin(inDir)); g.lineTo(...hit); g.stroke(); g.shadowBlur = 0;
      let devs = [];
      [[700, 1.513], [600, 1.517], [550, 1.519], [500, 1.522], [450, 1.526], [400, 1.532]].forEach(([wl, n]) => {
        const r1 = Math.asin(Math.sin(i) / n), r2 = A - r1, s2 = n * Math.sin(r2);
        if (s2 >= 1) return; const e = Math.asin(s2), dev = i + e - A; devs.push([wl, dev]);
        const d1 = inDir + (i - r1); const L = s * 0.45;
        const ex = hit[0] + L * Math.cos(d1), ey = hit[1] + L * Math.sin(d1);
        g.strokeStyle = wl2rgb(wl); g.lineWidth = 2; g.beginPath(); g.moveTo(...hit); g.lineTo(ex, ey);
        const outDir = inDir + dev; g.lineTo(ex + 200 * Math.cos(outDir), ey + 200 * Math.sin(outDir)); g.stroke();
      });
      if (!devs.length) return 'Total internal reflection inside the prism — increase the angle of incidence.';
      const red = devs[0][1] * 180 / Math.PI, vio = devs[devs.length - 1][1] * 180 / Math.PI;
      return `Deviation: red <b>${red.toFixed(1)}°</b>, violet <b>${vio.toFixed(1)}°</b> — violet bends most (largest n). Minimum deviation near i ≈ 48° for this glass.`;
    },
  }));

  def('telescope', { s: 'phy', title: 'Microscope & telescope', icon: '🔭', desc: 'How focal lengths set magnifying power.' }, (root, t) => frame(root, t, {
    h: 140, controls: [{ k: 'mode', label: 'Instrument', opts: [['T', 'Telescope'], ['M', 'Microscope']], v: 'T' },
      { k: 'fo', label: 'Objective focal length', min: 1, max: 200, v: 100, unit: 'cm' }, { k: 'fe', label: 'Eyepiece focal length', min: 1, max: 10, v: 5, unit: 'cm' }],
    draw(g, W, H, v) {
      const y = H / 2; g.strokeStyle = css('--line-d'); g.beginPath(); g.moveTo(10, y); g.lineTo(W - 10, y); g.stroke();
      const x1 = 40, x2 = W - 60;
      g.strokeStyle = css('--pri'); g.lineWidth = 3; g.beginPath(); g.ellipse(x1, y, 5, 40, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x2, y, 4, 22, 0, 0, 7); g.stroke();
      text(g, 'objective', x1, y + 52, css('--muted'), 11); text(g, 'eyepiece', x2, y + 34, css('--muted'), 11); text(g, '👁', x2 + 30, y, css('--text'), 20);
      if (v.mode === 'T') return `Magnifying power m = f<sub>o</sub>/f<sub>e</sub> = <b>${sci(v.fo / v.fe)}</b> · tube length = f<sub>o</sub>+f<sub>e</sub> = <b>${v.fo + v.fe} cm</b>. Want more magnification? Long objective, short eyepiece.`;
      const L = 16, m = (L / Math.min(v.fo, 3)) * (25 / v.fe);
      return `Microscope (L ≈ ${L} cm, image at 25 cm, normal adjustment): m ≈ (L/f<sub>o</sub>)(D/f<sub>e</sub>) = <b>${sci(m)}</b>. Both lenses short focal length (objective here capped at 3 cm).`;
    },
  }));

  def('ydse', { s: 'phy', title: 'Young’s double slit', icon: '🌈', desc: 'Fringe width β = λD/d.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'l', label: 'Wavelength λ', min: 400, max: 700, step: 10, v: 600, unit: 'nm' }, { k: 'd', label: 'Slit separation d', min: 0.1, max: 1, step: 0.05, v: 0.5, unit: 'mm' },
      { k: 'D', label: 'Screen distance D', min: 0.5, max: 2, step: 0.1, v: 1, unit: 'm' }],
    draw(g, W, H, v) {
      const beta = v.l * 1e-9 * v.D / (v.d * 1e-3) * 1e3, span = 10;
      for (let x = 0; x < W; x++) {
        const y = (x / W - 0.5) * span, I = Math.pow(Math.cos(Math.PI * y / beta), 2) * Math.exp(-Math.pow(y / 7, 2));
        g.fillStyle = wl2rgb(v.l, I); g.fillRect(x, 10, 1, 70);
      }
      const { X, Y } = plot(g, W, H, [-span / 2, span / 2], [0, 1.1], 'position on screen (mm)', 'I', { l: 22, r: 6, t: 92, b: 24 });
      curve(g, (y) => Math.pow(Math.cos(Math.PI * y / beta), 2) * Math.exp(-Math.pow(y / 7, 2)), -span / 2, span / 2, X, Y, wl2rgb(v.l), 2);
      return `Fringe width β = λD/d = <b>${sci(beta)} mm</b> · ${Math.round(span / beta)} fringes in 10 mm`;
    },
  }));

  def('huygens', { s: 'phy', title: 'Huygens: refraction of a wavefront', icon: '〽️', desc: 'Secondary wavelets slow down in glass, so the wavefront turns.' }, (root, t) => frame(root, t, {
    anim: true, init: () => ({ tt: 0 }),
    controls: [{ k: 'n', label: 'n of lower medium', min: 1, max: 2, step: 0.1, v: 1.5 }, { k: 'i', label: 'Angle of incidence', min: 10, max: 60, v: 40, unit: '°' }],
    draw(g, W, H, v, st, dt) {
      st.tt = (st.tt + dt * 0.8) % 1;
      const cy = H / 2, i = v.i * Math.PI / 180, r = Math.asin(Math.sin(i) / v.n), l1 = 30, l2 = 30 / v.n;
      g.fillStyle = 'rgba(59,130,246,.15)'; g.fillRect(0, cy, W, H / 2);
      g.strokeStyle = css('--pri'); g.lineWidth = 2;
      for (let k = -40; k < 40; k++) {
        const ph = k + st.tt;
        const xa = (y) => (ph * l1 - y * Math.cos(i)) / Math.sin(i);
        const xb = (y) => (ph - cy * Math.cos(i) / l1 - (y - cy) * Math.cos(r) / l2) * l1 / Math.sin(i);
        g.beginPath(); g.moveTo(xa(0), 0); g.lineTo(xa(cy), cy); g.lineTo(xb(H), H); g.stroke();
      }
      arrow(g, 30, 20, 30 + 40 * Math.sin(i), 20 + 40 * Math.cos(i), '#EF4444', 2);
      arrow(g, W - 70, cy + 20, W - 70 + 40 * Math.sin(r), cy + 20 + 40 * Math.cos(r), '#EF4444', 2);
      return `Wavelets travel slower in the denser medium (v = c/n), so each wavefront tilts: refracted angle r = <b>${(r * 180 / Math.PI).toFixed(1)}°</b>. This gives Snell’s law sin i / sin r = v₁/v₂ = n.`;
    },
  }));

  def('photo', { s: 'phy', title: 'Photoelectric effect', icon: '☀️', desc: 'Frequency decides energy; intensity decides number.' }, (root, t) => frame(root, t, {
    anim: true, init: () => ({ ph: [], el: [], acc: 0 }),
    controls: [{ k: 'l', label: 'Wavelength λ', min: 150, max: 700, step: 10, v: 400, unit: 'nm' }, { k: 'I', label: 'Intensity', min: 1, max: 10, v: 5 },
      { k: 'm', label: 'Metal', opts: [[2.14, 'Cs 2.14 eV'], [2.75, 'Na 2.75 eV'], [4.65, 'Cu 4.65 eV']], v: 2.14 }],
    draw(g, W, H, v, st, dt) {
      const E = 1240 / v.l, K = E - v.m, plate = W * 0.3;
      st.acc += dt * v.I * 5;
      while (st.acc > 1) { st.acc--; st.ph.push({ x: W, y: 30 + Math.random() * (H - 60) }); }
      g.fillStyle = '#9CA3AF'; g.fillRect(plate - 10, 20, 10, H - 40);
      st.ph = st.ph.filter((p) => { p.x -= 260 * dt; if (p.x <= plate) { if (K > 0) st.el.push({ x: plate - 10, y: p.y, vx: -(40 + 120 * Math.sqrt(K)) }); return false; } return true; });
      st.ph.forEach((p) => { g.strokeStyle = wl2rgb(v.l); g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 16; k++) g.lineTo(p.x + k, p.y + 4 * Math.sin(k * 1.2)); g.stroke(); });
      st.el = st.el.filter((e) => { e.x += e.vx * dt; return e.x > 0; });
      st.el.forEach((e) => { g.fillStyle = '#3B82F6'; g.beginPath(); g.arc(e.x, e.y, 4, 0, 7); g.fill(); });
      return K > 0 ? `Photon energy hν = <b>${E.toFixed(2)} eV</b> > φ₀ → electrons emitted with K<sub>max</sub> = <b>${K.toFixed(2)} eV</b> (stopping potential ${K.toFixed(2)} V)`
        : `Photon energy <b>${E.toFixed(2)} eV</b> < work function ${v.m} eV → <b>no emission</b>, however bright the light!`;
    },
  }));

  def('debroglie', { s: 'phy', title: 'Matter waves', icon: '🌊', desc: 'λ = h/p: lighter, slower particles have longer waves.' }, (root, t) => frame(root, t, {
    h: 140, controls: [{ k: 'p', label: 'Particle', opts: [['e', 'Electron'], ['p', 'Proton'], ['b', 'Cricket ball 160 g']], v: 'e' }, { k: 'V', label: 'Speed (fraction of 10⁶ m/s)', min: 0.1, max: 10, step: 0.1, v: 1 }],
    draw(g, W, H, v) {
      const m = { e: 9.11e-31, p: 1.67e-27, b: 0.16 }[v.p], vel = v.V * 1e6, lam = 6.63e-34 / (m * vel);
      const wl = Math.min(W, Math.max(6, Math.log10(lam) * 20 + 260));
      g.strokeStyle = css('--pri'); g.lineWidth = 2.5; g.beginPath();
      for (let x = 0; x < W; x++) g.lineTo(x, H / 2 + 30 * Math.sin(2 * Math.PI * x / wl)); g.stroke();
      return `λ = h/mv = <b>${sci(lam)} m</b>${v.p === 'e' ? ' — comparable to atomic spacing, so electrons diffract!' : v.p === 'b' ? ' — far too tiny to ever detect' : ''}`;
    },
  }));

  def('bohr', { s: 'phy', title: 'Hydrogen spectrum (Bohr)', icon: '⚛️', desc: 'Jump between levels and see the photon.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'ni', label: 'From level nᵢ', min: 2, max: 6, v: 3 }, { k: 'nf', label: 'To level n_f', min: 1, max: 5, v: 2 }],
    draw(g, W, H, v) {
      const Y = (n) => 22 + (H - 44) * (1 - 1 / n) / (1 - 1 / 6.5);
      for (let n = 1; n <= 6; n++) { g.strokeStyle = css('--line-d'); g.lineWidth = 2; g.beginPath(); g.moveTo(60, H - Y(n)); g.lineTo(W - 20, H - Y(n)); g.stroke();
        text(g, `n=${n}  ${(-13.6 / n / n).toFixed(2)} eV`, 4, H - Y(n) - 7, css('--muted'), 10, 'left'); }
      text(g, '(spacing not to scale)', W - 8, H - 8, css('--muted'), 9, 'right');
      if (v.nf >= v.ni) return 'Choose a <b>lower</b> final level to emit a photon (going up needs absorption).';
      const E = 13.6 * (1 / (v.nf * v.nf) - 1 / (v.ni * v.ni)), lam = 1240 / E;
      const x = W / 2 + 40; arrow(g, x, H - Y(v.ni), x, H - Y(v.nf), wl2rgb(lam), 4);
      const series = ['Lyman (UV)', 'Balmer (visible)', 'Paschen (IR)', 'Brackett (IR)', 'Pfund (IR)'][v.nf - 1];
      return `Photon: <b>${E.toFixed(2)} eV</b>, λ = <b>${lam.toFixed(0)} nm</b> · <b>${series}</b>${lam >= 380 && lam <= 750 ? ' — you can see this colour!' : ''}`;
    },
  }));

  def('bindingcurve', { s: 'phy', title: 'Binding energy per nucleon', icon: '☢️', desc: 'Why fission and fusion both release energy.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'A', label: 'Mass number A', min: 2, max: 240, v: 56 }],
    draw(g, W, H, v) {
      const be = (A) => { if (A < 3) return 1.1; const Z = A / (1.98 + 0.015 * Math.pow(A, 2 / 3));
        const B = 15.8 * A - 18.3 * Math.pow(A, 2 / 3) - 0.714 * Z * (Z - 1) / Math.cbrt(A) - 23.2 * Math.pow(A - 2 * Z, 2) / A; return Math.max(0, B / A); };
      const { X, Y } = plot(g, W, H, [0, 240], [0, 9.5], 'mass number A', 'BE/A (MeV)');
      curve(g, be, 2, 240, X, Y, css('--pri'));
      g.fillStyle = '#FFB020'; g.beginPath(); g.arc(X(v.A), Y(be(v.A)), 6, 0, 7); g.fill();
      text(g, 'He-4 ≈ 7.07 (special peak)', X(8), Y(7.07) - 10, css('--muted'), 10, 'left');
      return `BE/A ≈ <b>${be(v.A).toFixed(2)} MeV</b> (approx. model). Peak ≈ 8.75 MeV near A = 56 (Fe). ${v.A > 140 ? 'Heavy: splitting (fission) moves toward the peak → energy released.' : v.A < 30 ? 'Light: joining (fusion) moves toward the peak → energy released.' : 'Middle: most stable nuclei.'}`;
    },
  }));

  def('diode', { s: 'phy', title: 'p-n junction diode', icon: '🔌', desc: 'Forward vs reverse bias I–V curve.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'V', label: 'Applied voltage', min: -5, max: 1, step: 0.05, v: 0.7, unit: 'V' }],
    draw(g, W, H, v) {
      const I = (x) => x >= 0 ? Math.min(60, 1e-4 * (Math.exp(x / 0.05) - 1)) : -1e-4;
      const { X, Y } = plot(g, W, H, [-5, 1], [-10, 60], 'V (volts)', 'I (mA)');
      curve(g, (x) => x >= 0 ? I(x) : -2 * (1 - Math.exp(x)), -5, 1, X, Y, css('--pri'));
      const y = v.V >= 0 ? I(v.V) : -2 * (1 - Math.exp(v.V));
      g.fillStyle = '#FFB020'; g.beginPath(); g.arc(X(v.V), Y(y), 6, 0, 7); g.fill();
      text(g, 'reverse current exaggerated (really μA)', X(-2.5), Y(-6), css('--muted'), 10);
      return v.V > 0 ? `<b>Forward bias</b>: barrier lowered, depletion layer narrows. ${v.V > 0.6 ? `Current flows: ≈ <b>${I(v.V).toFixed(1)} mA</b> (Si knee ≈ 0.7 V)` : 'Below the knee voltage, current is still tiny.'}`
        : `<b>Reverse bias</b>: depletion layer widens; only a tiny current of minority carriers (μA).`;
    },
  }));

  def('rectifier', { s: 'phy', title: 'Rectifiers', icon: '〰️', desc: 'Half-wave vs full-wave output.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'm', label: 'Type', opts: [['h', 'Half-wave'], ['f', 'Full-wave']], v: 'h' }],
    draw(g, W, H, v) {
      const { X, Y } = plot(g, W, H, [0, 4 * Math.PI], [-1.2, 1.2], 'time', 'V');
      curve(g, Math.sin, 0, 4 * Math.PI, X, Y, css('--line-d'), 1.5, [4, 4]);
      curve(g, (x) => v.m === 'h' ? Math.max(0, Math.sin(x)) : Math.abs(Math.sin(x)), 0, 4 * Math.PI, X, Y, '#2BB673', 3);
      return v.m === 'h' ? 'Half-wave: one diode conducts only on positive halves. Output frequency = input (50 Hz).' : 'Full-wave: two diodes take turns; both halves used. Output ripple frequency = 2 × input (100 Hz).';
    },
  }));

  def('bands', { s: 'phy', title: 'Energy bands & doping', icon: '🧊', desc: 'Conductor, semiconductor, insulator; n- and p-type.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'm', label: 'Material', opts: [['c', 'Metal'], ['s', 'Pure Si'], ['n', 'n-type'], ['p', 'p-type'], ['i', 'Insulator']], v: 's' }],
    draw(g, W, H, v) {
      const gap = { c: -10, s: 55, n: 55, p: 55, i: 120 }[v.m], mid = H / 2, x0 = 50, x1 = W - 50;
      g.fillStyle = 'rgba(59,130,246,.25)'; g.fillRect(x0, mid - gap / 2 - 50, x1 - x0, 50); text(g, 'conduction band', W / 2, mid - gap / 2 - 25, css('--muted'), 12);
      g.fillStyle = 'rgba(239,68,68,.25)'; g.fillRect(x0, mid + gap / 2, x1 - x0, 50); text(g, 'valence band', W / 2, mid + gap / 2 + 25, css('--muted'), 12);
      const e = { c: 14, s: 2, n: 8, p: 2, i: 0 }[v.m], hcount = { c: 0, s: 2, n: 2, p: 8, i: 0 }[v.m];
      for (let k = 0; k < e; k++) { g.fillStyle = '#3B82F6'; g.beginPath(); g.arc(x0 + 20 + k * (x1 - x0 - 40) / Math.max(1, e - 1), mid - gap / 2 - 12, 5, 0, 7); g.fill(); }
      for (let k = 0; k < hcount; k++) { g.strokeStyle = '#EF4444'; g.lineWidth = 2; g.beginPath(); g.arc(x0 + 20 + k * (x1 - x0 - 40) / Math.max(1, hcount - 1), mid + gap / 2 + 12, 5, 0, 7); g.stroke(); }
      if (v.m === 'n') { g.strokeStyle = '#2BB673'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, mid - gap / 2 + 8); g.lineTo(x1, mid - gap / 2 + 8); g.stroke(); g.setLineDash([]); text(g, 'donor level', x1, mid - gap / 2 + 18, '#2BB673', 10, 'right'); }
      if (v.m === 'p') { g.strokeStyle = '#2BB673'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, mid + gap / 2 - 8); g.lineTo(x1, mid + gap / 2 - 8); g.stroke(); g.setLineDash([]); text(g, 'acceptor level', x1, mid + gap / 2 - 18, '#2BB673', 10, 'right'); }
      return { c: 'Metal: bands overlap — plenty of free electrons.', s: 'Intrinsic Si: gap ≈ 1.1 eV; a few electrons jump, leaving equal holes (n<sub>e</sub> = n<sub>h</sub>).',
        n: 'n-type: pentavalent donors (P, As, Sb) add electrons just below the conduction band → electrons are majority carriers.',
        p: 'p-type: trivalent acceptors (B, Al, Ga, In) grab electrons from the valence band → holes are majority carriers.', i: 'Insulator: gap > 3 eV — electrons cannot jump at room temperature.' }[v.m];
    },
  }));

  /* ======================= CHEMISTRY ======================= */
  def('raoult', { s: 'chem', title: 'Raoult’s law', icon: '🧪', desc: 'Vapour pressure of an ideal binary solution.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'x', label: 'Mole fraction of A (x_A)', min: 0, max: 1, step: 0.05, v: 0.4 }, { k: 'pA', label: 'p°A (pure A)', min: 20, max: 100, step: 5, v: 80, unit: 'kPa' },
      { k: 'pB', label: 'p°B (pure B)', min: 20, max: 100, step: 5, v: 30, unit: 'kPa' }],
    draw(g, W, H, v) {
      const { X, Y } = plot(g, W, H, [0, 1], [0, 110], 'mole fraction of A', 'p (kPa)');
      curve(g, (x) => x * v.pA, 0, 1, X, Y, '#EF4444', 2); curve(g, (x) => (1 - x) * v.pB, 0, 1, X, Y, '#3B82F6', 2);
      curve(g, (x) => x * v.pA + (1 - x) * v.pB, 0, 1, X, Y, css('--pri'), 3);
      g.strokeStyle = css('--muted'); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(v.x), Y(0)); g.lineTo(X(v.x), Y(110)); g.stroke(); g.setLineDash([]);
      const pa = v.x * v.pA, pb = (1 - v.x) * v.pB, P = pa + pb;
      return `p<sub>A</sub> = x<sub>A</sub>p°<sub>A</sub> = ${pa.toFixed(1)} · p<sub>B</sub> = ${pb.toFixed(1)} · <b>p<sub>total</sub> = ${P.toFixed(1)} kPa</b> · vapour is richer in A: y<sub>A</sub> = ${P ? (pa / P).toFixed(2) : 0}`;
    },
  }));

  def('colligative', { s: 'chem', title: 'Colligative properties', icon: '🌡️', desc: 'Number of particles, not their identity, matters.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'm', label: 'Molality m', min: 0, max: 2, step: 0.1, v: 1, unit: 'mol/kg' },
      { k: 'i', label: 'Solute', opts: [[1, 'Glucose (i=1)'], [2, 'NaCl (i≈2)'], [3, 'CaCl₂ (i≈3)']], v: 1 }],
    draw(g, W, H, v) {
      const dTb = 0.52 * v.m * v.i, dTf = 1.86 * v.m * v.i;
      const th = (x, label, val, col, base) => {
        g.strokeStyle = css('--line-d'); g.lineWidth = 2; g.strokeRect(x - 8, 20, 16, H - 60); g.fillStyle = col;
        const frac = Math.min(1, Math.abs(val) / 12); const h = (H - 70) * (0.5 + (val > 0 ? frac : -frac) * 0.5);
        g.fillRect(x - 5, H - 42 - h, 10, h); g.beginPath(); g.arc(x, H - 34, 12, 0, 7); g.fill();
        text(g, label, x, H - 12, css('--muted'), 11); text(g, `${base > 0 ? '+' : '−'}${Math.abs(val).toFixed(2)} K`, x + 50, H / 2, col, 13);
      };
      th(W * 0.25, 'boiling point', dTb, '#EF4444', 1); th(W * 0.62, 'freezing point', dTf, '#3B82F6', -1);
      for (let k = 0; k < Math.round(v.m * v.i * 6); k++) { g.fillStyle = '#FFB020'; g.beginPath(); g.arc(W - 30 - (k % 4) * 9, 30 + Math.floor(k / 4) * 9, 3, 0, 7); g.fill(); }
      return `ΔT<sub>b</sub> = iK<sub>b</sub>m = <b>${dTb.toFixed(2)} K</b> · ΔT<sub>f</sub> = iK<sub>f</sub>m = <b>${dTf.toFixed(2)} K</b> (water: K<sub>b</sub> = 0.52, K<sub>f</sub> = 1.86 K kg/mol). Osmotic pressure π = iCRT rises the same way.`;
    },
  }));

  def('nernst', { s: 'chem', title: 'Daniell cell & Nernst equation', icon: '🔋', desc: 'Concentrations shift the cell voltage.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'zn', label: 'log [Zn²⁺]', min: -3, max: 0, step: 0.25, v: 0, fmt: (x) => `${sci(Math.pow(10, x))} M` }, { k: 'cu', label: 'log [Cu²⁺]', min: -3, max: 0, step: 0.25, v: 0, fmt: (x) => `${sci(Math.pow(10, x))} M` }],
    draw(g, W, H, v) {
      const E = 1.10 - 0.0591 / 2 * (v.zn - v.cu), dG = -2 * 96500 * E / 1000;
      const bk = (x, col, label) => { g.strokeStyle = css('--line-d'); g.lineWidth = 2; g.strokeRect(x - 45, 70, 90, H - 90); g.fillStyle = col; g.fillRect(x - 43, 100, 86, H - 122); text(g, label, x, H - 8, css('--muted'), 11); };
      bk(W * 0.25, 'rgba(200,200,210,.35)', 'Zn | Zn²⁺ (anode, −)'); bk(W * 0.75, `rgba(59,130,246,${0.15 + 0.5 * (v.cu + 3) / 3})`, 'Cu | Cu²⁺ (cathode, +)');
      g.fillStyle = '#9CA3AF'; g.fillRect(W * 0.25 - 6, 50, 12, 110); g.fillStyle = '#B87333'; g.fillRect(W * 0.75 - 6, 50, 12, 110);
      g.strokeStyle = css('--text'); g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.25, 50); g.lineTo(W * 0.25, 22); g.lineTo(W * 0.75, 22); g.lineTo(W * 0.75, 50); g.stroke();
      g.fillStyle = css('--surface'); g.beginPath(); g.arc(W / 2, 22, 17, 0, 7); g.fill(); g.stroke(); text(g, 'V', W / 2, 22, css('--text'), 13);
      g.strokeStyle = '#9CA3AF'; g.lineWidth = 8; g.beginPath(); g.moveTo(W * 0.25 + 25, 110); g.quadraticCurveTo(W / 2, 40, W * 0.75 - 25, 110); g.stroke(); text(g, 'salt bridge', W / 2, 78, css('--muted'), 10);
      arrow(g, W * 0.37, 12, W * 0.45, 12, '#3B82F6', 2); text(g, 'e⁻', W * 0.33, 12, '#3B82F6', 11);
      return `E<sub>cell</sub> = 1.10 − (0.0591/2) log([Zn²⁺]/[Cu²⁺]) = <b>${E.toFixed(3)} V</b> · ΔG = −nFE = <b>${dG.toFixed(0)} kJ/mol</b> (negative → spontaneous)`;
    },
  }));

  def('conductivity', { s: 'chem', title: 'Molar conductivity vs concentration', icon: '⚡', desc: 'Strong vs weak electrolytes (Kohlrausch).' }, (root, t) => frame(root, t, {
    controls: [{ k: 'c', label: 'Concentration c', min: 0.001, max: 1, step: 0.001, v: 0.1, unit: 'M' }],
    draw(g, W, H, v) {
      const strong = (s) => 150 - 94 * s, Ka = 1.8e-5, L0 = 390.5;
      const weak = (s) => { const c = Math.max(1e-6, s * s); const a = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / (2 * c); return L0 * a; };
      const { X, Y } = plot(g, W, H, [0, 1], [0, 400], '√c', 'Λm (S cm² mol⁻¹)');
      curve(g, strong, 0, 1, X, Y, '#2BB673'); curve(g, weak, 0.02, 1, X, Y, '#EF4444');
      const s = Math.sqrt(v.c); [[strong, '#2BB673'], [weak, '#EF4444']].forEach(([f, c]) => { g.fillStyle = c; g.beginPath(); g.arc(X(s), Y(f(s)), 5, 0, 7); g.fill(); });
      text(g, 'KCl (strong)', X(0.75), Y(strong(0.75)) - 12, '#2BB673', 11); text(g, 'CH₃COOH (weak)', X(0.6), Y(weak(0.6)) - 14, '#EF4444', 11);
      return `KCl: Λ<sub>m</sub> = <b>${strong(s).toFixed(0)}</b> (falls slightly, linear in √c) · CH₃COOH: Λ<sub>m</sub> = <b>${weak(s).toFixed(1)}</b> (shoots up on dilution as α increases; Λ°<sub>m</sub> = 390.5 from Kohlrausch’s law)`;
    },
  }));

  def('kinetics', { s: 'chem', title: 'Rate laws & half-life', icon: '⏱️', desc: 'Zero vs first order reactions.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'o', label: 'Order', opts: [[0, 'Zero order'], [1, 'First order']], v: 1 }, { k: 'k', label: 'Rate constant k', min: 0.01, max: 0.2, step: 0.01, v: 0.05 },
      { k: 'A0', label: 'Initial [A]₀', min: 0.2, max: 1, step: 0.1, v: 1, unit: 'M' }],
    draw(g, W, H, v) {
      const f = v.o ? (x) => v.A0 * Math.exp(-v.k * x) : (x) => Math.max(0, v.A0 - v.k * x);
      const T = 60, half = v.o ? 0.693 / v.k : v.A0 / (2 * v.k);
      const { X, Y } = plot(g, W, H, [0, T], [0, 1.05], 'time (s)', '[A] (M)');
      curve(g, f, 0, T, X, Y, css('--pri'));
      if (half < T) { g.strokeStyle = '#FFB020'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(0), Y(v.A0 / 2)); g.lineTo(X(half), Y(v.A0 / 2)); g.lineTo(X(half), Y(0)); g.stroke(); g.setLineDash([]); }
      return v.o ? `First order: [A] = [A]₀e<sup>−kt</sup> · t<sub>½</sub> = 0.693/k = <b>${half.toFixed(1)} s</b> — <b>independent</b> of [A]₀ (try changing it!)`
        : `Zero order: [A] = [A]₀ − kt (straight line) · t<sub>½</sub> = [A]₀/2k = <b>${half.toFixed(1)} s</b> — depends on [A]₀`;
    },
  }));

  def('arrhenius', { s: 'chem', title: 'Temperature, Eₐ & collisions', icon: '🔥', desc: 'Only molecules with energy ≥ Eₐ react.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'T', label: 'Temperature', min: 280, max: 400, step: 5, v: 300, unit: 'K' }, { k: 'Ea', label: 'Activation energy Eₐ', min: 20, max: 100, step: 5, v: 50, unit: 'kJ/mol' },
      { k: 'cat', label: 'Catalyst', opts: [[0, 'No'], [1, 'Yes (lowers Eₐ by 20)']], v: 0 }],
    draw(g, W, H, v) {
      const R = 8.314e-3, Ea = Math.max(5, v.Ea - (v.cat ? 20 : 0));
      const fE = (E, T) => Math.sqrt(E) * Math.exp(-E / (R * T));
      const peak = fE(R * 280 / 2, 280) * 1.1;
      const { X, Y } = plot(g, W, H, [0, 30], [0, peak], 'kinetic energy (kJ/mol)', 'fraction');
      g.fillStyle = 'rgba(255,176,32,.35)'; g.beginPath(); g.moveTo(X(Math.min(30, Ea / 4)), Y(0));
      for (let E = Ea / 4; E <= 30; E += 0.2) g.lineTo(X(E), Y(fE(E, v.T))); g.lineTo(X(30), Y(0)); g.fill();
      curve(g, (E) => fE(E, 298), 0, 30, X, Y, css('--line-d'), 1.5, [4, 4]); curve(g, (E) => fE(E, v.T), 0, 30, X, Y, css('--pri'));
      text(g, 'Eₐ (scaled)', X(Math.min(29, Ea / 4)), Y(peak * 0.9), '#D98E00', 11);
      const ratio = Math.exp(-Ea / (R * v.T)) / Math.exp(-Ea / (R * 298));
      return `Arrhenius: k = A e<sup>−Eₐ/RT</sup> · fraction with E ≥ Eₐ = <b>${sci(Math.exp(-Ea / (R * v.T)))}</b> · k(T)/k(298 K) = <b>${sci(ratio)}</b>${v.cat ? ' · catalyst gives a lower-energy path' : ''}`;
    },
  }));

  def('cfse', { s: 'chem', title: 'Crystal field splitting & colour', icon: '🎨', desc: 'Δ decides which light is absorbed, so the colour you see.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'D', label: 'Splitting Δₒ', min: 150, max: 300, step: 5, v: 240, unit: 'kJ/mol' }],
    draw(g, W, H, v) {
      const lam = 119627 / v.D;
      const comp = [[400, 435, 'yellow-green', '#9ACD32'], [435, 480, 'yellow', '#FFD700'], [480, 490, 'orange', '#FFA500'], [490, 500, 'red', '#E53935'], [500, 560, 'purple', '#9C27B0'],
        [560, 580, 'violet', '#7F00FF'], [580, 595, 'blue', '#1E63E9'], [595, 605, 'greenish-blue', '#0FA3B1'], [605, 800, 'blue-green', '#13A89E']].find((c) => lam >= c[0] && lam < c[1]) || [0, 0, 'colourless', '#ddd'];
      const gap = (v.D - 120) * 0.7, mid = H / 2 + 10, x0 = 30;
      [[mid + gap / 2, 3, 't₂g'], [mid - gap / 2, 2, 'e_g']].forEach(([y, n, lbl]) => { for (let k = 0; k < n; k++) { g.fillStyle = css('--text'); g.fillRect(x0 + k * 34, y, 28, 3); } text(g, lbl, x0 + n * 34 + 14, y, css('--muted'), 12, 'left'); });
      arrow(g, x0 + 14, mid + gap / 2 - 4, x0 + 14, mid - gap / 2 + 8, wl2rgb(lam), 3);
      text(g, 'Δₒ', x0 + 30, mid, css('--muted'), 12, 'left');
      g.fillStyle = comp[3]; g.globalAlpha = 0.85; g.fillRect(W - 110, 40, 80, H - 70); g.globalAlpha = 1; g.strokeStyle = css('--line-d'); g.strokeRect(W - 110, 40, 80, H - 70);
      text(g, 'solution', W - 70, H - 18, css('--muted'), 11);
      return `Absorbs λ = 119627/Δₒ ≈ <b>${lam.toFixed(0)} nm</b> (${lam < 380 ? 'UV' : lam > 750 ? 'IR' : 'visible'}) → we see the complementary colour: <b>${comp[2]}</b>. Strong-field ligands (CN⁻, CO) give larger Δₒ.`;
    },
  }));

  /* ======================= BIOLOGY ======================= */
  def('punnett', { s: 'bio', title: 'Punnett square', icon: '🧬', desc: 'Mendel’s crosses, test cross and incomplete dominance.' }, (root, t) => frame(root, t, {
    h: 260, controls: [{ k: 'x', label: 'Cross', opts: [['Aa×Aa', 'Aa × Aa'], ['AA×aa', 'AA × aa'], ['Aa×aa', 'Test cross'], ['AaBb×AaBb', 'Dihybrid'], ['AaBb×aabb', 'Dihybrid test']], v: 'Aa×Aa' },
      { k: 'dom', label: 'Dominance', opts: [['c', 'Complete (pea height)'], ['i', 'Incomplete (snapdragon)']], v: 'c' }],
    draw(g, W, H, v) {
      const [p1, p2] = v.x.split('×'), genes = p1.length / 2;
      const gam = (p) => { let gs = ['']; for (let k = 0; k < genes; k++) { const a = p.slice(2 * k, 2 * k + 2); gs = gs.flatMap((s) => [...new Set([a[0], a[1]])].map((x) => s + x)); }
        return gs.length === 1 ? gs : gs; };
      const ga = gam(p1), gb = gam(p2), inc = v.dom === 'i' && genes === 1;
      const geno = (x, y) => { let s = ''; for (let k = 0; k < genes; k++) { const pr = [x[k], y[k]].sort(); s += pr.join(''); } return s; };
      const pheno = (gt) => {
        if (inc) return gt === 'AA' ? ['Red', '#E53935'] : gt === 'Aa' ? ['Pink', '#F48FB1'] : ['White', '#EEEEEE'];
        const A = /A/.test(gt), B = /B/.test(gt);
        if (genes === 1) return A ? ['Tall', '#2BB673'] : ['Dwarf', '#FBC02D'];
        return A && B ? ['Round Yellow', '#FFD54F'] : A ? ['Round green', '#81C784'] : B ? ['Wrinkled yellow', '#FFB74D'] : ['Wrinkled green', '#4DB6AC'];
      };
      const n = Math.max(ga.length, gb.length), cell = Math.min((W - 60) / gb.length, (H - 40) / ga.length, 60);
      const ox = (W - cell * gb.length) / 2 + 14, oy = 26, counts = {};
      gb.forEach((b, j) => text(g, b, ox + j * cell + cell / 2, oy - 12, css('--pri'), 13));
      ga.forEach((a, i) => { text(g, a, ox - 16, oy + i * cell + cell / 2, css('--pri'), 13);
        gb.forEach((b, j) => { const gt = geno(a, b), [ph, col] = pheno(gt); counts[ph] = (counts[ph] || 0) + 1;
          g.fillStyle = col; g.globalAlpha = 0.55; g.fillRect(ox + j * cell + 1, oy + i * cell + 1, cell - 2, cell - 2); g.globalAlpha = 1;
          text(g, gt, ox + j * cell + cell / 2, oy + i * cell + cell / 2, css('--text'), cell > 40 ? 13 : 10); }); });
      const tot = ga.length * gb.length;
      return `Phenotypes: ${Object.entries(counts).map(([k, c]) => `<b>${k}</b> ${c}/${tot}`).join(' · ')}${inc ? ' — 1 : 2 : 1, phenotype ratio = genotype ratio' : ''}`;
    },
  }));

  def('bloodgroup', { s: 'bio', title: 'ABO blood groups', icon: '🩸', desc: 'Multiple alleles and co-dominance.' }, (root, t) => frame(root, t, {
    h: 200, controls: [{ k: 'm', label: 'Mother', opts: [['AA', 'IᴬIᴬ'], ['AO', 'Iᴬi'], ['BB', 'IᴮIᴮ'], ['BO', 'Iᴮi'], ['AB', 'IᴬIᴮ'], ['OO', 'ii']], v: 'AO' },
      { k: 'f', label: 'Father', opts: [['AA', 'IᴬIᴬ'], ['AO', 'Iᴬi'], ['BB', 'IᴮIᴮ'], ['BO', 'Iᴮi'], ['AB', 'IᴬIᴮ'], ['OO', 'ii']], v: 'BO' }],
    draw(g, W, H, v) {
      const grp = (a, b) => { const s = [a, b].sort().join(''); return s.includes('A') && s.includes('B') ? 'AB' : s.includes('A') ? 'A' : s.includes('B') ? 'B' : 'O'; };
      const cnt = {}; v.m.split('').forEach((a) => v.f.split('').forEach((b) => { const k = grp(a, b); cnt[k] = (cnt[k] || 0) + 1; }));
      const cols = { A: '#EF4444', B: '#3B82F6', AB: '#8B5CF6', O: '#9CA3AF' }; let x = 30;
      Object.entries(cnt).forEach(([k, c]) => { const w = (W - 60) * c / 4; g.fillStyle = cols[k]; g.fillRect(x, 60, w - 4, 60); text(g, `${k}: ${c * 25}%`, x + w / 2 - 2, 90, '#fff', 14); x += w; });
      return `Children: ${Object.entries(cnt).map(([k, c]) => `<b>${k}</b> ${c * 25}%`).join(' · ')}. Iᴬ and Iᴮ are <b>co-dominant</b>; both dominate i. Three alleles = <b>multiple alleles</b>.`;
    },
  }));

  def('dna', { s: 'bio', title: 'DNA → RNA → protein', icon: '🧬', desc: 'Tap a base to mutate it and see what changes.' }, (root, touched) => {
    const CODE = { UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu', CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu', AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', AUG: 'Met', GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
      UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser', CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro', ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr', GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
      UAU: 'Tyr', UAC: 'Tyr', UAA: 'STOP', UAG: 'STOP', CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln', AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys', GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
      UGU: 'Cys', UGC: 'Cys', UGA: 'STOP', UGG: 'Trp', CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg', AGU: 'Ser', AGC: 'Ser', AGA: 'Arg', AGG: 'Arg', GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly' };
    const comp = { A: 'T', T: 'A', G: 'C', C: 'G' };
    const orig = 'ATGGAGCTTTGGAAATAA'.split(''); let seq = orig.slice(), first = true;
    const prot = (s) => { const out = []; for (let i = 0; i + 2 < s.length; i += 3) { const aa = CODE[s.slice(i, i + 3).join('').replace(/T/g, 'U')]; out.push(aa); if (aa === 'STOP') break; } return out; };
    function render() {
      const p0 = prot(orig), p1 = prot(seq), diff = seq.findIndex((b, i) => b !== orig[i]);
      let verdict = 'Original gene. Tap any coding-strand base to mutate it.';
      if (diff >= 0) {
        const ci = Math.floor(diff / 3);
        verdict = p1[ci] === p0[ci] ? '<b>Silent mutation</b>: codon changed but the amino acid is the same (the code is degenerate).'
          : p1[ci] === 'STOP' ? '<b>Nonsense mutation</b>: a premature STOP codon cuts the protein short.' : `<b>Missense mutation</b>: ${p0[ci]} → ${p1[ci]} (like sickle-cell anaemia, Glu → Val).`;
      }
      const row = (lbl, arr, cls) => `<div class="dna-row"><span>${lbl}</span>${arr.map((b, i) => `<button class="base ${cls} b${b} ${i % 3 === 2 ? 'gapr' : ''} ${seq[i] !== orig[i] ? 'mut' : ''}" data-i="${i}">${b}</button>`).join('')}</div>`;
      root.innerHTML = `<div class="lab"><div class="dna">
        ${row("Coding 5'→3'", seq, 'tap')}${row("Template 3'→5'", seq.map((b) => comp[b]), '')}${row("mRNA 5'→3'", seq.map((b) => b === 'T' ? 'U' : b), 'rna')}
        <div class="dna-row"><span>Protein</span>${p1.map((a) => `<b class="aa ${a === 'STOP' ? 'stop' : ''}">${a}</b>`).join('')}</div></div>
        <div class="lab-read">${verdict}</div><div class="lab-ctrl"><button class="btn" data-reset style="width:100%">Reset gene</button></div></div>`;
      root.querySelectorAll('.base.tap').forEach((b) => b.onclick = () => { const i = +b.dataset.i, order = ['A', 'T', 'G', 'C']; seq[i] = order[(order.indexOf(seq[i]) + 1) % 4]; if (first) { first = false; touched && touched(); } render(); });
      root.querySelector('[data-reset]').onclick = () => { seq = orig.slice(); render(); };
    }
    render();
  });

  def('replication', { s: 'bio', title: 'Semi-conservative replication', icon: '🧫', desc: 'Meselson–Stahl: heavy ¹⁵N and light ¹⁴N DNA.' }, (root, t) => frame(root, t, {
    h: 180, controls: [{ k: 'g', label: 'Generations in ¹⁴N', min: 0, max: 4, v: 1 }],
    draw(g, W, H, v) {
      const n = Math.pow(2, v.g), heavy = v.g === 0 ? 1 : 0, hybrid = v.g === 0 ? 0 : 2, light = Math.max(0, n - 2) * (v.g ? 1 : 0);
      const band = (y, frac, label) => { if (!frac) return; g.fillStyle = css('--pri'); g.globalAlpha = 0.25 + 0.75 * frac; g.fillRect(W / 2 - 60, y, 120, 10); g.globalAlpha = 1; text(g, `${label} ${Math.round(frac * 100)}%`, W / 2 + 70, y + 5, css('--muted'), 12, 'left'); };
      g.strokeStyle = css('--line-d'); g.strokeRect(W / 2 - 70, 15, 140, H - 30); text(g, 'CsCl tube', W / 2 - 75, 25, css('--muted'), 10, 'right');
      const tot = v.g === 0 ? 1 : n;
      band(H * 0.25, light / tot, 'light ¹⁴N'); band(H * 0.5, hybrid / tot, 'hybrid'); band(H * 0.75, heavy / tot, 'heavy ¹⁵N');
      return v.g === 0 ? 'Start: all DNA heavy (¹⁵N/¹⁵N).' : `After ${v.g} generation${v.g > 1 ? 's' : ''}: ${n} molecules — <b>2 hybrid</b>${n > 2 ? ` + <b>${n - 2} light</b>` : ''}. Each new DNA keeps one old strand: <b>semi-conservative</b>.`;
    },
  }));

  def('lacoperon', { s: 'bio', title: 'lac operon', icon: '🔀', desc: 'Lactose switches the genes on.' }, (root, t) => frame(root, t, {
    h: 170, controls: [{ k: 'lac', label: 'Lactose present?', opts: [[0, 'No'], [1, 'Yes']], v: 0 }],
    draw(g, W, H, v) {
      const y = 70, segs = [['i', 50, '#9CA3AF'], ['p', 30, '#FBC02D'], ['o', 30, '#EF4444'], ['z', 55, '#3B82F6'], ['y', 45, '#3B82F6'], ['a', 45, '#3B82F6']];
      let x = 14; segs.forEach(([l, w, c]) => { g.fillStyle = c; g.fillRect(x, y, w - 3, 24); text(g, l, x + w / 2, y + 12, '#fff', 13); x += w; });
      const ox = 14 + 50 + 30 + 15;
      if (!v.lac) { g.fillStyle = '#8B5CF6'; g.beginPath(); g.arc(ox, y - 14, 14, 0, 7); g.fill(); text(g, 'R', ox, y - 14, '#fff', 12); text(g, 'repressor bound to operator — RNA polymerase blocked', W / 2, y + 50, css('--muted'), 11); }
      else { g.fillStyle = '#8B5CF6'; g.beginPath(); g.arc(ox - 30, y - 34, 14, 0, 7); g.fill(); text(g, 'R+lac', ox - 30, y - 34, '#fff', 9);
        arrow(g, ox + 20, y + 40, x - 20, y + 40, '#2BB673', 3); text(g, 'transcription of z, y, a → β-galactosidase, permease, transacetylase', W / 2, y + 60, '#2BB673', 10); }
      return v.lac ? '<b>ON</b>: lactose (inducer) binds the repressor, which falls off the operator → structural genes are transcribed.' : '<b>OFF</b>: repressor (from gene i) sits on the operator → no transcription. Negative regulation.';
    },
  }));

  def('hardy', { s: 'bio', title: 'Hardy–Weinberg equilibrium', icon: '⚖️', desc: 'p² + 2pq + q² = 1.' }, (root, t) => frame(root, t, {
    h: 180, controls: [{ k: 'p', label: 'Allele frequency p (A)', min: 0, max: 1, step: 0.05, v: 0.6 }],
    draw(g, W, H, v) {
      const p = v.p, q = 1 - p, f = [[p * p, 'AA', '#2BB673'], [2 * p * q, 'Aa', '#FFB020'], [q * q, 'aa', '#EF4444']];
      f.forEach(([x, l, c], i) => { const bw = (W - 80) / 3, bh = (H - 50) * x; g.fillStyle = c; g.fillRect(40 + i * (bw + 10), H - 30 - bh, bw - 10, bh); text(g, `${l} ${(x * 100).toFixed(0)}%`, 40 + i * (bw + 10) + bw / 2 - 5, H - 14, css('--text'), 12); });
      return `p = ${p.toFixed(2)}, q = ${q.toFixed(2)} → p² = <b>${(p * p).toFixed(3)}</b>, 2pq = <b>${(2 * p * q).toFixed(3)}</b>, q² = <b>${(q * q).toFixed(3)}</b>. Stays constant unless mutation, migration (gene flow), drift, non-random mating or selection act.`;
    },
  }));

  def('selection', { s: 'bio', title: 'Natural selection types', icon: '🦋', desc: 'Stabilising, directional, disruptive.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'm', label: 'Selection', opts: [['s', 'Stabilising'], ['d', 'Directional'], ['r', 'Disruptive']], v: 's' }, { k: 'gens', label: 'Generations', min: 0, max: 10, v: 5 }],
    draw(g, W, H, v) {
      const { X, Y } = plot(g, W, H, [-4, 4], [0, 1.1], 'trait value', 'population');
      const base = (x) => Math.exp(-x * x / 2), k = v.gens / 10;
      const after = { s: (x) => Math.exp(-x * x / (2 * (1 - 0.6 * k))) , d: (x) => Math.exp(-Math.pow(x - 1.8 * k, 2) / 2), r: (x) => (1 - k) * base(x) + k * 0.9 * (Math.exp(-Math.pow(x - 1.8, 2) / 1) + Math.exp(-Math.pow(x + 1.8, 2) / 1)) }[v.m];
      curve(g, base, -4, 4, X, Y, css('--line-d'), 2, [4, 4]); curve(g, after, -4, 4, X, Y, css('--pri'), 3);
      return { s: 'Stabilising: average individuals favoured; variation shrinks (e.g. human birth weight).', d: 'Directional: one extreme favoured; the average shifts (e.g. industrial melanism in peppered moths).', r: 'Disruptive: both extremes favoured; population may split into two peaks.' }[v.m];
    },
  }));

  def('menstrual', { s: 'bio', title: 'Menstrual cycle hormones', icon: '📅', desc: 'Slide through the 28-day cycle.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'd', label: 'Day of cycle', min: 1, max: 28, v: 14 }],
    draw(g, W, H, v) {
      const gs = (x, m, s, a) => a * Math.exp(-Math.pow(x - m, 2) / (2 * s * s));
      const LH = (x) => 0.12 + gs(x, 14, 0.9, 0.9), FSH = (x) => 0.2 + gs(x, 3, 2.5, 0.2) + gs(x, 14, 1, 0.35);
      const E = (x) => 0.1 + gs(x, 12.5, 2.2, 0.75) + gs(x, 21, 2.8, 0.35), Pg = (x) => 0.05 + gs(x, 21, 3.2, 0.85);
      const { X, Y } = plot(g, W, H, [1, 28], [0, 1.1], 'day', 'level');
      [[LH, '#EF4444', 'LH'], [FSH, '#3B82F6', 'FSH'], [E, '#2BB673', 'Estrogen'], [Pg, '#8B5CF6', 'Progesterone']].forEach(([f, c, l], i) => { curve(g, f, 1, 28, X, Y, c, 2.2); text(g, l, W - 12, 14 + i * 13, c, 10, 'right'); });
      g.strokeStyle = css('--text'); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(v.d), Y(0)); g.lineTo(X(v.d), Y(1.1)); g.stroke(); g.setLineDash([]);
      const ph = v.d <= 5 ? '<b>Menstrual phase</b> (days 1–5): endometrium breaks down and is shed.' : v.d < 14 ? '<b>Follicular phase</b>: FSH grows the follicle; estrogen rebuilds the endometrium.'
        : v.d === 14 ? '<b>Ovulation</b> (≈ day 14): the LH surge releases the ovum.' : '<b>Luteal phase</b>: corpus luteum secretes progesterone to keep the endometrium ready for implantation. No fertilisation → it degenerates → next cycle.';
      return `Day ${v.d}: ${ph}`;
    },
  }));

  def('immunity', { s: 'bio', title: 'Primary vs secondary immune response', icon: '💉', desc: 'Why vaccines work: memory cells.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'd2', label: 'Second exposure on day', min: 20, max: 50, v: 30 }],
    draw(g, W, H, v) {
      const resp = (x, d0, lag, a, w) => x < d0 + lag ? 0 : a * ((x - d0 - lag) / w) * Math.exp(1 - (x - d0 - lag) / w);
      const f = (x) => resp(x, 0, 5, 0.25, 6) + resp(x, v.d2, 2, 1, 4);
      const { X, Y } = plot(g, W, H, [0, 70], [0, 1.1], 'days', 'antibody level');
      curve(g, f, 0, 70, X, Y, css('--pri'), 3);
      [0, v.d2].forEach((d, i) => { arrow(g, X(d), Y(1.05), X(d), Y(0.85), '#EF4444', 2); text(g, i ? '2nd' : '1st', X(d) + 4, Y(1.05), '#EF4444', 10, 'left'); });
      return 'Primary response: slow and weak. Secondary (anamnestic) response: <b>faster and much stronger</b> thanks to memory B and T cells. Vaccines give the first exposure safely.';
    },
  }));

  def('pcr', { s: 'bio', title: 'PCR amplification', icon: '🔥', desc: 'Each cycle doubles the DNA.' }, (root, t) => frame(root, t, {
    h: 190, controls: [{ k: 'n', label: 'Cycles', min: 0, max: 30, v: 10 }],
    draw(g, W, H, v) {
      const { X, Y } = plot(g, W, H, [0, 30], [0, 9.5], 'cycles', 'log₁₀ copies');
      curve(g, (x) => x * Math.log10(2), 0, 30, X, Y, css('--pri'), 3);
      g.fillStyle = '#FFB020'; g.beginPath(); g.arc(X(v.n), Y(v.n * Math.log10(2)), 6, 0, 7); g.fill();
      const steps = [['Denaturation', '94 °C', 'strands separate'], ['Annealing', '≈55 °C', 'primers bind'], ['Extension', '72 °C', 'Taq polymerase copies']];
      steps.forEach((s, i) => text(g, `${i + 1}. ${s[0]} ${s[1]}`, X(0.5), 16 + i * 14, css('--muted'), 10, 'left'));
      return `After <b>${v.n}</b> cycles: 2<sup>${v.n}</sup> = <b>${sci(Math.pow(2, v.n))}</b> copies from one DNA molecule. Taq polymerase (from <i>Thermus aquaticus</i>) survives the heat.`;
    },
  }));

  def('ecori', { s: 'bio', title: 'Restriction enzyme EcoRI', icon: '✂️', desc: 'Cuts at GAATTC, leaving sticky ends.' }, (root, touched) => {
    let cut = false;
    function render() {
      const top = 'TACGAATTCGGA', bot = 'ATGCTTAAGCCT';
      const strand = (s, i0) => s.split('').map((b, i) => `<b class="base b${b} ${i >= 3 && i <= 8 ? 'site' : ''}">${b}</b>`).join('');
      root.innerHTML = `<div class="lab"><div class="dna" style="font-family:monospace">
        ${cut ? `<div class="dna-row"><span>5'</span>${strand('TACG', 0)}<i style="width:40px"></i>${'AATTCGGA'.split('').map((b, i) => `<b class="base b${b} ${i < 5 ? 'site' : ''}">${b}</b>`).join('')}</div>
        <div class="dna-row"><span>3'</span>${'ATGCTTAA'.split('').map((b, i) => `<b class="base b${b} ${i > 3 ? 'site' : ''}">${b}</b>`).join('')}<i style="width:40px"></i>${strand('GCCT', 0)}</div>`
        : `<div class="dna-row"><span>5'</span>${strand(top)}</div><div class="dna-row"><span>3'</span>${strand(bot)}</div>`}</div>
        <div class="lab-read">${cut ? 'EcoRI cut between G and A on both strands, leaving single-stranded <b>sticky ends</b> (AATT overhangs). Vector DNA cut with the same enzyme has matching ends, so DNA ligase can join them → recombinant DNA.' : 'Recognition site <b>GAATTC</b> is a <b>palindrome</b>: it reads the same 5′→3′ on both strands.'}</div>
        <div class="lab-ctrl"><button class="btn primary" style="width:100%" data-cut>${cut ? 'Undo' : '✂️ Cut with EcoRI'}</button></div></div>`;
      root.querySelector('[data-cut]').onclick = () => { cut = !cut; touched && touched(); render(); };
    }
    render();
  });

  def('population', { s: 'bio', title: 'Population growth', icon: '📈', desc: 'Exponential (J) vs logistic (S) growth.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'r', label: 'Intrinsic rate r', min: 0.1, max: 1, step: 0.05, v: 0.4 }, { k: 'K', label: 'Carrying capacity K', min: 200, max: 1000, step: 50, v: 600 }],
    draw(g, W, H, v) {
      const N0 = 10, exp = (x) => N0 * Math.exp(v.r * x), log = (x) => v.K / (1 + (v.K - N0) / N0 * Math.exp(-v.r * x));
      const { X, Y } = plot(g, W, H, [0, 30], [0, 1100], 'time', 'N');
      curve(g, exp, 0, 30, X, (y) => Y(Math.min(y, 1100)), '#EF4444', 2.5); curve(g, log, 0, 30, X, Y, '#2BB673', 3);
      g.strokeStyle = css('--muted'); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(0), Y(v.K)); g.lineTo(X(30), Y(v.K)); g.stroke(); g.setLineDash([]); text(g, 'K', X(29), Y(v.K) - 8, css('--muted'), 11);
      return '<span style="color:#EF4444">Exponential: dN/dt = rN (J-curve)</span> · <span style="color:#2BB673">Logistic: dN/dt = rN(K − N)/K (S-curve, Verhulst–Pearl)</span>. Real populations have limited resources, so logistic is more realistic.';
    },
  }));

  def('predator', { s: 'bio', title: 'Predator–prey cycles', icon: '🐆', desc: 'Predators keep prey in check, and vice versa.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'a', label: 'Prey birth rate', min: 0.5, max: 1.5, step: 0.1, v: 1 }, { k: 'b', label: 'Predator efficiency', min: 0.5, max: 1.5, step: 0.1, v: 1 }],
    draw(g, W, H, v) {
      let x = 2, y = 1; const ptsX = [], ptsY = [], dt = 0.02, T = 30;
      for (let s = 0; s <= T / dt; s++) { ptsX.push(x); ptsY.push(y); const dx = v.a * x - 0.6 * x * y, dy = 0.3 * v.b * x * y - 0.8 * y; x += dx * dt; y += dy * dt; }
      const { X, Y } = plot(g, W, H, [0, T], [0, 8], 'time', 'numbers');
      [[ptsX, '#2BB673', 'prey'], [ptsY, '#EF4444', 'predator']].forEach(([p, c, l], k) => { g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); p.forEach((val, i) => { const xx = X(i * dt), yy = Y(Math.min(8, val)); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }); g.stroke(); text(g, l, W - 12, 14 + k * 13, c, 11, 'right'); });
      return 'Prey rise → predators get more food and rise → prey fall → predators fall… Predation keeps populations in check (e.g. prickly pear in Australia controlled by a moth).';
    },
  }));

  def('pyramid', { s: 'bio', title: 'Energy flow & 10% law', icon: '🔺', desc: 'Only ~10% passes to the next level.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'E', label: 'Energy fixed by producers (NPP)', min: 1000, max: 100000, step: 1000, v: 10000, unit: 'J' }],
    draw(g, W, H, v) {
      const lv = ['Producers', 'Primary consumers', 'Secondary consumers', 'Tertiary consumers'], cols = ['#2BB673', '#FBC02D', '#F97316', '#EF4444'];
      lv.forEach((l, i) => { const e = v.E * Math.pow(0.1, i), w = (W - 40) * (1 - i * 0.22), y = H - 20 - (i + 1) * ((H - 30) / 4);
        g.fillStyle = cols[i]; g.fillRect((W - w) / 2, y, w, (H - 30) / 4 - 4); text(g, `${l}: ${sci(e)} J`, W / 2, y + (H - 30) / 8 - 2, '#1F1D2B', 12); });
      return `Lindeman’s 10% law: each level passes on about 10%; the rest is lost as heat in respiration. That is why food chains rarely exceed 4–5 levels. A pyramid of energy is <b>always upright</b>.`;
    },
  }));

  def('species', { s: 'bio', title: 'Species–area relationship', icon: '🌳', desc: 'log S = log C + Z log A.' }, (root, t) => frame(root, t, {
    controls: [{ k: 'Z', label: 'Slope Z', min: 0.1, max: 1.2, step: 0.05, v: 0.2 }],
    draw(g, W, H, v) {
      const { X, Y } = plot(g, W, H, [0, 4], [0, 4], 'log area', 'log species');
      curve(g, (x) => 0.5 + v.Z * x, 0, 4, X, Y, css('--pri'), 3);
      return `Humboldt: species richness rises with area. Z = <b>${v.Z}</b>. Typically 0.1–0.2 for smaller regions; 0.6–1.2 when comparing whole continents.`;
    },
  }));

  window.SciLabs = { LABS, sci, wl2rgb };
})();
