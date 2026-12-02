/* SciQuest 12 — teaching engine.
 * Learning-science techniques used:
 *  - Curiosity hooks, concrete analogies and dual coding (text + interactive visuals)
 *  - Predict → Observe → Explain with virtual labs
 *  - Worked examples that fade into learner-chosen steps
 *  - Self-explanation with a model answer
 *  - Retrieval practice with confidence rating (hypercorrection of confident errors)
 *  - Spaced repetition (Leitner boxes) and interleaved mixed review
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
  const { LABS } = window.SciLabs;
  const INTERVALS = [1, 2, 4, 7, 15, 30, 60];
  const isQ = (st) => st && st.t;

  /* ---------------- mascot: "Ion" ---------------- */
  function mascot(mood = 'happy') {
    const mouth = mood === 'sad' ? '<path d="M41 64 q9 -7 18 0" stroke="#3a2600" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
      : mood === 'wow' ? '<ellipse cx="50" cy="64" rx="6" ry="7" fill="#3a2600"/>'
      : '<path d="M39 60 q11 11 22 0" stroke="#3a2600" stroke-width="3.5" fill="#fff" stroke-linecap="round" stroke-linejoin="round"/>';
    const arms = mood === 'cheer'
      ? '<path d="M22 58 L8 38" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/><path d="M78 58 L92 38" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/>'
      : '<path d="M22 62 L12 74" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/><path d="M78 62 L88 74" stroke="#E89A00" stroke-width="6" stroke-linecap="round"/>';
    const glasses = mood === 'think' ? '<circle cx="40" cy="50" r="10" fill="none" stroke="#1F1D2B" stroke-width="2.5"/><circle cx="60" cy="50" r="10" fill="none" stroke="#1F1D2B" stroke-width="2.5"/><path d="M50 50 h0" stroke="#1F1D2B" stroke-width="2.5"/>' : '';
    return `<svg class="m" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="55" rx="46" ry="15" fill="none" stroke="#7C6EF0" stroke-width="4" transform="rotate(-18 50 55)" opacity=".85"/>${arms}
      <circle cx="50" cy="55" r="29" fill="#FFB020"/><circle cx="50" cy="55" r="29" fill="none" stroke="#E89A00" stroke-width="3"/>
      <path d="M50 26 L44 14 L52 17 L49 5" stroke="#FFB020" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="40" cy="50" r="7.5" fill="#fff"/><circle cx="60" cy="50" r="7.5" fill="#fff"/>
      <circle cx="41.5" cy="51" r="4" fill="#1F1D2B"/><circle cx="61.5" cy="51" r="4" fill="#1F1D2B"/>
      <circle cx="43" cy="49.5" r="1.4" fill="#fff"/><circle cx="63" cy="49.5" r="1.4" fill="#fff"/>${glasses}${mouth}
      <circle cx="32" cy="61" r="4" fill="#FF8A65" opacity=".5"/><circle cx="68" cy="61" r="4" fill="#FF8A65" opacity=".5"/>
      <circle cx="93" cy="41" r="5" fill="#2BB673"/><circle cx="7" cy="69" r="5" fill="#EF4444"/></svg>`;
  }

  /* ---------------- state ---------------- */
  const DEFAULT = { xp: 0, streak: 0, lastDay: '', done: {}, quiz: {}, cards: {}, mistakes: [], daily: {}, sound: true, goal: 30,
    answered: 0, correct: 0, sureWrong: 0, sureRight: 0, theme: 'auto', seenIntro: false, subj: 'phy', labsUsed: {} };
  let S;
  function load() {
    let raw = '';
    try { raw = window.AndroidStore ? window.AndroidStore.load() : localStorage.getItem('sciquest'); } catch (e) { raw = ''; }
    try { S = Object.assign({}, DEFAULT, raw ? JSON.parse(raw) : {}); } catch (e) { S = Object.assign({}, DEFAULT); }
  }
  function save() {
    const j = JSON.stringify(S);
    try { if (window.AndroidStore) window.AndroidStore.save(j); else localStorage.setItem('sciquest', j); } catch (e) { /* storage unavailable */ }
  }
  function checkStreak() { const y = new Date(); y.setDate(y.getDate() - 1); if (S.lastDay && S.lastDay !== dayKey() && S.lastDay !== dayKey(y)) S.streak = 0; }
  function addXP(n) {
    const today = dayKey(), y = new Date(); y.setDate(y.getDate() - 1);
    if (S.lastDay !== today) { S.streak = S.lastDay === dayKey(y) ? S.streak + 1 : 1; S.lastDay = today; }
    S.xp += n; S.daily[today] = (S.daily[today] || 0) + n;
    const keys = Object.keys(S.daily).sort(); while (keys.length > 60) delete S.daily[keys.shift()];
  }
  const applyTheme = () => { if (S.theme === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', S.theme); };

  /* ---------------- sound ---------------- */
  let actx;
  function tone(freqs, dur = 0.12, type = 'sine', gap = 0.09) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * gap;
        o.type = type; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.start(t); o.stop(t + dur + 0.02); });
    } catch (e) { /* no audio */ }
  }
  const sfx = { right: () => tone([660, 880], 0.15), wrong: () => { tone([220, 180], 0.18, 'square', 0.1); try { navigator.vibrate && navigator.vibrate(100); } catch (e) {} },
    tap: () => tone([520], 0.05, 'triangle'), done: () => tone([523, 659, 784, 1047], 0.18, 'triangle', 0.11), flip: () => tone([440, 560], 0.07, 'triangle', 0.05) };

  /* ---------------- content helpers ---------------- */
  const subj = (id) => SUBJECTS.find((s) => s.id === id);
  const lkey = (s, c, l) => `${s}-${c}-${l}`;
  const isDone = (s, c, l) => S.done[lkey(s, c, l)] != null;
  const unlocked = (s, c, l) => l === 0 || isDone(s, c, l - 1);
  const chapterDone = (s, c) => subj(s).chapters[c].lessons.every((_, l) => isDone(s, c, l));
  const quizPassed = (s, c) => (S.quiz[`${s}-${c}`] || 0) >= 0.7;
  const totalLessons = (s) => subj(s).chapters.reduce((n, c) => n + c.lessons.length, 0) || 1;
  const doneLessons = (s) => Object.keys(S.done).filter((k) => k.startsWith(s + '-')).length;
  const genKey = (fn) => Object.keys(GEN).find((k) => GEN[k] === fn);
  function inst(q, ref) {
    const b = q.t === 'gen' ? Object.assign(q.fn(), { gen: genKey(q.fn) }) : Object.assign({}, q);
    b.ref = ref;
    if (b.t === 'mcq') { const ord = shuffle(b.o.map((_, i) => i)); b.o = ord.map((i) => q.o[i]); b.a = ord.indexOf(q.a); }
    return b;
  }
  function questionsOf(s, c) { // all retrieval questions of a chapter (+ physics bank)
    const out = [];
    subj(s).chapters[c].lessons.forEach((ls, l) => ls.steps.forEach((st, i) => { if (isQ(st)) out.push({ q: st, ref: { s, c, l, i } }); }));
    if (s === 'phy' && PHY_BANK[c]) PHY_BANK[c].lessons.forEach((ls, l) => ls.qs.forEach((q, i) => out.push({ q, ref: { s, c, bank: 1, l, i } })));
    return out;
  }
  function refQ(ref) {
    if (ref.gen && ref.l == null) return G(GEN[ref.gen]);
    if (ref.bank) return PHY_BANK[ref.c] && PHY_BANK[ref.c].lessons[ref.l] && PHY_BANK[ref.c].lessons[ref.l].qs[ref.i];
    const sj = subj(ref.s); const st = sj && sj.chapters[ref.c] && sj.chapters[ref.c].lessons[ref.l] && sj.chapters[ref.c].lessons[ref.l].steps[ref.i];
    return isQ(st) ? st : null;
  }
  const sameRef = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function dueCards() {
    const today = dayKey();
    return Object.entries(S.cards).filter(([, c]) => c.due <= today).map(([id]) => id);
  }
  function cardContent(id) {
    const [s, c, l, k] = id.split('-'); const sj = subj(s);
    const ls = sj && sj.chapters[+c] && sj.chapters[+c].lessons[+l]; const f = ls && ls.flash[+k];
    return f ? { front: f[0], back: f[1], where: `${sj.icon} ${sj.chapters[+c].title}` } : null;
  }

  /* ---------------- chrome ---------------- */
  function renderStats() {
    checkStreak();
    $('#st-streak b').textContent = S.streak; $('#st-streak').classList.toggle('dim', S.lastDay !== dayKey());
    $('#st-xp b').textContent = S.xp; $('#st-due b').textContent = dueCards().length;
    $('.mini-mascot').innerHTML = mascot();
  }
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  function modal(html, ready) { $('#modal-card').innerHTML = html; $('#modal').hidden = false; ready && ready($('#modal-card')); }
  const closeModal = () => { $('#modal').hidden = true; };
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

  let tab = 'learn';
  document.querySelectorAll('#tabbar button').forEach((b) => b.addEventListener('click', () => { sfx.tap(); show(b.dataset.tab); }));
  function show(t) {
    tab = t; closeFull();
    document.querySelectorAll('#tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === t));
    renderStats(); $('#view').scrollTop = 0;
    ({ learn: renderLearn, review: renderReview, labs: renderLabs, profile: renderProfile })[t]();
  }

  /* ---------------- LEARN ---------------- */
  const OFFS = [0, 52, 78, 52, 0, -52, -78, -52];
  function renderLearn() {
    const s = S.subj, sj = subj(s), v = $('#view'), today = S.daily[dayKey()] || 0;
    let firstCur = null;
    let html = `<div class="subj-tabs">${SUBJECTS.map((x) => `<button data-s="${x.id}" class="${x.id === s ? 'on' : ''}" style="--c:${x.color}">${x.icon} ${x.name}<small>${doneLessons(x.id)}/${totalLessons(x.id)} lessons</small></button>`).join('')}</div>
      <div class="hero">${mascot(today >= S.goal ? 'cheer' : 'happy')}<div style="flex:1"><p><b>${today >= S.goal ? 'Daily goal complete! 🎉' : `Daily goal: ${today}/${S.goal} XP`}</b></p>
      <div class="goal"><i style="width:${Math.min(100, today / S.goal * 100)}%"></i></div>
      <p style="margin-top:6px">${dueCards().length ? `🧠 <b>${dueCards().length}</b> cards ready for spaced review` : S.streak ? `🔥 ${S.streak}-day streak` : 'Start a lesson to begin your streak.'}</p></div></div>`;
    sj.chapters.forEach((ch, c) => {
      const tot = ch.lessons.length + 1, dc = ch.lessons.filter((_, l) => isDone(s, c, l)).length + (quizPassed(s, c) ? 1 : 0);
      html += `<section class="unit" style="--c:${ch.color}"><div class="unit-head" style="background:${ch.color}"><div style="flex:1;min-width:0">
        <small>Chapter ${c + 1} · ${dc}/${tot}</small><h2>${ch.icon} ${esc(ch.title)}</h2><div class="unit-prog"><i style="width:${dc / tot * 100}%"></i></div></div>
        <button class="notes" data-notes="${c}">📘 Notes</button></div><div class="path">`;
      const nodes = ch.lessons.map((ls, l) => ({ l, title: ls.title })).concat([{ l: 'Q', title: 'Chapter quiz' }]);
      nodes.forEach((n, i) => {
        const isQz = n.l === 'Q', done = isQz ? quizPassed(s, c) : isDone(s, c, n.l), open = isQz ? chapterDone(s, c) : unlocked(s, c, n.l);
        const cur = open && !done && nodes.slice(0, i).every((m) => (m.l === 'Q' ? quizPassed(s, c) : isDone(s, c, m.l)));
        const bub = cur && firstCur === null; if (bub) firstCur = `${c}-${n.l}`;
        const icon = isQz ? '🏆' : done ? '✔' : open ? ['📖', '🔬', '💡', '🧪'][i % 4] : '🔒';
        html += `<div class="node-wrap" style="transform:translateX(${OFFS[(i + c * 3) % OFFS.length]}px)">${bub ? `<div class="bubble">${S.xp ? 'CONTINUE' : 'START'}</div>` : ''}
          <button class="node ${open ? '' : 'locked'} ${done ? 'done' : ''} ${cur ? 'current' : ''}" data-c="${c}" data-l="${n.l}" id="node-${c}-${n.l}" aria-label="${esc(n.title)}">${icon}</button></div>`;
      });
      html += '</div></section>';
    });
    v.innerHTML = html;
    v.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { S.subj = b.dataset.s; save(); renderLearn.scrolled = false; renderLearn(); v.scrollTop = 0; });
    v.querySelectorAll('.node').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); sfx.tap(); nodePop(b); }));
    v.querySelectorAll('[data-notes]').forEach((b) => b.onclick = () => notes(s, +b.dataset.notes));
    v.onclick = closePop;
    if (firstCur && !renderLearn.scrolled) { renderLearn.scrolled = true; const el = $(`#node-${firstCur}`); if (el && firstCur !== '0-0') setTimeout(() => el.scrollIntoView({ block: 'center' }), 60); }
    if (!S.seenIntro) intro();
  }
  function closePop() { document.querySelectorAll('.pop').forEach((p) => { p.parentElement.style.zIndex = ''; p.remove(); }); }
  function nodePop(btn) {
    const was = btn.parentElement.querySelector('.pop'); closePop(); if (was) return;
    const s = S.subj, c = +btn.dataset.c, l = btn.dataset.l === 'Q' ? 'Q' : +btn.dataset.l, ch = subj(s).chapters[c], locked = btn.classList.contains('locked');
    const pop = document.createElement('div'); pop.className = 'pop' + (locked ? ' locked' : ''); pop.style.setProperty('--c', ch.color);
    const off = parseFloat(btn.parentElement.style.transform.replace(/[^-\d.]/g, '')) || 0;
    pop.style.marginLeft = `${-off}px`; pop.style.setProperty('--ax', `${off}px`); btn.parentElement.style.zIndex = 4;
    if (l === 'Q') pop.innerHTML = locked ? '<h3>🏆 Chapter quiz</h3><p>Finish every lesson in this chapter to unlock the quiz.</p>'
      : `<h3>🏆 Chapter quiz</h3><p>10 mixed questions. Score 70% to earn the trophy.${S.quiz[`${s}-${c}`] != null ? ` Best: ${Math.round(S.quiz[`${s}-${c}`] * 100)}%` : ''}</p><div class="row"><button class="btn" data-go>Start +20 XP</button></div>`;
    else {
      const ls = ch.lessons[l], kinds = new Set(ls.steps.map((x) => x.s === 'poe' || x.s === 'lab' ? '🔬 lab' : x.s === 'work' ? '✍️ worked example' : x.s === 'explain' ? '💬 explain' : null).filter(Boolean));
      pop.innerHTML = locked ? `<h3>${esc(ls.title)}</h3><p>Complete the previous lesson to unlock this one.</p>`
        : `<h3>${esc(ls.title)}</h3><p>Lesson ${l + 1} of ${ch.lessons.length} · ${ls.steps.length} steps${kinds.size ? ' · ' + [...kinds].join(' · ') : ''}</p>
           <div class="row"><button class="btn" data-go>${isDone(s, c, l) ? 'Revisit +5 XP' : 'Start +15 XP'}</button></div>`;
    }
    pop.addEventListener('click', (e) => e.stopPropagation());
    btn.parentElement.appendChild(pop);
    const go = pop.querySelector('[data-go]'); if (go) go.onclick = () => { closePop(); l === 'Q' ? startQuiz(s, c) : startLesson(s, c, l); };
    setTimeout(() => pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);
  }
  function notes(s, c) {
    const ch = subj(s).chapters[c];
    const covered = ch.syllabus.map((t, i) => { const per = ch.syllabus.length / ch.lessons.length; const l = Math.min(ch.lessons.length - 1, Math.floor(i / per)); return [t, isDone(s, c, l)]; });
    modal(`<h2>${ch.icon} ${esc(ch.title)}</h2><p class="muted" style="margin:0">CBSE syllabus topics</p><ul class="syl">${covered.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}</li>`).join('')}</ul>
      <p class="muted" style="margin:0">Key points</p>${ch.lessons.map((ls) => { const sm = ls.steps.find((x) => x.s === 'sum'); return `<h3 style="font-size:15px;margin:12px 0 6px">${esc(ls.title)}</h3><ul class="sumlist">${(sm ? sm.points : []).map((p) => `<li>${p}</li>`).join('')}</ul>`; }).join('')}
      <button class="btn primary big" data-x>Close</button>`, (m) => m.querySelector('[data-x]').onclick = closeModal);
  }
  function intro() {
    modal(`<div class="center">${mascot('cheer')}<h2>Hi, I’m Ion!</h2><p class="muted">Let’s learn the whole Class 12 Physics, Chemistry and Biology syllabus, the easy way.</p></div>
      <div class="card" style="margin-top:12px;font-size:15px">🤔 Every lesson starts with a <b>puzzle</b><br>🔬 <b>Predict</b>, then test it in a <b>virtual lab</b><br>✍️ Solve <b>worked examples</b> step by step<br>🧠 Flashcards come back at the <b>perfect time</b> to remember<br>🎯 Tell me how sure you are; confident mistakes teach the most</div>
      <button class="btn primary big" data-x>Let’s go!</button>`, (m) => m.querySelector('[data-x]').onclick = () => { S.seenIntro = true; save(); closeModal(); });
  }

  /* ---------------- REVIEW ---------------- */
  function renderReview() {
    const due = dueCards(), total = Object.keys(S.cards).length, nm = S.mistakes.length;
    const learnt = SUBJECTS.flatMap((sj) => sj.chapters.map((_, c) => [sj.id, c])).filter(([s, c]) => subj(s).chapters[c].lessons.some((_, l) => isDone(s, c, l)));
    $('#view').innerHTML = `<div class="h1">Review</div><p class="muted" style="margin-top:-8px">Remembering is a skill: recall from memory, spaced out over days, mixed across topics.</p>
      <button class="card prac" id="r-cards" ${due.length ? '' : 'disabled'}><div class="pi" style="background:var(--pri-l)">🧠</div><div><h3>Spaced flashcards</h3><p>${due.length ? `${due.length} due today` : total ? `All caught up! ${total} cards scheduled.` : 'Finish a lesson to add cards.'}</p></div></button>
      <button class="card prac" id="r-mix" ${learnt.length ? '' : 'disabled'}><div class="pi" style="background:#FFF3D6">🔀</div><div><h3>Interleaved quiz</h3><p>${learnt.length ? `10 mixed questions from ${learnt.length} chapter${learnt.length > 1 ? 's' : ''}` : 'Unlocks after your first lesson'}</p></div></button>
      <button class="card prac" id="r-mist" ${nm ? '' : 'disabled'}><div class="pi" style="background:var(--bad-l)">🩹</div><div><h3>Fix my mistakes</h3><p>${nm ? `${nm} to revisit` : 'No mistakes saved yet'}</p></div></button>
      <button class="card prac" id="r-num"><div class="pi" style="background:var(--ok-l)">🧮</div><div><h3>Physics numericals drill</h3><p>8 problems with fresh random values</p></div></button>
      <div class="card"><b>How your memory is scheduled</b><p class="muted" style="font-size:14px;margin:6px 0 0">Every card climbs boxes: review after 1 → 2 → 4 → 7 → 15 → 30 → 60 days. Forget it and it drops back to box 1. This “spacing effect” makes knowledge last until the board exam.</p>
      <div class="week" style="height:90px">${INTERVALS.map((d, b) => { const n = Object.values(S.cards).filter((x) => x.box === b).length; return `<div><span>${n || ''}</span><i style="height:${total ? n / total * 70 : 0}%"></i>${d}d</div>`; }).join('')}</div></div>`;
    $('#r-cards').onclick = () => startCards(shuffle(due).slice(0, 20));
    $('#r-mix').onclick = () => { const pool = shuffle(learnt.flatMap(([s, c]) => questionsOf(s, c).filter((x) => x.ref.bank || isDone(s, c, x.ref.l)))).slice(0, 10);
      runSession({ kind: 'mix', title: 'Interleaved quiz', items: pool.map((x) => inst(x.q, x.ref)) }); };
    $('#r-mist').onclick = () => { const qs = S.mistakes.slice(0, 10).map((r) => { const q = refQ(r); return q ? inst(q, r) : null; }).filter(Boolean);
      if (!qs.length) { S.mistakes = []; save(); return renderReview(); } runSession({ kind: 'mix', title: 'Fix my mistakes', items: shuffle(qs), mistakes: true }); };
    $('#r-num').onclick = () => runSession({ kind: 'mix', title: 'Numericals drill', items: shuffle(Object.keys(GEN)).slice(0, 8).map((k) => inst(G(GEN[k]), { gen: k })) });
  }

  /* ---------------- LABS gallery ---------------- */
  let fullEl = null;
  function closeFull() { if (fullEl) { fullEl.remove(); fullEl = null; } }
  function renderLabs() {
    const groups = [['phy', 'Physics'], ['chem', 'Chemistry'], ['bio', 'Biology']];
    $('#view').innerHTML = `<div class="h1">Virtual labs</div><p class="muted" style="margin-top:-8px">Play freely. Change one thing at a time and watch what happens.</p>
      ${groups.map(([id, name]) => `<h3 style="margin:18px 0 8px">${subj(id).icon} ${name}</h3>${Object.values(LABS).filter((x) => x.s === id).map((x) => `<button class="card labcard" data-lab="${x.id}"><div class="pi">${x.icon}</div><div><h3>${esc(x.title)}${S.labsUsed[x.id] ? '<span class="pill">tried</span>' : ''}</h3><p>${esc(x.desc)}</p></div></button>`).join('')}`).join('')}`;
    document.querySelectorAll('[data-lab]').forEach((b) => b.onclick = () => openLab(b.dataset.lab));
  }
  function openLab(id) {
    const lab = LABS[id]; closeFull();
    fullEl = document.createElement('div'); fullEl.className = 'full';
    fullEl.innerHTML = `<div class="lesson-top"><button class="icon-btn" data-x>←</button><b style="flex:1">${lab.icon} ${esc(lab.title)}</b></div><div class="body"><p class="muted" style="margin-top:0">${esc(lab.desc)}</p><div id="labhost"></div></div>`;
    document.body.appendChild(fullEl);
    fullEl.querySelector('[data-x]').onclick = closeFull;
    lab.make(fullEl.querySelector('#labhost'), () => { S.labsUsed[id] = 1; save(); });
  }

  /* ---------------- PROFILE ---------------- */
  function renderProfile() {
    const acc = S.answered ? Math.round(S.correct / S.answered * 100) : 0, all = SUBJECTS.reduce((n, s) => n + totalLessons(s.id), 0), done = Object.keys(S.done).length;
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const max = Math.max(S.goal, ...days.map((d) => S.daily[dayKey(d)] || 0));
    const trophies = Object.values(S.quiz).filter((x) => x >= 0.7).length, chapters = SUBJECTS.reduce((n, s) => n + s.chapters.length, 0);
    $('#view').innerHTML = `<div class="hero">${mascot('think')}<div><div class="h1" style="margin:0">Your progress</div><p>${Math.round(done / all * 100)}% of the Class 12 science syllabus learnt</p></div></div>
      <div class="card">${SUBJECTS.map((sj) => `<div class="subjbar" style="--c:${sj.color}"><b>${sj.icon} ${sj.name}</b> <span class="muted" style="font-size:13px">${doneLessons(sj.id)}/${totalLessons(sj.id)} lessons</span><div class="goal"><i style="width:${doneLessons(sj.id) / totalLessons(sj.id) * 100}%"></i></div></div>`).join('')}</div>
      <div class="grid2">
        <div class="statbox"><span class="si">🔥</span><div><b>${S.streak}</b><span>Day streak</span></div></div>
        <div class="statbox"><span class="si">⚡</span><div><b>${S.xp}</b><span>Total XP</span></div></div>
        <div class="statbox"><span class="si">🏆</span><div><b>${trophies}/${chapters}</b><span>Chapter trophies</span></div></div>
        <div class="statbox"><span class="si">🧠</span><div><b>${Object.keys(S.cards).length}</b><span>Flashcards</span></div></div>
        <div class="statbox"><span class="si">🎯</span><div><b>${acc}%</b><span>Accuracy</span></div></div>
        <div class="statbox"><span class="si">🔬</span><div><b>${Object.keys(S.labsUsed).length}/${Object.keys(LABS).length}</b><span>Labs tried</span></div></div>
      </div>
      <div class="card"><b>Confidence calibration</b><p class="muted" style="font-size:14px;margin:6px 0 0">When you said “Sure”: <b>${S.sureRight}</b> right, <b>${S.sureWrong}</b> wrong. ${S.sureWrong > S.sureRight / 4 && S.sureWrong > 2 ? 'Some confident answers were wrong. Slow down and check units and signs!' : 'Knowing what you know is a superpower in exams.'}</p></div>
      <div class="card"><b>This week</b><div class="week">${days.map((d, i) => { const x = S.daily[dayKey(d)] || 0; return `<div class="${i === 6 ? 'today' : ''}"><span>${x || ''}</span><i style="height:${x / max * 80}%"></i>${'SMTWTFS'[d.getDay()]}</div>`; }).join('')}</div></div>
      <div class="card">
        <div class="setrow"><b>Daily goal</b><div class="seg">${[15, 30, 50, 80].map((g) => `<button class="${S.goal === g ? 'on' : ''}" data-g="${g}">${g}</button>`).join('')}</div></div>
        <div class="setrow"><b>Sound effects</b><div class="seg"><button id="snd" class="${S.sound ? 'on' : ''}">${S.sound ? 'On' : 'Off'}</button></div></div>
        <div class="setrow"><b>Theme</b><div class="seg">${['auto', 'light', 'dark'].map((t) => `<button class="${S.theme === t ? 'on' : ''}" data-t="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
        <div class="setrow"><b>Reset all progress</b><button class="btn bad" id="reset" style="padding:8px 12px;font-size:13px">Reset</button></div>
      </div><p class="muted center" style="font-size:13px">SciQuest 12 · CBSE Class 12 Physics, Chemistry &amp; Biology · works offline</p>`;
    document.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { S.goal = +b.dataset.g; save(); renderProfile(); });
    document.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { S.theme = b.dataset.t; applyTheme(); save(); renderProfile(); });
    $('#snd').onclick = () => { S.sound = !S.sound; save(); renderProfile(); };
    $('#reset').onclick = () => modal(`<div class="center">${mascot('sad')}<h2>Reset everything?</h2><p class="muted">XP, streak, flashcards and progress will be erased.</p></div>
      <button class="btn bad big" data-y>Yes, reset</button><button class="btn big" data-x>Cancel</button>`, (m) => {
      m.querySelector('[data-x]').onclick = closeModal;
      m.querySelector('[data-y]').onclick = () => { S = Object.assign({}, DEFAULT, { seenIntro: true }); save(); closeModal(); show('learn'); };
    });
  }

  /* ---------------- SESSION ENGINE ---------------- */
  let sess = null;
  const btn = () => $('#ls-check');
  function startLesson(s, c, l) {
    const ls = subj(s).chapters[c].lessons[l];
    const items = ls.steps.map((st, i) => isQ(st) ? inst(st, { s, c, l, i }) : Object.assign({}, st));
    runSession({ kind: 'lesson', s, c, l, title: ls.title, items, review: isDone(s, c, l) });
  }
  function startQuiz(s, c) {
    const pool = shuffle(questionsOf(s, c)).slice(0, 10).map((x) => inst(x.q, x.ref));
    runSession({ kind: 'quiz', s, c, title: 'Chapter quiz', items: pool });
  }
  function startCards(ids) { runSession({ kind: 'cards', title: 'Spaced flashcards', items: ids.map((id) => ({ s: 'flash', id })) }); }

  function runSession(o) {
    sess = Object.assign({ queue: o.items.slice(), total: o.items.length, solved: 0, firstTry: 0, nq: 0, start: Date.now(), state: 'idle', seen: new Set() }, o);
    sess.nq = o.items.filter(isQ).length;
    $('#lesson').hidden = false; document.body.style.overflow = 'hidden';
    next();
  }
  function setFoot(mode, html) { $('#ls-foot').className = 'lesson-foot' + (mode ? ' ' + mode : ''); $('#ls-fb').innerHTML = html || ''; }
  function setBtn(label, enabled, cls = 'primary') { const b = btn(); b.textContent = label; b.disabled = !enabled; b.className = `btn ${cls} big`; }
  function updTop() {
    $('#ls-progress').style.width = `${sess.solved / Math.max(1, sess.total) * 100}%`;
    $('#ls-tag').textContent = sess.kind === 'cards' ? `🧠 ${sess.queue.length + 1}` : `${Math.min(sess.solved + 1, sess.total)}/${sess.total}`;
  }
  function next() {
    setFoot('');
    if (!sess.queue.length) return finish();
    const it = sess.cur = sess.queue.shift();
    updTop();
    const body = $('#ls-body'); body.scrollTop = 0;
    sess.state = 'step'; sess.pick = null; sess.conf = null;
    const retry = sess.seen.has(it) ? '<div class="qtag" style="color:var(--bad)">↻ Try this one again</div>' : ''; sess.seen.add(it);
    if (isQ(it)) return renderQ(it, body, retry);
    ({ hook: rHook, card: rCard, poe: rPoe, lab: rLab, work: rWork, explain: rExplain, sum: rSum, flash: rFlash })[it.s](it, body);
  }
  const advance = () => { sess.solved++; next(); };

  function rHook(it, body) {
    body.innerHTML = `<div class="hook"><div class="big">${it.e}</div><h2>${it.q}</h2><p class="muted">Think about it for a moment… make a guess in your head.</p><div id="rv"></div></div>`;
    setBtn(it.a ? 'Reveal' : 'Continue', true);
    sess.onBtn = () => { if (it.a && !$('#rv').innerHTML) { $('#rv').innerHTML = `<div class="reveal">${it.a}</div>`; setBtn('Continue', true); sfx.flip(); } else advance(); };
  }
  function rCard(it, body) {
    body.innerHTML = `<div class="qtag">📖 Learn</div><div class="h1" style="margin:0 0 10px;font-size:21px">${it.title}</div><div class="learn-card">${it.html}${it.analogy ? `<div class="analogy">💡 <b>Think of it like this:</b> ${it.analogy}</div>` : ''}</div>`;
    setBtn('Got it', true); sess.onBtn = advance;
  }
  function rLab(it, body) {
    const lab = LABS[it.lab];
    body.innerHTML = `<div class="qtag">🔬 Virtual lab · ${esc(lab.title)}</div><div class="task">🎯 ${it.task}</div><div id="labhost"></div>`;
    setBtn('Try the lab first', false);
    let ok = false; const enable = () => { if (!ok) { ok = true; S.labsUsed[it.lab] = 1; setBtn('Continue', true); } };
    lab.make($('#labhost'), () => setTimeout(enable, 1200));
    setTimeout(() => { if (!ok && btn().disabled) setBtn('Continue', true, ''); }, 15000);
    sess.onBtn = advance;
  }
  function rPoe(it, body) {
    const lab = LABS[it.lab];
    const order = shuffle(it.o.map((_, i) => i));
    body.innerHTML = `<div class="qtag">🔮 Predict</div><p class="qtext">${it.q}</p><div class="opts">${order.map((i, k) => `<button class="opt" data-i="${i}"><span class="k">${k + 1}</span><span>${it.o[i]}</span></button>`).join('')}</div>`;
    setBtn('Lock in prediction', false);
    body.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx.tap(); body.querySelectorAll('.opt').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); sess.pick = +b.dataset.i; setBtn('Lock in prediction', true); });
    let phase = 0;
    sess.onBtn = () => {
      if (phase === 0) {
        phase = 1;
        body.innerHTML = `<div class="qtag">👀 Observe</div><div class="task">🎯 ${it.task || 'Now test your prediction in the lab.'}</div><p class="muted" style="font-size:14px">Your prediction: <b>${it.o[sess.pick]}</b></p><div id="labhost"></div>`;
        setBtn('Try the lab first', false);
        let ok = false; lab.make($('#labhost'), () => setTimeout(() => { if (!ok) { ok = true; S.labsUsed[it.lab] = 1; setBtn('See the explanation', true); } }, 1200));
        setTimeout(() => { if (!ok && phase === 1) setBtn('See the explanation', true, ''); }, 15000);
      } else if (phase === 1) {
        phase = 2;
        const right = sess.pick === it.a;
        body.innerHTML = `<div class="qtag">💡 Explain</div><div class="speech">${mascot(right ? 'cheer' : 'wow')}<div class="say">${right ? 'Your prediction was right!' : `Surprising, right? The answer is: <b>${it.o[it.a]}</b>`}</div></div><div class="learn-card">${it.explain}</div>`;
        right ? sfx.right() : sfx.flip();
        setBtn('Continue', true);
      } else advance();
    };
  }
  function rWork(it, body) {
    body.innerHTML = `<div class="qtag">✍️ Worked example</div><div class="problem">${it.problem}</div><div class="wsteps" id="ws"></div><div id="wq"></div>`;
    let k = 0;
    const addStep = (html) => { const d = document.createElement('div'); d.className = 'wstep'; d.innerHTML = `<span class="n">${k + 1}</span>${html}`; $('#ws').appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const step = () => {
      $('#wq').innerHTML = '';
      if (k >= it.steps.length) { setBtn('Continue', true); sess.onBtn = advance; return; }
      const st = it.steps[k];
      if (typeof st === 'string') { addStep(st); k++; setBtn(k >= it.steps.length ? 'Continue' : 'Next step', true); sess.onBtn = k >= it.steps.length ? advance : step; return; }
      const [prompt, opts, a, shown] = st;
      const ord = shuffle(opts.map((_, i) => i));
      $('#wq').innerHTML = `<div class="qtag" style="margin-top:14px">🤔 Your turn: ${prompt}</div><div class="opts">${ord.map((i) => `<button class="opt" data-i="${i}"><span>${opts[i]}</span></button>`).join('')}</div>`;
      setBtn('Choose a step', false);
      $('#wq').querySelectorAll('.opt').forEach((b) => b.onclick = () => {
        const ok = +b.dataset.i === a;
        $('#wq').querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (+x.dataset.i === a) x.classList.add('good'); });
        if (!ok) { b.classList.add('badsel'); sfx.wrong(); } else sfx.right();
        setTimeout(() => { addStep(shown || opts[a]); k++; $('#wq').innerHTML = ''; setBtn(k >= it.steps.length ? 'Continue' : 'Next step', true); sess.onBtn = k >= it.steps.length ? advance : step; }, ok ? 500 : 1300);
      });
    };
    step();
  }
  function rExplain(it, body) {
    body.innerHTML = `<div class="qtag">💬 Explain it in your own words</div><p class="qtext">${it.prompt}</p><textarea class="explain" placeholder="Type or just say it out loud, then compare…"></textarea><div id="mdl"></div>`;
    setBtn('Compare with model answer', true);
    sess.onBtn = () => {
      $('#mdl').innerHTML = `<div class="reveal"><b>Model answer:</b> ${it.model}</div><div class="conf" style="margin-top:12px">How did you do? <button data-r="2">🎯 Nailed it</button><button data-r="1">🙂 Partly</button><button data-r="0">😅 Missed it</button></div>`;
      setBtn('Rate yourself above', false); sfx.flip();
      $('#mdl').querySelectorAll('[data-r]').forEach((b) => b.onclick = () => { $('#mdl').querySelectorAll('[data-r]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); setBtn('Continue', true); sess.onBtn = advance; });
      $('#mdl').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
  }
  function rSum(it, body) {
    body.innerHTML = `<div class="speech">${mascot('cheer')}<div class="say">Here’s what to remember!</div></div><ul class="sumlist">${it.points.map((p) => `<li>${p}</li>`).join('')}</ul>`;
    setBtn('Continue', true); sess.onBtn = advance;
  }
  function rFlash(it, body) {
    const c = cardContent(it.id);
    if (!c) { delete S.cards[it.id]; return advance(); }
    body.innerHTML = `<p class="muted" style="margin:4px 0">${c.where} · box ${(S.cards[it.id].box || 0) + 1}</p><div class="flash" id="fl"><div class="flash-inner">
      <div class="flash-face"><small>Recall</small>${c.front}</div><div class="flash-face flash-back"><small>Answer</small>${c.back}</div></div></div><div id="rt"></div>`;
    setBtn('Show answer', true);
    $('#fl').onclick = () => btn().click();
    sess.onBtn = () => {
      if ($('#fl').classList.contains('flipped')) return;
      $('#fl').classList.add('flipped'); sfx.flip();
      $('#rt').innerHTML = '<div class="rate"><button class="btn bad" data-r="0">Forgot</button><button class="btn" data-r="1">Hard</button><button class="btn ok" data-r="2">Got it</button></div>';
      setBtn('Rate how well you remembered', false);
      $('#rt').querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
        const r = +b.dataset.r, card = S.cards[it.id];
        if (r === 0) { card.box = 0; card.due = addDays(0); sess.queue.push(it); sess.total++; }
        else if (r === 1) { card.due = addDays(INTERVALS[card.box]); }
        else { card.box = Math.min(INTERVALS.length - 1, card.box + 1); card.due = addDays(INTERVALS[card.box]); sess.firstTry++; }
        if (r) S.correct++; S.answered++; save(); advance();
      });
    };
  }

  /* ---------- retrieval questions ---------- */
  function renderQ(q, body, retry) {
    const conf = sess.kind !== 'cards' ? '<div class="conf">How sure are you? <button data-c="sure">😎 Sure</button><button data-c="guess">🤔 Guessing</button></div>' : '';
    if (q.t === 'mcq') {
      body.innerHTML = `${retry}<div class="qtag">Recall · choose the answer</div><p class="qtext">${q.q}</p><div class="opts">${q.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${o}</span></button>`).join('')}</div>${conf}`;
      body.querySelectorAll('.opt').forEach((b) => b.onclick = () => pick(+b.dataset.i, b));
    } else if (q.t === 'tf') {
      body.innerHTML = `${retry}<div class="qtag">True or false?</div><p class="qtext">${q.q}</p><div class="tfrow"><button class="opt" data-v="1">✅ True</button><button class="opt" data-v="0">❌ False</button></div>${conf}`;
      body.querySelectorAll('.opt').forEach((b) => b.onclick = () => pick(b.dataset.v === '1', b));
    } else if (q.t === 'num') {
      body.innerHTML = `${retry}<div class="qtag">🧮 Numerical</div><p class="qtext">${q.q}</p><div class="numrow"><input id="num" inputmode="decimal" autocomplete="off" placeholder="Answer">${q.unit ? `<span class="unit">${q.unit}</span>` : ''}</div>
        <p class="hint">Within ${Math.round(q.tol * 100)}% is accepted. Powers of ten: 2.5e-3.</p>${conf}`;
      const inp = $('#num'); inp.addEventListener('input', () => { sess.pick = inp.value; btn().disabled = !inp.value.trim(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !btn().disabled) btn().click(); });
    } else if (q.t === 'match') {
      const Lh = shuffle(q.pairs.map((p, i) => ({ s: p[0], i }))), Rh = shuffle(q.pairs.map((p, i) => ({ s: p[1], i })));
      body.innerHTML = `${retry}<div class="qtag">🔗 Tap the matching pairs</div><p class="qtext">${q.q}</p><div class="match"><div class="col">${Lh.map((x) => `<button class="tile" data-side="L" data-i="${x.i}">${x.s}</button>`).join('')}</div><div class="col">${Rh.map((x) => `<button class="tile" data-side="R" data-i="${x.i}">${x.s}</button>`).join('')}</div></div>`;
      let sl = null, sr = null, matched = 0; sess.slips = 0;
      body.querySelectorAll('.tile').forEach((t) => t.onclick = () => {
        if (t.disabled) return; sfx.tap();
        body.querySelectorAll(`.tile[data-side="${t.dataset.side}"]`).forEach((x) => x.classList.remove('sel')); t.classList.add('sel');
        if (t.dataset.side === 'L') sl = t; else sr = t;
        if (sl && sr) { const a = sl, b = sr; sl = sr = null;
          if (a.dataset.i === b.dataset.i) { [a, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('ok'); x.disabled = true; }); tone([600 + matched * 80], 0.1); if (++matched === q.pairs.length) grade(q, sess.slips < 2); }
          else { sess.slips++; sfx.wrong(); [a, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 350); }); } }
      });
    } else if (q.t === 'order') {
      const pool = shuffle(q.items.map((s, i) => ({ s, i }))); sess.pick = [];
      body.innerHTML = `${retry}<div class="qtag">🔢 Put in the right order</div><p class="qtext">${q.q}</p><div class="orderans" id="oa"></div><div class="orderpool" id="op"></div>${conf}`;
      const draw = () => {
        $('#oa').innerHTML = sess.pick.map((x, k) => `<button class="tile" data-k="${k}" data-pos="${k + 1}">${x.s}</button>`).join('') || '<p class="muted center" style="margin:10px">Tap the steps below in order</p>';
        $('#op').innerHTML = pool.filter((x) => !sess.pick.includes(x)).map((x) => `<button class="tile" data-i="${x.i}">${x.s}</button>`).join('');
        $('#oa').querySelectorAll('.tile').forEach((t) => t.onclick = () => { if (sess.state !== 'q') return; sess.pick.splice(+t.dataset.k, 1); draw(); });
        $('#op').querySelectorAll('.tile').forEach((t) => t.onclick = () => { sfx.tap(); sess.pick.push(pool.find((x) => x.i === +t.dataset.i)); draw(); });
        btn().disabled = sess.pick.length !== q.items.length;
      };
      sess.state = 'q'; draw();
    }
    body.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { body.querySelectorAll('[data-c]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); sess.conf = b.dataset.c; });
    sess.state = 'q'; setBtn('Check', false);
    if (q.t === 'order') btn().disabled = true;
    sess.onBtn = () => {
      let ok;
      if (q.t === 'mcq' || q.t === 'tf') ok = sess.pick === q.a;
      else if (q.t === 'num') { const v = parseNum(sess.pick); if (isNaN(v)) return toast('Enter a number, e.g. 12.5 or 3e-4'); ok = Math.abs(v - q.a) <= q.tol * Math.abs(q.a) + 1e-12; }
      else if (q.t === 'order') ok = sess.pick.every((x, k) => x.i === k);
      else return;
      grade(q, ok);
    };
  }
  function pick(v, el) {
    if (sess.state !== 'q') return; sfx.tap();
    $('#ls-body').querySelectorAll('.opt').forEach((b) => b.classList.remove('sel')); el.classList.add('sel'); sess.pick = v; btn().disabled = false;
  }
  function parseNum(s) {
    s = String(s).trim().replace(/,/g, '').replace(/\s+/g, '').replace(/[×x*]10\^?/i, 'e').replace(/−/g, '-');
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? parseFloat(s) : NaN;
  }
  const ansText = (q) => q.t === 'mcq' ? q.o[q.a] : q.t === 'tf' ? (q.a ? 'True' : 'False') : q.t === 'num' ? `${q.a}${q.unit ? ' ' + q.unit : ''}` : q.t === 'order' ? q.items.map((x, i) => `${i + 1}. ${x}`).join('<br>') : 'See the pairs above';
  const PRAISE = ['Nicely done!', 'Excellent!', 'Correct!', 'Great recall!', 'You got it!', 'Brilliant!'];
  function grade(q, ok) {
    sess.state = 'fb';
    const first = !q._tried; q._tried = true;
    if (first) { S.answered++; if (ok) S.correct++; if (sess.conf === 'sure') ok ? S.sureRight++ : S.sureWrong++; }
    const body = $('#ls-body');
    body.querySelectorAll('.opt').forEach((b) => { b.disabled = true; const val = b.dataset.i != null ? +b.dataset.i : b.dataset.v === '1'; if (val === q.a) b.classList.add('good'); else if (b.classList.contains('sel')) b.classList.add('badsel'); });
    const inp = $('#num'); if (inp) inp.disabled = true;
    body.querySelectorAll('[data-c]').forEach((b) => b.disabled = true);
    let meta = '';
    if (ok) {
      sfx.right(); sess.solved++; if (first) sess.firstTry++;
      if (sess.mistakes) S.mistakes = S.mistakes.filter((m) => !sameRef(m, q.ref));
      if (sess.conf === 'guess') meta = '<br><i>You guessed right. It’ll come back in review to make it stick.</i>';
      setFoot('right', `<h3>✅ ${PRAISE[Math.floor(Math.random() * PRAISE.length)]}</h3><p>${q.ex || ''}${meta}</p>`); setBtn('Continue', true, 'ok');
    } else {
      sfx.wrong();
      if (q.ref && !S.mistakes.some((m) => sameRef(m, q.ref))) { S.mistakes.unshift(q.ref); S.mistakes = S.mistakes.slice(0, 60); }
      if (sess.conf === 'sure') meta = '<br><b>💥 Confident mistake!</b> These are the ones your brain remembers best once corrected. Read the explanation carefully.';
      if (sess.kind === 'quiz') sess.solved++; else { sess.queue.push(q); }
      setFoot('wrong', `<h3>❌ Correct answer:</h3><p><b>${ansText(q)}</b>${q.ex ? `<br>${q.ex}` : ''}${meta}</p>`); setBtn('Continue', true, 'bad');
    }
    save(); updTop();
    sess.onBtn = () => next();
  }
  btn().addEventListener('click', () => { if (sess && sess.onBtn) sess.onBtn(); });

  function exitSession() { $('#lesson').hidden = true; document.body.style.overflow = ''; sess = null; save(); show(tab); }
  function quitAsk() {
    if (!sess) return;
    if (sess.state === 'end') return exitSession();
    modal(`<div class="center">${mascot('sad')}<h2>Leave now?</h2><p class="muted">Progress in this ${sess.kind === 'lesson' ? 'lesson' : 'session'} won’t be saved.</p></div>
      <button class="btn primary big" data-k>Keep learning</button><button class="btn big" data-q style="color:var(--bad)">Leave</button>`, (m) => {
      m.querySelector('[data-k]').onclick = closeModal; m.querySelector('[data-q]').onclick = () => { closeModal(); exitSession(); };
    });
  }
  $('#ls-close').addEventListener('click', quitAsk);

  function finish() {
    const secs = Math.round((Date.now() - sess.start) / 1000), nq = sess.kind === 'lesson' ? sess.nq : sess.total;
    const acc = nq ? Math.min(1, sess.firstTry / nq) : 1;
    let xp = 10, title = 'Session complete!', extra = '';
    if (sess.kind === 'lesson') {
      const { s, c, l } = sess, ls = subj(s).chapters[c].lessons[l];
      xp = sess.review ? 5 : 15; title = 'Lesson complete!';
      S.done[lkey(s, c, l)] = Math.max(S.done[lkey(s, c, l)] || 0, acc >= 0.9 ? 3 : acc >= 0.6 ? 2 : 1);
      let added = 0; ls.flash.forEach((_, k) => { const id = `${s}-${c}-${l}-${k}`; if (!S.cards[id]) { S.cards[id] = { box: 0, due: addDays(1) }; added++; } });
      if (added) extra = `<div class="card">🧠 <b>${added} flashcard${added > 1 ? 's' : ''}</b> added. I’ll bring ${added > 1 ? 'them' : 'it'} back tomorrow, then at growing gaps.</div>`;
    } else if (sess.kind === 'quiz') {
      const pass = acc >= 0.7; xp = pass ? 20 : 5;
      S.quiz[`${sess.s}-${sess.c}`] = Math.max(S.quiz[`${sess.s}-${sess.c}`] || 0, acc);
      title = pass ? 'Trophy earned! 🏆' : 'Almost there!';
      extra = `<p class="muted">${pass ? 'Chapter mastered.' : 'Score 70% for the trophy. Revisit the lessons and try again.'}</p>`;
    } else if (sess.kind === 'cards') { xp = 5 + Math.min(10, sess.firstTry); title = 'Review done!'; extra = '<p class="muted">Each review pushes the card further into long-term memory.</p>'; }
    else xp = 5 + Math.round(acc * 10);
    const before = S.daily[dayKey()] || 0; addXP(xp); const hit = before < S.goal && S.daily[dayKey()] >= S.goal;
    save(); sfx.done(); confetti();
    $('#ls-progress').style.width = '100%';
    $('#ls-body').innerHTML = `<div class="end">${mascot('cheer')}<h2>${title}</h2>${extra}<div class="chips">
      <div class="chip" style="--c:var(--acc-d)"><small>XP</small><b>⚡ ${xp}</b></div>
      ${nq ? `<div class="chip" style="--c:var(--ok)"><small>First-try</small><b>🎯 ${Math.round(acc * 100)}%</b></div>` : ''}
      <div class="chip" style="--c:var(--pri)"><small>Time</small><b>⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b></div></div>
      ${hit ? `<div class="card">🎉 <b>Daily goal reached!</b> ${S.streak}-day streak 🔥</div>` : ''}</div>`;
    setFoot(''); setBtn('Continue', true); sess.state = 'end'; sess.onBtn = exitSession;
  }

  function confetti() {
    const cv = $('#confetti'), ctx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
    const cols = ['#5B4BDB', '#FFB020', '#2BB673', '#EF4444', '#00B8D9', '#FD79A8'];
    const ps = Array.from({ length: 110 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 13 - 3, r: Math.random() * 6 + 4, c: cols[Math.floor(Math.random() * 6)], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let f = 0; (function step() { ctx.clearRect(0, 0, W, H); ps.forEach((p) => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (++f < 120) requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H); })();
  }

  $('#st-due').onclick = () => show('review');
  $('#st-xp').onclick = () => show('profile');
  $('#st-streak').onclick = () => modal(`<div class="center"><h2>🔥 ${S.streak}-day streak</h2><p class="muted">${S.lastDay === dayKey() ? 'You’ve studied today. See you tomorrow!' : 'Do any lesson or review today to keep your streak.'}</p></div><button class="btn primary big" data-x>OK</button>`, (m) => m.querySelector('[data-x]').onclick = closeModal);

  window.handleBack = () => {
    if (!$('#modal').hidden) { closeModal(); return true; }
    if (sess) { quitAsk(); return true; }
    if (fullEl) { closeFull(); return true; }
    if (document.querySelector('.pop')) { closePop(); return true; }
    if (tab !== 'learn') { show('learn'); return true; }
    return false;
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') window.handleBack();
    if (!sess || document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
    const n = parseInt(e.key, 10), o = document.querySelectorAll('#ls-body .opt:not(:disabled)')[n - 1];
    if (o) o.click();
    if (e.key === 'Enter' && !btn().disabled) btn().click();
  });

  load(); applyTheme(); checkStreak(); save();
  if (!subj(S.subj)) S.subj = SUBJECTS[0].id;
  setInterval(() => { if (!sess) renderStats(); }, 60000);
  show('learn');
})();
