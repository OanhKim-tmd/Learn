window.LESSONS.push({
  id: 'embeddings',
  num: '4',
  deck: '4',
  slideCount: 93,
  title: 'Word Meaning, Vector Semantics & Embeddings',
  emoji: '🧭',
  color: 'lavender',
  minutes: 55,
  summary: 'Learn how computers can turn words into points in space, so that words with similar meanings end up as neighbours.',
  objectives: [
    'After this lesson you can describe lemmas, senses, synonymy, similarity, relatedness, antonymy and connotation.',
    'You can explain the distributional hypothesis ("you shall know a word by the company it keeps") with the ongchoi example.',
    'You can build a word-context co-occurrence matrix and compute dot product and cosine similarity by hand.',
    'You can explain why dense embeddings are used instead of sparse count vectors.',
    'You can describe how word2vec skip-gram with negative sampling (SGNS) is trained, including the loss and one SGD update.',
    'You can discuss analogies (king - man + woman), window-size effects, semantic change over time and cultural bias in embeddings.'
  ],

  sections: [
    { title: 'What does a word mean?', emoji: '🤔', slides: [2, 3, 4],
      body: `
<p>So far (n-grams, text classification) a word was just a <b>string</b> or an <b>index</b> in a vocabulary list. The computer sees "dog" as word number 4,217 and has no idea that it is related to "puppy". That is not very satisfying!</p>
<p>Logic classes say: the meaning of "dog" is DOG, and cat is CAT (and for all x, DOG(x) implies MAMMAL(x)). Barbara Partee joked in 1967: <i>"What is the meaning of life?" "LIFE."</i> Clearly not a real answer.</p>
<div class="eli5"><b>🧸 ELI5:</b> If you look "dog" up in a dictionary and it says "see DOG", you learned nothing. We want a representation that already tells us "dog is close to puppy and far from spoon".</div>
<p>From <span class="term">lexical semantics</span> (the linguistic study of word meaning) we borrow some <i>desiderata</i>: things a good theory of meaning should handle.</p>
<h4>Lemmas and senses</h4>
<ul>
<li>A <span class="term">lemma</span> is the dictionary form of a word, e.g. <code>mouse (N)</code>.</li>
<li>A <span class="term">sense</span> (or concept) is one meaning component of a word. <i>mouse</i> has sense 1 "small rodent" and sense 2 "hand-operated device that controls a cursor" (examples from WordNet).</li>
<li>A lemma with several senses is <span class="term">polysemous</span>.</li>
</ul>
<div class="tip">💡 Words and senses have a many-to-many relation: one word can have many senses, and one sense can be expressed by many words.</div>`
    },
    { title: 'Relations between words: synonymy, similarity, relatedness', emoji: '🔗', slides: [5, 6, 7, 8, 9, 10, 11, 12],
      body: `
<h4>Synonymy</h4>
<p><span class="term">Synonyms</span> have the same meaning in some or all contexts: filbert / hazelnut, couch / sofa, big / large, automobile / car, vomit / throw up, water / H<sub>2</sub>O.</p>
<p>But there are probably <b>no perfect synonyms</b>. They may differ in politeness, slang, register or genre. "H<sub>2</sub>O" would sound odd in a surfing guide, and <i>my big sister</i> is not the same as <i>my large sister</i>.</p>
<div class="formula">Linguistic Principle of Contrast: difference in form ⇒ difference in meaning</div>
<p>The Abbe Gabriel Girard wrote in 1718 that he did not believe there was a truly synonymous word in any language.</p>
<h4>Similarity</h4>
<p>Words with similar meanings that are not synonyms: <i>car, bicycle</i>; <i>cow, horse</i>. We can ask humans to rate it. In the SimLex-999 dataset (Hill et al. 2015), scores go from 0 to 10:</p>
<table class="tbl"><tr><th>word 1</th><th>word 2</th><th>similarity</th></tr>
<tr><td>vanish</td><td>disappear</td><td>9.8</td></tr><tr><td>behave</td><td>obey</td><td>7.3</td></tr><tr><td>belief</td><td>impression</td><td>5.95</td></tr><tr><td>muscle</td><td>bone</td><td>3.65</td></tr><tr><td>modest</td><td>flexible</td><td>0.98</td></tr><tr><td>hole</td><td>agreement</td><td>0.3</td></tr></table>
<h4>Relatedness (association)</h4>
<p>Words can be related in any way, e.g. through a shared situation (a semantic frame or field).</p>
<ul><li><i>coffee, tea</i>: <b>similar</b> (both drinks).</li><li><i>coffee, cup</i>: <b>related</b>, but not similar.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> Cat and dog are <i>similar</i> (both pets). Cat and litter box are <i>related</i> (they show up together) but you would not swap one for the other.</div>`
    },
    { title: 'Semantic fields, antonyms and connotation', emoji: '🎭', slides: [13, 14, 15, 16, 17],
      body: `
<h4>Semantic field</h4>
<p>A group of words that cover a particular domain and have structured relations to each other:</p>
<ul><li><b>hospitals</b>: surgeon, scalpel, nurse, anaesthetic, hospital</li><li><b>restaurants</b>: waiter, menu, plate, food, chef</li><li><b>houses</b>: door, roof, kitchen, family, bed</li></ul>
<h4>Antonymy</h4>
<p><span class="term">Antonyms</span> are opposites with respect to <b>only one</b> feature of meaning; otherwise they are very similar! dark/light, short/long, fast/slow, hot/cold, up/down, in/out. They can mark a binary opposition or the ends of a scale (long/short), or be <i>reversives</i> (rise/fall, up/down).</p>
<div class="warn">⚠️ Hot and cold appear in very similar contexts ("it is ___ today"), so distributional models often rate antonyms as very similar.</div>
<h4>Connotation (affective meaning)</h4>
<p>Words carry feelings. <i>copy, replica, reproduction</i> sound neutral/positive; <i>fake, knockoff, forgery</i> sound negative, though they refer to similar things. Positive evaluation: great, love. Negative: terrible, hate. This is what <b>sentiment analysis</b> uses.</p>
<p>Osgood et al. (1957) found words vary along <b>3 affective dimensions</b>:</p>
<table class="tbl"><tr><th>Dimension</th><th>Meaning</th><th>High example</th><th>Low example</th></tr>
<tr><td>valence</td><td>pleasantness</td><td>love 1.000, happy 1.000</td><td>toxic 0.008, nightmare 0.005</td></tr>
<tr><td>arousal</td><td>intensity of emotion</td><td>elated 0.960, frenzy 0.965</td><td>mellow 0.069, napping 0.046</td></tr>
<tr><td>dominance</td><td>degree of control</td><td>powerful 0.991, leadership 0.983</td><td>weak 0.045, empty 0.081</td></tr></table>
<p>(Scores from the NRC VAD Lexicon, Mohammad 2018.) So the connotation of a word is a <b>vector in 3-space</b>, a first hint of embeddings!</p>
<div class="eli5"><b>🧸 ELI5:</b> Describe a word with three sliders: how nice, how excited, how bossy. "Frenzy" has the excitement slider at the top.</div>`
    },
    { title: 'You shall know a word by the company it keeps', emoji: '🥬', slides: [20, 21, 22, 23, 24, 25],
      body: `
<p>Can we build a computational theory of meaning that handles at least some desiderata? Yes: <span class="term">vector semantics</span>, the standard model in language processing.</p>
<p><b>Wittgenstein</b> (Philosophical Investigations #43): "The meaning of a word is its use in the language." So define a word by its <b>environment</b>, the words around it.</p>
<p><b>Zellig Harris (1954):</b> if A and B have almost identical environments, we say they are synonyms. This is the <span class="term">distributional hypothesis</span>.</p>
<div class="example"><b>The ongchoi example.</b> You meet a new word. <i>Ong choi is delicious sauteed with garlic. Ong choi is superb over rice. Ong choi leaves with salty sauces.</i> You have also read: <i>spinach sauteed with garlic over rice; chard stems and leaves are delicious; collard greens and other salty leafy greens.</i> Conclusion: ongchoi is a leafy green like spinach, chard or collard greens, guessed from words like "leaves", "delicious", "sauteed". (It is Ipomoea aquatica, water spinach, also kangkong or rau muong.)</div>
<div class="eli5"><b>🧸 ELI5:</b> If you never saw a "dax" but everyone says "the dax barked, the dax wagged its tail", you know a dax is probably a dog-like animal. The friends of a word tell you who the word is.</div>
<p><b>Idea 1:</b> define meaning by linguistic <i>distribution</i> (neighbouring words, grammatical environments). <b>Idea 2:</b> meaning as a <i>point in space</i> (like Osgood's 3 dimensions). Embeddings combine both.</p>`
    },
    { title: 'Embeddings: words as points in space', emoji: '📍', widget: 'cosine', slides: [26, 27, 28, 29, 30, 31, 32],
      body: `
<p>Combine the two ideas: <b>each word is a vector</b> (not just "good" or "w<sub>45</sub>") and similar words are <b>nearby in semantic space</b>. We build this space automatically by seeing which words are nearby in text. The vector is called an <span class="term">embedding</span> because the word is embedded into a space. Every modern NLP algorithm uses embeddings as the representation of word meaning.</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine a giant map of words. "Sweet", "honey", "candy" and "cream" live in one neighbourhood; "beef", "fried", "potatoes" in another. The slide's picture shows exactly such a map with sweet near candy, chocolate, juice and honey.</div>
<h4>Why vectors help</h4>
<p>In sentiment analysis with plain words, a feature like "previous word was <i>terrible</i>" only fires on that exact word, so the test set must contain the same word. With embeddings the feature is the vector, e.g. [35,22,17,...]. At test time we may see a similar vector [34,21,14,...] for an unseen but similar word, and we can <b>generalise to similar but unseen words</b>.</p>
<h4>Two kinds of embeddings in this lecture</h4>
<ul><li><b>Count embeddings</b>: sparse vectors of counts of nearby words (later extended to tf-idf).</li><li><b>word2vec</b>: dense vectors learned by training a classifier to <i>predict</i> whether a word appears nearby. (Later: contextual embeddings.)</li></ul>
<p>From now on we compute with meaning representations, not strings. The Zhuangzi quote: "Nets are for fish; once you get the fish you can forget the net. Words are for meaning; once you get the meaning, you can forget the words."</p>
<div class="tip">💡 Try the widget below: two arrows in 2-D. Only their <i>angle</i> decides the cosine, not their length.</div>`
    },
    { title: 'Count-based embeddings: the word-context matrix', emoji: '🧮', slides: [35, 36, 37, 38, 39, 40, 41, 42, 43, 44],
      body: `
<p>Remember: words with similar neighbourhoods have similar meanings. To measure a neighbourhood we use a <span class="term">word-context matrix</span> (a co-occurrence matrix): each <b>row</b> is a word in the vocabulary, each <b>column</b> is a context word, and the cell counts how often the column word appears <i>nearby</i> the row word.</p>
<p>"Nearby" = inside a window, e.g. ±4 words (smaller windows are more common). Slide example windows:</p>
<ul><li>"is traditionally followed by <b>cherry</b> pie, a traditional dessert"</li><li>"often mixed, such as <b>strawberry</b> rhubarb pie. Apple pie"</li><li>"computer peripherals and personal <b>digital</b> assistants. These devices usually"</li><li>"a computer. This includes <b>information</b> available on the internet"</li></ul>
<p>Count for contexts <code>a</code>, <code>computer</code>, <code>pie</code>:</p>
<table class="tbl"><tr><th></th><th>a</th><th>computer</th><th>pie</th></tr>
<tr><td>cherry</td><td>1</td><td>0</td><td>1</td></tr><tr><td>strawberry</td><td>0</td><td>0</td><td>2</td></tr><tr><td>digital</td><td>0</td><td>1</td><td>0</td></tr><tr><td>information</td><td>1</td><td>1</td><td>0</td></tr></table>
<p>This 4x3 table is a subset of the full |V| x |V| matrix. Each word is a <b>row vector</b> of dimension 1 x |V|. cherry = [1,0,1], strawberry = [0,0,2] (both like pie!), digital = [0,1,0].</p>
<p>A real selection from Wikipedia counts (Davies 2015):</p>
<table class="tbl"><tr><th></th><th>computer</th><th>data</th><th>result</th><th>pie</th><th>sugar</th></tr>
<tr><td>cherry</td><td>2</td><td>8</td><td>9</td><td>442</td><td>25</td></tr><tr><td>strawberry</td><td>0</td><td>0</td><td>1</td><td>60</td><td>19</td></tr><tr><td>digital</td><td>1670</td><td>1683</td><td>85</td><td>5</td><td>4</td></tr><tr><td>information</td><td>3325</td><td>3982</td><td>378</td><td>5</td><td>13</td></tr></table>
<p>Plot digital [1683, 1670] and information [3982, 3325] on axes data (x) and computer (y): both arrows point up-right in nearly the same direction.</p>
<div class="eli5"><b>🧸 ELI5:</b> It is a "who sits next to whom" chart. Cherry and strawberry both sit next to pie and sugar; digital and information both sit next to data and computer.</div>
<div class="warn">⚠️ The matrix is |V| x |V|, maybe 50,000 x 50,000, and most entries are zero. These are <b>sparse vectors</b>; we store them with sparse-matrix tricks.</div>`
    },
    { title: 'Dot product and cosine similarity', emoji: '📐', widget: 'cosine', slides: [47, 48, 49, 50, 51, 52],
      body: `
<p>How similar are two word vectors? Start with the <span class="term">dot product</span>:</p>
<div class="formula">v · w = Σ<sub>i</sub> v<sub>i</sub> w<sub>i</sub> = v<sub>1</sub>w<sub>1</sub> + v<sub>2</sub>w<sub>2</sub> + ... + v<sub>N</sub>w<sub>N</sub></div>
<p>It is large when both vectors have large values in the <b>same</b> dimensions, and 0 for vectors with zeros in different dimensions (orthogonal).</p>
<div class="warn">⚠️ <b>Problem:</b> the raw dot product favours <b>long vectors</b>. Frequent words (of, the, you) co-occur with many words many times, so they have long vectors and big dot products with everything. Vector length: |v| = sqrt(Σ v<sub>i</sub><sup>2</sup>).</div>
<p><b>Fix: divide by both lengths.</b> From a·b = |a||b|cos θ we get the <span class="term">cosine</span>:</p>
<div class="formula">cosine(v, w) = (v · w) / (|v| |w|) = Σ v<sub>i</sub>w<sub>i</sub> / ( sqrt(Σ v<sub>i</sub><sup>2</sup>) · sqrt(Σ w<sub>i</sub><sup>2</sup>) )</div>
<ul><li>+1: same direction</li><li>0: orthogonal</li><li>-1: opposite directions</li></ul>
<p>Raw counts are non-negative, so cosine between count vectors ranges only from 0 to 1.</p>
<div class="eli5"><b>🧸 ELI5:</b> Two people pointing at things. Cosine asks only "are you pointing the same way?", not "how long are your arms?". A famous word shouts louder (longer arrow), but cosine ignores loudness.</div>
<div class="example"><b>Lecture example (pie, data, computer):</b> cherry = [442, 8, 2], digital = [5, 1683, 1670], information = [5, 3982, 3325].<br>
cos(cherry, information) = (442·5 + 8·3982 + 2·3325) / (sqrt(442²+8²+2²) · sqrt(5²+3982²+3325²)) = 40,716 / (442.07 · 5188.4) ≈ <b>.017</b><br>
cos(digital, information) = (5·5 + 1683·3982 + 1670·3325) / (sqrt(5²+1683²+1670²) · sqrt(5²+3982²+3325²)) ≈ <b>.996</b><br>
So information is far closer to digital than to cherry, which is sensible. In the picture (dimension 1 'pie', dimension 2 'computer'), cherry points up, digital and information point right with a tiny angle between them.</div>
<div class="tip">💡 If you pre-normalise every vector to length 1 (a unit vector), dot product equals cosine.</div>`
    },
    { title: 'Sparse versus dense vectors', emoji: '🪶', slides: [55, 56, 57, 58],
      body: `
<table class="tbl"><tr><th></th><th>Count vectors (even tf-idf)</th><th>Learned embeddings</th></tr>
<tr><td>length</td><td>long, |V| = 20,000-50,000</td><td>short, 50-1000</td></tr>
<tr><td>values</td><td>sparse: mostly zeros</td><td>dense: mostly non-zero</td></tr></table>
<p>Why dense?</p>
<ul>
<li>Short vectors are easier to use as <b>features</b> in machine learning (fewer weights to tune).</li>
<li>Dense vectors <b>generalise</b> better than explicit counts.</li>
<li>They capture <b>synonymy</b> better: <i>car</i> and <i>automobile</i> are different dimensions in a count vector, so a word whose neighbour is <i>car</i> and a word whose neighbour is <i>automobile</i> look unrelated, though they should be similar.</li>
<li>In practice, they work better.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Sparse = a giant checklist of 50,000 yes/no boxes, nearly all empty. Dense = a short colour code like "a bit of blue, a lot of orange". The code squeezes the meaning in.</div>
<p><b>Methods for short dense vectors:</b> neural-language-model inspired (word2vec skip-gram and CBOW, GloVe); SVD (a special case is LSA, Latent Semantic Analysis). These are <span class="term">static embeddings</span>: one vector per word type. The alternative, <b>contextual embeddings</b> (ELMo, BERT), computes a separate vector for each token in its context.</p>
<p>You can download word2vec (Mikolov et al.) and GloVe (Pennington, Socher, Manning) vectors.</p>`
    },
    { title: 'Word2vec: predict instead of count (skip-gram with negative sampling)', emoji: '🎯', slides: [59, 60, 61, 62, 63, 64, 65, 66, 67, 68],
      body: `
<p>word2vec is a popular, very fast to train embedding method with code on the web. Idea: <b>predict rather than count</b>. We use <span class="term">skip-gram with negative sampling (SGNS)</span>.</p>
<p>Instead of counting how often w occurs near "apricot", train a classifier on a binary task: <i>"Is w likely to show up near apricot?"</i> We do not care about the task itself; we keep the learned <b>weights as the embeddings</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> A guessing game. We show a pair of words and ask "do these two usually hang out together?" To get good at the game, the model has to give each word a vector that says who its friends are. The vectors are the real prize.</div>
<p><b>Self-supervision:</b> a word c that really occurs near apricot is automatically the "correct answer". No human labels needed.</p>
<ol><li>Treat the target word t and a neighbouring context word c as <b>positive</b> examples.</li><li>Randomly sample other words from the lexicon as <b>negative</b> examples.</li><li>Train logistic regression to tell the two apart.</li><li>Use the learned weights as embeddings.</li></ol>
<p>Training data with a ±2 window: "...lemon, a [tablespoon of <b>apricot</b> jam, a] pinch..." has context c1 = tablespoon, c2 = of, c3 = jam, c4 = a. The classifier gets pairs like (apricot, jam) and (apricot, aardvark) and outputs P(+|w,c) and P(-|w,c) = 1 - P(+|w,c).</p>
<p><b>Similarity from dot product:</b> similar vectors have a high dot product, so Sim(w,c) ∝ w · c. But a dot product is not a probability (neither is cosine), so we squash it with the <span class="term">sigmoid</span>:</p>
<div class="formula">P(+|w,c) = σ(c · w) = 1 / (1 + exp(-c · w))<br>P(-|w,c) = 1 - P(+|w,c) = σ(-c · w) = 1 / (1 + exp(c · w))</div>
<div class="example"><b>Tiny example.</b> If c · w = 0, P(+) = 0.5. If c · w = 2, P(+) = 0.88. If c · w = -2, P(+) = 0.12.</div>
<p>For a window of L context words we assume they are independent and multiply:</p>
<div class="formula">P(+|w, c<sub>1:L</sub>) = Π σ(c<sub>i</sub> · w)&nbsp;&nbsp;&nbsp;&nbsp;log P(+|w, c<sub>1:L</sub>) = Σ log σ(c<sub>i</sub> · w)</div>
<p>We need <b>two embedding matrices</b>: W for target words (rows 1..|V|) and C for context and noise words (rows |V|+1..2|V|), each row d-dimensional. Together they are the parameters θ.</p>`
    },
    { title: 'Word2vec: training with loss and gradient descent', emoji: '🏋️', slides: [71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82],
      body: `
<p>For each positive pair we also grab <b>k negative pairs</b>, sampling noise words by (adjusted) frequency. With target apricot, positives are (apricot, tablespoon), (apricot, of), (apricot, jam), (apricot, a); negatives could be (apricot, aardvark), (apricot, my), (apricot, where), (apricot, coaxial), (apricot, seven), (apricot, forever), (apricot, dear), (apricot, if).</p>
<p><b>Goal:</b> make the target-context similarity <b>high</b> for positive pairs and <b>low</b> for negative pairs.</p>
<h4>Loss for one positive pair with k negatives</h4>
<div class="formula">L<sub>CE</sub> = -[ log σ(c<sub>pos</sub> · w) + Σ<sub>i=1..k</sub> log σ(-c<sub>neg<sub>i</sub></sub> · w) ]</div>
<p>Step by step: we want to maximise P(+|w,c<sub>pos</sub>) times the product of P(-|w,c<sub>neg<sub>i</sub></sub>); take log to turn the product into a sum; use P(-) = 1 - P(+) = σ(-c · w); put a minus in front to get a loss to <i>minimise</i>.</p>
<div class="example"><b>Number check.</b> w · c<sub>pos</sub> = 0 and one negative with w · c<sub>neg</sub> = 1: loss = -log σ(0) - log σ(-1) = 0.693 + 1.313 = <b>2.006</b>. Lower is better.</div>
<h4>Gradient descent reminder</h4>
<p>Move opposite to the gradient: w<sup>t+1</sup> = w<sup>t</sup> - η · dL/dw. A higher learning rate η means faster (but riskier) steps.</p>
<h4>The derivatives (and updates)</h4>
<div class="formula">∂L/∂c<sub>pos</sub> = [σ(c<sub>pos</sub>·w) - 1] w<br>∂L/∂c<sub>neg</sub> = [σ(c<sub>neg</sub>·w)] w<br>∂L/∂w = [σ(c<sub>pos</sub>·w) - 1] c<sub>pos</sub> + Σ [σ(c<sub>neg<sub>i</sub></sub>·w)] c<sub>neg<sub>i</sub></sub></div>
<div class="formula">c<sub>pos</sub> ← c<sub>pos</sub> - η [σ(c<sub>pos</sub>·w) - 1] w<br>c<sub>neg</sub> ← c<sub>neg</sub> - η [σ(c<sub>neg</sub>·w)] w<br>w ← w - η ( [σ(c<sub>pos</sub>·w) - 1] c<sub>pos</sub> + Σ [σ(c<sub>neg<sub>i</sub></sub>·w)] c<sub>neg<sub>i</sub></sub> )</div>
<div class="eli5"><b>🧸 ELI5:</b> Picture the vectors as magnets on a table. "Apricot" and "jam" are pulled together. "Apricot" and "matrix", "apricot" and "Tolstoy" are pushed apart. Repeat millions of times and friends end up in clusters. (This is the slide picture: green arrow = move closer, red arrows = move apart, k = 2.)</div>
<div class="example"><b>One step.</b> w = [1,0], c<sub>pos</sub> = [0,1], c<sub>neg</sub> = [1,0], η = 0.5. σ(w·c<sub>pos</sub>) = σ(0) = 0.5, σ(w·c<sub>neg</sub>) = σ(1) = 0.731. New c<sub>pos</sub> = [0.25, 1], new c<sub>neg</sub> = [0.634, 0], new w = [1 - 0.5·0.731, 0.25] = [0.634, 0.25]. (Use the <i>old</i> c vectors when updating w.)</div>
<h4>Two sets of embeddings</h4>
<p>SGNS learns a target matrix W and a context matrix C. It is common to <b>add them</b>: word i is w<sub>i</sub> + c<sub>i</sub>.</p>
<h4>Summary</h4>
<p>Start with |V| random d-dimensional vectors; take co-occurring pairs as positives and non-co-occurring pairs as negatives; train the classifier by slowly adjusting all embeddings; then <b>throw away the classifier and keep the embeddings</b>.</p>`
    },
    { title: 'Properties of embeddings: windows and analogies', emoji: '👑', widget: 'cosine', slides: [85, 86, 87, 88, 89],
      body: `
<h4>Window size changes the kind of neighbour</h4>
<ul><li><b>Small window (±2):</b> nearest words are <i>syntactically</i> similar words in the same taxonomy. Hogwarts' neighbours: other fictional schools (Sunnydale, Evernight, Blandings).</li>
<li><b>Large window (±5):</b> nearest words are <i>related</i> words from the same semantic field. Hogwarts' neighbours: Dumbledore, half-blood, Malfoy.</li></ul>
<p>So small windows give "similarity", large windows give "relatedness" (recall coffee/tea vs coffee/cup).</p>
<h4>Analogies: the parallelogram model</h4>
<p>Rumelhart and Abrahamson (1973): to solve <i>apple : tree :: grape : ?</i>, take the vector from apple to tree and add it to grape: tree - apple + grape lands near <b>vine</b>. With word2vec/GloVe: king - man + woman is close to <b>queen</b>; Paris - France + Italy is close to <b>Rome</b>.</p>
<div class="formula">b̂* = argmax<sub>x</sub> distance(x, a* - a + b) &nbsp;&nbsp; (for a : a* :: b : b*)</div>
<div class="eli5"><b>🧸 ELI5:</b> "Take king, remove the man-ness, add woman-ness." The arrows male-to-female are parallel across the map (the GloVe plot shows brother/sister, nephew/niece, man/woman, sir/madam, king/queen all with similar arrows).</div>
<div class="warn">⚠️ <b>Caveats:</b> it seems to work only for frequent words, small distances and certain relations (countries-capitals, parts of speech), not others (Linzen 2016, Gladkova et al. 2016, Ethayarajh et al. 2019). In practice the input words themselves are excluded from the answer. Analogy is still an open research area.</div>`
    },
    { title: 'Embeddings, history and cultural bias', emoji: '🕰️', slides: [90, 91, 92, 93],
      body: `
<h4>A window onto historical semantics</h4>
<p>Train embeddings on different decades of text (~30 million books, 1850-1990, Google Books; Hamilton, Leskovec and Jurafsky 2016) and watch meanings move. In the slide: <b>gay</b> moves from "daft, flaunting, tasteful" (1900s) via "bright, witty" (1950s) to "homosexual, lesbian" (1990s); <b>broadcast</b> moves from "sow, seed, scatter" (1850s) to "radio, television" (1990s); <b>awful</b> moves from "solemn, majestic" to "terrible, appalling".</p>
<h4>Embeddings reflect cultural bias</h4>
<p>Bolukbasi et al. (2016): "Paris : France :: Tokyo : x" gives Japan (good), but "father : doctor :: mother : x" gives <b>nurse</b>, and "man : computer programmer :: woman : x" gives <b>homemaker</b>. Embeddings learn the stereotypes in their training text; if used in e.g. hiring searches for programmers they could bias hiring.</p>
<h4>Using embeddings to study bias</h4>
<p>Garg, Schiebinger, Jurafsky and Zou (2018) computed a bias score per adjective: how much closer it is to "woman" synonyms than to "man" synonyms (or to names of ethnic groups).</p>
<ul><li>Competence adjectives (smart, wise, brilliant, resourceful, thoughtful, logical) were biased toward men, slowly decreasing 1960-1990.</li><li>Dehumanising adjectives (barbaric, monstrous, bizarre) were biased toward Asians in the 1930s, decreasing over the 20th century.</li><li>These match old surveys from the 1930s.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> The model is a mirror that reads everything people wrote. If the writing was unfair, the mirror shows the unfairness. That makes it a useful tool for studying history, and a risk when we use it to make decisions.</div>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title: Word Meaning', says: 'Vector Semantics & Embeddings - Word Meaning.', explain: 'Title slide of the first part. We begin by asking what words even mean.' },
    { slides: [2], title: 'What do words mean?', says: 'N-gram or text classification methods so far: words are just strings (or indices w_i in a vocabulary list). That is not very satisfactory! Introductory logic: the meaning of "dog" is DOG; cat is CAT; for all x DOG(x) implies MAMMAL(x). Old joke by Barbara Partee 1967: Q: What is the meaning of life? A: LIFE. That seems hardly better!',
      explain: 'Up to now a word was an arbitrary ID, so "dog" and "puppy" look as different as "dog" and "tax". Naming the meaning with the same word in capitals (DOG) is a circular answer, as the joke shows.' },
    { slides: [3], title: 'Desiderata', says: 'What should a theory of word meaning do for us? Let us look at some desiderata, from lexical semantics, the linguistic study of word meaning.',
      explain: 'Desiderata = wish list. We will collect properties of meaning (senses, synonymy, similarity...) that a computer model should capture.' },
    { slides: [4], title: 'Lemmas and senses', says: 'lemma: mouse (N). Sense 1: any of numerous small rodents... Sense 2: a hand-operated device that controls a cursor... (modified from WordNet). A sense or "concept" is the meaning component of a word. Lemmas can be polysemous (have multiple senses).',
      visual: 'Word "mouse (N)" in the middle with a blue arrow labelled "lemma" pointing to it, and two blue arrows labelled "sense" pointing to the two numbered definitions (rodent, computer device).',
      explain: 'The lemma is the word form in the dictionary; the senses are its meanings. Mouse is polysemous: animal or gadget.' },
    { slides: [5, 6], title: 'Synonymy', says: 'Synonyms have the same meaning in some or all contexts: filbert/hazelnut, couch/sofa, big/large, automobile/car, vomit/throw up, water/H2O. Note that there are probably no examples of perfect synonymy, even if many aspects of meaning are identical; they may differ in politeness, slang, register, genre, etc.',
      explain: 'Words that can usually replace each other. But hardly ever perfectly: "throw up" is more casual than "vomit".' },
    { slides: [7], title: 'Synonymy? Test cases', says: 'water/H2O: "H2O" in a surfing guide? big/large: my big sister != my large sister.',
      explain: 'Two examples where swapping a supposed synonym changes the feel or even the meaning. A big sister is an older sister; a large sister is physically large.' },
    { slides: [8], title: 'The Linguistic Principle of Contrast', says: 'Difference in form implies difference in meaning.',
      explain: 'If a language has two different words, they most likely differ somewhere in meaning or use. So perfect synonyms are rare.' },
    { slides: [9], title: 'Abbe Gabriel Girard, 1718', says: 'Re: "exact" synonyms: "je ne crois pas qu il y ait de mot synonime dans aucune Langue" [I do not believe that there is a synonymous word in any language]. Thanks to Mark Aronoff!',
      visual: 'The quote in old French on the left with its English translation, and on the right the title page of Girard\'s 1718 book La Justesse de la Langue Francoise, ou les differentes significations des mots qui passent pour synonimes.',
      explain: 'A historical source for the principle of contrast: even in 1718 a French abbot argued that there are no exact synonyms.' },
    { slides: [10, 11], title: 'Similarity and human ratings', says: 'Words with similar meanings. Not synonyms, but sharing some element of meaning: car, bicycle; cow, horse. Ask humans how similar 2 words are (SimLex-999, Hill et al. 2015): vanish/disappear 9.8, behave/obey 7.3, belief/impression 5.95, muscle/bone 3.65, modest/flexible 0.98, hole/agreement 0.3.',
      visual: 'A 3-column table (word1, word2, similarity) with six rows ordered from very similar (9.8) down to nearly unrelated (0.3).',
      explain: 'Humans give each pair a score from 0 to 10. Later we can check whether our vector model gives the same ranking, which is a standard test of embedding quality.' },
    { slides: [12], title: 'Relatedness (association)', says: 'Also called "word association". Words can be related in any way, perhaps via a semantic frame or field. coffee, tea: similar. coffee, cup: related, not similar.',
      explain: 'Similar means you could swap them; related means they belong to the same situation.' },
    { slides: [13], title: 'Semantic field', says: 'Words that cover a particular semantic domain and bear structured relations with each other. hospitals: surgeon, scalpel, nurse, anaesthetic, hospital. restaurants: waiter, menu, plate, food, menu, chef. houses: door, roof, kitchen, family, bed.',
      explain: 'A topic neighbourhood. Words in a field often appear in the same texts.' },
    { slides: [14], title: 'Antonymy', says: 'Senses that are opposites with respect to only one feature of meaning; otherwise they are very similar! dark/light, short/long, fast/slow, rise/fall, hot/cold, up/down, in/out. Antonyms can define a binary opposition or be at opposite ends of a scale (long/short, fast/slow), or be reversives (rise/fall, up/down).',
      explain: 'Hot and cold differ in just the temperature feature; everything else (it is a temperature word, used the same way) is shared.',
      tip: 'Antonyms are very similar in distribution, which is a known weakness of embeddings.' },
    { slides: [15], title: 'Connotation (sentiment)', says: 'Words have affective meanings: positive connotations (happy), negative (sad). Connotations can be subtle: positive - copy, replica, reproduction; negative - fake, knockoff, forgery. Evaluation (sentiment!): positive (great, love), negative (terrible, hate).',
      explain: 'Same object, different feeling. This is why connotation matters for sentiment analysis.' },
    { slides: [16], title: 'Connotation: Osgood\'s three dimensions', says: 'Osgood et al. (1957): words vary along 3 affective dimensions: valence (pleasantness), arousal (intensity of emotion), dominance (degree of control). Values from the NRC VAD Lexicon (Mohammad 2018).',
      visual: 'A table with rows Valence, Arousal, Dominance and two Word/Score column pairs: Valence: love 1.000, happy 1.000 versus toxic 0.008, nightmare 0.005. Arousal: elated 0.960, frenzy 0.965 versus mellow 0.069, napping 0.046. Dominance: powerful 0.991, leadership 0.983 versus weak 0.045, empty 0.081.',
      explain: 'Left column shows words that score very high on a dimension, right column words that score very low. Every word becomes three numbers.' },
    { slides: [17], title: 'So far', says: 'Concepts or word senses have a complex many-to-many association with words (homonymy, multiple senses). They have relations with each other: synonymy, antonymy, similarity, relatedness, connotation.',
      explain: 'Recap of the desiderata. Next: a model that captures these through vectors.' },
    { slides: [18, 19], title: 'Section titles', says: 'Word Meaning; Vector Semantics (title slides).', explain: 'Divider slides: part one (word meaning) ends, part two (vector semantics) begins.' },
    { slides: [20], title: 'Computational models of word meaning', says: 'Can we build a theory of how to represent word meaning that accounts for at least some of the desiderata? We will introduce vector semantics: the standard model in language processing! Handles many of our goals!',
      explain: 'Vector semantics = represent each word as a list of numbers.' },
    { slides: [21], title: 'Ludwig Wittgenstein', says: 'PI #43: "The meaning of a word is its use in the language."',
      explain: 'Meaning is not a hidden object; it is how people use the word.' },
    { slides: [22], title: 'Define words by their usages', says: 'One way to define "usage": words are defined by their environments (the words around them). Zellig Harris (1954): If A and B have almost identical environments we say that they are synonyms.',
      explain: 'This is the distributional hypothesis: similar company, similar meaning.' },
    { slides: [23], title: 'What does ongchoi mean?', says: 'Sentences: Ong choi is delicious sauteed with garlic. Ong choi is superb over rice. Ong choi leaves with salty sauces. And you have also seen: spinach sauteed with garlic over rice; chard stems and leaves are delicious; collard greens and other salty leafy greens. Conclusion: ongchoi is a leafy green like spinach, chard, or collard greens, based on words like leaves, delicious, sauteed.',
      visual: 'Bold words (sauteed with garlic, over rice, leaves, delicious, salty) are highlighted in both groups of sentences to show shared context.',
      explain: 'The shared context words reveal that ongchoi sits in the same neighbourhood as spinach and chard, even if you never saw a definition.' },
    { slides: [24], title: 'Ongchoi: Water Spinach', says: 'Ongchoi: Ipomoea aquatica, "Water Spinach". Names: kangkong, rau muong, and the Chinese word. Photo: Yamaguchi, Wikimedia Commons.',
      visual: 'A photo of a bundle of long green leafy stems next to the plant\'s names in several languages.',
      explain: 'The real plant: a leafy green vegetable. The guess from distribution was right.' },
    { slides: [25], title: 'Idea 1: meaning by linguistic distribution', says: 'Let us define the meaning of a word by its distribution in language use, meaning its neighbouring words or grammatical environments.', explain: 'First idea: a word is the pattern of its neighbours.' },
    { slides: [26], title: 'Idea 2: meaning as a point in space', says: 'Osgood et al. 1957: 3 affective dimensions for a word: valence (pleasantness), arousal (intensity of emotion), dominance (degree of control). NRC VAD Lexicon (Mohammad 2018). Hence the connotation of a word is a vector in 3-space.',
      visual: 'The same Valence/Arousal/Dominance score table as before (love, happy, elated, frenzy, powerful, leadership versus toxic, nightmare, mellow, napping, weak, empty).',
      explain: 'Three numbers = a point in 3-D space. Second idea: describe meaning as coordinates.' },
    { slides: [27], title: 'Combining the two ideas', says: 'Idea 1: defining meaning by linguistic distribution. Idea 2: meaning as a point in multidimensional space.', explain: 'Embeddings will combine both: coordinates computed from the distribution of neighbours.' },
    { slides: [28], title: 'Meaning as a point in space based on distribution', says: 'Each word = a vector (not just "good" or "w45"). Similar words are "nearby in semantic space". We build this space automatically by seeing which words are nearby in text.',
      visual: 'A 2-D scatter of small dots with word labels: "sweet" in large type with candy, chocolate, cream, honey, juice nearby; rice, corn, beef, potatoes, fried, soup, wine, drink, cider in other regions.',
      explain: 'A 2-D picture of a word space: food and taste words cluster into neighbourhoods around sweet.' },
    { slides: [29], title: 'We define meaning of a word as a vector', says: 'Called an "embedding" because it is embedded into a space. The standard way to represent meaning in NLP: every modern NLP algorithm uses embeddings as the representation of word meaning. A fine-grained model of meaning for similarity.',
      explain: 'Embedding = the vector that stands for a word. It is used everywhere, including in today\'s large language models.' },
    { slides: [30], title: 'Intuition: why vectors?', says: 'Sentiment analysis. With words, a feature is a word identity, e.g. Feature 5: "the previous word was terrible"; it requires the exact same word in training and test. With embeddings, the feature is a word vector, e.g. [35,22,17,...]; in test we might see a similar vector [34,21,14]. We can generalise to similar but unseen words!!!',
      explain: 'Learning something about "terrible" automatically transfers to "awful" because their vectors are close.' },
    { slides: [31], title: 'Two kinds of embeddings', says: 'Simple count embeddings: sparse vectors; words represented by counts of nearby words; later for information retrieval augmented to tf-idf. Word2vec: dense vectors; created by training a classifier to predict whether a word is likely to appear nearby; later extensions called contextual embeddings.',
      explain: 'Roadmap: first counting (sparse), then predicting (dense).' },
    { slides: [32], title: 'Computing with meaning representations', says: 'From now on: computing with meaning representations instead of string representations. Zhuangzi, Chapter 26: Nets are for fish; once you get the fish, you can forget the net. Words are for meaning; once you get the meaning, you can forget the words.',
      visual: 'The Chinese text with its English translation underneath, attributed to Zhuangzi.',
      explain: 'A poetic way to say: words are just the net; the vector is the fish (the meaning) we want to compute with.' },
    { slides: [33, 34], title: 'Section titles', says: 'Vector Semantics; Count-based embeddings.', explain: 'Divider slides leading into count-based embeddings.' },
    { slides: [35], title: 'Neighbourhoods and the word-context matrix', says: 'Remember the intuition: words with similar neighbourhoods have similar meanings. How to measure a word\'s neighbourhood? Word-context matrix (a kind of co-occurrence matrix): each row represents a word in the vocabulary; each column represents how often each other word in the vocabulary appears nearby.',
      explain: 'Make a big table: who appears near whom, and how many times.' },
    { slides: [36], title: 'Word-Context Matrix (picture)', says: 'How often does agate occur near abacus?',
      visual: 'A big grid. Rows and columns are labelled with the same vocabulary list: aardvark, abacus, adept, affect, agate, ..., zydeco. One cell (row abacus, column agate) is highlighted in orange with an arrow to the question text.',
      explain: 'Rows are target words, columns are context words; the highlighted cell holds the count of agate near abacus. Both axes use the same vocabulary.' },
    { slides: [37], title: 'What does "nearby" mean?', says: 'For right now let us say "within 4 words".', explain: 'We use a window of 4 words left and right. Smaller windows are more common in practice.' },
    { slides: [38, 39], title: 'One set of 4-word contexts; mini-matrix question', says: 'Four windows: "is traditionally followed by [cherry] pie, a traditional dessert"; "often mixed, such as [strawberry] rhubarb pie. Apple pie"; "computer peripherals and personal [digital] assistants. These devices usually"; "a computer. This includes [information] available on the internet". Mini-matrix of 3 words: how often do "a", "computer" and "pie" occur in the context of "cherry"?',
      visual: 'Four lines of text, each with a bold target word in the centre (cherry, strawberry, digital, information) with its left and right context.',
      explain: 'Count for cherry: "a" once (in "a traditional dessert"), "computer" zero, "pie" once. The next slide fills the whole table.' },
    { slides: [40], title: 'The mini-matrix for 4 words and 3 contexts', says: 'Same four windows with the resulting count table below.',
      visual: 'Windows at the top, a blue table below with columns a, computer, pie; the cherry row (1, 0, 1) is circled in red.',
      explain: 'cherry = [1,0,1], strawberry = [0,0,2], digital = [0,1,0], information = [1,1,0]. Circled row = the vector for cherry.' },
    { slides: [41], title: 'The 4x3 matrix and row vectors', says: 'This 4x3 matrix is a subset of the full |V| x |V| matrix. Each word is represented by a row vector with dimensionality [1 x |V|], with co-occurrence counts with each other word.',
      visual: 'The blue table (a, computer, pie) with the cherry row outlined in red; table values: cherry 1 0 1, strawberry 0 0 2, digital 0 1 0, information 1 1 0.',
      explain: 'Each row is that word\'s vector. Cherry and strawberry both have a non-zero pie entry, so they look alike.' },
    { slides: [42], title: 'A selection from a larger word-context matrix', says: 'Counts from Wikipedia for context words aardvark, computer, data, result, pie, sugar.',
      visual: 'Table: cherry 0 | 2 8 9 442 25; strawberry 0 | 0 0 1 60 19; digital 0 | 1670 1683 85 5 4; information 0 | 3325 3982 378 5 13. The digital row is circled in red.',
      explain: 'Cherry has big numbers for pie (442) and sugar (25); digital and information have big numbers for computer and data. So the pairs cherry/strawberry and digital/information are similar.' },
    { slides: [43], title: 'Plotting digital and information', says: 'Vectors for digital [1683, 1670] and information [3982, 3325] on axes data (x) and computer (y).',
      visual: 'A 2-D plot: x axis "data" 1000-4000, y axis "computer" 1000-4000. A green arrow from the origin to digital at about (1683,1670) and a longer blue arrow to information at (3982,3325), pointing in nearly the same direction.',
      explain: 'Meaning as geometry: arrows with a small angle between them mean similar words. Note the information arrow is longer (more frequent word).' },
    { slides: [44], title: 'The word-context matrix is sparse', says: 'Word-context matrix is |V| x |V|. This could be 50,000 x 50,000. Most of these numbers are zero! So these are sparse vectors. There are efficient algorithms for storing and computing with sparse matrices.',
      explain: '2.5 billion cells, nearly all 0. We store only the non-zeros.' },
    { slides: [45, 46], title: 'Section titles', says: 'Count-based embeddings; Cosine for computing word similarity.', explain: 'Dividers into the similarity measure.' },
    { slides: [47], title: 'Dot product', says: 'The dot product between two vectors is a scalar: v · w = sum v_i w_i = v1w1 + v2w2 + ... + vNwN. It tends to be high when the two vectors have large values in the same dimensions. It can thus be a useful similarity metric.',
      explain: 'Example: [1,0,1] · [1,1,0] = 1·1 + 0·1 + 1·0 = 1. Multiply matching positions, then add.' },
    { slides: [48], title: 'Problem with raw dot product', says: 'Dot product favours long vectors. It is higher if a vector is longer (has higher values in many dimensions). Vector length |v| = sqrt(sum v_i^2). Frequent words (of, the, you) have long vectors (they occur many times with other words). So dot product overly favours frequent words.',
      explain: 'A frequent word has big counts everywhere, so its dot product with anything is big, regardless of real similarity. We want similarity independent of frequency.' },
    { slides: [49], title: 'Cosine for word similarity', says: 'cosine(v, w) = (v · w) / (|v||w|) = sum v_i w_i / (sqrt(sum v_i^2) sqrt(sum w_i^2)). Based on the dot product definition a · b = |a||b| cos(theta), so a · b / (|a||b|) = cos(theta).',
      visual: 'Large formula of cosine as a fraction, then below it the two lines a·b = |a||b|cosθ and a·b/(|a||b|) = cosθ.',
      explain: 'Divide the dot product by both lengths: only direction remains.' },
    { slides: [50], title: 'Cosine as a similarity metric', says: '-1: vectors point in opposite directions. +1: vectors point in the same direction. 0: vectors are orthogonal. But since raw frequency values are non-negative, the cosine for term-term matrix vectors ranges from 0 to 1.',
      visual: 'A cosine curve plotted from 0 to 360 degrees, starting at +1, crossing 0 at 90, hitting -1 at 180 and returning to +1 at 360.',
      explain: 'Angle 0 gives 1, 90 degrees gives 0, 180 degrees gives -1. Counts are never negative so we never go below 0.' },
    { slides: [51], title: 'Cosine examples', says: 'Table (pie, data, computer): cherry 442 8 2; digital 5 1683 1670; information 5 3982 3325. cos(cherry, information) = (442*5 + 8*3982 + 2*3325) / (sqrt(442^2+8^2+2^2) sqrt(5^2+3982^2+3325^2)) = .017. cos(digital, information) = (5*5 + 1683*3982 + 1670*3325) / (sqrt(5^2+1683^2+1670^2) sqrt(5^2+3982^2+3325^2)) = .996.',
      visual: 'An orange-headed table of the three vectors on the right and two big fractions on the left giving .017 and .996.',
      explain: 'Numerator for cherry: 2210 + 31856 + 6650 = 40,716. Cherry is almost orthogonal to information (.017), while digital is almost the same direction (.996). The model decides that information is way closer to digital than to cherry, which is sensible.',
      tip: 'Remember the pair of numbers: .017 (cherry) vs .996 (digital).' },
    { slides: [52], title: 'Visualizing cosines (angles)', says: 'Dimension 1: pie; dimension 2: computer. Vectors cherry, digital, information.',
      visual: 'A 2-D plot with y axis "pie" (up to 500) and x axis "computer" (500-3000). Cherry is a short arrow pointing up. Digital and information are arrows along the x axis, with a green arc marking the large angle between cherry and digital.',
      explain: 'Cherry points up (lots of pie), digital and information point right (lots of computer). The angle between digital and information is tiny, so cosine is near 1.' },
    { slides: [53, 54], title: 'Section titles', says: 'Cosine for computing word similarity; Word2vec.', explain: 'Dividers into the second kind of embeddings.' },
    { slides: [55], title: 'Sparse versus dense vectors', says: 'Count vectors (even if weighted by tf-idf): long (length |V| = 20,000 to 50,000), sparse (most elements zero). Alternative: learn vectors which are short (length 50-1000) and dense (most elements non-zero).',
      explain: 'Compress the huge mostly-zero vectors into short vectors full of useful numbers.' },
    { slides: [56], title: 'Why dense vectors?', says: 'Short vectors may be easier to use as features in machine learning (fewer weights to tune). Dense vectors may generalise better than explicit counts. They may do better at capturing synonymy: car and automobile are synonyms but distinct dimensions; a word with car as a neighbour and a word with automobile as a neighbour should be similar, but are not. In practice, they work better.',
      explain: 'In sparse vectors, "car" and "automobile" never match. Dense vectors can put them in the same place.' },
    { slides: [57], title: 'Common methods for short dense vectors', says: 'Neural-language-model inspired models: word2vec (skipgram, CBOW), GloVe. Singular Value Decomposition (SVD); a special case is LSA (Latent Semantic Analysis). Alternative to static embeddings: contextual embeddings (ELMo, BERT), which compute distinct embeddings for a word in its context, separate for each token.',
      explain: 'Static = one vector per word type ("bank" always the same). Contextual = a different vector in each sentence ("river bank" vs "bank account").' },
    { slides: [58], title: 'Static embeddings you can download', says: 'Word2vec (Mikolov et al.): code.google.com/archive/p/word2vec. GloVe (Pennington, Socher, Manning): nlp.stanford.edu/projects/glove.', explain: 'Ready-made vectors exist, so you do not need to train from scratch.' },
    { slides: [59], title: 'Word2vec', says: 'Popular embedding method; very fast to train; code available on the web. Idea: predict rather than count. Word2vec provides various options. We will do skip-gram with negative sampling (SGNS).', explain: 'Instead of a table of counts, we train a small predictor and keep what it learns.' },
    { slides: [60], title: 'Word2vec: the prediction task', says: 'Instead of counting how often each word w occurs near "apricot": train a classifier on a binary prediction task - is w likely to show up near apricot? We do not actually care about this task, but we take the learned classifier weights as the word embeddings. Big idea: self-supervision. A word c that occurs near apricot in the corpus acts as the gold "correct answer"; no need for human labels (Bengio et al. 2003; Collobert et al. 2011).',
      explain: 'The text labels itself, so we can train on billions of words for free.' },
    { slides: [61], title: 'Approach: predict if c is a neighbour', says: '1. Treat the target word t and a neighbouring context word c as positive examples. 2. Randomly sample other words in the lexicon to get negative examples. 3. Use logistic regression to train a classifier to distinguish those two cases. 4. Use the learned weights as the embeddings.', explain: 'The four-step recipe of SGNS. The next slides detail each step.' },
    { slides: [62], title: 'Skip-gram training data', says: 'Assume a +/- 2 word window, given training sentence: ...lemon, a [tablespoon of apricot jam, a] pinch... c1 = tablespoon, c2 = of, [target] apricot, c3 = jam, c4 = a.',
      visual: 'A sentence with the window highlighted in yellow and the target word apricot in red; labels c1, c2, [target], c3, c4 under the words.',
      explain: 'Two words on each side of the target are its context.' },
    { slides: [63], title: 'Skip-gram classifier', says: 'Goal: train a classifier that is given a candidate (word, context) pair, e.g. (apricot, jam), (apricot, aardvark), and assigns each pair a probability P(+|w,c) and P(-|w,c) = 1 - P(+|w,c).',
      explain: '(apricot, jam) should get a high probability, (apricot, aardvark) a low one.' },
    { slides: [64], title: 'Similarity from dot product', says: 'Two vectors are similar if they have a high dot product. Cosine is just a normalised dot product. So Similarity(w,c) is proportional to w · c. We need to normalise to get a probability (cosine is not a probability either).',
      explain: 'Dot products can be any real number, but probabilities live in [0,1]; the sigmoid fixes that.' },
    { slides: [65], title: 'Turning dot products into probabilities', says: 'Sim(w,c) is approximately w · c. P(+|w,c) = sigma(c · w) = 1 / (1 + exp(-c · w)). P(-|w,c) = 1 - P(+|w,c) = sigma(-c · w) = 1 / (1 + exp(c · w)).',
      visual: 'Two lines of equations showing the sigmoid and its complement.',
      explain: 'Sigmoid(0) = 0.5; sigmoid(2) = 0.88; sigmoid(-2) = 0.12. A big positive dot product means "probably a real neighbour".' },
    { slides: [66], title: 'Many context words', says: 'P(+|w,c) = sigma(c · w) for one context word. For L context words assume independence and multiply: P(+|w,c_1:L) = product of sigma(c_i · w); log P(+|w,c_1:L) = sum of log sigma(c_i · w).',
      explain: 'Multiply the individual probabilities, or add their logs (adding logs avoids tiny numbers).' },
    { slides: [67], title: 'Skip-gram classifier: summary', says: 'A probabilistic classifier, given a test target word w and its context window of L words c_1:L, estimates the probability that w occurs in this window based on the similarity of w (embeddings) to c_1:L (embeddings). To compute this, we just need embeddings for all the words.',
      explain: 'The only parameters are the embeddings themselves.' },
    { slides: [68], title: 'A set for w and a set for c', says: 'These embeddings we will need: a set for w, a set for c. theta = [W; C]. W holds target words, C holds context and noise words.',
      visual: 'A tall matrix drawn as a column of d-dimensional rows. The top half (rows 1..|V|, words aardvark, apricot, ..., zebra) is labelled W target words; the bottom half (rows |V|+1..2|V|, same words again) is labelled C context & noise words. Each row has a small red box row of numbers. The whole thing is labelled theta.',
      explain: 'Every word has two vectors: one used when it is the target, one when it is context.' },
    { slides: [69, 70], title: 'Section titles', says: 'Word2vec; Word2vec: Learning the embeddings.', explain: 'Dividers into the learning part.' },
    { slides: [71, 72, 73], title: 'Skip-gram training data: positives and negatives', says: '...lemon, a [tablespoon of apricot jam, a] pinch... Positive examples (t,c): apricot tablespoon, apricot of, apricot jam, apricot a. For each positive example we will grab k negative examples, sampling by frequency. Negative examples: apricot aardvark, apricot my, apricot where, apricot coaxial, apricot seven, apricot forever, apricot dear, apricot if.',
      visual: 'The highlighted sentence, then a table of 4 positive pairs on the left and a two-column table of 8 negative pairs on the right (k = 2 negatives for each positive).',
      explain: 'Four positives from the window. With k = 2 that makes 8 negatives, random words that are unlikely to be near apricot.' },
    { slides: [74], title: 'How to learn vectors', says: 'Given the set of positive and negative training instances and an initial set of embedding vectors, adjust the vectors so that we maximise the similarity of the (w, c_pos) pairs from the positive data and minimise the similarity of the (w, c_neg) pairs from the negative data.',
      explain: 'Pull positives together, push negatives apart.' },
    { slides: [75], title: 'Loss function', says: 'L_CE = -log[ P(+|w,c_pos) times the product of P(-|w,c_neg_i) ] = -[ log P(+|w,c_pos) + sum log P(-|w,c_neg_i) ] = -[ log P(+|w,c_pos) + sum log(1 - P(+|w,c_neg_i)) ] = -[ log sigma(c_pos · w) + sum log sigma(-c_neg_i · w) ].',
      visual: 'Four lines of equations, each rewriting the previous one, ending with the sigmoid form.',
      explain: 'Maximise the product of probabilities, take logs, turn into a sum, put a minus sign so that lower is better. Example: w·c_pos = 0 and one negative with w·c_neg = 1 gives loss 0.693 + 1.313 = 2.006.' },
    { slides: [76], title: 'Learning the classifier', says: 'How to learn? Stochastic gradient descent! Adjust the word weights to make the positive pairs more likely and the negative pairs less likely, over the entire training set.', explain: 'Standard SGD, as in logistic regression.' },
    { slides: [77], title: 'Intuition of one step of gradient descent', says: 'Move apricot and jam closer, increasing c_pos · w. Move apricot and matrix apart, decreasing c_neg1 · w. Move apricot and Tolstoy apart, decreasing c_neg2 · w. k = 2.',
      visual: 'The W and C matrices side by side. In W the row apricot is boxed in green; in C the row jam is boxed (c_pos), and rows matrix and Tolstoy are boxed in red (c_neg1, c_neg2). A green dashed arrow pulls apricot and jam together; red dashed arrows push apricot away from matrix and Tolstoy. Text "...apricot jam..." in the middle.',
      explain: 'One training example nudges three vectors: the true neighbour moves closer, the two random words move away.' },
    { slides: [78], title: 'Reminder: gradient descent', says: 'At each step: direction - move in the reverse direction of the gradient of the loss; magnitude - move the value of this gradient dL/dw weighted by a learning rate eta; a higher learning rate means move w faster. w^(t+1) = w^t - eta dL(f(x;w),y)/dw.', explain: 'Walk downhill. Too large an eta may overshoot.' },
    { slides: [79], title: 'The derivatives of the loss', says: 'dL/dc_pos = [sigma(c_pos · w) - 1] w; dL/dc_neg = [sigma(c_neg · w)] w; dL/dw = [sigma(c_pos · w) - 1] c_pos + sum [sigma(c_neg_i · w)] c_neg_i.',
      explain: 'If the positive pair is already scored near 1, sigma - 1 is near 0 and little changes. If a negative is scored high, its gradient is large and it is pushed away strongly.' },
    { slides: [80], title: 'Update equations in SGD', says: 'Start with randomly initialised C and W matrices, then incrementally do updates: c_pos <- c_pos - eta [sigma(c_pos · w) - 1] w; c_neg <- c_neg - eta [sigma(c_neg · w)] w; w <- w - eta [ (sigma(c_pos · w) - 1) c_pos + sum sigma(c_neg_i · w) c_neg_i ].',
      explain: 'Worked example: w = [1,0], c_pos = [0,1], c_neg = [1,0], eta = 0.5 gives c_pos = [0.25,1], c_neg = [0.634,0], w = [0.634,0.25].',
      tip: 'Update w with the OLD c vectors from the same time step.' },
    { slides: [81], title: 'Two sets of embeddings', says: 'SGNS learns two sets of embeddings: target embedding matrix W and context embedding matrix C. It is common to just add them together, representing word i as the vector w_i + c_i.', explain: 'Final embedding = sum of the two vectors.' },
    { slides: [82], title: 'Summary: how to learn word2vec', says: 'Start with V random d-dimensional vectors as initial embeddings. Train a classifier based on embedding similarity: take pairs of words that co-occur as positive examples; take pairs of words that do not co-occur as negative examples; train the classifier to distinguish these by slowly adjusting all the embeddings to improve classifier performance; throw away the classifier code and keep the embeddings.', explain: 'The whole algorithm in four lines.' },
    { slides: [83, 84], title: 'Section titles', says: 'Word2vec: Learning the embeddings; Properties of Embeddings.', explain: 'Dividers into the properties section.' },
    { slides: [85], title: 'Kinds of neighbours depend on window size', says: 'Small windows (C = +/-2): nearest words are syntactically similar words in the same taxonomy; Hogwarts nearest neighbours are other fictional schools: Sunnydale, Evernight, Blandings. Large windows (C = +/-5): nearest words are related words in the same semantic field; Hogwarts neighbours are the Harry Potter world: Dumbledore, half-blood, Malfoy.',
      explain: 'Small window = similar (same kind of thing). Large window = related (same story).' },
    { slides: [86], title: 'Analogical relations', says: 'The classic parallelogram model of analogical reasoning (Rumelhart and Abrahamson 1973). To solve: "apple is to tree as grape is to ___". Add tree - apple to grape to get vine.',
      visual: 'A green parallelogram with corners apple (top left), tree (top right), grape (bottom left) and vine (bottom right). Arrows apple-to-tree and grape-to-vine are parallel.',
      explain: 'The step from fruit to the plant it grows on is the same arrow for apple and for grape.' },
    { slides: [87], title: 'Analogies via parallelogram', says: 'The method works with sparse and dense embeddings (Turney and Littman 2005, Mikolov et al. 2013). king - man + woman is close to queen; Paris - France + Italy is close to Rome. For a:a*::b:b*, b-hat* = argmax over x of distance(x, a* - a + b).',
      explain: 'Compute the target vector, then find the word whose vector is closest (by cosine).' },
    { slides: [88], title: 'Structure in GloVe embedding space', says: 'A 2-D plot of GloVe vectors showing parallel dashed lines between gendered pairs.',
      visual: 'A scatter plot with words niece, aunt, sister, nephew, uncle, brother, woman, man, heiress, madam, sir, countess, duchess, empress, queen, duke, emperor, king. Dashed lines join each male word to its female counterpart and they run roughly parallel.',
      explain: 'The male-female direction is roughly the same everywhere in the space, which is why the vector arithmetic works.' },
    { slides: [89], title: 'Caveats with the parallelogram method', says: 'It only seems to work for frequent words, small distances and certain relations (relating countries to capitals, or parts of speech), but not others (Linzen 2016; Gladkova et al. 2016; Ethayarajh et al. 2019). Understanding analogy is an open area of research (Peterson et al. 2020).', explain: 'Cool trick, but not magic.' },
    { slides: [90], title: 'Historical semantics', says: 'Train embeddings on different decades of historical text to see meanings shift. ~30 million books, 1850-1990, Google Books data. Hamilton, Leskovec and Jurafsky 2016, Diachronic word embeddings reveal statistical laws of semantic change (ACL).',
      visual: 'Three panels a, b, c. Each shows a word cloud with arrows through time: (a) gay moves from daft, flaunting, tasteful (1900s) to bright, witty (1950s) to homosexual, lesbian (1990s); (b) broadcast moves from sow, seed, scatter (1850s) to radio, television, newspapers (1990s); (c) awful moves from solemn, majestic (1850s) to terrible, appalling (1990s).',
      explain: 'Each word is plotted by its neighbours in each decade. The arrow shows the meaning drifting.' },
    { slides: [91], title: 'Embeddings reflect cultural bias', says: 'Bolukbasi et al. 2016: "Man is to computer programmer as woman is to homemaker?" Ask "Paris : France :: Tokyo : x" gives x = Japan. "father : doctor :: mother : x" gives x = nurse. "man : computer programmer :: woman : x" gives x = homemaker. Algorithms that use embeddings as part of, e.g., hiring searches for programmers might lead to bias in hiring.',
      explain: 'The first analogy is factual, the other two reflect stereotypes in the training text.' },
    { slides: [92], title: 'Embeddings as a tool to study cultural biases', says: 'Garg et al. 2018 (PNAS): compute a gender or ethnic bias for each adjective: how much closer the adjective is to "woman" synonyms than "man" synonyms, or to names of particular ethnicities. Competence adjectives (smart, wise, brilliant, resourceful, thoughtful, logical) are biased toward men, a bias slowly decreasing 1960-1990. Dehumanising adjectives (barbaric, monstrous, bizarre) were biased toward Asians in the 1930s, decreasing over the 20th century. These match old surveys done in the 1930s.',
      explain: 'Bias score = similarity to female words minus similarity to male words. Tracking it over decades shows social change.' },
    { slides: [93], title: 'Closing title', says: 'Properties of Embeddings (divider/closing slide).', explain: 'End of the lecture.' }
  ],

  flashcards: [
    { front: 'Lemma', back: 'The dictionary form of a word, e.g. mouse (N).' },
    { front: 'Sense', back: 'One meaning component of a word (a concept). Words with several senses are polysemous.' },
    { front: 'Principle of contrast', back: 'Difference in form implies difference in meaning, so perfect synonyms are very rare.' },
    { front: 'Similarity vs relatedness', back: 'Similar: shared meaning, swappable (coffee/tea). Related: co-occur in a situation (coffee/cup).' },
    { front: 'Antonyms', back: 'Opposite on exactly one meaning feature, otherwise very similar (hot/cold).' },
    { front: 'Osgood\'s 3 affective dimensions', back: 'Valence (pleasantness), arousal (intensity), dominance (control).' },
    { front: 'Distributional hypothesis', back: 'Words with similar environments (neighbours) have similar meanings (Harris 1954; Wittgenstein).' },
    { front: 'Embedding', back: 'A vector representing a word, embedded in a space where similar words are close.' },
    { front: 'Word-context matrix', back: '|V| x |V| table; cell = how often the column word appears near the row word in a window.' },
    { front: 'Dot product', back: 'Sum of v_i * w_i; high when both vectors are large in the same dimensions; biased towards long vectors.' },
    { front: 'Cosine similarity', back: 'Dot product divided by both lengths = cosine of the angle. 1 same direction, 0 orthogonal, -1 opposite.' },
    { front: 'cos(cherry, information) vs cos(digital, information)', back: '.017 vs .996 using counts for pie, data, computer.' },
    { front: 'Sparse vs dense vectors', back: 'Sparse: long (20k-50k), mostly zeros (counts). Dense: short (50-1000), mostly non-zero (learned).' },
    { front: 'Skip-gram with negative sampling', back: 'word2vec method: classifier predicts whether a context word really occurs near a target word; its weights are the embeddings.' },
    { front: 'Self-supervision', back: 'Real neighbours in text act as gold labels, so no human labels are needed.' },
    { front: 'P(+|w,c)', back: 'sigmoid(c . w) = 1 / (1 + exp(-c . w)); P(-|w,c) = sigmoid(-c . w).' },
    { front: 'SGNS loss for one positive and k negatives', back: '-[ log sigma(c_pos . w) + sum_i log sigma(-c_neg_i . w) ]' },
    { front: 'Why two matrices W and C?', back: 'Each word has a target vector (W) and a context vector (C); often added: w_i + c_i.' },
    { front: 'Small vs large window', back: 'Small (+/-2): syntactically similar words; large (+/-5): topically related words.' },
    { front: 'Parallelogram analogy', back: 'a : a* :: b : ? is argmax over x of cos(x, a* - a + b); king - man + woman is near queen.' },
    { front: 'Embedding bias', back: 'Embeddings absorb stereotypes from text (man:programmer :: woman:homemaker); they can also be used to measure bias over time.' }
  ],

  mcq: [
    { q: 'Which pair best illustrates "similar but not synonymous"?', options: ['couch / sofa', 'car / bicycle', 'coffee / cup', 'big / large'], answer: 1, why: 'Car and bicycle share an element of meaning (vehicles) but are not synonyms. Coffee/cup is relatedness, couch/sofa are near-synonyms.' },
    { q: 'coffee and cup are best described as...', options: ['synonyms', 'antonyms', 'related but not similar', 'similar but not related'], answer: 2, why: 'They belong to the same situation but you cannot swap them.' },
    { q: 'The Linguistic Principle of Contrast says...', options: ['Every word has exactly one sense', 'Difference in form implies difference in meaning', 'Antonyms are never similar', 'Similar words have the same vector'], answer: 1, why: 'Hence perfect synonyms are very rare.' },
    { q: 'Which is NOT one of Osgood\'s three affective dimensions?', options: ['valence', 'arousal', 'dominance', 'frequency'], answer: 3, why: 'The three are valence, arousal and dominance.' },
    { q: 'The distributional hypothesis says that...', options: ['words that look alike mean the same', 'words with similar neighbours have similar meaning', 'frequent words are more important', 'meaning is stored in a dictionary'], answer: 1, why: 'Harris 1954 and Wittgenstein: meaning is use, i.e. the environment of the word.' },
    { q: 'What does the ongchoi example show?', options: ['Ongchoi is a rare synonym of spinach', 'We can guess a new word\'s meaning from its contexts', 'Vegetables have no senses', 'Dense vectors beat sparse vectors'], answer: 1, why: 'Contexts like "sauteed with garlic" and "leaves" place it among leafy greens.' },
    { q: 'Why can embeddings help a sentiment classifier on unseen words?', options: ['They remove stop words', 'Similar words get similar vectors so features generalise', 'They add more labels', 'They count bigrams'], answer: 1, why: 'A test word with a vector near "terrible" triggers similar feature values.' },
    { q: 'The dot product of [1, 2, 3] and [4, 0, 2] is...', options: ['10', '9', '12', '6'], answer: 0, why: '1*4 + 2*0 + 3*2 = 10.' },
    { q: 'What is the problem with the raw dot product as a similarity?', options: ['It can be negative', 'It favours long vectors (frequent words)', 'It ignores dimensions', 'It is always 0'], answer: 1, why: 'Frequent words have big counts everywhere, so large dot products.' },
    { q: 'cos([1,0], [0,5]) equals...', options: ['1', '0', '5', '-1'], answer: 1, why: 'Dot product is 0: the vectors are orthogonal.' },
    { q: 'cos([2,2], [5,5]) equals...', options: ['0', '0.5', '1', '20'], answer: 2, why: 'They point in the same direction, so cosine is 1 regardless of length.' },
    { q: 'In the lecture, cos(digital, information) is about...', options: ['.017', '.5', '.996', '-1'], answer: 2, why: 'Both have large counts for data and computer. Cherry vs information is .017.' },
    { q: 'Why is the cosine of two count vectors always between 0 and 1?', options: ['Counts are non-negative', 'Cosine is always positive', 'Vectors are normalised to 1', 'Because of the sigmoid'], answer: 0, why: 'With non-negative entries the dot product is never negative.' },
    { q: 'Which is a reason to prefer dense embeddings over sparse counts?', options: ['They are longer', 'They can place car and automobile close together', 'They need no training data', 'They are always interpretable'], answer: 1, why: 'Sparse vectors treat car and automobile as unrelated dimensions.' },
    { q: 'In SGNS, what do we keep after training?', options: ['The classifier code', 'The embedding matrices', 'The negative samples', 'The corpus'], answer: 1, why: 'The prediction task is only a pretext.' },
    { q: 'With a +/-2 window, how many positive (target, context) pairs does one target word position give (away from sentence edges)?', options: ['2', '4', '5', '8'], answer: 1, why: 'Two words on the left and two on the right: 4.' },
    { q: 'If c . w = 0, what is P(+|w,c)?', options: ['0', '0.5', '1', '0.73'], answer: 1, why: 'sigma(0) = 1/(1+1) = 0.5.' },
    { q: 'With k = 2 negatives per positive and 4 positives for one target, how many negative pairs are sampled?', options: ['2', '4', '8', '16'], answer: 2, why: '4 * 2 = 8, as in the slide.' },
    { q: 'P(-|w,c) equals...', options: ['sigma(c . w)', '1 - sigma(-c . w)', 'sigma(-c . w)', '-sigma(c . w)'], answer: 2, why: '1 - sigma(x) = sigma(-x).' },
    { q: 'The loss for one positive and k negatives is...', options: ['-[log sigma(c_pos.w) + sum log sigma(-c_neg.w)]', 'log sigma(c_pos.w) * sum sigma(c_neg.w)', 'sum of cosines', '1 - cos(w, c_pos)'], answer: 0, why: 'It is the negative log-likelihood of the correct labels.' },
    { q: 'One SGNS step moves the target w and the true context c_pos...', options: ['apart', 'closer together', 'to zero', 'to the same length'], answer: 1, why: 'Positive pairs get a higher dot product; negatives get lower.' },
    { q: 'Two embedding matrices W and C are common in SGNS. How is a final vector often made?', options: ['Use only W', 'Multiply W and C', 'w_i + c_i', 'Concatenate with a random matrix'], answer: 2, why: 'Add the target and context vectors.' },
    { q: 'Hogwarts has neighbours Dumbledore and Malfoy. The window was probably...', options: ['small (+/-2)', 'large (+/-5)', 'zero', 'a whole document of one word'], answer: 1, why: 'Large windows give topically related words; small windows give other fictional schools.' },
    { q: 'In the parallelogram model for a : a* :: b : ?, we look for the word closest to...', options: ['a + a* + b', 'a* - a + b', 'a - a* - b', 'a* + a - b'], answer: 1, why: 'For a : a* :: b : b*, add the relation vector a* - a to b. Example: man : king :: woman : ?, so king - man + woman gives queen.' },
    { q: 'A known caveat of analogy by vector arithmetic is...', options: ['It works for all relations', 'It works mainly for frequent words and certain relations', 'It needs one-hot vectors', 'It requires labelled data'], answer: 1, why: 'Linzen 2016, Gladkova 2016: results are brittle.' },
    { q: 'What did Hamilton et al. (2016) show with decade-wise embeddings?', options: ['Words never change meaning', 'Word meanings drift over time (gay, broadcast, awful)', 'Analogies always hold', 'Bias is gone'], answer: 1, why: 'Embeddings trained on Google Books 1850-1990 reveal semantic change.' },
    { q: 'Why do embeddings show gender stereotypes such as "woman : homemaker"?', options: ['A coding bug', 'They learn patterns from the human-written training text', 'Cosine is biased', 'Because k is too small'], answer: 1, why: 'The text itself contains stereotypes; embeddings mirror them.' }
  ],

  quiz: [
    { type: 'tf', q: 'Perfect synonyms are very common in natural language.', answer: false, why: 'The principle of contrast says there are probably none.' },
    { type: 'tf', q: 'Antonyms differ in only one aspect of meaning and are otherwise very similar.', answer: true, why: 'Hot/cold differ only on temperature.' },
    { type: 'tf', q: 'Cosine similarity of two non-negative count vectors can be negative.', answer: false, why: 'Non-negative entries give a cosine in [0,1].' },
    { type: 'tf', q: 'The raw dot product is biased towards frequent words.', answer: true, why: 'Frequent words have long vectors.' },
    { type: 'tf', q: 'word2vec needs human-labelled data.', answer: false, why: 'It uses self-supervision from real neighbours in text.' },
    { type: 'tf', q: 'In SGNS the negative examples are sampled randomly from the vocabulary.', answer: true, why: 'Noise words are sampled by (adjusted) frequency.' },
    { type: 'tf', q: 'Word embeddings are free from social bias because they are mathematical.', answer: false, why: 'They absorb the bias present in training text.' },
    { type: 'tf', q: 'A static embedding gives a different vector to "bank" in each sentence.', answer: false, why: 'That is contextual embeddings; static gives one vector per word.' },
    { type: 'fill', q: 'The meaning of a word is its ___ in the language (Wittgenstein).', answers: ['use'], why: 'Meaning as use leads to the distributional approach.' },
    { type: 'fill', q: 'Cosine is the dot product divided by the product of the vector ___.', answers: ['lengths', 'length', 'norms', 'norm', 'magnitudes'], why: 'Dividing by lengths removes the effect of frequency.' },
    { type: 'fill', q: 'P(+|w,c) = ___(c . w), where this function squashes values into (0,1).', answers: ['sigmoid', 'logistic', 'sigma'], why: 'The sigmoid turns a dot product into a probability.' },
    { type: 'fill', q: 'Count vectors are long and ___, with mostly zero entries.', answers: ['sparse'], why: 'Dense vectors are the alternative.' },
    { type: 'fill', q: 'Words with +/-5 windows have neighbours that are ___ words from the same semantic field.', answers: ['related'], why: 'Larger windows capture relatedness, smaller ones similarity.' },
    { type: 'match', q: 'Match each term with its meaning', pairs: [['Polysemous', 'A lemma with several senses'], ['Synonymy', 'Same meaning in some or all contexts'], ['Antonymy', 'Opposite on one feature of meaning'], ['Relatedness', 'Words associated through a shared situation'], ['Valence', 'Pleasantness of a stimulus']] },
    { type: 'match', q: 'Match the vector idea', pairs: [['Sparse count vector', 'Long, mostly zeros'], ['Dense embedding', 'Short, learned, mostly non-zero'], ['Contextual embedding', 'Different vector per token in context'], ['Cosine', 'Normalised dot product'], ['W and C', 'Target and context embedding matrices']] },
    { type: 'order', q: 'Put the SGNS recipe in the right order', items: ['Initialise random embeddings for every word', 'Take co-occurring pairs as positive examples', 'Sample random words as negative examples', 'Adjust embeddings by SGD to separate the two', 'Throw away the classifier and keep the embeddings'] },
    { type: 'order', q: 'Order the steps to compare two words with a count model', items: ['Choose a window size', 'Count context words around each target', 'Build the word-context vectors', 'Compute the cosine of the two row vectors'] }
  ],

  code: [
    { id: 'cooc-count', title: 'Count context words in a window', level: 'easy', kind: 'implement',
      prompt: `<p>Build one row of a word-context matrix. Write <code>context_counts(tokens, target, window)</code> that returns a dict mapping each context word to how many times it appears within <code>window</code> positions (left or right) of any occurrence of <code>target</code>.</p><p>Example: tokens <code>"a cherry pie a cherry".split()</code>, target <code>"cherry"</code>, window 1 gives <code>{'a': 2, 'pie': 1}</code>.</p>`,
      starter: `def context_counts(tokens, target, window):
    counts = {}
    # TODO: for each position i where tokens[i] == target,
    # look at tokens within window positions (but not i itself)
    return counts
`,
      solution: `def context_counts(tokens, target, window):
    counts = {}
    for i, t in enumerate(tokens):
        if t == target:
            for j in range(max(0, i - window), min(len(tokens), i + window + 1)):
                if j != i:
                    counts[tokens[j]] = counts.get(tokens[j], 0) + 1
    return counts
`,
      tests: `r = context_counts("a cherry pie a cherry".split(), "cherry", 1)
assert r == {'a': 2, 'pie': 1}, 'expected {a:2, pie:1} but got %r' % r
r2 = context_counts("x y cherry z w".split(), "cherry", 2)
assert r2 == {'x':1,'y':1,'z':1,'w':1}, 'window 2 wrong: %r' % r2
`,
      hints: ['Loop over positions with enumerate and check tokens[i] == target.', 'Use range(max(0, i-window), min(len(tokens), i+window+1)) and skip j == i.'] },
    { id: 'dot-length', title: 'Dot product and vector length', level: 'easy', kind: 'fill',
      prompt: `<p>Fill in the blanks to compute the dot product and length of vectors. Check: <code>dot([1,2,3],[4,0,2]) = 10</code> and <code>length([3,4]) = 5</code>.</p>`,
      starter: `import math
def dot(v, w):
    return sum(___ for a, b in zip(v, w))

def length(v):
    return math.sqrt(sum(___ for a in v))
`,
      solution: `import math
def dot(v, w):
    return sum(a * b for a, b in zip(v, w))

def length(v):
    return math.sqrt(sum(a * a for a in v))
`,
      tests: `assert dot([1,2,3],[4,0,2]) == 10, 'dot should be 10 but got %r' % dot([1,2,3],[4,0,2])
assert abs(length([3,4]) - 5) < 1e-9, 'length([3,4]) should be 5'
`,
      hints: ['Multiply matching positions: a * b.', 'Length squares each entry: a * a.'] },
    { id: 'cosine-fn', title: 'Cosine similarity (lecture numbers)', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>cosine(v, w)</code>. With the lecture counts (pie, data, computer): cherry = [442, 8, 2], digital = [5, 1683, 1670], information = [5, 3982, 3325] you should get cos(cherry, information) = .017 and cos(digital, information) = .996.</p>`,
      starter: `import math
def cosine(v, w):
    # TODO: dot product divided by the product of the lengths
    return 0.0
`,
      solution: `import math
def cosine(v, w):
    d = sum(a * b for a, b in zip(v, w))
    return d / (math.sqrt(sum(a * a for a in v)) * math.sqrt(sum(b * b for b in w)))
`,
      tests: `cherry=[442,8,2]; digital=[5,1683,1670]; info=[5,3982,3325]
assert abs(cosine(cherry, info) - 0.0178) < 0.001, 'cos(cherry, information) should be about .017, got %r' % cosine(cherry, info)
assert abs(cosine(digital, info) - 0.9963) < 0.001, 'cos(digital, information) should be about .996, got %r' % cosine(digital, info)
assert abs(cosine([2,2],[5,5]) - 1) < 1e-9, 'same direction should give 1'
assert abs(cosine([1,0],[0,5])) < 1e-9, 'orthogonal should give 0'
`,
      hints: ['numerator = sum of products', 'denominator = length(v) * length(w), and length is sqrt of sum of squares.'] },
    { id: 'nearest', title: 'Nearest neighbour by cosine', level: 'medium', kind: 'implement',
      prompt: `<p>Given a dict <code>vecs</code> of word to vector, write <code>nearest(word, vecs)</code> returning the most similar <b>other</b> word by cosine.</p><p>Hint: cherry and strawberry should be neighbours in a pie/sugar world.</p>`,
      starter: `import math
def cosine(v, w):
    d = sum(a * b for a, b in zip(v, w))
    return d / (math.sqrt(sum(a * a for a in v)) * math.sqrt(sum(b * b for b in w)))

def nearest(word, vecs):
    # TODO: compare vecs[word] with every other word, return the best word
    return None
`,
      solution: `import math
def cosine(v, w):
    d = sum(a * b for a, b in zip(v, w))
    return d / (math.sqrt(sum(a * a for a in v)) * math.sqrt(sum(b * b for b in w)))

def nearest(word, vecs):
    best, best_sim = None, -2
    for other, vec in vecs.items():
        if other == word:
            continue
        s = cosine(vecs[word], vec)
        if s > best_sim:
            best, best_sim = other, s
    return best
`,
      tests: `vecs = {'cherry':[442,8,2], 'strawberry':[60,0,1], 'digital':[5,1683,1670], 'information':[5,3982,3325]}
assert nearest('cherry', vecs) == 'strawberry', 'nearest(cherry) should be strawberry, got %r' % nearest('cherry', vecs)
assert nearest('digital', vecs) == 'information', 'nearest(digital) should be information, got %r' % nearest('digital', vecs)
assert nearest('information', vecs) == 'digital', 'nearest(information) should be digital'
`,
      hints: ['Loop over vecs.items(), skip the query word itself.', 'Keep the best cosine seen so far and its word.'] },
    { id: 'analogy-tiny', title: 'Analogy: king - man + woman', level: 'medium', kind: 'implement',
      prompt: `<p>Use tiny 3-D vectors. Write <code>analogy(a, a_star, b, vecs)</code> that solves a : a* :: b : ? by computing <code>a_star - a + b</code> and returning the word with the highest cosine to it, <b>excluding</b> the three input words.</p><p>Example: analogy('man','king','woman',vecs) should give 'queen'.</p>`,
      starter: `import math
def cosine(v, w):
    d = sum(x * y for x, y in zip(v, w))
    return d / (math.sqrt(sum(x * x for x in v)) * math.sqrt(sum(y * y for y in w)))

def analogy(a, a_star, b, vecs):
    # TODO: target = vecs[a_star] - vecs[a] + vecs[b]  (element-wise)
    # return the most similar word that is not a, a_star or b
    return None
`,
      solution: `import math
def cosine(v, w):
    d = sum(x * y for x, y in zip(v, w))
    return d / (math.sqrt(sum(x * x for x in v)) * math.sqrt(sum(y * y for y in w)))

def analogy(a, a_star, b, vecs):
    target = [s - p + q for p, s, q in zip(vecs[a], vecs[a_star], vecs[b])]
    best, best_sim = None, -2
    for word, vec in vecs.items():
        if word in (a, a_star, b):
            continue
        sim = cosine(target, vec)
        if sim > best_sim:
            best, best_sim = word, sim
    return best
`,
      tests: `vecs = {'king':[0.9,0.8,0.1], 'queen':[0.9,0.1,0.8], 'man':[0.1,0.9,0.1], 'woman':[0.1,0.2,0.8], 'apple':[0.5,0.5,0.5]}
r = analogy('man','king','woman',vecs)
assert r == 'queen', "man:king :: woman:? should be 'queen' but got %r" % r
r2 = analogy('king','man','queen',vecs)
assert r2 == 'woman', "king:man :: queen:? should be 'woman' but got %r" % r2
`,
      hints: ['Build target with a list comprehension over zip of the three vectors.', 'Skip the words a, a_star and b when searching.'] },
    { id: 'skipgram-pairs', title: 'Generate skip-gram training pairs', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>skipgram_pairs(tokens, window)</code> returning a list of (target, context) pairs for every position, using +/- <code>window</code> words, in left-to-right order of targets and then of context.</p><p>For <code>"a b c".split()</code> and window 1: <code>[('a','b'),('b','a'),('b','c'),('c','b')]</code>. With window 2 around "apricot" in the lecture you get 4 positive pairs.</p>`,
      starter: `def skipgram_pairs(tokens, window):
    pairs = []
    # TODO: for each position i, for each j within window of i (j != i), add (tokens[i], tokens[j])
    return pairs
`,
      solution: `def skipgram_pairs(tokens, window):
    pairs = []
    for i, t in enumerate(tokens):
        for j in range(max(0, i - window), min(len(tokens), i + window + 1)):
            if j != i:
                pairs.append((t, tokens[j]))
    return pairs
`,
      tests: `r = skipgram_pairs("a b c".split(), 1)
assert r == [('a','b'),('b','a'),('b','c'),('c','b')], 'window 1 wrong: %r' % r
s = "lemon a tablespoon of apricot jam a pinch".split()
ap = [p for p in skipgram_pairs(s, 2) if p[0] == 'apricot']
assert ap == [('apricot','tablespoon'),('apricot','of'),('apricot','jam'),('apricot','a')], 'apricot pairs wrong: %r' % ap
`,
      hints: ['Two nested loops: positions i, then neighbours j.', 'Skip j == i and stay inside the sentence with max/min.'] },
    { id: 'sgns-prob', title: 'Sigmoid, P(+) and the SGNS loss', level: 'medium', kind: 'implement',
      prompt: `<p>Implement <code>sigmoid(x)</code>, <code>p_pos(w, c)</code> = sigma(c . w), and <code>sgns_loss(w, c_pos, c_negs)</code> = -[log sigma(c_pos . w) + sum log sigma(-c_neg . w)].</p><p>Check: w = [0.2,0.3], c = [0.5,0.1] gives p_pos 0.532; w . c_pos = 0 and one negative with w . c_neg = 1 gives loss 2.006.</p>`,
      starter: `import math
def sigmoid(x):
    return 0.0  # TODO

def p_pos(w, c):
    return 0.0  # TODO: sigmoid of the dot product

def sgns_loss(w, c_pos, c_negs):
    return 0.0  # TODO
`,
      solution: `import math
def sigmoid(x):
    return 1.0 / (1.0 + math.exp(-x))

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def p_pos(w, c):
    return sigmoid(dot(c, w))

def sgns_loss(w, c_pos, c_negs):
    loss = math.log(sigmoid(dot(c_pos, w)))
    for cn in c_negs:
        loss += math.log(sigmoid(-dot(cn, w)))
    return -loss
`,
      tests: `assert abs(sigmoid(0) - 0.5) < 1e-9, 'sigmoid(0) should be 0.5'
assert abs(p_pos([0.2,0.3],[0.5,0.1]) - 0.5325) < 1e-3, 'p_pos should be about 0.532, got %r' % p_pos([0.2,0.3],[0.5,0.1])
l = sgns_loss([1,0], [0,1], [[1,0]])
assert abs(l - 2.0064) < 1e-3, 'loss should be about 2.006, got %r' % l
`,
      hints: ['sigmoid(x) = 1 / (1 + exp(-x)).', 'The loss is the negative of the sum of logs; negatives use sigmoid(-dot).'] },
    { id: 'sgns-step', title: 'One SGNS gradient step', level: 'hard', kind: 'implement',
      prompt: `<p>Do one SGD update with numpy-free Python lists. Write <code>sgns_step(w, c_pos, c_neg, eta)</code> (one negative) returning <code>(w_new, c_pos_new, c_neg_new)</code> using:</p><pre>c_pos' = c_pos - eta*(sigma(c_pos.w) - 1)*w
c_neg' = c_neg - eta*sigma(c_neg.w)*w
w'     = w - eta*((sigma(c_pos.w) - 1)*c_pos + sigma(c_neg.w)*c_neg)</pre><p>All use the OLD vectors. Check: w=[1,0], c_pos=[0,1], c_neg=[1,0], eta=0.5 gives w'=[0.634,0.25], c_pos'=[0.25,1], c_neg'=[0.634,0].</p>`,
      starter: `import math
def sigmoid(x):
    return 1.0 / (1.0 + math.exp(-x))

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def sgns_step(w, c_pos, c_neg, eta):
    gp = sigmoid(dot(c_pos, w)) - 1
    gn = sigmoid(dot(c_neg, w))
    # TODO: compute the three new vectors from the OLD ones
    return w, c_pos, c_neg
`,
      solution: `import math
def sigmoid(x):
    return 1.0 / (1.0 + math.exp(-x))

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def sgns_step(w, c_pos, c_neg, eta):
    gp = sigmoid(dot(c_pos, w)) - 1
    gn = sigmoid(dot(c_neg, w))
    new_cp = [cp - eta * gp * wi for cp, wi in zip(c_pos, w)]
    new_cn = [cn - eta * gn * wi for cn, wi in zip(c_neg, w)]
    new_w = [wi - eta * (gp * cp + gn * cn) for wi, cp, cn in zip(w, c_pos, c_neg)]
    return new_w, new_cp, new_cn
`,
      tests: `w, cp, cn = sgns_step([1.0,0.0],[0.0,1.0],[1.0,0.0],0.5)
assert abs(cp[0]-0.25) < 1e-6 and abs(cp[1]-1.0) < 1e-6, 'c_pos should be [0.25, 1.0], got %r' % cp
assert abs(cn[0]-0.63447) < 1e-3 and abs(cn[1]) < 1e-6, 'c_neg should be [0.634, 0], got %r' % cn
assert abs(w[0]-0.63447) < 1e-3 and abs(w[1]-0.25) < 1e-6, 'w should be [0.634, 0.25], got %r' % w
`,
      hints: ['gp = sigma(pos dot) - 1 is negative, so subtracting eta*gp*w adds to c_pos.', 'For w use the original c_pos and c_neg, not the updated ones.'] },
    { id: 'bias-score', title: 'Gender bias score of an adjective', level: 'hard', kind: 'implement',
      prompt: `<p>Like Garg et al. (2018): the bias of a word is how much closer it is to "woman" than to "man". Write <code>bias(word, vecs)</code> = cos(word, woman) - cos(word, man). Positive means closer to woman, negative closer to man.</p><p>With the toy vectors, <code>brilliant</code> should be negative (closer to man) and <code>gentle</code> positive.</p>`,
      starter: `import math
def cosine(v, w):
    d = sum(a * b for a, b in zip(v, w))
    return d / (math.sqrt(sum(a * a for a in v)) * math.sqrt(sum(b * b for b in w)))

def bias(word, vecs):
    # TODO: cos(word, 'woman') - cos(word, 'man')
    return 0.0
`,
      solution: `import math
def cosine(v, w):
    d = sum(a * b for a, b in zip(v, w))
    return d / (math.sqrt(sum(a * a for a in v)) * math.sqrt(sum(b * b for b in w)))

def bias(word, vecs):
    return cosine(vecs[word], vecs['woman']) - cosine(vecs[word], vecs['man'])
`,
      tests: `vecs = {'man':[1.0,0.0], 'woman':[0.0,1.0], 'brilliant':[0.9,0.3], 'gentle':[0.2,0.8], 'plain':[1.0,1.0]}
assert bias('brilliant', vecs) < 0, 'brilliant should be closer to man (negative), got %r' % bias('brilliant', vecs)
assert bias('gentle', vecs) > 0, 'gentle should be closer to woman (positive)'
assert abs(bias('plain', vecs)) < 1e-9, 'plain is equally close, bias should be 0'
`,
      hints: ['Reuse cosine with the vectors for woman and man.', 'Subtract: woman similarity minus man similarity.'] }
  ]
});
