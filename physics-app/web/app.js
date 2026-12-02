/* PhyQuest 12 — app logic. Plain JS, works offline inside an Android WebView or any browser. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const MAX_HEARTS = 5, HEART_MS = 20 * 60 * 1000;

  /* ---------------- mascot: "Ion", an original atom character ---------------- */
  function mascot(mood = 'happy') {
    const mouth = mood === 'sad' ? '<path d="M41 64 q9 -7 18 0" stroke="#3a2600" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
      : mood === 'wow' ? '<ellipse cx="50" cy="64" rx="6" ry="7" fill="#3a2600"/><ellipse cx="50" cy="67" rx="3.5" ry="3" fill="#FF7A7A"/>'
      : '<path d="M39 60 q11 11 22 0" stroke="#3a2600" stroke-width="3.5" fill="#fff" stroke-linecap="round" stroke-linejoin="round"/>';
    const brows = mood === 'sad' ? '<path d="M33 40 l10 4 M67 40 l-10 4" stroke="#3a2600" stroke-width="3" stroke-linecap="round"/>' : '';
    const arms = mood === 'cheer'
      ? '<path d="M22 58 L8 38" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/><path d="M78 58 L92 38" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/>'
      : '<path d="M22 62 L12 74" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/><path d="M78 62 L88 74" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/>';
    return `<svg class="m" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="55" rx="46" ry="15" fill="none" stroke="#7C6EF0" stroke-width="4" transform="rotate(-18 50 55)" opacity=".85"/>
      ${arms}
      <circle cx="50" cy="55" r="29" fill="#FFB020"/><circle cx="50" cy="55" r="29" fill="none" stroke="#E89A00" stroke-width="3"/>
      <path d="M50 26 L44 14 L52 17 L49 5" stroke="#FFB020" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="40" cy="50" r="7.5" fill="#fff"/><circle cx="60" cy="50" r="7.5" fill="#fff"/>
      <circle cx="41.5" cy="51" r="4" fill="#1F1D2B"/><circle cx="61.5" cy="51" r="4" fill="#1F1D2B"/>
      <circle cx="43" cy="49.5" r="1.4" fill="#fff"/><circle cx="63" cy="49.5" r="1.4" fill="#fff"/>
      ${brows}${mouth}
      <circle cx="32" cy="61" r="4" fill="#FF8A65" opacity=".5"/><circle cx="68" cy="61" r="4" fill="#FF8A65" opacity=".5"/>
      <circle cx="93" cy="41" r="5" fill="#2BB673"/><circle cx="7" cy="69" r="5" fill="#EF4444"/>
    </svg>`;
  }

  /* ---------------- persistent state ---------------- */
  const DEFAULT = { xp: 0, streak: 0, lastDay: '', hearts: MAX_HEARTS, heartTs: 0, done: {}, tests: {}, mistakes: [], daily: {},
    sound: true, goal: 30, answered: 0, correct: 0, theme: 'auto', seenIntro: false };
  let S;
  function load() {
    let raw = '';
    try { raw = window.AndroidStore ? window.AndroidStore.load() : localStorage.getItem('phyquest'); } catch (e) { raw = ''; }
    try { S = Object.assign({}, DEFAULT, raw ? JSON.parse(raw) : {}); } catch (e) { S = Object.assign({}, DEFAULT); }
  }
  function save() {
    const j = JSON.stringify(S);
    try { if (window.AndroidStore) window.AndroidStore.save(j); else localStorage.setItem('phyquest', j); } catch (e) { /* storage unavailable */ }
  }
  function refillHearts() {
    if (S.hearts >= MAX_HEARTS) { S.heartTs = 0; return; }
    if (!S.heartTs) S.heartTs = Date.now();
    const gained = Math.floor((Date.now() - S.heartTs) / HEART_MS);
    if (gained > 0) {
      S.hearts = Math.min(MAX_HEARTS, S.hearts + gained);
      S.heartTs = S.hearts >= MAX_HEARTS ? 0 : S.heartTs + gained * HEART_MS;
    }
  }
  function checkStreak() {
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (S.lastDay && S.lastDay !== dayKey() && S.lastDay !== dayKey(y)) S.streak = 0;
  }
  function addXP(n) {
    const today = dayKey();
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (S.lastDay !== today) { S.streak = S.lastDay === dayKey(y) ? S.streak + 1 : 1; S.lastDay = today; }
    S.xp += n; S.daily[today] = (S.daily[today] || 0) + n;
    const keys = Object.keys(S.daily).sort(); while (keys.length > 60) delete S.daily[keys.shift()];
  }
  const applyTheme = () => { if (S.theme === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', S.theme); };

  /* ---------------- sound & haptics ---------------- */
  let actx;
  function tone(freqs, dur = 0.12, type = 'sine', gap = 0.09) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * gap;
        o.type = type; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.start(t); o.stop(t + dur + 0.02);
      });
    } catch (e) { /* audio unavailable */ }
  }
  const sfx = {
    right: () => tone([660, 880], 0.15),
    wrong: () => { tone([220, 180], 0.18, 'square', 0.1); try { navigator.vibrate && navigator.vibrate(120); } catch (e) {} },
    tap: () => tone([520], 0.05, 'triangle'),
    done: () => tone([523, 659, 784, 1047], 0.18, 'triangle', 0.11),
  };

  /* ---------------- helpers over content ---------------- */
  const TOTAL_LESSONS = CHAPTERS.reduce((n, c) => n + c.lessons.length, 0);
  const isDone = (c, l) => S.done[`${c}-${l}`] != null;
  const unlocked = (c, l) => l === 0 || isDone(c, l - 1);
  const testUnlocked = (c) => CHAPTERS[c].lessons.every((_, l) => isDone(c, l));
  const doneCount = (c) => CHAPTERS[c].lessons.filter((_, l) => isDone(c, l)).length + (S.tests[c] >= 0.7 ? 1 : 0);
  function instantiate(q, ref) {
    const base = q.t === 'gen' ? Object.assign(q.fn(), { gen: Object.keys(GEN).find((k) => GEN[k] === q.fn) }) : Object.assign({}, q);
    base.ref = ref;
    if (base.t === 'mcq') {
      const order = shuffle(base.o.map((_, i) => i));
      base.o = order.map((i) => q.o[i]); base.a = order.indexOf(q.a);
    }
    return base;
  }

  /* ---------------- UI chrome ---------------- */
  function renderStats() {
    refillHearts(); checkStreak();
    $('#st-streak b').textContent = S.streak;
    $('#st-streak').classList.toggle('dim', S.lastDay !== dayKey());
    $('#st-xp b').textContent = S.xp;
    $('#st-hearts b').textContent = S.hearts;
    $('.mini-mascot').innerHTML = mascot();
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }
  function modal(html, onReady) {
    $('#modal-card').innerHTML = html; $('#modal').hidden = false;
    if (onReady) onReady($('#modal-card'));
  }
  const closeModal = () => { $('#modal').hidden = true; };
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

  /* ---------------- tabs ---------------- */
  let tab = 'learn';
  document.querySelectorAll('#tabbar button').forEach((b) => b.addEventListener('click', () => { sfx.tap(); show(b.dataset.tab); }));
  function show(t) {
    tab = t;
    document.querySelectorAll('#tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === t));
    renderStats();
    ({ learn: renderLearn, practice: renderPractice, formulas: renderFormulas, profile: renderProfile })[t]();
  }

  /* ---------------- LEARN: the path ---------------- */
  const OFFS = [0, 52, 78, 52, 0, -52, -78, -52];
  function renderLearn() {
    const v = $('#view');
    const today = S.daily[dayKey()] || 0;
    let firstCurrent = null;
    let html = `<div class="hero">${mascot(today >= S.goal ? 'cheer' : 'happy')}<div style="flex:1">
      <p><b>${today >= S.goal ? 'Daily goal complete! 🎉' : `Daily goal: ${today}/${S.goal} XP`}</b></p>
      <div class="goal"><i style="width:${Math.min(100, today / S.goal * 100)}%"></i></div>
      <p style="margin-top:6px">${S.streak ? `🔥 ${S.streak}-day streak — keep it alive!` : 'Finish a lesson today to start a streak.'}</p></div></div>`;
    CHAPTERS.forEach((ch, c) => {
      const total = ch.lessons.length + 1, dc = doneCount(c);
      html += `<section class="unit" style="--c:${ch.color}">
        <div class="unit-head" style="background:${ch.color}"><div style="flex:1;min-width:0"><small>Chapter ${c + 1} · ${dc}/${total}</small><h2>${ch.icon} ${esc(ch.title)}</h2>
        <div class="unit-prog"><i style="width:${dc / total * 100}%"></i></div></div>
        <button class="notes" data-notes="${c}">📘 Notes</button></div><div class="path">`;
      const nodes = ch.lessons.map((ls, l) => ({ l, title: ls.title })).concat([{ l: 'T', title: 'Chapter test' }]);
      nodes.forEach((n, i) => {
        const isT = n.l === 'T';
        const done = isT ? S.tests[c] >= 0.7 : isDone(c, n.l);
        const open = isT ? testUnlocked(c) : unlocked(c, n.l);
        const current = open && !done && !nodes.slice(0, i).some((m) => !(m.l === 'T' ? S.tests[c] >= 0.7 : isDone(c, m.l)));
        const stars = !isT && done ? '⭐'.repeat(S.done[`${c}-${n.l}`]) : '';
        const icon = isT ? '🏆' : done ? '✔' : open ? ['⭐', '📖', '⚡', '🧪'][i % 4] : '🔒';
        const bub = current && firstCurrent === null;
        if (bub) firstCurrent = `${c}-${n.l}`;
        html += `<div class="node-wrap" style="transform:translateX(${OFFS[(i + c * 3) % OFFS.length]}px)">
          ${bub ? `<div class="bubble">${S.xp ? 'CONTINUE' : 'START'}</div>` : ''}
          <button class="node ${open ? '' : 'locked'} ${done ? 'done' : ''} ${current ? 'current' : ''}" data-c="${c}" data-l="${n.l}" id="node-${c}-${n.l}" aria-label="${esc(n.title)}">${icon}${stars ? `<span class="stars">${stars}</span>` : ''}</button></div>`;
      });
      html += '</div></section>';
    });
    v.innerHTML = html;
    v.querySelectorAll('.node').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); sfx.tap(); nodePopover(b); }));
    v.querySelectorAll('[data-notes]').forEach((b) => b.addEventListener('click', () => notesModal(+b.dataset.notes)));
    v.onclick = () => closePop();
    if (firstCurrent && !renderLearn.scrolled) {
      renderLearn.scrolled = true;
      const el = $(`#node-${firstCurrent}`);
      if (el && firstCurrent !== '0-0') setTimeout(() => el.scrollIntoView({ block: 'center' }), 50);
    }
    if (!S.seenIntro) introModal();
  }
  function closePop() { document.querySelectorAll('.pop').forEach((p) => { p.parentElement.style.zIndex = ''; p.remove(); }); }
  function nodePopover(btn) {
    const was = btn.parentElement.querySelector('.pop'); closePop(); if (was) return;
    const c = +btn.dataset.c, l = btn.dataset.l === 'T' ? 'T' : +btn.dataset.l, ch = CHAPTERS[c];
    const pop = document.createElement('div');
    const locked = btn.classList.contains('locked');
    pop.className = 'pop' + (locked ? ' locked' : '');
    pop.style.setProperty('--c', ch.color);
    const off = parseFloat(btn.parentElement.style.transform.replace(/[^-\d.]/g, '')) || 0;
    pop.style.marginLeft = `${-off}px`; pop.style.setProperty('--ax', `${off}px`);
    btn.parentElement.style.zIndex = 4;
    if (l === 'T') {
      pop.innerHTML = locked ? `<h3>🏆 Chapter test</h3><p>Finish all lessons in this chapter to unlock the test.</p>`
        : `<h3>🏆 Chapter test</h3><p>10 mixed questions incl. fresh numericals. Score 70% to earn the trophy.${S.tests[c] != null ? ` Best: ${Math.round(S.tests[c] * 100)}%` : ''}</p>
           <div class="row"><button class="btn" data-go>Start +20 XP</button></div>`;
    } else {
      const ls = ch.lessons[l];
      pop.innerHTML = locked ? `<h3>${esc(ls.title)}</h3><p>Complete the previous lesson to unlock this one.</p>`
        : `<h3>${esc(ls.title)}</h3><p>Lesson ${l + 1} of ${ch.lessons.length}${isDone(c, l) ? ' · ' + '⭐'.repeat(S.done[`${c}-${l}`]) : ''}</p>
           <div class="row"><button class="btn alt" data-read>Read</button><button class="btn" data-go>${isDone(c, l) ? 'Practise +5 XP' : 'Start +10 XP'}</button></div>`;
    }
    pop.addEventListener('click', (e) => e.stopPropagation());
    btn.parentElement.appendChild(pop);
    const go = pop.querySelector('[data-go]');
    if (go) go.addEventListener('click', () => { closePop(); l === 'T' ? startTest(c) : startLesson(c, l); });
    const rd = pop.querySelector('[data-read]');
    if (rd) rd.addEventListener('click', () => { closePop(); readModal(c, l); });
    setTimeout(() => pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);
  }
  function readModal(c, l) {
    const ls = CHAPTERS[c].lessons[l];
    modal(`<h2>${CHAPTERS[c].icon} ${esc(ls.title)}</h2><div class="learn-card" style="margin-top:10px">${ls.learn}</div>
      <button class="btn primary big" data-x>Got it</button>`, (m) => m.querySelector('[data-x]').onclick = closeModal);
  }
  function notesModal(c) {
    const ch = CHAPTERS[c];
    modal(`<h2>${ch.icon} ${esc(ch.title)}</h2><p class="muted">Key formulas</p>
      <ul style="padding:0;list-style:none;margin:8px 0">${ch.formulas.map((f) => `<li class="formula" style="font-size:16px;text-align:left">${esc(f)}</li>`).join('')}</ul>
      <button class="btn primary big" data-x>Close</button>`, (m) => m.querySelector('[data-x]').onclick = closeModal);
  }
  function introModal() {
    modal(`<div class="center">${mascot('cheer')}<h2>Hi, I’m Ion!</h2>
      <p class="muted">I’ll help you master Class 12 Physics, one bite-sized lesson at a time.</p></div>
      <div class="card" style="margin-top:12px">⚡ Earn <b>XP</b> for every lesson<br>🔥 Learn daily to build a <b>streak</b><br>❤️ Wrong answers cost a <b>heart</b> — they refill over time or through practice<br>📘 Every chapter has a <b>formula sheet</b></div>
      <button class="btn primary big" data-x>Let’s go!</button>`, (m) => m.querySelector('[data-x]').onclick = () => { S.seenIntro = true; save(); closeModal(); });
  }

  /* ---------------- PRACTICE ---------------- */
  function renderPractice() {
    const started = CHAPTERS.map((_, c) => c).filter((c) => isDone(c, 0));
    const nm = S.mistakes.length;
    $('#view').innerHTML = `<div class="h1">Practice</div>
      <p class="muted" style="margin-top:-8px">Practice doesn’t use hearts — and finishing a session earns one back.</p>
      <button class="card prac" id="p-mist" ${nm ? '' : 'disabled'}><div class="pi" style="background:var(--bad-l)">🩹</div><div><h3>Fix my mistakes</h3><p>${nm ? `${nm} question${nm > 1 ? 's' : ''} to review` : 'No mistakes saved yet — nice!'}</p></div></button>
      <button class="card prac" id="p-num"><div class="pi" style="background:var(--pri-l)">🧮</div><div><h3>Numericals drill</h3><p>8 fresh problems with random values</p></div></button>
      <button class="card prac" id="p-mix"><div class="pi" style="background:#FFF3D6">🔀</div><div><h3>Mixed revision</h3><p>${started.length ? `10 questions from your ${started.length} started chapter${started.length > 1 ? 's' : ''}` : '10 questions from across the syllabus'}</p></div></button>
      <div class="h1" style="font-size:18px;margin-top:20px">Practise a chapter</div>
      ${CHAPTERS.map((ch, c) => `<button class="card prac" data-pc="${c}"><div class="pi" style="background:${ch.color}22">${ch.icon}</div><div><h3>${esc(ch.title)}</h3><p>${doneCount(c)}/${ch.lessons.length + 1} complete</p></div></button>`).join('')}`;
    $('#p-mist').onclick = () => {
      const qs = S.mistakes.slice(0, 10).map((m) => {
        if (m.gen) return instantiate(G(GEN[m.gen]), m);
        const q = CHAPTERS[m.c] && CHAPTERS[m.c].lessons[m.l] && CHAPTERS[m.c].lessons[m.l].qs[m.i];
        return q ? instantiate(q, m) : null;
      }).filter(Boolean);
      if (!qs.length) { S.mistakes = []; save(); return renderPractice(); }
      runSession({ kind: 'practice', title: 'Fix my mistakes', qs: shuffle(qs), mistakesMode: true });
    };
    $('#p-num').onclick = () => {
      const keys = shuffle(Object.keys(GEN)).slice(0, 8);
      runSession({ kind: 'practice', title: 'Numericals drill', qs: keys.map((k) => instantiate(G(GEN[k]), { gen: k })) });
    };
    $('#p-mix').onclick = () => runSession({ kind: 'practice', title: 'Mixed revision', qs: pool(started.length ? started : CHAPTERS.map((_, c) => c), 10) });
    document.querySelectorAll('[data-pc]').forEach((b) => b.onclick = () => runSession({ kind: 'practice', title: CHAPTERS[+b.dataset.pc].title, qs: pool([+b.dataset.pc], 8) }));
  }
  function pool(chs, n) {
    const all = [];
    chs.forEach((c) => CHAPTERS[c].lessons.forEach((ls, l) => ls.qs.forEach((q, i) => all.push({ q, ref: { c, l, i } }))));
    return shuffle(all).slice(0, n).map((x) => instantiate(x.q, x.ref));
  }

  /* ---------------- FORMULAS ---------------- */
  function renderFormulas() {
    $('#view').innerHTML = `<div class="h1">Formula sheet</div>
      <input class="search" id="fs" placeholder="Search formulas… (e.g. lens, rms, Gauss)" autocomplete="off">
      <div id="fl"></div>`;
    const draw = (term) => {
      const t = term.trim().toLowerCase();
      $('#fl').innerHTML = CHAPTERS.map((ch) => {
        const list = ch.formulas.filter((f) => !t || f.toLowerCase().includes(t) || ch.title.toLowerCase().includes(t));
        if (!list.length) return '';
        return `<details class="fsec" ${t ? 'open' : ''}><summary><span class="dot" style="background:${ch.color}"></span>${ch.icon} ${esc(ch.title)}</summary>
          <ul>${list.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></details>`;
      }).join('') || '<p class="muted center">No formulas match.</p>';
    };
    draw('');
    $('#fs').addEventListener('input', (e) => draw(e.target.value));
  }

  /* ---------------- PROFILE ---------------- */
  function renderProfile() {
    const lessonsDone = Object.keys(S.done).length;
    const trophies = Object.values(S.tests).filter((x) => x >= 0.7).length;
    const acc = S.answered ? Math.round(S.correct / S.answered * 100) : 0;
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const max = Math.max(S.goal, ...days.map((d) => S.daily[dayKey(d)] || 0));
    $('#view').innerHTML = `<div class="hero">${mascot('happy')}<div><div class="h1" style="margin:0">Your progress</div><p>Class 12 Physics · ${Math.round(lessonsDone / TOTAL_LESSONS * 100)}% of lessons complete</p></div></div>
      <div class="grid2">
        <div class="statbox"><span class="si">🔥</span><div><b>${S.streak}</b><span>Day streak</span></div></div>
        <div class="statbox"><span class="si">⚡</span><div><b>${S.xp}</b><span>Total XP</span></div></div>
        <div class="statbox"><span class="si">📗</span><div><b>${lessonsDone}/${TOTAL_LESSONS}</b><span>Lessons</span></div></div>
        <div class="statbox"><span class="si">🏆</span><div><b>${trophies}/${CHAPTERS.length}</b><span>Trophies</span></div></div>
        <div class="statbox"><span class="si">🎯</span><div><b>${acc}%</b><span>Accuracy</span></div></div>
        <div class="statbox"><span class="si">✍️</span><div><b>${S.answered}</b><span>Answers</span></div></div>
      </div>
      <div class="card"><b>This week</b><div class="week">${days.map((d, i) => {
        const x = S.daily[dayKey(d)] || 0;
        return `<div class="${i === 6 ? 'today' : ''}"><span>${x || ''}</span><i style="height:${x / max * 80}%"></i>${'SMTWTFS'[d.getDay()]}</div>`;
      }).join('')}</div></div>
      <div class="card">
        <div class="setrow"><b>Daily goal</b><div class="seg" id="goal">${[10, 20, 30, 50].map((g) => `<button class="${S.goal === g ? 'on' : ''}" data-g="${g}">${g}</button>`).join('')}</div></div>
        <div class="setrow"><b>Sound effects</b><div class="seg"><button id="snd" class="${S.sound ? 'on' : ''}">${S.sound ? 'On' : 'Off'}</button></div></div>
        <div class="setrow"><b>Theme</b><div class="seg" id="thm">${['auto', 'light', 'dark'].map((t) => `<button class="${S.theme === t ? 'on' : ''}" data-t="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
        <div class="setrow"><b>Reset all progress</b><button class="btn bad" id="reset" style="padding:8px 12px;font-size:13px">Reset</button></div>
      </div>
      <p class="muted center" style="font-size:13px">PhyQuest 12 · NCERT Class 12 Physics · works fully offline</p>`;
    document.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { S.goal = +b.dataset.g; save(); renderProfile(); });
    document.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { S.theme = b.dataset.t; applyTheme(); save(); renderProfile(); });
    $('#snd').onclick = () => { S.sound = !S.sound; save(); renderProfile(); };
    $('#reset').onclick = () => modal(`<div class="center">${mascot('sad')}<h2>Reset everything?</h2><p class="muted">XP, streak and all lesson progress will be erased.</p></div>
      <button class="btn bad big" data-y>Yes, reset</button><button class="btn big" data-x>Cancel</button>`, (m) => {
      m.querySelector('[data-x]').onclick = closeModal;
      m.querySelector('[data-y]').onclick = () => { S = Object.assign({}, DEFAULT, { seenIntro: true }); save(); closeModal(); renderLearn.scrolled = false; show('learn'); };
    });
  }

  /* ---------------- LESSON ENGINE ---------------- */
  let sess = null;
  function startLesson(c, l) {
    refillHearts();
    if (S.hearts <= 0) return noHearts(false);
    const ls = CHAPTERS[c].lessons[l];
    const qs = ls.qs.map((q, i) => instantiate(q, q.t === 'gen' ? { c, l, i, gen: Object.keys(GEN).find((k) => GEN[k] === q.fn) } : { c, l, i }));
    const ordered = [qs[0]].concat(shuffle(qs.slice(1)));
    runSession({ kind: 'lesson', c, l, title: ls.title, learn: ls.learn, qs: ordered, review: isDone(c, l) });
  }
  function startTest(c) {
    const qs = pool([c], CHAPTER_GENS[c].length ? 7 : 10);
    CHAPTER_GENS[c].length && shuffle(CHAPTER_GENS[c].concat(CHAPTER_GENS[c])).slice(0, 3).forEach((k) => qs.push(instantiate(G(GEN[k]), { gen: k })));
    runSession({ kind: 'test', c, title: 'Chapter test', qs: shuffle(qs) });
  }

  function runSession(o) {
    sess = Object.assign({ queue: o.qs.slice(), total: o.qs.length, solved: 0, firstTry: 0, wrong: 0, idx: 0, start: Date.now(), state: 'answer', firstSeen: new Set() }, o);
    if (o.learn) sess.queue.unshift({ t: 'learn', html: o.learn });
    $('#lesson').hidden = false;
    document.body.style.overflow = 'hidden';
    nextQ();
  }
  const usesHearts = () => sess.kind === 'lesson';
  function updateTop() {
    $('#ls-progress').style.width = `${sess.solved / sess.total * 100}%`;
    $('#ls-hearts').textContent = usesHearts() ? `❤️ ${S.hearts}` : sess.kind === 'test' ? `${sess.solved}/${sess.total}` : '🎯';
  }
  function setFoot(mode, html) {
    const f = $('#ls-foot'); f.className = 'lesson-foot' + (mode ? ' ' + mode : '');
    $('#ls-fb').innerHTML = html || '';
  }
  function nextQ() {
    updateTop();
    setFoot('');
    const btn = $('#ls-check');
    if (!sess.queue.length) return finish();
    const q = sess.cur = sess.queue.shift();
    sess.state = 'answer'; sess.pick = null;
    btn.className = 'btn primary big'; btn.disabled = true; btn.textContent = 'Check';
    const body = $('#ls-body'); body.scrollTop = 0;
    const retry = sess.firstSeen.has(q) ? '<div class="qtag" style="color:var(--bad)">↻ Previous mistake</div>' : '';
    sess.firstSeen.add(q);
    if (q.t === 'learn') {
      body.innerHTML = `<div class="speech">${mascot('happy')}<div class="say">Quick idea before we start!</div></div>
        <div class="qtag">📖 Learn · ${esc(sess.title)}</div><div class="learn-card">${q.html}</div>`;
      btn.disabled = false; btn.textContent = 'Continue'; sess.state = 'learn';
    } else if (q.t === 'mcq') {
      body.innerHTML = `${retry}<div class="qtag">Select the correct answer</div><p class="qtext">${q.q}</p>
        <div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${o}</span></button>`).join('')}</div>`;
      body.querySelectorAll('.opt').forEach((b) => b.onclick = () => pick(+b.dataset.i, b));
    } else if (q.t === 'tf') {
      body.innerHTML = `${retry}<div class="qtag">True or false?</div><p class="qtext">${q.q}</p>
        <div class="tfrow"><button class="opt" data-v="1">✅ True</button><button class="opt" data-v="0">❌ False</button></div>`;
      body.querySelectorAll('.opt').forEach((b) => b.onclick = () => pick(b.dataset.v === '1', b));
    } else if (q.t === 'num') {
      body.innerHTML = `${retry}<div class="qtag">🧮 Numerical · type your answer</div><p class="qtext">${q.q}</p>
        <div class="numrow"><input id="num" inputmode="decimal" autocomplete="off" placeholder="Answer">${q.unit ? `<span class="unit">${q.unit}</span>` : ''}</div>
        <p class="hint">Answers within ${Math.round(q.tol * 100)}% are accepted. You can write powers of ten as e.g. 2.5e-3.</p>`;
      const inp = $('#num');
      inp.addEventListener('input', () => { sess.pick = inp.value; btn.disabled = !inp.value.trim(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !btn.disabled) btn.click(); });
    } else if (q.t === 'match') {
      const L = shuffle(q.pairs.map((p, i) => ({ s: p[0], i }))), R = shuffle(q.pairs.map((p, i) => ({ s: p[1], i })));
      body.innerHTML = `${retry}<div class="qtag">🔗 Tap the matching pairs</div><p class="qtext">${q.q}</p>
        <div class="match"><div class="col">${L.map((x) => `<button class="tile" data-side="L" data-i="${x.i}">${x.s}</button>`).join('')}</div>
        <div class="col">${R.map((x) => `<button class="tile" data-side="R" data-i="${x.i}">${x.s}</button>`).join('')}</div></div>`;
      let selL = null, selR = null, matched = 0, slips = 0;
      body.querySelectorAll('.tile').forEach((t) => t.onclick = () => {
        if (t.classList.contains('ok')) return;
        sfx.tap();
        body.querySelectorAll(`.tile[data-side="${t.dataset.side}"]`).forEach((x) => x.classList.remove('sel'));
        t.classList.add('sel');
        if (t.dataset.side === 'L') selL = t; else selR = t;
        if (selL && selR) {
          const a = selL, b = selR; selL = selR = null;
          if (a.dataset.i === b.dataset.i) {
            [a, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('ok'); x.disabled = true; });
            tone([600 + matched * 80], 0.1); matched++;
            if (matched === q.pairs.length) { sess.matchSlips = slips; btn.disabled = false; btn.click(); }
          } else {
            slips++; sfx.wrong();
            [a, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 350); });
          }
        }
      });
    }
  }
  function pick(v, el) {
    if (sess.state !== 'answer') return;
    sfx.tap();
    $('#ls-body').querySelectorAll('.opt').forEach((b) => b.classList.remove('sel'));
    el.classList.add('sel'); sess.pick = v; $('#ls-check').disabled = false;
  }
  function parseNum(s) {
    s = String(s).trim().replace(/,/g, '').replace(/\s+/g, '').replace(/[×x*]10\^?/i, 'e').replace(/−/g, '-');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }
  const fmtAns = (q) => q.t === 'mcq' ? q.o[q.a] : q.t === 'tf' ? (q.a ? 'True' : 'False') : `${q.a}${q.unit ? ' ' + q.unit : ''}`;

  $('#ls-check').addEventListener('click', () => {
    if (!sess) return;
    if (sess.state === 'learn') { sfx.tap(); return nextQ(); }
    if (sess.state === 'feedback') return nextQ();
    if (sess.state === 'dead') return noHearts(true);
    if (sess.state !== 'answer') return;
    const q = sess.cur;
    let ok;
    if (q.t === 'mcq') ok = sess.pick === q.a;
    else if (q.t === 'tf') ok = sess.pick === q.a;
    else if (q.t === 'num') {
      const v = parseNum(sess.pick);
      if (isNaN(v)) { toast('Please enter a number, e.g. 12.5 or 3e-4'); return; }
      ok = Math.abs(v - q.a) <= q.tol * Math.abs(q.a) + 1e-12;
    } else if (q.t === 'match') ok = true;
    grade(q, ok);
  });

  const PRAISE = ['Nicely done!', 'Excellent!', 'Correct!', 'Great job!', 'You got it!', 'Brilliant!'];
  function grade(q, ok) {
    sess.state = 'feedback';
    const first = !q._tried; q._tried = true;
    if (sess.kind !== 'test' || first) { S.answered++; if (ok) S.correct++; }
    const body = $('#ls-body');
    body.querySelectorAll('.opt').forEach((b) => {
      b.disabled = true;
      const val = b.dataset.i != null ? +b.dataset.i : b.dataset.v === '1';
      if (val === q.a) b.classList.add('good'); else if (b.classList.contains('sel')) b.classList.add('badsel');
    });
    const inp = $('#num'); if (inp) inp.disabled = true;
    const btn = $('#ls-check');
    if (ok) {
      sfx.right(); sess.solved++; if (first) sess.firstTry++;
      if (sess.mistakesMode) S.mistakes = S.mistakes.filter((m) => !sameRef(m, q.ref));
      setFoot('right', `<h3>✅ ${PRAISE[Math.floor(Math.random() * PRAISE.length)]}</h3>${q.ex ? `<p>${q.ex}</p>` : ''}`);
      btn.className = 'btn ok big';
    } else {
      sfx.wrong(); sess.wrong++;
      if (q.ref && !S.mistakes.some((m) => sameRef(m, q.ref))) { S.mistakes.unshift(q.ref); S.mistakes = S.mistakes.slice(0, 40); }
      if (sess.kind === 'test') sess.solved++;
      else sess.queue.push(q);
      if (usesHearts()) { S.hearts = Math.max(0, S.hearts - 1); if (!S.heartTs) S.heartTs = Date.now(); }
      setFoot('wrong', `<h3>❌ Correct answer:</h3><p><b>${fmtAns(q)}</b>${q.ex ? `<br>${q.ex}` : ''}</p>`);
      btn.className = 'btn bad big';
    }
    btn.textContent = 'Continue'; btn.disabled = false;
    save(); updateTop();
    if (!ok && usesHearts() && S.hearts <= 0) {
      btn.onclick = null;
      sess.state = 'dead';
      setTimeout(() => noHearts(true), 700);
    }
  }
  const sameRef = (a, b) => a && b && (a.gen && b.gen && a.c == null ? a.gen === b.gen : a.c === b.c && a.l === b.l && a.i === b.i);

  function noHearts(inLesson) {
    refillHearts();
    const mins = S.heartTs ? Math.max(1, Math.ceil((HEART_MS - (Date.now() - S.heartTs)) / 60000)) : 0;
    modal(`<div class="center">${mascot('sad')}<h2>Out of hearts!</h2>
      <p class="muted">Next heart in about ${mins} min. Or earn one right now by finishing a practice session.</p></div>
      <button class="btn primary big" data-p>Practice to earn a heart</button><button class="btn big" data-x>${inLesson ? 'End lesson' : 'Close'}</button>`, (m) => {
      m.querySelector('[data-p]').onclick = () => { closeModal(); exitLesson(); show('practice'); };
      m.querySelector('[data-x]').onclick = () => { closeModal(); if (inLesson) exitLesson(); };
    });
  }
  function exitLesson() {
    $('#lesson').hidden = true; document.body.style.overflow = ''; sess = null; save(); show(tab);
  }
  function quitAsk() {
    if (!sess) return;
    modal(`<div class="center">${mascot('sad')}<h2>Wait, don’t go!</h2><p class="muted">You’ll lose your progress in this ${sess.kind === 'lesson' ? 'lesson' : 'session'}.</p></div>
      <button class="btn primary big" data-k>Keep learning</button><button class="btn big" data-q style="color:var(--bad)">End session</button>`, (m) => {
      m.querySelector('[data-k]').onclick = closeModal;
      m.querySelector('[data-q]').onclick = () => { closeModal(); exitLesson(); };
    });
  }
  $('#ls-close').addEventListener('click', quitAsk);

  function finish() {
    const secs = Math.round((Date.now() - sess.start) / 1000);
    const acc = sess.total ? sess.firstTry / sess.total : 1;
    let xp = 0, title = 'Lesson complete!', extra = '';
    if (sess.kind === 'lesson') {
      const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
      xp = sess.review ? 5 : 10 + (acc === 1 ? 5 : 0);
      const key = `${sess.c}-${sess.l}`;
      S.done[key] = Math.max(S.done[key] || 0, stars);
      extra = `<p style="font-size:26px;margin:6px 0">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>`;
      if (acc === 1) extra += '<p class="muted">Perfect lesson! +5 bonus XP</p>';
    } else if (sess.kind === 'test') {
      const pass = acc >= 0.7;
      xp = pass ? 20 : 5;
      S.tests[sess.c] = Math.max(S.tests[sess.c] || 0, acc);
      title = pass ? 'Trophy earned! 🏆' : 'Almost there!';
      extra = `<p class="muted">${pass ? `You scored ${Math.round(acc * 100)}% on ${esc(CHAPTERS[sess.c].title)}.` : `You scored ${Math.round(acc * 100)}%. Score 70% to earn the trophy — review the lessons and try again.`}</p>`;
    } else {
      xp = 5 + Math.round(acc * 5);
      title = 'Practice complete!';
      if (S.hearts < MAX_HEARTS) { S.hearts++; if (S.hearts >= MAX_HEARTS) S.heartTs = 0; extra = '<p class="muted">+1 ❤️ heart restored</p>'; }
    }
    const before = S.daily[dayKey()] || 0;
    addXP(xp);
    const hitGoal = before < S.goal && S.daily[dayKey()] >= S.goal;
    save();
    sfx.done(); confetti();
    $('#ls-progress').style.width = '100%';
    $('#ls-body').innerHTML = `<div class="end">${mascot('cheer')}<h2>${title}</h2>${extra}
      <div class="chips">
        <div class="chip" style="--c:var(--acc-d)"><small>Total XP</small><b>⚡ ${xp}</b></div>
        <div class="chip" style="--c:var(--ok)"><small>Accuracy</small><b>🎯 ${Math.round(acc * 100)}%</b></div>
        <div class="chip" style="--c:var(--pri)"><small>Time</small><b>⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b></div>
      </div>${hitGoal ? `<div class="card">🎉 <b>Daily goal reached!</b> ${S.streak}-day streak 🔥</div>` : ''}</div>`;
    setFoot('');
    const btn = $('#ls-check');
    btn.className = 'btn primary big'; btn.disabled = false; btn.textContent = 'Continue';
    sess.state = 'end';
    btn.onclick = () => { btn.onclick = null; exitLesson(); };
  }

  /* ---------------- confetti ---------------- */
  function confetti() {
    const cv = $('#confetti'), ctx = cv.getContext('2d');
    const W = cv.width = innerWidth, H = cv.height = innerHeight;
    const cols = ['#5B4BDB', '#FFB020', '#2BB673', '#EF4444', '#00B8D9', '#FD79A8'];
    const ps = Array.from({ length: 110 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 13 - 3,
      r: Math.random() * 6 + 4, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let f = 0;
    (function step() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach((p) => { p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (++f < 120) requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
    })();
  }

  /* ---------------- header stat taps ---------------- */
  $('#st-hearts').onclick = () => {
    refillHearts();
    const mins = S.heartTs ? Math.max(1, Math.ceil((HEART_MS - (Date.now() - S.heartTs)) / 60000)) : 0;
    modal(`<div class="center"><h2>❤️ ${S.hearts} / ${MAX_HEARTS} hearts</h2><p class="muted">${S.hearts >= MAX_HEARTS ? 'You have full hearts!' : `Next heart in about ${mins} min.`}<br>Each wrong answer in a lesson costs one heart. Finish a Practice session to earn one back.</p></div>
      <button class="btn primary big" data-x>OK</button>`, (m) => m.querySelector('[data-x]').onclick = closeModal);
  };
  $('#st-streak').onclick = () => modal(`<div class="center"><h2>🔥 ${S.streak}-day streak</h2><p class="muted">${S.lastDay === dayKey() ? 'You’ve practised today — see you tomorrow!' : 'Complete any lesson or practice today to extend your streak.'}</p></div>
      <button class="btn primary big" data-x>OK</button>`, (m) => m.querySelector('[data-x]').onclick = closeModal);
  $('#st-xp').onclick = () => show('profile');

  /* ---------------- Android back button ---------------- */
  window.handleBack = () => {
    if (!$('#modal').hidden) { if (sess && sess.state === 'dead') return true; closeModal(); return true; }
    if (sess) { if (sess.state === 'end') { exitLesson(); return true; } quitAsk(); return true; }
    if (document.querySelector('.pop')) { closePop(); return true; }
    if (tab !== 'learn') { show('learn'); return true; }
    return false;
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') window.handleBack();
    if (!sess || sess.state !== 'answer') return;
    const n = parseInt(e.key, 10);
    const o = document.querySelectorAll('#ls-body .opt')[n - 1];
    if (o && document.activeElement.tagName !== 'INPUT') o.click();
    if (e.key === 'Enter' && document.activeElement.tagName !== 'INPUT' && !$('#ls-check').disabled) $('#ls-check').click();
  });

  load(); applyTheme(); refillHearts(); checkStreak(); save();
  setInterval(() => { if (!sess) renderStats(); }, 60000);
  show('learn');
})();
