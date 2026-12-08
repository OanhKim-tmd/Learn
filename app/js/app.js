/* NLP Cozy Campus - main app */
(function () {
  'use strict';
  window.LESSONS = window.LESSONS || [];
  const ORDER_UNUSED = ['course-intro', 'nlp-intro', 'prob', 'ngram', 'perceptron', 'logreg', 'embeddings', 'neuralnets', 'sequence', 'transformers', 'bert', 'finetuning', 'rag', 'dialogue'];
  const $ = (s, r = document) => r.querySelector(s);
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------------- persistence ---------------- */
  let S = { lessons: {}, subj: {}, theme: 'light' };
  let SUBJECTS = [], CUR = null;
  const SS = () => (S.subj[CUR ? CUR.id : '_'] = S.subj[CUR ? CUR.id : '_'] || { xp: 0, streak: 0, last: '' });
  try { S = Object.assign(S, JSON.parse(localStorage.getItem('nlpcc') || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem('nlpcc', JSON.stringify(S)); } catch (e) {} };
  const LP = (id) => (S.lessons[CUR.id + '/' + id] = S.lessons[CUR.id + '/' + id] || { learn: 0, walk: 0, cards: 0, mcq: 0, quiz: 0, code: {} });
  function touchStreak() {
    const today = new Date().toDateString(), q = SS();
    if (q.last !== today) {
      const y = new Date(Date.now() - 864e5).toDateString();
      q.streak = q.last === y ? q.streak + 1 : 1; q.last = today; save();
    }
  }
  function addXP(n, msg) { SS().xp += n; touchStreak(); save(); paintPills(); if (msg) toast(msg + '  +' + n + ' XP'); }
  function paintPills() { const q = SS(); $('#p-xp span').textContent = q.xp; $('#p-streak span').textContent = q.streak; }
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); }
  function confetti() { const em = ['🌸', '⭐', '💖', '✨', '🍓', '🎀', '🌈']; for (let i = 0; i < 26; i++) { const c = document.createElement('div'); c.className = 'confetti'; c.textContent = em[i % em.length]; c.style.left = Math.random() * 100 + 'vw'; c.style.animationDelay = Math.random() * .6 + 's'; c.style.fontSize = 1 + Math.random() + 'rem'; document.body.appendChild(c); setTimeout(() => c.remove(), 3000); } }
  function setTheme(t) { S.theme = t; document.documentElement.dataset.theme = t === 'dark' ? 'dark' : ''; $('#btn-theme').textContent = t === 'dark' ? '☀️' : '🌙'; save(); }
  const FOCUS = () => CUR && CUR.focus === 'code';
  const ORAL = () => CUR && CUR.focus === 'oral';
  const defTab = (L) => (ORAL() ? 'oral' : FOCUS() ? (L.paper && L.paper.length ? 'paper' : 'code') : 'learn');
  function paperFrac(L) { const P = L.paper || []; return P.length ? P.filter((i) => (S.paper || {})[CUR.id + '/' + L.id + '/' + i.id]).length / P.length : 0; }
  function lessonPct(L) {
    if (ORAL()) { const O = L.oral || []; return O.length ? Math.round(O.filter((i) => (S.oral || {})[CUR.id + '/' + L.id + '/' + i.id] === 2).length / O.length * 100) : 0; }
    if (CUR && CUR.focus === 'code') { const p = LP(L.id); const c = Object.values(p.code).filter(Boolean).length / Math.max(1, L.code.length); return Math.round(((L.paper && L.paper.length ? (c + paperFrac(L)) / 2 : c)) * 100); }
    return lessonPctOld(L);
  }
  function lessonPctOld(L) {
    const p = LP(L.id); const codeDone = Object.values(p.code).filter(Boolean).length / Math.max(1, L.code.length);
    return Math.round(((p.learn ? 1 : 0) + (p.walk ? 1 : 0) + (p.cards ? 1 : 0) + (p.mcq ? 1 : 0) + (p.quiz ? 1 : 0) + codeDone) / 6 * 100);
  }

  /* ---------------- lightbox ---------------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.matches && t.matches('img[data-zoom]')) { $('#lb img').src = t.dataset.zoom || t.src; $('#lb').classList.add('on'); }
    else if (t.closest && t.closest('#lb')) $('#lb').classList.remove('on');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#lb').classList.remove('on'); });
  const SP = () => 'subjects/' + CUR.id + '/slides/';
  const img = (deck, n, extra = '') => `<img loading="lazy" src="${SP()}${deck}/${n}.jpg" data-zoom="${SP()}${deck}/${n}.jpg" alt="slide ${n}" ${extra}>`;

  /* ---------------- router ---------------- */
  const app = $('#app');
  function route() {
    window.scrollTo(0, 0);
    const [, a, sid, page, id, tab] = (location.hash || '#/').split('/');
    CUR = a === 's' ? SUBJECTS.find((x) => x.id === sid) || null : null;
    document.body.className = CUR ? 'c-' + CUR.color : '';
    $('.topbar .pill').style.display = $('#p-xp').style.display = CUR ? '' : 'none';
    if (!CUR) return renderPicker();
    paintPills();
    const L = CUR.lessons.find((x) => x.id === id);
    if (page === 'exam') (ORAL() ? renderMockOral() : renderExam()); else if (page === 'lesson' && L) renderLesson(L, tab || defTab(L)); else renderHome();
  }
  window.addEventListener('hashchange', route);

  /* ---------------- home ---------------- */
  const H = (path) => '#/s/' + CUR.id + '/' + path;
  function renderPicker() {
    document.title = 'Cozy Campus 🌸 Pick a subject';
    app.innerHTML = `<section class="pick fade"><h1>What shall we learn today? ✨</h1><p>Pick a subject to start. Your progress is saved separately for each one.</p>
      <div class="pgrid">${SUBJECTS.map((s) => { const n = s.lessons.length, sv = CUR; CUR = s; const avg = n ? Math.round(s.lessons.reduce((a, l) => a + lessonPct(l), 0) / n) : 0; CUR = sv; return `
      <a class="scard c-${s.color}" href="#/s/${s.id}/">
        <div class="sem">${s.emoji}</div><h2>${esc(s.title)}</h2><p>${esc(s.tagline)}</p>
        <div class="meta"><span>📚 ${n} lessons</span>${s.focus === 'oral' ? `<span>🎤 ${s.lessons.reduce((a, l) => a + (l.oral || []).length, 0)} oral questions</span>` : `<span>🖼️ ${s.lessons.reduce((a, l) => a + l.slideCount, 0)} slides</span><span>💻 ${s.code === 'sql' ? 'SQL' : 'Python'} lab</span>`}</div>
        <div class="bar"><i style="width:${avg}%"></i></div><span class="go">${avg ? 'Continue · ' + avg + '%' : 'Start learning'} →</span></a>`; }).join('')}</div></section>`;
  }
  function renderHome() {
    document.title = CUR.title + ' · Cozy Campus 🌸';
    const LS = CUR.lessons, total = LS.length, done = LS.filter((l) => lessonPct(l) >= 100).length;
    const avg = total ? Math.round(LS.reduce((a, l) => a + lessonPct(l), 0) / total) : 0;
    const nextL = LS.find((l) => lessonPct(l) < 100) || LS[0];
    app.innerHTML = `
    <section class="hero fade">
      <div class="bubbles">🌸</div>
      <div>
        <p style="margin:0"><a href="#/" style="font-weight:800">← All subjects</a></p><h1>${CUR.emoji} ${esc(CUR.title)}</h1>
        <p>${FOCUS() ? 'Code-first: practise handwritten exam questions and run SQL in the live lab. Theory notes, slides and flashcards are still there, in the last tabs.' : 'Learn step by step: clear explanations, every slide explained, flashcards, quizzes, a live code lab and paper-exam practice.'}</p>
        <div class="stat-row">
          <div class="stat"><b>${total}</b><span>Lessons</span></div>
          ${ORAL() ? `<div class="stat"><b>${LS.reduce((a, l) => a + (l.oral || []).length, 0)}</b><span>Oral questions</span></div>` : `<div class="stat"><b>${LS.reduce((a, l) => a + l.slideCount, 0)}</b><span>Slides explained</span></div>
          <div class="stat"><b>${LS.reduce((a, l) => a + l.code.length, 0)}</b><span>Code exercises</span></div>`}
          <div class="stat"><b>${done}/${total}</b><span>Completed</span></div>
        </div>
        ${ORAL() ? `<p style="margin-top:18px"><a class="btn green" style="text-decoration:none;display:inline-block" href="${H('exam/')}">🎤 Mock oral exam →</a></p>` : ''}
        ${CUR.lessons.some((l) => l.paper) ? `<p style="margin-top:18px"><a class="btn green" style="text-decoration:none;display:inline-block" href="${H('exam/')}">✍️ Paper exam practice →</a></p>` : ''}
        ${nextL ? `<p style="margin-top:18px"><a class="btn" style="text-decoration:none;display:inline-block" href="${H('lesson/' + nextL.id + '/' + defTab(nextL))}">${avg ? 'Continue' : 'Start'}: ${nextL.emoji} ${esc(nextL.title)} →</a></p>` : ''}
      </div>
      <div class="ring-wrap"><div class="ring" style="--p:${avg}"><div><span><b>${avg}%</b><small>your journey</small></span></div></div></div>
    </section>
    <h2 class="section-title">📚 Your lessons</h2>
    <div class="grid">${LS.map((l) => { const p = lessonPct(l); return `
      <a class="lcard c-${l.color} fade" href="${H('lesson/' + l.id + '/' + defTab(l))}">
        <span class="num">${esc(l.num)}</span><div class="em">${l.emoji}</div>
        <h3>${esc(l.title)}</h3><p>${esc(l.summary)}</p>
        <div class="meta">${ORAL() ? `<span>🎤 ${(l.oral || []).length} questions</span><span>⏱️ ${l.minutes} min</span>` : `<span>🖼️ ${l.slideCount} slides</span><span>⏱️ ${l.minutes} min</span><span>💻 ${l.code.length} labs</span>`}</div>
        <div class="bar"><i style="width:${p}%"></i></div></a>`; }).join('')}</div>
    <p class="empty">Made with 💖 — tip: use <b>← →</b> arrow keys in the slide walkthrough.</p>`;
  }

  /* ---------------- lesson shell ---------------- */
  const TABS = [['oral', '🎤 Oral questions'], ['learn', '📖 Learn'], ['slides', '🖼️ Slide by slide'], ['cards', '🃏 Flashcards'], ['mcq', '✅ MCQ'], ['quiz', '🎯 Quick quiz'], ['code', '💻 Code lab'], ['paper', '✍️ Paper']];
  let cleanup = null;
  function renderLesson(L, tab) {
    if (cleanup) { cleanup(); cleanup = null; }
    document.title = L.emoji + ' ' + L.title + ' · Cozy Campus';
    const p = LP(L.id);
    const done = { oral: lessonPct(L) >= 100, paper: paperDone(L), learn: p.learn, slides: p.walk, cards: p.cards, mcq: p.mcq, quiz: p.quiz, code: Object.values(p.code).filter(Boolean).length >= L.code.length };
    let TB = TABS.filter(([k]) => (ORAL() ? k === 'oral' : k !== 'oral') && (k !== 'paper' || (L.paper && L.paper.length)));
    if (FOCUS()) { const first = ['paper', 'code']; TB = [...first.map((k) => TB.find((t) => t[0] === k)).filter(Boolean), ...TB.filter((t) => !first.includes(t[0]))]; }
    app.innerHTML = `
      <div class="c-${L.color}">
      <div class="crumbs"><a href="#/">🏠 Subjects</a> › <a href="${H('')}">${esc(CUR.title)}</a> › Lesson ${esc(L.num)}</div>
      <div class="lhead fade"><div class="em">${L.emoji}</div><div style="flex:1"><h1>${esc(L.title)}</h1><p>${esc(L.summary)}</p></div>
        <div class="stat"><b>${lessonPct(L)}%</b><span>done</span></div></div>
      <nav class="tabs">${TB.map(([k, n]) => `<a class="tab ${k === tab ? 'on' : ''} ${FOCUS() && !['paper', 'code'].includes(k) ? 'theory' : ''}" href="${H('lesson/' + L.id + '/' + k)}" style="text-decoration:none">${n}${done[k] ? '<i class="dot"></i>' : ''}</a>`).join('')}</nav>
      <div id="view" class="fade"></div></div>`;
    const v = $('#view');
    const fn = { oral: viewOral, learn: viewLearn, slides: viewSlides, cards: viewCards, mcq: viewMCQ, quiz: viewQuiz, code: viewCode, paper: viewPaper }[tab] || (ORAL() ? viewOral : viewLearn);
    fn(L, v);
  }

  /* ---------------- learn ---------------- */
  function viewLearn(L, v) {
    v.innerHTML = `
      <div class="panel"><h2><span class="e">🎯</span>What you'll learn</h2><ul class="objectives">${L.objectives.map((o) => `<li>${o}</li>`).join('')}</ul>
        <div class="toc">${L.sections.map((s, i) => `<a href="#" data-go="sec${i}">${s.emoji} ${esc(s.title)}</a>`).join('')}</div></div>
      ${L.sections.map((s, i) => `
        <section class="panel" id="sec${i}"><h2><span class="e">${s.emoji}</span>${esc(s.title)}</h2>
          <div>${s.body}</div>
          <div class="wslot" data-widget="${s.widget || ''}"></div>
          ${s.slides && s.slides.length ? `<div class="thumbs">${s.slides.map((n) => img(L.deck, n)).join('')}</div><small style="color:var(--ink2)">Slides from the lecture — click to zoom 🔍</small>` : ''}
        </section>`).join('')}
      <div class="panel" style="text-align:center"><h2 style="justify-content:center">🎉 You read the whole lesson!</h2><p>Next: see every slide explained, then test yourself.</p>
        <a class="btn" style="text-decoration:none;display:inline-block" href="${H('lesson/' + L.id + '/slides')}">🖼️ Slide by slide →</a></div>`;
    v.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(a.dataset.go).scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    v.querySelectorAll('.wslot').forEach((s) => { const w = s.dataset.widget; if (w && window.Widgets && Widgets[w]) Widgets[w](s); });
    const p = LP(L.id);
    if (!p.learn) {
      const onScroll = () => { if (window.innerHeight + window.scrollY > document.body.scrollHeight - 300) { p.learn = 1; save(); addXP(20, '📖 Lesson read!'); window.removeEventListener('scroll', onScroll); $$tabdot(); } };
      window.addEventListener('scroll', onScroll); cleanup = () => window.removeEventListener('scroll', onScroll);
    }
  }
  function $$tabdot() { const t = document.querySelector('.tab.on'); if (t && !t.querySelector('.dot')) t.insertAdjacentHTML('beforeend', '<i class="dot"></i>'); }

  /* ---------------- slide by slide ---------------- */
  function viewSlides(L, v) {
    const W = L.walkthrough; let i = 0; const p = LP(L.id); const seen = new Set();
    const key = 'wt_' + CUR.id + L.id;
    try { i = Math.min(W.length - 1, +localStorage.getItem(key) || 0); } catch (e) {}
    v.innerHTML = `<div class="wt"><div class="wt-rail" id="rail"></div><div class="wt-main" id="wmain"></div></div>`;
    const rail = $('#rail'), main = $('#wmain');
    rail.innerHTML = W.map((w, k) => `<button data-k="${k}"><span>${w.slides.length > 1 ? w.slides[0] + '–' + w.slides[w.slides.length - 1] : w.slides[0]}</span>${img(L.deck, w.slides[0]).replace('data-zoom', 'data-nz')}</button>`).join('');
    rail.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { i = +b.dataset.k; paint(); } });
    function paint() {
      const w = W[i]; seen.add(i); try { localStorage.setItem(key, i); } catch (e) {}
      rail.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i));
      const on = rail.querySelector('button.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      const sl = w.slides.length > 6 ? w.slides.slice(0, 6) : w.slides;
      main.innerHTML = `
        <div class="panel fade">
          <div class="wt-nav"><button class="btn ghost sm" id="pv" ${i === 0 ? 'disabled' : ''}>← Prev</button>
            <b>${w.slides.length > 1 ? 'Slides ' + w.slides[0] + '–' + w.slides[w.slides.length - 1] : 'Slide ' + w.slides[0]} <span style="color:var(--ink2)">· ${i + 1}/${W.length}</span></b>
            <button class="btn sm" id="nx" ${i === W.length - 1 ? 'disabled' : ''}>Next →</button></div>
          <h2>${esc(w.title)}</h2>
          <div class="shots ${sl.length > 1 ? 'multi' : ''}">${sl.map((n) => img(L.deck, n)).join('')}</div>
          <div class="blk says"><h4>📝 What the slide says</h4><div>${w.says}</div></div>
          ${w.visual ? `<div class="blk visual"><h4>🖼️ The picture / chart</h4><div>${w.visual}</div></div>` : ''}
          <div class="blk explain"><h4>🧸 In simple words</h4><div>${w.explain}</div></div>
          ${w.tip ? `<div class="blk tip2"><h4>💡 Remember</h4><div>${w.tip}</div></div>` : ''}
          <div class="wt-nav"><button class="btn ghost sm" id="pv2" ${i === 0 ? 'disabled' : ''}>← Prev</button><span class="kbd">tip: use ← → keys</span><button class="btn sm" id="nx2" ${i === W.length - 1 ? 'disabled' : ''}>Next →</button></div>
        </div>`;
      ['pv', 'pv2'].forEach((id) => $('#' + id).onclick = () => { i--; paint(); window.scrollTo({ top: 150, behavior: 'smooth' }); });
      ['nx', 'nx2'].forEach((id) => $('#' + id).onclick = () => { i++; paint(); window.scrollTo({ top: 150, behavior: 'smooth' }); });
      if (!p.walk && seen.size >= W.length - 1 && i === W.length - 1) { p.walk = 1; save(); addXP(30, '🖼️ All slides explained!'); confetti(); $$tabdot(); }
    }
    const kh = (e) => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight' && i < W.length - 1) { i++; paint(); } if (e.key === 'ArrowLeft' && i > 0) { i--; paint(); } };
    document.addEventListener('keydown', kh); cleanup = () => document.removeEventListener('keydown', kh);
    paint();
  }

  /* ---------------- flashcards ---------------- */
  function viewCards(L, v) {
    let deck = shuffle(L.flashcards.map((c, k) => k)); let i = 0, known = 0, again = [];
    function paint() {
      if (i >= deck.length) {
        const p = LP(L.id);
        if (!p.cards) { p.cards = 1; save(); addXP(25, '🃏 Deck finished!'); confetti(); $$tabdot(); }
        v.innerHTML = `<div class="panel result"><div class="big">🎊</div><h2>Deck complete!</h2><p>You knew <b>${known}</b> of ${L.flashcards.length} on the first pass.</p>
          ${again.length ? `<button class="btn" id="rep">🔁 Review ${again.length} tricky card(s)</button>` : ''} <button class="btn ghost" id="rs">Shuffle again</button></div>`;
        const r = $('#rep'); if (r) r.onclick = () => { deck = shuffle(again); again = []; i = 0; known = 0; paint(); };
        $('#rs').onclick = () => { deck = shuffle(L.flashcards.map((c, k) => k)); i = 0; known = 0; again = []; paint(); };
        return;
      }
      const c = L.flashcards[deck[i]];
      v.innerHTML = `<div class="fc-wrap"><div class="qhead"><span class="pill">${i + 1}/${deck.length}</span><div class="qbar"><i style="width:${i / deck.length * 100}%"></i></div></div>
        <div class="fc" id="fc"><div class="fc-in"><div class="fc-face fc-front"><small>QUESTION</small>${c.front}</div><div class="fc-face fc-back"><small>ANSWER</small>${c.back}</div></div></div>
        <p class="kbd">Click the card (or press space) to flip</p>
        <div class="toolrow" style="justify-content:center"><button class="btn ghost" id="no">😅 Not yet</button><button class="btn green" id="yes">😎 Got it!</button></div></div>`;
      const fc = $('#fc'); fc.onclick = () => fc.classList.toggle('flip');
      $('#yes').onclick = () => { known++; i++; paint(); }; $('#no').onclick = () => { again.push(deck[i]); i++; paint(); };
    }
    const kh = (e) => { if (e.code === 'Space' && $('#fc')) { e.preventDefault(); $('#fc').classList.toggle('flip'); } };
    document.addEventListener('keydown', kh); cleanup = () => document.removeEventListener('keydown', kh);
    paint();
  }

  /* ---------------- MCQ ---------------- */
  function viewMCQ(L, v) {
    const qs = shuffle(L.mcq); let i = 0, score = 0;
    function paint() {
      if (i >= qs.length) {
        const pct = Math.round(score / qs.length * 100), p = LP(L.id);
        if (pct >= 70 && !p.mcq) { p.mcq = 1; save(); addXP(40, '✅ MCQ passed!'); $$tabdot(); }
        if (pct >= 70) confetti();
        v.innerHTML = `<div class="panel result"><div class="big">${pct >= 90 ? '🏆' : pct >= 70 ? '🌟' : '🌱'}</div><h2>${score} / ${qs.length} correct (${pct}%)</h2>
          <p>${pct >= 90 ? 'Outstanding! You really know this.' : pct >= 70 ? 'Great job! Passed ✔' : 'Good start. Re-read the lesson and try again — you will get it!'}</p>
          <button class="btn" id="again">🔁 Try again</button> <a class="btn ghost" style="text-decoration:none;display:inline-block" href="${H('lesson/' + L.id + '/quiz')}">Next: Quick quiz →</a></div>`;
        $('#again').onclick = () => renderLesson(L, 'mcq'); return;
      }
      const q = qs[i];
      v.innerHTML = `<div class="panel"><div class="qhead"><span class="pill">Q ${i + 1}/${qs.length}</span><div class="qbar"><i style="width:${i / qs.length * 100}%"></i></div><span class="pill">✔ ${score}</span></div>
        <div class="qtext">${q.q}</div><div class="opts">${q.options.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${'ABCDE'[k]}</span><span>${o}</span></button>`).join('')}</div><div id="fb"></div></div>`;
      v.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
        const k = +b.dataset.k, ok = k === q.answer; if (ok) score++;
        v.querySelectorAll('.opt').forEach((o, j) => { o.classList.add('locked'); o.disabled = true; if (j === q.answer) o.classList.add('right'); else if (j === k) o.classList.add('wrong'); });
        $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}">${ok ? '🎉 Correct! ' : '🤔 Not quite. '}${q.why}</div><p><button class="btn" id="nx">${i === qs.length - 1 ? 'See result' : 'Next →'}</button></p>`;
        $('#nx').onclick = () => { i++; paint(); }; $('#nx').focus();
      });
    }
    paint();
  }

  /* ---------------- quick quiz ---------------- */
  function viewQuiz(L, v) {
    const qs = shuffle(L.quiz); let i = 0, score = 0;
    const norm = (s) => String(s).toLowerCase().replace(/[\s.,;:!?'"`]+/g, ' ').trim();
    function finish() {
      const pct = Math.round(score / qs.length * 100), p = LP(L.id);
      if (pct >= 70 && !p.quiz) { p.quiz = 1; save(); addXP(40, '🎯 Quiz passed!'); $$tabdot(); }
      if (pct >= 70) confetti();
      v.innerHTML = `<div class="panel result"><div class="big">${pct >= 90 ? '🏆' : pct >= 70 ? '🌟' : '🌱'}</div><h2>${score} / ${qs.length} (${pct}%)</h2><p>${pct >= 70 ? 'Passed! ✔' : 'Keep going — practice makes perfect.'}</p>
        <button class="btn" id="again">🔁 Again</button> <a class="btn ghost" style="text-decoration:none;display:inline-block" href="${H('lesson/' + L.id + '/code')}">Next: Code lab →</a></div>`;
      $('#again').onclick = () => renderLesson(L, 'quiz');
    }
    function done(ok, why) {
      if (ok) score++;
      $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}">${ok ? '🎉 Correct! ' : '🤔 Not quite. '}${why || ''}</div><p><button class="btn" id="nx">${i === qs.length - 1 ? 'See result' : 'Next →'}</button></p>`;
      $('#nx').onclick = () => { i++; paint(); }; $('#nx').focus();
    }
    function paint() {
      if (i >= qs.length) return finish();
      const q = qs[i];
      const head = `<div class="qhead"><span class="pill">${i + 1}/${qs.length}</span><div class="qbar"><i style="width:${i / qs.length * 100}%"></i></div><span class="pill">✔ ${score}</span></div>`;
      if (q.type === 'tf') {
        v.innerHTML = `<div class="panel">${head}<div class="qtext">True or false? 🤔<br><span style="font-weight:700">${q.q}</span></div><div class="toolrow"><button class="btn green" data-a="1">👍 True</button><button class="btn" style="--accent:var(--rose-d)" data-a="0">👎 False</button></div><div id="fb"></div></div>`;
        v.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { v.querySelectorAll('[data-a]').forEach((x) => (x.disabled = true)); done((b.dataset.a === '1') === q.answer, q.why); });
      } else if (q.type === 'fill') {
        const [pre, post] = q.q.split('___');
        v.innerHTML = `<div class="panel">${head}<div class="qtext">Fill in the blank ✍️</div><div class="qtext" style="font-weight:600">${pre}<input class="blank" id="bl" autocomplete="off">${post || ''}</div><button class="btn" id="ck">Check</button><div id="fb"></div></div>`;
        const bl = $('#bl'); bl.focus();
        const chk = () => { if ($('#ck').disabled) return; $('#ck').disabled = true; bl.disabled = true; const ok = q.answers.some((a) => norm(a) === norm(bl.value)); done(ok, (ok ? '' : 'Answer: <b>' + esc(q.answers[0]) + '</b>. ') + (q.why || '')); };
        $('#ck').onclick = chk; bl.addEventListener('keydown', (e) => { if (e.key === 'Enter') chk(); });
      } else if (q.type === 'match') {
        const left = q.pairs.map((p, k) => [p[0], k]), right = shuffle(q.pairs.map((p, k) => [p[1], k]));
        let selL = null, matched = 0, wrong = 0; const doneL = new Set(), doneR = new Set();
        v.innerHTML = `<div class="panel">${head}<div class="qtext">${q.q}</div><p class="kbd">Tap one on the left, then its partner on the right 💞</p><div class="mgrid"><div id="ml"></div><div id="mr"></div></div><div id="fb"></div></div>`;
        $('#ml').innerHTML = left.map(([t, k]) => `<button class="chip" data-k="${k}">${t}</button>`).join('<div style="height:8px"></div>');
        $('#mr').innerHTML = right.map(([t, k]) => `<button class="chip" data-k="${k}">${t}</button>`).join('<div style="height:8px"></div>');
        $('#ml').onclick = (e) => { const b = e.target.closest('.chip'); if (!b || doneL.has(b.dataset.k)) return; $('#ml').querySelectorAll('.chip').forEach((c) => c.classList.remove('sel')); b.classList.add('sel'); selL = b; };
        $('#mr').onclick = (e) => { const b = e.target.closest('.chip'); if (!b || !selL || doneR.has(b.dataset.k)) return;
          if (b.dataset.k === selL.dataset.k) { b.classList.add('ok'); selL.classList.remove('sel'); selL.classList.add('ok'); doneL.add(selL.dataset.k); doneR.add(b.dataset.k); matched++; selL = null; if (matched === q.pairs.length) done(wrong <= 1, wrong ? 'You made ' + wrong + ' wrong tr' + (wrong > 1 ? 'ies' : 'y') + '. (1 slip is allowed)' : 'Perfect, no slips!'); }
          else { wrong++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); } };
      } else if (q.type === 'order') {
        let cur = shuffle(q.items); if (cur.join() === q.items.join()) cur = cur.reverse();
        v.innerHTML = `<div class="panel">${head}<div class="qtext">${q.q}</div><p class="kbd">Use ▲ ▼ to put the steps in order</p><div class="ordlist" id="ol"></div><button class="btn" id="ck">Check order</button><div id="fb"></div></div>`;
        const draw = (res) => { $('#ol').innerHTML = cur.map((t, k) => `<div class="ordit ${res ? (t === q.items[k] ? 'ok' : 'bad') : ''}"><span class="n">${k + 1}</span><span class="t">${t}</span>${res ? '' : `<button data-u="${k}">▲</button><button data-d="${k}">▼</button>`}</div>`).join(''); };
        draw(); $('#ol').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const u = b.dataset.u, d = b.dataset.d; if (u !== undefined && +u > 0) { const k = +u;[cur[k - 1], cur[k]] = [cur[k], cur[k - 1]]; } if (d !== undefined && +d < cur.length - 1) { const k = +d;[cur[k + 1], cur[k]] = [cur[k], cur[k + 1]]; } draw(); };
        $('#ck').onclick = () => { $('#ck').disabled = true; const ok = cur.every((t, k) => t === q.items[k]); draw(true); done(ok, ok ? '' : 'Correct order: ' + q.items.map((t, k) => (k + 1) + '. ' + t).join(' → ')); };
      }
    }
    paint();
  }

  /* ---------------- code lab ---------------- */
  function viewCode(L, v) {
    const p = LP(L.id); let cur = 0; let hintN = 0;
    const store = (c) => 'code_' + CUR.id + '_' + L.id + '_' + c.id;
    v.innerHTML = `<div id="srv"></div><div class="lab"><div class="exlist" id="exl"></div><div id="exm"></div></div>`;
    fetch('/api/subjects').then((r) => r.ok || Promise.reject()).catch(() => { $('#srv').innerHTML = `<div class="srv-warn">⚠️ Code runner is offline (static/online version): lessons work, but running code needs <code>python3 server.py</code> locally.</div>`; });
    function list() {
      $('#exl').innerHTML = L.code.map((c, k) => `<button class="exbtn ${k === cur ? 'on' : ''}" data-k="${k}"><span>${esc(c.title)}<small><span class="lvl ${c.level}">${c.level}</span> · ${c.kind}</small></span><span class="st">${p.code[c.id] ? '✅' : ''}</span></button>`).join('');
      $('#exl').onclick = (e) => { const b = e.target.closest('.exbtn'); if (b) { cur = +b.dataset.k; hintN = 0; list(); paint(); } };
    }
    function paint() {
      const c = L.code[cur]; let saved = ''; try { saved = localStorage.getItem(store(c)) || ''; } catch (e) {}
      $('#exm').innerHTML = `<div class="panel" style="margin-bottom:14px"><h2><span class="e">💻</span>${esc(c.title)} <span class="lvl ${c.level}">${c.level}</span></h2><div>${c.prompt}</div></div>
        <div class="editor"><div class="gutter" id="gut"></div><textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
        <div class="toolrow"><button class="btn green" id="run">▶ Run &amp; check <small>(Ctrl+Enter)</small></button><button class="btn ghost sm" id="runonly">Run only</button><button class="btn ghost sm" id="hint">💡 Hint</button><button class="btn ghost sm" id="sol">👀 Solution</button><button class="btn ghost sm" id="rst">↺ Reset</button></div>
        <div id="hints"></div><div id="vd"></div><div class="console" id="con">Output will appear here ✨</div>`;
      const ed = $('#ed'); ed.value = saved || c.starter; gut();
      function gut() { $('#gut').textContent = ed.value.split('\n').map((_, k) => k + 1).join('\n'); }
      ed.addEventListener('input', () => { gut(); try { localStorage.setItem(store(c), ed.value); } catch (e) {} });
      ed.addEventListener('scroll', () => { $('#gut').style.transform = `translateY(${-ed.scrollTop}px)`; });
      ed.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') { e.preventDefault(); const s = ed.selectionStart, t = ed.selectionEnd; ed.setRangeText('    ', s, t, 'end'); ed.dispatchEvent(new Event('input')); }
        if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { // auto-indent
          const s = ed.selectionStart, before = ed.value.slice(0, s), line = before.slice(before.lastIndexOf('\n') + 1); let ind = (line.match(/^ */) || [''])[0]; if (/:\s*$/.test(line)) ind += '    ';
          e.preventDefault(); ed.setRangeText('\n' + ind, s, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(true); }
      });
      async function run(check) {
        const btn = $('#run'); btn.disabled = true; $('#con').textContent = 'Running… 🏃'; $('#vd').innerHTML = '';
        let res;
        try { res = await (await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: ed.value, tests: check ? c.tests : '', lang: c.lang || CUR.code, setup: c.setup || '' }) })).json(); }
        catch (e) { res = { status: 'error', output: '', message: 'Cannot reach the runner. Start the app with: python3 server.py' }; }
        btn.disabled = false; $('#con').textContent = res.output || '(no printed output)';
        if (res.status === 'pass') {
          $('#vd').innerHTML = `<div class="verdict pass">🎉 All tests passed! Beautiful work.</div>`;
          if (!p.code[c.id]) { p.code[c.id] = 1; save(); addXP(c.level === 'hard' ? 40 : c.level === 'medium' ? 30 : 20, '💻 Exercise solved!'); confetti(); list(); }
        } else if (res.status === 'fail') $('#vd').innerHTML = `<div class="verdict fail">🤔 Almost — a test did not pass.<pre>${esc(res.message)}</pre></div>`;
        else if (res.status === 'error') $('#vd').innerHTML = `<div class="verdict error">🐞 ${(c.lang || CUR.code) === 'sql' ? 'SQL' : 'Python'} error<pre>${esc(res.message)}</pre></div>`;
        else if (check) $('#vd').innerHTML = `<div class="verdict pass">Ran without errors.</div>`;
      }
      $('#run').onclick = () => run(true); $('#runonly').onclick = () => run(false);
      $('#hint').onclick = () => { if (hintN < c.hints.length) { $('#hints').insertAdjacentHTML('beforeend', `<div class="hint">💡 Hint ${hintN + 1}: ${c.hints[hintN]}</div>`); hintN++; } else toast('No more hints — peek at the solution if you are stuck 💖'); };
      $('#sol').onclick = () => { if (confirm('Show the solution? Try the hints first — you learn more by struggling a little 💪')) { ed.value = c.solution; ed.dispatchEvent(new Event('input')); } };
      $('#rst').onclick = () => { ed.value = c.starter; ed.dispatchEvent(new Event('input')); try { localStorage.removeItem(store(c)); } catch (e) {} $('#vd').innerHTML = ''; };
    }
    list(); paint();
  }



  /* ---------------- oral questions ---------------- */
  const LV = { 1: ['🟢', 'Basics'], 2: ['🟡', 'Mechanism'], 3: ['🟠', 'Why?'], 4: ['🔴', 'Deep'] };
  const TG = { SLIDE: '🖼️ On the slide', LECTURER: '🗣️ Lecturer explains', WARNING: '⚠️ Careful', FIGURE: '📷 Figure' };
  const OS = () => (S.oral = S.oral || {});
  const OK = (L, it) => CUR.id + '/' + L.id + '/' + it.id;
  const md = (t) => esc(t || '').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .split(/\n{2,}/).map((blk) => {
      const ls = blk.split('\n');
      if (ls.length > 1 && ls.every((l) => /^\s*\|/.test(l))) { const rows = ls.filter((l) => !/^\s*\|[\s:|-]+\|?\s*$/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())); return '<table class="tbl">' + rows.map((r, i) => '<tr>' + r.map((c) => (i ? '<td>' : '<th>') + c + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table>'; }
      if (ls.every((l) => /^\s*[-•] /.test(l))) return '<ul>' + ls.map((l) => '<li>' + l.replace(/^\s*[-•] /, '') + '</li>').join('') + '</ul>';
      if (ls.every((l) => /^\s*\d+[.)] /.test(l))) return '<ol>' + ls.map((l) => '<li>' + l.replace(/^\s*\d+[.)] /, '') + '</li>').join('') + '</ol>';
      return '<p>' + ls.join('<br>') + '</p>';
    }).join('');
  function oralCard(L, it, o) {
    o = o || {}; const key = OK(L, it);
    const d = el(`<article class="pq oq fade"><header><span class="ptype t-explain">${LV[it.level][0]} ${LV[it.level][1]}</span><h3>${o.num ? esc(o.num) + '. ' : ''}${esc(it.q)}</h3></header>
      <div class="otags">${(it.tags || []).map((t) => `<span class="otag">${TG[t] || t}</span>`).join('')}</div>
      <div class="toolrow"><button class="btn sm" data-a="show">👁 Reveal answer</button><span class="pscore"></span></div><div class="pans"></div></article>`);
    const paint = () => { const v = OS()[key]; d.querySelector('.pscore').textContent = v === 2 ? '✅ I know it' : v === 1 ? '🔁 Review again' : ''; };
    d.addEventListener('click', (e) => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'show') { e.target.disabled = true; d.querySelector('.pans').innerHTML = `<div class="pexp oans">${md(it.a)}</div><div class="toolrow"><button class="btn green sm" data-a="2">✅ I could answer this</button><button class="btn ghost sm" data-a="1">🔁 Need to review</button></div>`; }
      if (a === '1' || a === '2') { const first = !OS()[key]; OS()[key] = +a; save(); paint(); if (first && a === '2' && !o.mock) addXP(5); if (o.onScore) o.onScore(); }
    });
    paint(); return d;
  }
  function viewOral(L, v) {
    const items = L.oral || []; let lv = 0, st = 'all';
    const cnt = () => items.filter((i) => OS()[OK(L, i)] === 2).length;
    v.innerHTML = `<div class="panel"><h2><span class="e">🎤</span>Oral practice</h2>
      <p>Say your answer <b>out loud first</b>, then reveal and compare. Mark what you could really answer. Tiers go from basics to the deep questions that only people who attended the lectures can answer.</p>
      <div class="stat-row"><div class="stat"><b>${items.length}</b><span>Questions</span></div><div class="stat"><b id="ogot">0</b><span>Known</span></div></div>
      <div class="chipbox" id="olv"></div><div class="chipbox" id="ost"></div></div><div id="olist"></div>`;
    const chips = () => {
      $('#olv').innerHTML = [0, 1, 2, 3, 4].map((n) => `<button class="chip ${n === lv ? 'sel' : ''}" data-l="${n}">${n ? LV[n][0] + ' ' + LV[n][1] : 'All tiers'}</button>`).join('');
      $('#ost').innerHTML = [['all', 'All'], ['todo', 'Not yet known'], ['fig', '📷 Figures only']].map(([k, n]) => `<button class="chip ${k === st ? 'sel' : ''}" data-s="${k}">${n}</button>`).join('');
    };
    const list = () => { const box = $('#olist'); box.innerHTML = ''; $('#ogot').textContent = cnt();
      items.filter((i) => (!lv || i.level === lv) && (st === 'all' || (st === 'todo' && OS()[OK(L, i)] !== 2) || (st === 'fig' && (i.tags || []).includes('FIGURE')))).forEach((i) => box.appendChild(oralCard(L, i, { num: i.n, onScore: () => { $('#ogot').textContent = cnt(); $$tabdot(); } })));
      if (!box.children.length) box.innerHTML = '<p class="empty">Nothing here 🎉</p>'; };
    $('#olv').onclick = (e) => { const b = e.target.closest('.chip'); if (b) { lv = +b.dataset.l; chips(); list(); } };
    $('#ost').onclick = (e) => { const b = e.target.closest('.chip'); if (b) { st = b.dataset.s; chips(); list(); } };
    chips(); list();
  }
  function renderMockOral() {
    document.title = 'Mock oral · ' + CUR.title;
    const LS = CUR.lessons; let sel = new Set(LS.map((l) => l.id));
    app.innerHTML = `<div class="crumbs"><a href="#/">🏠 Subjects</a> › <a href="${H('')}">${esc(CUR.title)}</a> › Mock oral</div>
      <div class="panel"><h2><span class="e">🎤</span>Mock oral exam</h2><p>The examiner starts easy and goes deeper: you get questions in order from tier 🟢 to 🔴, from the chapters you pick. Answer aloud, reveal, self-mark.</p>
      <h4>Chapters</h4><div class="chipbox" id="xl">${LS.map((l) => `<button class="chip sel" data-id="${l.id}">${l.emoji} ${esc(l.title)}</button>`).join('')}</div>
      <label>Questions <select id="xn"><option>8</option><option selected>12</option><option>20</option></select></label> <button class="btn" id="xgo">▶ Start</button></div><div id="xq"></div>`;
    $('#xl').onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; sel.has(b.dataset.id) ? sel.delete(b.dataset.id) : sel.add(b.dataset.id); b.classList.toggle('sel'); };
    $('#xgo').onclick = () => {
      const n = +$('#xn').value, pick = [];
      for (let lv = 1; lv <= 4; lv++) { const pool = shuffle(LS.filter((l) => sel.has(l.id)).flatMap((l) => (l.oral || []).filter((i) => i.level === lv && !(i.tags || []).includes('FIGURE')).map((i) => [l, i]))); pick.push(...pool.slice(0, Math.ceil(n / 4))); }
      if (!pick.length) return toast('Pick at least one chapter');
      const box = $('#xq'); box.innerHTML = ''; pick.slice(0, n).forEach(([l, i], k) => box.appendChild(oralCard(l, i, { num: 'Q' + (k + 1), mock: true })));
      box.scrollIntoView({ behavior: 'smooth' });
    };
  }

  /* ---------------- paper exam practice ---------------- */
  const PT = { write: 'Write', complete: 'Complete', trace: 'Trace', debug: 'Debug', explain: 'Explain', design: 'Design', short: 'Short answer', calc: 'Calculate', convert: 'Convert' };
  const PK = (L, it) => CUR.id + '/' + L.id + '/' + it.id;
  const PS = () => (S.paper = S.paper || {});
  function paperDone(L) { if (!L.paper || !L.paper.length) return false; const d = L.paper.filter((i) => PS()[PK(L, i)]).length; return d >= L.paper.length; }
  function paperCard(L, it, o) {
    o = o || {}; const key = (o.exam ? 'exam/' : '') + PK(L, it), lang = it.lang || 'sql', saved = PS()[key];
    const d = el(`<article class="pq fade" id="pq-${esc(it.id)}">
      <header><span class="ptype t-${it.type}">${PT[it.type] || it.type}</span><h3>${esc(it.title)}</h3><span class="pmeta"><span class="lvl ${it.level}">${it.level}</span> <b>${it.marks}</b> marks${it.minutes ? ' · ~' + it.minutes + ' min' : ''}</span></header>
      <div class="pprompt">${it.prompt}</div>
      <textarea class="pscratch" rows="${Math.min(14, Math.max(5, (it.answer || '').split('\n').length + 1))}" spellcheck="false" placeholder="Write your answer here (or on paper — then reveal and mark yourself)…"></textarea>
      <div class="toolrow">${o.hideReveal ? '' : '<button class="btn sm" data-a="show">👁 Reveal model answer</button>'}${it.run ? '<button class="btn ghost sm" data-a="run">▶ Run my attempt</button>' : ''}<span class="pscore"></span></div>
      <div class="prun"></div><div class="pans"></div></article>`);
    const ta = d.querySelector('textarea'); const sk = 'pa_' + key;
    try { ta.value = localStorage.getItem(sk) || ''; } catch (e) {}
    ta.addEventListener('input', () => { try { localStorage.setItem(sk, ta.value); } catch (e) {} });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); } });
    const score = () => { const g = d.querySelector('.pscore'); const q = PS()[key]; g.textContent = q ? `Your score: ${q.got}/${it.marks}` : ''; };
    d.reveal = () => {
      const box = d.querySelector('.pans'); if (box.dataset.on) return; box.dataset.on = 1;
      const got = saved ? saved.got : 0;
      box.innerHTML = `<div class="pmodel"><h4>Model answer <span class="plang">${esc(lang)}</span></h4><pre><code>${esc(it.answer)}</code></pre>
        ${it.run ? '<div class="toolrow"><button class="btn ghost sm" data-a="runans">▶ Run model answer</button></div>' : ''}</div>
        ${it.explain ? `<div class="pexp"><h4>Why</h4>${it.explain}</div>` : ''}
        <div class="prub"><h4>Marking scheme — tick what your answer earned</h4>${it.rubric.map((r, i) => { const m = parseInt(r, 10) || 1; return `<label><input type="checkbox" data-m="${m}" ${(saved && saved.ticks ? saved.ticks[i] : 0) ? 'checked' : ''}> <span>${esc(r)}</span></label>`; }).join('')}</div>
        ${it.pitfalls && it.pitfalls.length ? `<div class="warn"><b>Examiners deduct for:</b><ul>${it.pitfalls.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}`;
      box.querySelector('.prub').addEventListener('change', () => {
        const cb = [...box.querySelectorAll('.prub input')]; const got = Math.min(it.marks, cb.reduce((a, c) => a + (c.checked ? +c.dataset.m : 0), 0));
        const first = !PS()[key]; PS()[key] = { got, ticks: cb.map((c) => (c.checked ? 1 : 0)) }; save(); score();
        if (first && !o.exam) addXP(Math.round(it.marks * 3), '✍️ Self-marked');
        if (o.onScore) o.onScore();
      });
    };
    d.addEventListener('click', async (e) => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'show') { d.reveal(); e.target.disabled = true; }
      if (a === 'run' || a === 'runans') {
        const out = d.querySelector('.prun'); out.innerHTML = '<div class="console">Running…</div>';
        let res; try { res = await (await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: a === 'run' ? ta.value : it.answer, tests: '', lang: 'sql', setup: it.setup || '' }) })).json(); } catch (x) { res = { status: 'error', message: 'Runner not reachable (start python3 server.py)', output: '' }; }
        out.innerHTML = `<div class="console">${esc(res.output || '')}${res.status === 'error' ? '\n❌ ' + esc(res.message) : ''}</div>`;
      }
    });
    score(); if (saved && !o.hideReveal) { /* keep answers hidden until asked */ }
    return d;
  }
  function viewPaper(L, v) {
    const items = L.paper || []; let f = 'all';
    const types = [...new Set(items.map((i) => i.type))];
    const tot = items.reduce((a, i) => a + i.marks, 0);
    v.innerHTML = `<div class="panel"><h2><span class="e">✍️</span>Paper practice</h2>
      <p>The final is written by hand, so practise like it: <b>read the question, write your answer on paper</b> (or in the box), then reveal the model answer and tick the marking-scheme points you earned. Questions marked with ▶ can also be run on the sample database.</p>
      <div class="stat-row"><div class="stat"><b>${items.length}</b><span>Questions</span></div><div class="stat"><b>${tot}</b><span>Total marks</span></div><div class="stat"><b id="pgot">0</b><span>Your marks</span></div></div>
      <div class="chipbox" id="pf"></div></div><div id="plist"></div>`;
    const got = () => { $('#pgot').textContent = items.reduce((a, i) => a + ((PS()[PK(L, i)] || {}).got || 0), 0); };
    const flt = () => { $('#pf').innerHTML = ['all', ...types].map((t) => `<button class="chip ${t === f ? 'sel' : ''}" data-t="${t}">${t === 'all' ? 'All' : PT[t] || t}</button>`).join(''); };
    function list() { const box = $('#plist'); box.innerHTML = ''; items.filter((i) => f === 'all' || i.type === f).forEach((i) => box.appendChild(paperCard(L, i, { onScore: () => { got(); $$tabdot(); } }))); }
    $('#pf').onclick = (e) => { const b = e.target.closest('.chip'); if (b) { f = b.dataset.t; flt(); list(); } };
    flt(); list(); got();
  }
  function renderExam() {
    document.title = 'Paper exam · ' + CUR.title;
    const LS = CUR.lessons.filter((l) => l.paper && l.paper.length);
    let sel = new Set(LS.map((l) => l.id)); let timer = null;
    if (cleanup) { cleanup(); cleanup = null; }
    cleanup = () => clearInterval(timer);
    function setup() {
      app.innerHTML = `<div class="crumbs"><a href="#/">🏠 Subjects</a> › <a href="${H('')}">${esc(CUR.title)}</a> › Paper exam</div>
      <div class="panel"><h2><span class="e">📝</span>Mock paper exam</h2>
        <p>Builds a random paper from the chapters you pick. Write everything on paper under the timer, then press <b>Finish &amp; mark</b> to reveal all model answers and self-mark.</p>
        <h4>Chapters</h4><div class="chipbox" id="xl">${LS.map((l) => `<button class="chip ${sel.has(l.id) ? 'sel' : ''}" data-id="${l.id}">${l.emoji} ${esc(l.num)} ${esc(l.title)}</button>`).join('')}</div>
        <div class="row" style="display:flex;gap:18px;flex-wrap:wrap;margin:12px 0"><label>Target marks <select id="xm"><option>20</option><option selected>40</option><option>60</option><option>100</option></select></label>
        <label>Difficulty <select id="xd"><option value="all">Mixed</option><option value="easy">Easy only</option><option value="medium">Medium only</option><option value="hard">Hard only</option></select></label>
        <label>Time <select id="xt"><option value="auto">Auto (≈ 1.2 min / mark)</option><option value="0">No timer</option></select></label></div>
        <button class="btn" id="xgo">▶ Start the paper</button></div>`;
      $('#xl').onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; sel.has(b.dataset.id) ? sel.delete(b.dataset.id) : sel.add(b.dataset.id); b.classList.toggle('sel'); };
      $('#xgo').onclick = () => {
        const pool = []; LS.filter((l) => sel.has(l.id)).forEach((l) => l.paper.forEach((i) => { if ($('#xd').value === 'all' || i.level === $('#xd').value) pool.push([l, i]); }));
        if (!pool.length) return toast('Pick at least one chapter');
        const target = +$('#xm').value, pick = []; let sum = 0;
        for (const x of shuffle(pool)) { if (sum + x[1].marks <= target + 2) { pick.push(x); sum += x[1].marks; } if (sum >= target) break; }
        start(pick, sum, $('#xt').value === '0' ? 0 : Math.round(sum * 1.2));
      };
    }
    function start(pick, sum, mins) {
      app.innerHTML = `<div class="examhead panel"><div><b>Mock paper</b> · ${pick.length} questions · ${sum} marks</div><div class="spacer"></div><div class="clock" id="clk">${mins ? mins + ':00' : '—'}</div><button class="btn green sm" id="xfin">Finish &amp; mark</button></div><div id="xq"></div><div class="panel" id="xres" style="display:none"></div>`;
      pick.forEach(([l, i]) => { delete PS()['exam/' + PK(l, i)]; });
      const cards = pick.map(([l, i], n) => { const c = paperCard(l, i, { hideReveal: true, exam: true, onScore: tally }); c.querySelector('h3').textContent = `Q${n + 1}. ` + i.title; c.querySelector('.pscratch').value = ''; $('#xq').appendChild(c); return c; });
      function tally() { const g = pick.reduce((a, [l, i]) => a + ((PS()['exam/' + PK(l, i)] || {}).got || 0), 0); const r = $('#xres'); r.style.display = ''; r.innerHTML = `<h2>Result: ${g} / ${sum} <small>(${Math.round(g / sum * 100)}%)</small></h2><p>Tick the marking-scheme points under each answer; this total updates live.</p><a class="btn ghost" style="text-decoration:none" href="${H('exam/')}">New paper</a>`; }
      if (mins) { let left = mins * 60; timer = setInterval(() => { left--; const m = Math.floor(Math.abs(left) / 60), sc = Math.abs(left) % 60; $('#clk').textContent = (left < 0 ? '+' : '') + m + ':' + String(sc).padStart(2, '0'); $('#clk').classList.toggle('late', left < 0); }, 1000); }
      $('#xfin').onclick = () => { clearInterval(timer); cards.forEach((c) => c.reveal()); $('#xfin').disabled = true; tally(); window.scrollTo(0, 0); };
    }
    setup();
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    setTheme(S.theme); $('#btn-theme').onclick = () => setTheme(S.theme === 'dark' ? 'light' : 'dark');
    try {
      try { const r = await fetch('/api/subjects'); if (!r.ok) throw 0; SUBJECTS = await r.json(); } catch (_) { SUBJECTS = await (await fetch('subjects/index.json')).json(); }
      for (const sj of SUBJECTS) {
        window.LESSONS = [];
        await Promise.all(sj.files.map((f) => new Promise((res) => { const sc = document.createElement('script'); sc.src = 'subjects/' + sj.id + '/lessons/' + f + '?v=' + Date.now(); sc.onload = res; sc.onerror = () => { console.error('failed ' + f); res(); }; document.body.appendChild(sc); })));
        sj.lessons = window.LESSONS.slice().sort((a, b) => sj.order.indexOf(a.id) - sj.order.indexOf(b.id));
        window.PAPER = [];
        await Promise.all((sj.paper || []).map((f) => new Promise((res) => { const sc = document.createElement('script'); sc.src = 'subjects/' + sj.id + '/paper/' + f + '?v=' + Date.now(); sc.onload = res; sc.onerror = () => { console.error('failed ' + f); res(); }; document.body.appendChild(sc); })));
        window.PAPER.forEach((P) => { const l = sj.lessons.find((x) => x.id === P.lesson); if (l) l.paper = P.items; });
      }
    } catch (e) { app.innerHTML = '<div class="srv-warn">⚠️ Please start the app with <code>python3 server.py</code> and open <b>http://localhost:8765</b></div>'; return; }
    route();
  }
  boot();
})();
