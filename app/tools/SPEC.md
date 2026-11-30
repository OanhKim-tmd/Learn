# Lesson file spec (NLP Cozy Campus)

Each lesson = ONE file `js/lessons/L<num>-<slug>.js` that does:

```js
window.LESSONS.push({ ...lesson object... });
```
Use template literals (backticks) for long strings. NEVER put a backtick or `${` inside the content (Python f-strings are fine: they use `{}` not `${}`).
Everything the learner sees is in **English**, warm, simple, encouraging, ELI5-first, then the formal version.

## Lesson object
```js
{
  id: 'ngram',            // slug, unique
  num: '2',               // display number/label, e.g. '1a','3b','10b'
  deck: '2',              // folder in slides/ ; images are slides/<deck>/1.jpg ... N.jpg
  slideCount: 52,         // MUST equal number of images
  title: 'N-gram Language Models',
  emoji: '🔮',
  color: 'pink',          // pink|peach|butter|mint|sky|lavender|rose|sage  (pastel theme)
  minutes: 35,
  summary: 'one friendly sentence',
  objectives: ['After this lesson you can ...', ...],   // 3-6

  sections: [   // THEORY: teach the whole lecture in a friendly way. 5-9 sections.
    { title:'...', emoji:'🧩', widget:'bigram' /* optional, see widgets */, slides:[4,5] /* optional: slide numbers shown as thumbnails */,
      body:`HTML` }
  ],

  walkthrough: [ // SLIDE-BY-SLIDE explanation. EVERY slide 1..slideCount must appear in exactly one item.
    { slides:[4],            // consecutive near-duplicate/animation slides can be grouped: [30,31,32]
      title:'short title of slide',
      says:'what is written on the slide, nearly word for word (formulas in plain text/unicode ok; HTML allowed)',
      visual:'(optional but REQUIRED when the slide has a figure/chart/table/diagram/screenshot) describe the picture element by element and say what it shows',
      explain:'simple friendly explanation, analogies, a tiny worked example when numbers/formulas appear',
      tip:'(optional) exam pitfall or memory trick' }
  ],

  flashcards:[ {front:'term / question', back:'short answer'} ],   // >= 10

  mcq:[ { q:'question', options:['A','B','C','D'], answer:1 /*index*/, why:'explanation shown after answering' } ], // >= 12, 4 options, vary difficulty, include some small calculations

  quiz:[ // mixed quick-fire; >= 10 items, use >= 3 of these types
    { type:'tf',   q:'statement', answer:true, why:'...' },
    { type:'fill', q:'The ___ rule lets us write P(A,B)=P(A)P(B|A).', answers:['chain'], why:'...' },  // answers = accepted lowercase strings; use ___ once per item
    { type:'match', q:'Match each term with its meaning', pairs:[['term','meaning'], ...] },   // 3-6 pairs
    { type:'order', q:'Put the steps in the right order', items:['first','second','third', ...] } // items given in CORRECT order, UI shuffles
  ],

  code:[ // LIVE CODE LAB, >= 5 exercises, ordered easy -> hard, levels 'easy'|'medium'|'hard'
    { id:'bigram-count', title:'Count bigrams', level:'easy',
      kind:'fill',            // fill (blanks marked ___ / TODO) | implement | debug (buggy code to fix) | predict (code given, learner must set variable `answer`)
      prompt:`HTML: story + what to do + example I/O`,
      starter:`python code shown in the editor (must FAIL the tests)`,
      solution:`full working python (must PASS the tests)`,
      tests:`python code appended after learner code. Use assert with helpful messages, e.g. assert f(...) == 3, 'f("a b") should be 3 but got %r' % f("a b"). Do NOT print ALL PASSED; the runner does.`,
      hints:['gentle hint','stronger hint'] }
  ]
}
```
### Code exercise rules
* Python 3 stdlib + `numpy` ONLY (runs in the browser via Pyodide). No file/network access, no input(), no matplotlib, no sklearn/torch.
* Make exercises *about this lecture's ideas* (e.g. compute bigram probabilities, perplexity, smoothing, perceptron update, sigmoid, cross-entropy, SGD step, cosine, skip-gram probability, forward pass, XOR network, RNN step, softmax/attention, temperature, top-k/top-p, MLM masking 80/10/10, BIO decoding, prompt building, TF-IDF, precision/recall/F1, MRR, slot filling...). Use the lecture's own numbers/examples where possible.
* Learner code may print; tests only check functions/variables. Keep each exercise solvable in 3-15 lines.
* Run `python3 tools/check.py js/lessons/<yourfile>.js` — it checks structure, that every slide is covered, SOLUTION passes and STARTER fails. Fix until `OK`.

### Theory body HTML helpers (CSS already exists)
`<p>`, `<ul><li>`, `<ol>`, `<b>`, `<i>`, `<code>`, `<span class="term">key term</span>`,
`<div class="eli5"><b>🧸 ELI5:</b> simple analogy...</div>`  (use in nearly every section),
`<div class="tip">💡 ...</div>`, `<div class="warn">⚠️ common mistake ...</div>`,
`<div class="formula">P(w<sub>i</sub> | w<sub>i-1</sub>) = c(w<sub>i-1</sub>, w<sub>i</sub>) / c(w<sub>i-1</sub>)</div>`,
`<div class="example"><b>Example</b> ... </div>`, tables: `<table class="tbl"><tr><th>..</th></tr>...</table>`,
two-column: `<div class="cols"><div>..</div><div>..</div></div>`.
No inline <script>. Escape < and > as &lt; &gt; where they are literal text (e.g. &lt;s&gt;).

### Widgets (interactive playgrounds already built; reference via `widget:` on a section)
`bigram` (type text corpus, see bigram probs & sentence prob), `perceptron` (train step by step on tiny text data),
`neuron` (weights/bias/activation sliders), `gradient` (1-D gradient descent & learning rate), `cosine` (2-D vectors & cosine),
`sampling` (temperature / top-k / top-p on a toy distribution), `attention` (self-attention heatmap on a sentence), `prf1` (confusion matrix -> precision/recall/F1).
Only use a widget where it genuinely fits the section.

### Quality bar
* Theory must cover ALL content of the lecture (every concept, formula, example, and figure's message) — explain like a kind tutor: intuition first, then formula, then worked numeric example. Mention the lecturer's own numbers/examples.
* Walkthrough: read the slide image (`slides/<deck>/<n>.jpg`) with the Read tool whenever the slide has figures/tables/diagrams — the extracted text is incomplete for those. Explain each figure concretely. The text extraction of all PDFs is in `/tmp/nlp_txt/<pdf-name>.txt`.
* If a slide is a title/agenda/thank-you slide just say so briefly (group such slides).
* Facts must be accurate; double-check every arithmetic result in MCQs/exercises by running python.
