/* Interactive playgrounds for NLP Cozy Campus. Each widget: Widgets.name(containerElement) */
(function () {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const f = (x, d = 3) => (Number.isFinite(x) ? (+x).toFixed(d) : '—');
  function shell(root, title, emoji, html) { root.innerHTML = `<div class="widget"><h4>${emoji} ${title} <small style="font-weight:600;color:var(--ink2)">— play with it!</small></h4>${html}</div>`; return root.firstChild; }
  const bars = (items, max) => items.map(([k, v]) => `<div class="hbar"><b title="${esc(k)}">${esc(k)}</b><i style="width:${Math.max(2, v / (max || 1) * 220)}px"></i><span>${f(v, 3)}</span></div>`).join('');
  const softmax = (u, t = 1) => { const m = Math.max(...u); const e = u.map((x) => Math.exp((x - m) / t)); const s = e.reduce((a, b) => a + b, 0); return e.map((x) => x / s); };

  const W = {};

  /* ---- bigram language model ---- */
  W.bigram = (root) => {
    const w = shell(root, 'Bigram playground', '🔮', `
      <p style="margin:0 0 6px">Training corpus (one sentence per line):</p>
      <textarea class="bg-c">I am Sam
Sam I am
I do not like green eggs and ham</textarea>
      <div class="row"><label>Test sentence <input type="text" class="bg-s" value="I am Sam" style="width:220px"></label>
      <label><input type="checkbox" class="bg-l"> Laplace (add-1) smoothing</label></div>
      <div class="wout bg-o"></div><div class="bg-t" style="overflow-x:auto"></div>`);
    const $ = (s) => w.querySelector(s);
    function go() {
      const sents = $('.bg-c').value.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => ['<s>', ...s.toLowerCase().split(/\s+/), '</s>']);
      const uni = {}, bi = {}; sents.forEach((t) => t.forEach((x, i) => { uni[x] = (uni[x] || 0) + 1; if (i) { const k = t[i - 1] + ' ' + x; bi[k] = (bi[k] || 0) + 1; } }));
      const V = Object.keys(uni).length, sm = $('.bg-l').checked;
      const p = (a, b) => { const c = bi[a + ' ' + b] || 0, d = (uni[a] || 0) - (a === '</s>' ? 0 : 0); return sm ? (c + 1) / ((uni[a] || 0) + V) : (uni[a] ? c / uni[a] : 0); };
      const t = ['<s>', ...$('.bg-s').value.toLowerCase().trim().split(/\s+/).filter(Boolean), '</s>'];
      let prod = 1, logp = 0, parts = [];
      for (let i = 1; i < t.length; i++) { const q = p(t[i - 1], t[i]); prod *= q; logp += q > 0 ? Math.log2(q) : -Infinity; parts.push(`P(${esc(t[i])}|${esc(t[i - 1])})=${f(q, 3)}`); }
      const N = t.length - 1, pp = prod > 0 ? Math.pow(prod, -1 / N) : Infinity;
      $('.bg-o').innerHTML = `${parts.join(' × ')}<br>= <b>${prod.toExponential(3)}</b> &nbsp; log₂P = ${f(logp, 3)} &nbsp; perplexity = <b>${f(pp, 2)}</b> &nbsp; <small>(V = ${V})</small>${prod === 0 ? '<br>😱 A zero! Try turning on smoothing.' : ''}`;
      const ws = Object.keys(uni).sort(); const cell = (a, b) => { const c = bi[a + ' ' + b] || 0; return `<td style="background:${c ? 'var(--pink-l)' : 'transparent'}">${f(p(a, b), 2)}</td>`; };
      $('.bg-t').innerHTML = `<p style="margin:10px 0 4px"><b>Bigram table</b> P(column | row)</p><table class="wtable"><tr><th></th>${ws.map((x) => `<th>${esc(x)}</th>`).join('')}</tr>${ws.filter((a) => a !== '</s>').map((a) => `<tr><th>${esc(a)}</th>${ws.filter(() => true).map((b) => cell(a, b)).join('')}</tr>`).join('')}</table>`;
    }
    w.addEventListener('input', go); w.addEventListener('change', go); go();
  };

  /* ---- perceptron ---- */
  W.perceptron = (root) => {
    const data = [['A site , located in Maizuru , Kyoto', -1], ['Shoken , monk born in Kyoto', 1], ['Kuya was a priest born in Kyoto', 1], ['A moat settlement is a village', -1], ['Gonso was a priest', 1], ['A historical site located in Kyoto', -1]];
    const w = shell(root, 'Train a perceptron by hand', '🧠', `
      <p style="margin:0">Is the sentence about a <b>person</b> (+1) or not (−1)? Press <b>Step</b> to process the next example and watch weights change.</p>
      <div class="row"><button class="btn sm pc-step">⏭ Step</button><button class="btn ghost sm pc-ep">Run 1 epoch</button><button class="btn ghost sm pc-rs">↺ Reset</button><span class="pill pc-i"></span></div>
      <div class="wout pc-o"></div><div class="pc-w"></div>`);
    const $ = (s) => w.querySelector(s); let W0 = {}, k = 0, ep = 0, log = 'Weights start at 0. Ready!';
    const feat = (x) => { const m = {}; x.toLowerCase().split(/\s+/).forEach((t) => (m[t] = (m[t] || 0) + 1)); return m; };
    function step() { const [x, y] = data[k % data.length]; const ph = feat(x); let s = 0; for (const t in ph) s += (W0[t] || 0) * ph[t]; const yp = s >= 0 ? 1 : -1;
      if (yp !== y) { for (const t in ph) W0[t] = (W0[t] || 0) + y * ph[t]; log = `<b>"${esc(x)}"</b> (true ${y > 0 ? '+1' : '−1'})<br>score = ${s} → predicted ${yp > 0 ? '+1' : '−1'} ❌ mistake → <b>w ← w + y·φ(x)</b> (${y > 0 ? 'raise' : 'lower'} these words)`; }
      else log = `<b>"${esc(x)}"</b> (true ${y > 0 ? '+1' : '−1'})<br>score = ${s} → predicted ${yp > 0 ? '+1' : '−1'} ✅ correct, no update`;
      k++; if (k % data.length === 0) ep++; draw(); }
    function draw() { $('.pc-i').textContent = `example ${k % data.length + 1}/${data.length} · epoch ${ep}`; $('.pc-o').innerHTML = log;
      const e = Object.entries(W0).filter(([, v]) => v !== 0).sort((a, b) => b[1] - a[1]);
      $('.pc-w').innerHTML = e.length ? e.map(([t, v]) => `<span class="chip ${v > 0 ? 'ok' : 'bad'}" style="margin:2px;display:inline-block">${esc(t)}: ${v > 0 ? '+' : ''}${v}</span>`).join('') : '<small>(all weights are 0)</small>'; }
    $('.pc-step').onclick = step; $('.pc-ep').onclick = () => { for (let i = 0; i < data.length; i++) step(); }; $('.pc-rs').onclick = () => { W0 = {}; k = 0; ep = 0; log = 'Reset!'; draw(); }; draw();
  };

  /* ---- neuron ---- */
  W.neuron = (root) => {
    const w = shell(root, 'A single neuron', '⚡', `
      <div class="row">${['x1', 'x2', 'x3'].map((n, i) => `<label>${n} <input type="range" min="-1" max="1" step="0.1" value="${[0.5, 0.6, 0.1][i]}" class="nx"> <b class="nxv"></b></label>`).join('')}</div>
      <div class="row">${['w1', 'w2', 'w3'].map((n, i) => `<label>${n} <input type="range" min="-2" max="2" step="0.1" value="${[0.2, 0.3, 0.9][i]}" class="nw"> <b class="nwv"></b></label>`).join('')}<label>b <input type="range" min="-2" max="2" step="0.1" value="0.5" class="nb"> <b class="nbv"></b></label></div>
      <div class="row"><label>activation <select class="na"><option>sigmoid</option><option>tanh</option><option>relu</option></select></label></div>
      <div class="wout nn-o"></div><canvas class="nn-c" width="460" height="170"></canvas>`);
    const $ = (s) => w.querySelector(s), $$ = (s) => [...w.querySelectorAll(s)];
    const act = { sigmoid: (z) => 1 / (1 + Math.exp(-z)), tanh: Math.tanh, relu: (z) => Math.max(0, z) };
    function go() { const x = $$('.nx').map((e) => +e.value), ww = $$('.nw').map((e) => +e.value), b = +$('.nb').value, a = $('.na').value;
      $$('.nxv').forEach((e, i) => (e.textContent = x[i])); $$('.nwv').forEach((e, i) => (e.textContent = ww[i])); $('.nbv').textContent = b;
      const z = x.reduce((s, v, i) => s + v * ww[i], 0) + b, y = act[a](z);
      $('.nn-o').innerHTML = `z = w·x + b = ${x.map((v, i) => `${v}×${ww[i]}`).join(' + ')} + ${b} = <b>${f(z)}</b><br>y = ${a}(z) = <b>${f(y)}</b>`;
      const c = $('.nn-c'), g = c.getContext('2d'), cs = getComputedStyle(document.body); g.clearRect(0, 0, 460, 170); const X = (v) => 230 + v * 40, Y = (v) => 140 - (v + 1.2) * 52;
      g.strokeStyle = cs.getPropertyValue('--line'); g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(460, Y(0)); g.moveTo(X(0), 0); g.lineTo(X(0), 170); g.stroke();
      g.strokeStyle = cs.getPropertyValue('--pink-d'); g.lineWidth = 3; g.beginPath(); for (let px = 0; px <= 460; px++) { const zz = (px - 230) / 40, yy = act[a](zz); px ? g.lineTo(px, Y(yy)) : g.moveTo(px, Y(yy)); } g.stroke();
      g.fillStyle = cs.getPropertyValue('--sky-d'); g.beginPath(); g.arc(X(Math.max(-5.5, Math.min(5.5, z))), Y(y), 7, 0, 7); g.fill(); }
    w.addEventListener('input', go); go();
  };

  /* ---- gradient descent ---- */
  W.gradient = (root) => {
    const w = shell(root, 'Gradient descent on a bowl', '🏔️', `
      <div class="row"><label>learning rate η <input type="range" min="0.01" max="1.1" step="0.01" value="0.2" class="gl"> <b class="glv"></b></label><label>start w <input type="range" min="-4" max="4" step="0.5" value="-3.5" class="gs"> <b class="gsv"></b></label></div>
      <div class="row"><button class="btn sm gd-step">⏭ Step</button><button class="btn ghost sm gd-10">×10</button><button class="btn ghost sm gd-rs">↺ Reset</button></div>
      <div class="wout gd-o"></div><canvas class="gd-c" width="460" height="220"></canvas>`);
    const $ = (s) => w.querySelector(s); let pts = [];
    const L = (x) => x * x / 2 + 0.2, G = (x) => x;
    function reset() { pts = [+$('.gs').value]; draw(); }
    function step() { const x = pts[pts.length - 1]; pts.push(x - +$('.gl').value * G(x)); draw(); }
    function draw() { const eta = +$('.gl').value; $('.glv').textContent = eta; $('.gsv').textContent = $('.gs').value; const x = pts[pts.length - 1];
      $('.gd-o').innerHTML = `step ${pts.length - 1}: w = <b>${f(x)}</b>, loss = ${f(L(x))}, slope = ${f(G(x))}<br>update: w ← w − η·slope = ${f(x)} − ${eta}×${f(G(x))} ${Math.abs(x) > 8 ? '<br>💥 It exploded: learning rate too large!' : Math.abs(x) < 0.01 ? '<br>🎯 Reached the bottom!' : eta < 0.05 ? '<br>🐢 So slow… tiny learning rate.' : ''}`;
      const c = $('.gd-c'), g = c.getContext('2d'), cs = getComputedStyle(document.body); g.clearRect(0, 0, 460, 220); const X = (v) => 230 + v * 45, Y = (v) => 200 - Math.min(v, 9) * 20;
      g.strokeStyle = cs.getPropertyValue('--lavender-d'); g.lineWidth = 3; g.beginPath(); for (let px = 0; px <= 460; px++) { const v = (px - 230) / 45; px ? g.lineTo(px, Y(L(v))) : g.moveTo(px, Y(L(v))); } g.stroke();
      g.strokeStyle = cs.getPropertyValue('--pink-d'); g.lineWidth = 1.5; g.beginPath(); pts.forEach((p, i) => { const px = X(Math.max(-5, Math.min(5, p))); i ? g.lineTo(px, Y(L(p))) : g.moveTo(px, Y(L(p))); }); g.stroke();
      pts.forEach((p, i) => { g.fillStyle = i === pts.length - 1 ? cs.getPropertyValue('--sky-d') : cs.getPropertyValue('--pink-d'); g.beginPath(); g.arc(X(Math.max(-5, Math.min(5, p))), Y(L(p)), i === pts.length - 1 ? 8 : 4, 0, 7); g.fill(); }); }
    $('.gd-step').onclick = step; $('.gd-10').onclick = () => { for (let i = 0; i < 10; i++) step(); }; $('.gd-rs').onclick = reset; w.addEventListener('input', (e) => { if (e.target.classList.contains('gs')) reset(); else draw(); }); reset();
  };

  /* ---- cosine ---- */
  W.cosine = (root) => {
    const w = shell(root, 'Cosine similarity', '🧭', `
      <div class="row"><label>vector A angle <input type="range" min="0" max="360" value="30" class="ca"></label><label>length <input type="range" min="0.3" max="1" step="0.05" value="1" class="cal"></label></div>
      <div class="row"><label>vector B angle <input type="range" min="0" max="360" value="80" class="cb"></label><label>length <input type="range" min="0.3" max="1" step="0.05" value="0.6" class="cbl"></label></div>
      <div class="wout cs-o"></div><canvas class="cs-c" width="300" height="300"></canvas>
      <p style="margin:4px 0 0"><small>Notice: change a <b>length</b> and the cosine stays put — cosine only cares about <b>direction</b>. The raw dot product does not.</small></p>`);
    const $ = (s) => w.querySelector(s);
    function go() { const a = +$('.ca').value * Math.PI / 180, b = +$('.cb').value * Math.PI / 180, la = +$('.cal').value, lb = +$('.cbl').value;
      const A = [Math.cos(a) * la, Math.sin(a) * la], B = [Math.cos(b) * lb, Math.sin(b) * lb]; const dot = A[0] * B[0] + A[1] * B[1], cos = dot / (la * lb);
      $('.cs-o').innerHTML = `A = (${f(A[0], 2)}, ${f(A[1], 2)}) &nbsp; B = (${f(B[0], 2)}, ${f(B[1], 2)})<br>dot product = <b>${f(dot)}</b> &nbsp; cosine = dot / (|A||B|) = <b>${f(cos)}</b> ${cos > .9 ? '💞 almost the same direction' : cos > .3 ? '🙂 similar' : cos > -.3 ? '😐 unrelated (orthogonal-ish)' : '💔 opposite'}`;
      const g = $('.cs-c').getContext('2d'), cs = getComputedStyle(document.body); g.clearRect(0, 0, 300, 300); g.strokeStyle = cs.getPropertyValue('--line'); g.beginPath(); g.moveTo(0, 150); g.lineTo(300, 150); g.moveTo(150, 0); g.lineTo(150, 300); g.stroke();
      [[A, '--pink-d', 'A'], [B, '--sky-d', 'B']].forEach(([v, col, n]) => { g.strokeStyle = g.fillStyle = cs.getPropertyValue(col); g.lineWidth = 4; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + v[0] * 130, 150 - v[1] * 130); g.stroke(); g.font = 'bold 16px Fredoka'; g.fillText(n, 150 + v[0] * 140, 150 - v[1] * 140); }); }
    w.addEventListener('input', go); go();
  };

  /* ---- sampling ---- */
  W.sampling = (root) => {
    const words = ['cat', 'dog', 'pizza', 'idea', 'cloud', 'and', 'moon', 'zebra'], logits = [3.2, 2.9, 2.2, 1.4, 1.0, 0.6, 0.0, -1.0];
    const w = shell(root, 'Sampling the next word', '🎲', `<p style="margin:0">Prompt: <i>“My favorite pet is a …”</i></p>
      <div class="row"><label>temperature τ <input type="range" min="0.1" max="3" step="0.1" value="1" class="st"> <b class="stv"></b></label><label>top-k <input type="range" min="1" max="8" step="1" value="8" class="sk"> <b class="skv"></b></label><label>top-p <input type="range" min="0.1" max="1" step="0.05" value="1" class="sp"> <b class="spv"></b></label></div>
      <div class="sa-o"></div><div class="row"><button class="btn sm sa-draw">🎲 Sample a word</button><span class="wout sa-r">…</span></div>`);
    const $ = (s) => w.querySelector(s); let cur = [];
    function go() { const t = +$('.st').value, k = +$('.sk').value, p = +$('.sp').value; $('.stv').textContent = t; $('.skv').textContent = k; $('.spv').textContent = p;
      const pr = softmax(logits, t), idx = pr.map((v, i) => i).sort((a, b) => pr[b] - pr[a]); let keep = new Set(), cum = 0;
      idx.forEach((i, r) => { if (r < k && (cum < p || r === 0)) { keep.add(i); cum += pr[i]; } });
      const z = [...keep].reduce((s, i) => s + pr[i], 0); cur = words.map((wd, i) => [wd, keep.has(i) ? pr[i] / z : 0]);
      $('.sa-o').innerHTML = idx.map((i) => `<div class="hbar" style="opacity:${keep.has(i) ? 1 : .3}"><b>${words[i]}</b><i style="width:${(keep.has(i) ? pr[i] / z : pr[i]) * 260}px"></i><span>${keep.has(i) ? f(pr[i] / z, 3) : 'cut ✂️ (' + f(pr[i], 3) + ')'}</span></div>`).join(''); }
    $('.sa-draw').onclick = () => { let r = Math.random(), c = 0; for (const [wd, pp] of cur) { c += pp; if (r <= c && pp > 0) { $('.sa-r').textContent = '→ ' + wd; return; } } $('.sa-r').textContent = '→ ' + cur[0][0]; };
    w.addEventListener('input', go); go();
  };

  /* ---- attention ---- */
  W.attention = (root) => {
    const w = shell(root, 'Self-attention heatmap', '🔎', `
      <div class="row"><label>Sentence <input type="text" class="at-s" value="the cat sat on the mat" style="width:260px"></label><label><input type="checkbox" class="at-m"> causal mask (GPT-style: no peeking right)</label><label>head <select class="at-h"><option value="0">1: neighbours</option><option value="1">2: same-word / content</option><option value="2">3: first token</option></select></label></div>
      <p style="margin:0"><small>A toy attention (hand-designed scores, not a trained model) so you can see the mechanics: score → softmax → weights. Rows = the word asking, columns = words looked at.</small></p>
      <div class="at-o" style="overflow-x:auto"></div>`);
    const $ = (s) => w.querySelector(s);
    const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 97, 7) / 97;
    function go() { const t = $('.at-s').value.trim().split(/\s+/).slice(0, 10), n = t.length, mask = $('.at-m').checked, h = +$('.at-h').value;
      const rows = t.map((_, i) => { const sc = t.map((_, j) => { let s = h === 0 ? 3 - Math.abs(i - j) * 1.1 : h === 1 ? (t[i] === t[j] ? 3 : hash(t[i] + t[j]) * 2) : (j === 0 ? 3 : 0.3 * hash(t[i] + t[j])); if (mask && j > i) s = -1e9; return s / Math.sqrt(8); }); return softmax(sc); });
      $('.at-o').innerHTML = `<table class="wtable"><tr><th></th>${t.map((x) => `<th>${esc(x)}</th>`).join('')}</tr>${rows.map((r, i) => `<tr><th>${esc(t[i])}</th>${r.map((v) => `<td style="background:rgba(255,126,171,${(v * 1.1).toFixed(2)});min-width:46px">${v < 0.005 ? '' : f(v, 2)}</td>`).join('')}</tr>`).join('')}</table>`; }
    w.addEventListener('input', go); go();
  };

  /* ---- precision / recall / F1 ---- */
  W.prf1 = (root) => {
    const w = shell(root, 'Precision, recall & F1 lab', '🎯', `
      <div class="row">${[['TP', 'true positives', 40], ['FP', 'false positives', 10], ['FN', 'false negatives', 20], ['TN', 'true negatives', 930]].map(([k, n, v]) => `<label>${k} <input type="number" min="0" max="100000" value="${v}" class="pr-${k}" style="width:90px"></label>`).join('')}</div>
      <div class="wout pr-o"></div><table class="wtable pr-t"></table>`);
    const $ = (s) => w.querySelector(s);
    function go() { const [TP, FP, FN, TN] = ['TP', 'FP', 'FN', 'TN'].map((k) => +$('.pr-' + k).value || 0); const P = TP / (TP + FP), R = TP / (TP + FN), F = 2 * P * R / (P + R), A = (TP + TN) / (TP + FP + FN + TN);
      $('.pr-o').innerHTML = `Accuracy = (TP+TN)/all = <b>${f(A)}</b><br>Precision = TP/(TP+FP) = <b>${f(P)}</b> &nbsp; Recall = TP/(TP+FN) = <b>${f(R)}</b><br>F1 = 2PR/(P+R) = <b>${f(F)}</b> ${A > .9 && F < .7 ? '<br>👀 High accuracy but low F1 — accuracy is fooled by the huge negative class!' : ''}`;
      $('.pr-t').innerHTML = `<tr><th></th><th>gold: yes</th><th>gold: no</th></tr><tr><th>system: yes</th><td style="background:var(--mint-l)">${TP}</td><td style="background:var(--rose-l)">${FP}</td></tr><tr><th>system: no</th><td style="background:var(--rose-l)">${FN}</td><td style="background:var(--mint-l)">${TN}</td></tr>`; }
    w.addEventListener('input', go); go();
  };

  window.Widgets = W;
})();
