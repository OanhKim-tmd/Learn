window.LESSONS.push({
  id: 'perceptron',
  num: '3a',
  deck: '3a',
  slideCount: 24,
  title: 'The Perceptron Algorithm',
  emoji: '⚖️',
  color: 'mint',
  minutes: 25,
  summary: 'A tiny learner that votes with word weights and nudges them every time it makes a mistake.',
  objectives: [
    'After this lesson you can describe binary, multi-class and structured prediction problems.',
    'You can turn a sentence into unigram features and compute the score w . phi(x).',
    'You can predict with y = sign(w . phi(x)) and explain the "at least 0 means yes" rule.',
    'You can explain online learning and apply the update w = w + y * phi(x) after a mistake.',
    'You can replay the two worked update examples by hand and write train-perceptron in Python.'
  ],

  sections: [
    {
      title: 'Prediction problems: given x, predict y',
      emoji: '🎯',
      slides: [2, 3, 4],
      body: `
<p>Many NLP tasks have the same shape: we are <b>given</b> some input <b>x</b> and must <b>predict</b> an output <b>y</b>.</p>
<table class="tbl"><tr><th>Given x</th><th>Predict y</th><th>Kind</th></tr>
<tr><td>A book review: "Oh, man I love this book!"</td><td>Is it positive? yes / no</td><td><b>Binary</b> prediction (2 choices)</td></tr>
<tr><td>A tweet: "On the way to the park!"</td><td>Its language: English, Japanese...</td><td><b>Multi-class</b> prediction (several choices)</td></tr>
<tr><td>A sentence: "I read a book"</td><td>Its syntactic parse tree</td><td><b>Structured</b> prediction (millions of choices)</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> Binary = a yes/no question. Multi-class = multiple-choice question. Structured = "draw the whole picture".</div>
<p>Running example of the lecture: given the first sentence of a Wikipedia article, predict <b>whether the article is about a person</b>. "Gonso was a Sanron sect priest (754-827) in the late Nara and early Heian periods." gives <b>Yes</b>; "Shichikuzan Chigogataki Fudomyoo is a historical site located at Magura, Maizuru City, Kyoto Prefecture." gives <b>No</b>. It is binary classification.</p>`
    },
    {
      title: 'Features and weights: voting with clues',
      emoji: '🕵️',
      slides: [5, 6, 7, 8],
      body: `
<p>How would <i>you</i> decide? You would look for <b>clues</b>: the word "priest" suggests a person; a pattern like "(754-827)" (birth and death years) suggests a person; "site" or "Kyoto Prefecture" suggests a place, not a person.</p>
<p>Each clue is a <span class="term">feature</span>: "contains priest", "contains (&lt;#&gt;-&lt;#&gt;)", "contains site", "contains Kyoto Prefecture". Each feature gets a <span class="term">weight</span>: positive if it points to "yes", negative if it points to "no" (bigger magnitude = stronger clue).</p>
<div class="example">w<sub>contains "priest"</sub> = 2, w<sub>contains "(&lt;#&gt;-&lt;#&gt;)"</sub> = 1, w<sub>contains "site"</sub> = -3, w<sub>contains "Kyoto Prefecture"</sub> = -1.<br>
New sentence: "Kuya (903-972) was a priest born in Kyoto Prefecture." Clues found: priest +2, (903-972) +1, Kyoto Prefecture -1. Sum = 2 + 1 - 1 = <b>2</b>. At least 0 gives <b>yes</b>.</div>
<div class="eli5"><b>🧸 ELI5:</b> A jury of clue-words. Each one votes "person" (positive) or "not person" (negative), some with louder voices. Add up all votes: positive or zero means yes, negative means no.</div>
<div class="warn">⚠️ Zero counts as "yes": the rule is score &ge; 0, not score &gt; 0.</div>`
    },
    {
      title: 'The math and unigram features',
      emoji: '🧮',
      slides: [9, 10, 11],
      body: `
<p>The same idea in math:</p>
<div class="formula">y = sign( w &middot; &phi;(x) ) = sign( &Sigma;<sub>i=1..I</sub> w<sub>i</sub> &phi;<sub>i</sub>(x) )</div>
<ul>
<li><b>x</b>: the input (a sentence).</li>
<li><b>&phi;(x)</b>: a vector of feature functions {&phi;<sub>1</sub>(x), ..., &phi;<sub>I</sub>(x)}.</li>
<li><b>w</b>: the weight vector.</li>
<li><b>y</b>: the prediction, +1 for yes, -1 for no. sign(v) = +1 if v &ge; 0, otherwise -1.</li>
</ul>
<p><b>Unigram features:</b> &phi;<sub>unigram "word"</sub>(x) = number of times that word appears in x. For x = "A site , located in Maizuru , Kyoto": A = 1, site = 1, "," = 2, located = 1, in = 1, Maizuru = 1, Kyoto = 1 and every other word (the, temple, ...) = 0.</p>
<div class="example"><b>Weighted sum (lecture slide 11).</b> Only w<sub>site</sub> = -3 and w<sub>priest</sub> = 2 are non-zero. "site" appears once: -3. "priest" appears 0 times: 2 x 0 = 0. Everything else is 0. Sum = -3, so the answer is <b>No</b>.</div>
<div class="tip">💡 This is just a dot product: multiply matching entries and add. A word that is not in the sentence contributes nothing, so in code we only loop over words that are present.</div>`
    },
    {
      title: 'Pseudo-code for prediction',
      emoji: '📝',
      slides: [12, 13, 14],
      body: `
<p>Prediction has three small functions:</p>
<ol>
<li><code>create_features(x)</code>: split the sentence into words and count them in a map, naming each feature "UNI:" + word (the prefix says these are unigram features, so you can add other feature types later without name clashes).</li>
<li><code>predict_one(w, phi)</code>: score = sum of value * w[name] for features that exist in w; return +1 if score &ge; 0, else -1.</li>
<li><code>predict_all(model_file, input_file)</code>: load w, then for each x compute phi, predict, print.</li>
</ol>
<div class="eli5"><b>🧸 ELI5:</b> Step 1: list the words and how many times each appears. Step 2: look each word up in a notebook of "loudness" scores and add them. Step 3: say yes or no.</div>
<p>You can change <code>create_features</code> to use bigrams or other clues - the learning algorithm will not care. Try the perceptron playground below to watch a model learn!</p>`
    },
    {
      title: 'Learning weights: online learning and the update rule',
      emoji: '🌱',
      widget: 'perceptron',
      slides: [15, 16, 17, 18],
      body: `
<p>Setting weights by hand is hard: there are many possible useful features, and changing one weight can change results in unexpected ways. Instead we <b>learn the weights from labeled data</b> (pairs y, x, with y = +1 or -1).</p>
<p><span class="term">Online learning</span>: process examples one at a time, and fix the model right after a mistake.</p>
<pre><code>create map w
for I iterations
  for each labeled pair (x, y)
    phi = create_features(x)
    y' = predict_one(w, phi)
    if y' != y: update_weights(w, phi, y)</code></pre>
<p>The simplest online algorithm is the <b>perceptron</b>, with the update:</p>
<div class="formula">w &larr; w + y &middot; &phi;(x)</div>
<ul>
<li>If y = +1 (should be yes): <b>increase</b> weights of the features present. Words in positive examples become more positive.</li>
<li>If y = -1: <b>decrease</b> them. Words in negative examples become more negative.</li>
</ul>
<p>In code: <code>for name, value in phi: w[name] += value * y</code>. Every update makes the prediction on that example move toward correct.</p>
<div class="eli5"><b>🧸 ELI5:</b> A teacher listens to the jury. When the jury gets a case wrong, the teacher turns up the volume of the clue-words that were present if the answer should have been yes, and turns them down if it should have been no. If the jury was right, do nothing!</div>
<div class="warn">⚠️ Update only on mistakes (y' != y). If the prediction is correct, w stays exactly the same.</div>`
    },
    {
      title: 'Worked updates from the lecture',
      emoji: '🔬',
      slides: [19, 20],
      body: `
<p><b>Start with w = 0 for every feature.</b></p>
<div class="example"><b>First example:</b> x = "A site , located in Maizuru , Kyoto", y = -1.<br>
w . phi(x) = 0, sign(0) = +1 so y' = +1 which is wrong (y' != y). Update w = w + y phi(x), with y = -1:<br>
Maizuru = -1, "A" = -1, "," = -2 (it appears twice!), site = -1, in = -1, located = -1, Kyoto = -1.</div>
<div class="example"><b>Second example:</b> x = "Shoken , monk born in Kyoto", y = +1.<br>
Shared words with non-zero weights: "," = -2 (the comma appears once so it contributes -2), "in" = -1, "Kyoto" = -1. The other words are new, weight 0. Score = -2 - 1 - 1 = -4, so y' = -1 which is wrong. Update with y = +1: every present feature gets +1:<br>
Shoken = 1, monk = 1, born = 1, and "," = -1, in = 0, Kyoto = 0. The words A, site, located and Maizuru stay at -1.</div>
<p>Notice how "Kyoto" and "in" were pushed back to 0: they appeared in both a negative and a positive example, so they cancel and become uninformative. Words that appear in only one class (site, Shoken, monk) keep their sign.</p>`
    },
    {
      title: 'Exercise: train-perceptron',
      emoji: '🛠️',
      slides: [21, 22, 23, 24],
      body: `
<p>The lecture's homework: write <b>train-perceptron</b> (creates a model from labeled data) and <b>test-perceptron</b> (reads a model and prints one prediction per line). Check your trainer on the small test file, then train on the Wikipedia titles training set, predict the test set, and grade it. Extra challenge: look at mistakes and invent new features (bigrams?) that raise accuracy.</p>
<div class="tip">💡 You will practice exactly these pieces in the code lab below: feature creation, prediction, update and the training loop.</div>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'NLP Programming Tutorial 3 - The Perceptron Algorithm. Graham Neubig, Nara Institute of Science and Technology (NAIST).', explain: 'Today we learn the simplest learning algorithm for classification.' },
    { slides: [2], title: 'Prediction problems', says: 'Given x, predict y.', explain: 'Almost every classification task has this form: from an input, produce a label.' },
    { slides: [3], title: 'Prediction problems: three kinds', says: 'A book review (Oh, man I love this book! / This book is so boring...) - Is it positive? yes / no - Binary prediction (2 choices). A tweet (On the way to the park! / a Japanese tweet) - Its language: English / Japanese - Multi-class prediction (several choices). A sentence (I read a book) - Its syntactic parse - Structured prediction (millions of choices).', visual: 'A three-row table. Column 1 "Given x", column 2 "Predict y", column 3 the kind. In the third row there is a small parse tree over "I read a book" with tags N, VBD, DET, NN, under S, VP and NP nodes.', explain: 'Binary has two answers, multi-class a handful, structured an enormous number (every possible tree). The perceptron lecture focuses on binary.' },
    { slides: [4], title: 'Example we will use', says: 'Given an introductory sentence from Wikipedia, predict whether the article is about a person. "Gonso was a Sanron sect priest (754-827) in the late Nara and early Heian periods." Yes! "Shichikuzan Chigogataki Fudomyoo is a historical site located at Magura, Maizuru City, Kyoto Prefecture." No! This is binary classification (of course!).', visual: 'Two columns, "Given" with the two sentences and "Predict" with Yes! and No! next to them.', explain: 'Person articles say things like "was a priest" with life years. Place articles describe a location.' },
    { slides: [5], title: 'Performing prediction (section)', says: 'Performing Prediction.', explain: 'Section divider: first, how a finished model predicts.' },
    { slides: [6], title: 'How do we predict?', says: 'The two Wikipedia sentences shown, tokenized with spaces around punctuation.', visual: 'The same two sentences as before, now with spaces around parentheses, dashes and commas.', explain: 'Question for you: what clues would you use to tell them apart? The next slide marks them.' },
    { slides: [7], title: 'How do we predict? (clues)', says: 'Contains "priest" -> probably person! Contains "(<#>-<#>)" -> probably person! Contains "site" -> probably not person! Contains "Kyoto Prefecture" -> probably not person!', visual: 'The two sentences with colored words and arrows. In the first sentence, "priest" is blue and "( 754 - 827 )" is green, with arrows labeled as person clues. In the second sentence "site" is dark red and "Kyoto Prefecture" is purple, with arrows labeled as not-person clues.', explain: 'Each highlighted piece is a clue. The green pattern means "number-dash-number in parentheses", i.e. years of birth and death.' },
    { slides: [8], title: 'Combining pieces of information', says: 'Each element that helps us predict is a feature: contains "priest", contains "(<#>-<#>)", contains "site", contains "Kyoto Prefecture". Each feature has a weight, positive if it indicates yes and negative if no: w priest = 2, w (#-#) = 1, w site = -3, w Kyoto Prefecture = -1. For a new example, sum the weights. "Kuya (903-972) was a priest born in Kyoto Prefecture." gives 2 + -1 + 1 = 2. If the sum is at least 0: yes, otherwise no.', explain: 'Priest +2, years pattern +1, Kyoto Prefecture -1. Total 2, which is at least 0, so yes (a person).', tip: 'Zero still means yes.' },
    { slides: [9], title: 'Let me say that in math', says: 'y = sign(w . phi(x)) = sign(sum over i=1..I of w_i phi_i(x)). x: the input. phi(x): vector of feature functions. w: the weight vector. y: the prediction, +1 if yes, -1 if no (sign(v) is +1 if v >= 0, -1 otherwise).', explain: 'The "jury sum" is a dot product between the weight vector and the feature vector. The sign turns the score into a yes (+1) or no (-1).' },
    { slides: [10], title: 'Example feature functions: unigram features', says: 'Equal to the number of times a particular word appears. x = A site , located in Maizuru , Kyoto. phi_unigram "A"(x) = 1, "site" = 1, "," = 2, "located" = 1, "in" = 1, "Maizuru" = 1, "Kyoto" = 1; "the" = 0, "temple" = 0; the rest are all 0. For convenience we use feature names instead of feature indexes.', visual: 'The sentence at the top and then the list of feature values; a note says that all remaining features are zero.', explain: 'The comma appears twice, so its feature value is 2. Words absent from the sentence are 0.' },
    { slides: [11], title: 'Calculating the weighted sum', says: 'x = A site , located in Maizuru , Kyoto. Each feature value phi is multiplied by its weight and the products are added: A: 1 x 0 = 0; site: 1 x -3 = -3; located 0; Maizuru 0; "," 2 x 0 = 0; in 0; Kyoto 0; priest 0 x 2 = 0; black 0 x 0 = 0; ... Sum = -3 -> No!', visual: 'Two columns of values (phi on the left, w on the right) with a multiplication sign in the middle and the products stacked on the far right with plus signs, ending with the total -3 and the word No!', explain: 'Only "site" has a non-zero weight and is present, so the total is -3, which is below 0: the model says it is not a person.' },
    { slides: [12], title: 'Pseudo code for prediction', says: 'predict_all(model_file, input_file): load w from model_file (so w[name] = w_name); for each x in input_file: phi = create_features(x); y\' = predict_one(w, phi); print y\'.', explain: 'The outer loop: read the model once, then predict each line of the input file.' },
    { slides: [13], title: 'Pseudo code for predicting a single example', says: 'predict_one(w, phi): score = 0; for each name, value in phi: if name exists in w: score += value * w[name]; if score >= 0 return 1 else return -1.', explain: 'Skip features that have no weight (their weight is 0). Remember: >= 0 returns +1.' },
    { slides: [14], title: 'Pseudo code for feature creation (unigram)', says: 'CREATE_FEATURES(x): create map phi; split x into words; for word in words: phi["UNI:"+word] += 1 (we add "UNI:" to indicate unigrams); return phi. You can modify this function to use other features! Bigrams? Other features?', explain: 'Count each word. The "UNI:" prefix lets you add e.g. "BI:" features for bigrams in the same weight map.' },
    { slides: [15], title: 'Learning weights (section)', says: 'Learning Weights - Using the Perceptron Algorithm.', explain: 'Section divider: now we learn w instead of writing it by hand.' },
    { slides: [16], title: 'Learning weights: labeled data', says: 'Manually creating weights is hard: many many possible useful features; changing weights changes results in unexpected ways. Instead, we can learn from labeled data. Examples y=1: "FUJIWARA no Chikamori (year of birth and death unknown) was a samurai and poet who lived at the end of the Heian period." and "Ryonen (1646 - October 29, 1711) was a Buddhist nun of the Obaku Sect who lived from the early Edo period to the mid-Edo period." y=-1: "A moat settlement is a village surrounded by a moat." and "Fushimi Momoyama Athletic Park is located in Momoyama-cho, Kyoto City, Kyoto Prefecture."', visual: 'A two-column table with label y (1 or -1) on the left and the sentence x on the right. Two positive person sentences are followed by two negative non-person sentences.', explain: 'Training data = sentences with the right answer attached. +1 = person, -1 = not a person.' },
    { slides: [17], title: 'Online learning', says: 'create map w; for I iterations: for each labeled pair x, y in the data: phi = create_features(x); y\' = predict_one(w, phi); if y\' != y: update_weights(w, phi, y). In other words, try to classify each training example; every time we make a mistake, update the weights. Many different online learning algorithms; the most simple is the perceptron.', explain: 'Loop several passes (iterations) over the data. For each example: predict, compare with the truth, fix on mistakes only.' },
    { slides: [18], title: 'Perceptron weight update', says: 'w <- w + y phi(x). If y=1, increase the weights for features in phi(x): features for positive examples get a higher weight. If y=-1, decrease the weights for features in phi(x): features for negative examples get a lower weight. Every time we update, our predictions get better! update_weights(w, phi, y): for name, value in phi: w[name] += value * y.', explain: 'Add the feature vector (times the label) to the weights. For y = +1 you add, for y = -1 you subtract. A word that occurs twice changes by twice as much.' },
    { slides: [19], title: 'Example: initial update', says: 'Initialize w = 0. x = A site , located in Maizuru , Kyoto, y = -1. w . phi(x) = 0, y\' = sign(w . phi(x)) = 1, y\' != y. w <- w + y phi(x): w Maizuru = -1, w "," = -2, w in = -1, w Kyoto = -1, w A = -1, w site = -1, w located = -1.', visual: 'A vertical flow of boxes: x and y at the top, then the score 0 and prediction +1, then "y\' != y", then the update formula, ending with a list of the seven new non-zero weights in two columns.', explain: 'With all weights 0 the score is 0, which counts as +1, but the truth is -1, a mistake. Subtract phi(x): each word present becomes -1 (the comma -2 because it appears twice).' },
    { slides: [20], title: 'Example: second update', says: 'x = Shoken , monk born in Kyoto, y = 1. w . phi(x) = -4 (contributions: "," -2, "in" -1, "Kyoto" -1), y\' = -1, y\' != y. w <- w + y phi(x): w Maizuru = -1, w "," = -1, w in = 0, w Kyoto = 0, w A = -1, w site = -1, w located = -1, w Shoken = 1, w monk = 1, w born = 1.', visual: 'Same layout as before: arrows from -2, -1, -1 pointing at the score -4, then the mistake box, the update formula and a list of the updated weights in three columns.', explain: 'The score -4 is negative, but the truth is +1. Add phi(x): Shoken, monk, born become +1, and "," goes from -2 to -1, "in" and "Kyoto" go from -1 to 0.' },
    { slides: [21], title: 'Exercise (section)', says: 'Exercise.', explain: 'Time to code it.' },
    { slides: [22], title: 'Exercise (1)', says: 'Write two programs: train-perceptron (creates a perceptron model) and test-perceptron (reads a perceptron model and outputs one prediction per line). Test train-perceptron: input test/03-train-input.txt, answer test/03-train-answer.txt.', explain: 'Train writes the weights to a file; test loads them and predicts. Check against the provided small test case first.' },
    { slides: [23], title: 'Exercise (2)', says: 'Train a model on data-en/titles-en-train.labeled. Predict the labels of data-en/titles-en-test.word. Grade your answers and report next week with script/grade-prediction.py. Extra challenge: find places where the model makes a mistake and analyze why; devise new features that could increase accuracy.', explain: 'The real data set is Wikipedia titles/first sentences. Look at errors to get ideas for better features.' },
    { slides: [24], title: 'Thank you', says: 'Thank You!', explain: 'End of the lecture.' }
  ],

  flashcards: [
    { front: 'Binary vs multi-class vs structured prediction', back: 'Binary: 2 choices (yes/no). Multi-class: several choices (language ID). Structured: millions of choices (a parse tree).' },
    { front: 'Feature', back: 'A measurable clue about the input, e.g. the count of the word "priest" in a sentence.' },
    { front: 'Weight', back: 'A number per feature: positive pushes toward "yes", negative toward "no".' },
    { front: 'Perceptron prediction rule', back: 'y = sign(w . phi(x)).' },
    { front: 'sign(v)', back: '+1 if v >= 0, otherwise -1 (so zero means +1).' },
    { front: 'Unigram feature', back: 'phi_unigram "word"(x) = number of times that word appears in x.' },
    { front: 'Why the prefix "UNI:"?', back: 'To distinguish unigram features from other feature types (e.g. bigrams) in the same weight map.' },
    { front: 'Online learning', back: 'Process examples one by one, updating the model immediately after each mistake.' },
    { front: 'Perceptron update', back: 'If prediction is wrong: w <- w + y * phi(x).' },
    { front: 'When do we update?', back: 'Only when y\' != y (a mistake). Otherwise do nothing.' },
    { front: 'Effect of update for y = +1', back: 'Weights of the features present increase.' },
    { front: 'Effect of update for y = -1', back: 'Weights of the features present decrease.' },
    { front: 'Initial weights', back: 'All zero (an empty map); the first score is 0, which predicts +1.' },
    { front: 'Why learn weights rather than set them by hand?', back: 'Too many useful features and changing weights has unexpected effects; labeled data lets the algorithm find them.' }
  ],

  mcq: [
    { q: 'Predicting whether a review is positive is what kind of problem?', options: ['Binary prediction', 'Multi-class prediction', 'Structured prediction', 'Clustering'], answer: 0, why: 'Two choices: positive or not.' },
    { q: 'Predicting the syntactic parse tree of a sentence is:', options: ['Binary', 'Multi-class with 3 labels', 'Structured prediction', 'Regression'], answer: 2, why: 'There are millions of possible trees, so it is structured prediction.' },
    { q: 'With w(priest) = 2, w(site) = -3 and a sentence containing "priest" once and "site" once (all other weights 0), the score is:', options: ['5', '-1', '1', '-5'], answer: 1, why: '2 x 1 + (-3) x 1 = -1, so the prediction is -1 (no).' },
    { q: 'What does sign(0) return in the perceptron?', options: ['-1', '0', '+1', 'Undefined'], answer: 2, why: 'sign(v) = +1 if v >= 0.' },
    { q: 'x = "a b a", w(a) = 2, w(b) = -3. What is w . phi(x)?', options: ['1', '-1', '-3', '0'], answer: 1, why: 'phi(a) = 2, phi(b) = 1: 2 x 2 + (-3) x 1 = 4 - 3 = 1.' },
    { q: 'When does the perceptron change its weights?', options: ['After every example', 'Only when it predicts wrongly', 'Only at the end of training', 'Only for correct predictions'], answer: 1, why: 'The update runs only if y\' != y.' },
    { q: 'The update for a wrong prediction is:', options: ['w = w - phi(x)', 'w = w + y * phi(x)', 'w = y * w', 'w = w * phi(x)'], answer: 1, why: 'Add the label times the feature vector.' },
    { q: 'All weights are 0 and the first example has y = -1 with the word "site" once. After the update w(site) is:', options: ['1', '0', '-1', '-2'], answer: 2, why: '0 + (-1) x 1 = -1.' },
    { q: 'In the lecture, after the first update the comma weight is -2. Why?', options: ['It was set by hand', 'The comma appears twice in x, and y = -1', 'It is multiplied by the vocabulary', 'The learning rate is 2'], answer: 1, why: 'phi(",") = 2, y = -1, so the weight changes by -2.' },
    { q: 'In the second worked update the score is -4 and y = +1. What happens?', options: ['No update', 'Weights of present features increase by value x 1', 'Weights are halved', 'Training stops'], answer: 1, why: 'The prediction is -1 which is wrong, so each present feature is increased.' },
    { q: 'Why is the "UNI:" prefix used in create_features?', options: ['It speeds up the code', 'To separate unigram features from other feature types', 'It marks unknown words', 'It sets the weight to 1'], answer: 1, why: 'So you can add e.g. "BI:" features without name clashes.' },
    { q: 'What is online learning?', options: ['Training on the internet', 'Updating the model example by example', 'Training only once after seeing all data', 'Using a larger neural network'], answer: 1, why: 'The perceptron updates right after each mistake.' },
    { q: 'A feature has a large positive weight. What does it mean?', options: ['It points strongly toward "yes"', 'It is rare', 'It points toward "no"', 'It is ignored'], answer: 0, why: 'Positive weights vote for +1 and the magnitude is the strength.' },
    { q: 'Which line of predict_one is correct?', options: ['if score > 0: return 1', 'if score >= 0: return 1', 'if score < 0: return 1', 'if score == 0: return -1'], answer: 1, why: 'The rule is score >= 0 gives +1.' }
  ],

  quiz: [
    { type: 'tf', q: 'The perceptron updates its weights even when the prediction is correct.', answer: false, why: 'It only updates on mistakes.' },
    { type: 'tf', q: 'A negative weight means that the feature is evidence for the label -1.', answer: true, why: 'Negative weights vote for "no".' },
    { type: 'tf', q: 'A score of exactly 0 is predicted as -1.', answer: false, why: 'sign(0) = +1 in this lecture.' },
    { type: 'tf', q: 'For y = -1 the update decreases the weights of the features in phi(x).', answer: true, why: 'w + (-1) x phi(x) subtracts phi(x).' },
    { type: 'tf', q: 'Classifying the language of a tweet is a binary prediction problem.', answer: false, why: 'It has several classes: multi-class prediction.' },
    { type: 'fill', q: 'The perceptron update rule is w = w + y * ___(x).', answers: ['phi', 'φ'], why: 'phi(x) is the feature vector.' },
    { type: 'fill', q: 'An algorithm that updates after each example is called ___ learning.', answers: ['online'], why: 'Online learning.' },
    { type: 'fill', q: 'The prediction is y = ___(w . phi(x)).', answers: ['sign'], why: 'Sign function.' },
    { type: 'match', q: 'Match each prediction type with its example', pairs: [['Binary', 'Is the review positive?'], ['Multi-class', 'Which language is the tweet?'], ['Structured', 'Parse tree of a sentence']] },
    { type: 'match', q: 'Match each symbol with its meaning', pairs: [['x', 'The input'], ['phi(x)', 'Feature vector'], ['w', 'Weight vector'], ['y', 'Predicted label +1 or -1']] },
    { type: 'order', q: 'Put the steps of one perceptron training step in order', items: ['Create the features phi from x', 'Predict y\' = sign(w . phi)', 'Compare y\' with y', 'If wrong, update w = w + y * phi'] },
    { type: 'order', q: 'Put the steps of the second worked example in order', items: ['Compute score w . phi(x) = -4', 'Predict y\' = -1', 'Notice y\' != y = +1', 'Add phi(x) to w'] }
  ],

  code: [
    {
      id: 'features', title: 'Create unigram features', level: 'easy', kind: 'fill',
      prompt: `<p>Complete <code>create_features(x)</code>. It splits the sentence into words and returns a dict mapping <code>"UNI:" + word</code> to how many times the word appears.</p>
<p>Example: <code>create_features("A site , located in Maizuru , Kyoto")</code> gives <code>{"UNI:A": 1, "UNI:site": 1, "UNI:,": 2, ...}</code>.</p>`,
      starter: `def create_features(x):
    phi = {}
    for word in x.split():
        # TODO: add 1 to phi["UNI:" + word]
        pass
    return phi
`,
      solution: `def create_features(x):
    phi = {}
    for word in x.split():
        name = "UNI:" + word
        phi[name] = phi.get(name, 0) + 1
    return phi
`,
      tests: `phi = create_features("A site , located in Maizuru , Kyoto")
assert phi.get("UNI:,") == 2, 'the comma should have count 2 but got %r' % phi.get("UNI:,")
assert phi.get("UNI:site") == 1, 'UNI:site should be 1'
assert phi.get("UNI:the", 0) == 0, 'absent words should not appear'
assert len(phi) == 7, 'there should be 7 different features but got %d' % len(phi)
`,
      hints: ['Use dict.get(name, 0) + 1.', 'The name is "UNI:" + word.']
    },
    {
      id: 'predict-one', title: 'Predict one example', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>predict_one(w, phi)</code>: <code>score = sum of value * w[name]</code> for each feature (skip names missing from <code>w</code>). Return <code>1</code> if <code>score &gt;= 0</code>, else <code>-1</code>.</p>`,
      starter: `def predict_one(w, phi):
    score = 0
    # TODO: add value * w[name] for each feature present in w
    return 1
`,
      solution: `def predict_one(w, phi):
    score = 0
    for name, value in phi.items():
        if name in w:
            score += value * w[name]
    return 1 if score >= 0 else -1
`,
      tests: `w = {"UNI:site": -3, "UNI:priest": 2}
assert predict_one(w, {"UNI:site": 1, "UNI:,": 2}) == -1, 'score is -3 so the answer should be -1'
assert predict_one(w, {"UNI:priest": 1, "UNI:was": 1}) == 1, 'score is 2 so the answer should be 1'
assert predict_one(w, {"UNI:hello": 1}) == 1, 'score 0 should predict +1'
assert predict_one({}, {}) == 1, 'empty model gives +1'
`,
      hints: ['Loop over phi.items().', 'Score >= 0 means +1.']
    },
    {
      id: 'score-lecture', title: 'Lecture slide 11 score', level: 'easy', kind: 'predict',
      prompt: `<p>Compute the weighted sum w . phi(x) for x = "A site , located in Maizuru , Kyoto" with the lecture's weights (only <code>UNI:site = -3</code> and <code>UNI:priest = 2</code> are non-zero). Set the variable <code>answer</code> to the score.</p>`,
      starter: `w = {"UNI:site": -3, "UNI:priest": 2}
x = "A site , located in Maizuru , Kyoto"
phi = {}
for word in x.split():
    phi["UNI:" + word] = phi.get("UNI:" + word, 0) + 1
answer = 0   # set this to the score w . phi(x)
`,
      solution: `w = {"UNI:site": -3, "UNI:priest": 2}
x = "A site , located in Maizuru , Kyoto"
phi = {}
for word in x.split():
    phi["UNI:" + word] = phi.get("UNI:" + word, 0) + 1
answer = sum(v * w.get(k, 0) for k, v in phi.items())
`,
      tests: `assert answer == -3, 'the score should be -3 but got %r' % answer
`,
      hints: ['Multiply each phi value by the weight of the same name (0 if missing).', 'Only site has a non-zero weight and appears once.']
    },
    {
      id: 'update-weights', title: 'The perceptron update', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>update_weights(w, phi, y)</code> that modifies the dict <code>w</code> in place with <code>w[name] += value * y</code> for each feature in <code>phi</code> (use 0 for missing weights).</p>
<p>First lecture update: w = empty, phi for "A site , located in Maizuru , Kyoto", y = -1 gives "UNI:," = -2 and every other word -1.</p>`,
      starter: `def update_weights(w, phi, y):
    # TODO: for each feature add value * y to its weight
    pass
`,
      solution: `def update_weights(w, phi, y):
    for name, value in phi.items():
        w[name] = w.get(name, 0) + value * y
`,
      tests: `w = {}
phi = {"UNI:A": 1, "UNI:site": 1, "UNI:,": 2, "UNI:located": 1, "UNI:in": 1, "UNI:Maizuru": 1, "UNI:Kyoto": 1}
update_weights(w, phi, -1)
assert w["UNI:,"] == -2, 'comma should be -2 but got %r' % w.get("UNI:,")
assert w["UNI:site"] == -1, 'site should be -1'
assert w["UNI:Maizuru"] == -1, 'Maizuru should be -1'
update_weights(w, {"UNI:Kyoto": 1, "UNI:Shoken": 1}, 1)
assert w["UNI:Kyoto"] == 0 and w["UNI:Shoken"] == 1, 'positive update should increase weights'
`,
      hints: ['w.get(name, 0) gives the old weight (0 if new).', 'w[name] = w.get(name, 0) + value * y']
    },
    {
      id: 'train-perceptron', title: 'Train a perceptron', level: 'hard', kind: 'implement',
      prompt: `<p>Put it all together. Write <code>train_perceptron(data, iterations)</code> where <code>data</code> is a list of <code>(x, y)</code> pairs with y = +1 / -1. Create an empty weight dict, then for each iteration and each example: build the unigram features (<code>"UNI:" + word</code>), predict with sign(w . phi) (score &gt;= 0 gives +1), and if the prediction is wrong update <code>w[name] += value * y</code>. Return w.</p>
<p>Check against the lecture: after one pass over the two examples ("A site , located in Maizuru , Kyoto", -1) and ("Shoken , monk born in Kyoto", +1), the weights are Maizuru -1, "," -1, in 0, Kyoto 0, A -1, site -1, located -1, Shoken 1, monk 1, born 1.</p>`,
      starter: `def train_perceptron(data, iterations=1):
    w = {}
    for _ in range(iterations):
        for x, y in data:
            # TODO: features, prediction, update on mistakes
            pass
    return w
`,
      solution: `def train_perceptron(data, iterations=1):
    w = {}
    for _ in range(iterations):
        for x, y in data:
            phi = {}
            for word in x.split():
                phi["UNI:" + word] = phi.get("UNI:" + word, 0) + 1
            score = sum(v * w.get(k, 0) for k, v in phi.items())
            pred = 1 if score >= 0 else -1
            if pred != y:
                for k, v in phi.items():
                    w[k] = w.get(k, 0) + v * y
    return w
`,
      tests: `data = [("A site , located in Maizuru , Kyoto", -1), ("Shoken , monk born in Kyoto", 1)]
w = train_perceptron(data, 1)
expected = {"UNI:Maizuru": -1, "UNI:,": -1, "UNI:in": 0, "UNI:Kyoto": 0, "UNI:A": -1, "UNI:site": -1, "UNI:located": -1, "UNI:Shoken": 1, "UNI:monk": 1, "UNI:born": 1}
for k, v in expected.items():
    assert w.get(k, 0) == v, 'weight %s should be %d but got %r' % (k, v, w.get(k, 0))
data2 = [("priest ( 754 - 827 )", 1), ("a historical site", -1), ("priest born", 1), ("site in Kyoto", -1)]
w2 = train_perceptron(data2, 5)
for x, y in data2:
    s = sum(w2.get("UNI:" + t, 0) for t in x.split())
    assert (1 if s >= 0 else -1) == y, 'after training the example %r should be classified as %d' % (x, y)
`,
      hints: ['Compute phi with a dict of word counts, then the score, then compare with y.', 'Only change weights when pred != y: w[k] = w.get(k, 0) + v * y']
    },
    {
      id: 'debug-perceptron', title: 'Fix the buggy perceptron', level: 'hard', kind: 'debug',
      prompt: `<p>This perceptron has two bugs: it treats a score of exactly 0 as "no", and the update always <i>adds</i> phi instead of using the label. Fix them so that the test passes.</p>`,
      starter: `def predict_one(w, phi):
    score = sum(v * w.get(k, 0) for k, v in phi.items())
    return 1 if score > 0 else -1

def update_weights(w, phi, y):
    for k, v in phi.items():
        w[k] = w.get(k, 0) + v
`,
      solution: `def predict_one(w, phi):
    score = sum(v * w.get(k, 0) for k, v in phi.items())
    return 1 if score >= 0 else -1

def update_weights(w, phi, y):
    for k, v in phi.items():
        w[k] = w.get(k, 0) + v * y
`,
      tests: `assert predict_one({}, {"UNI:a": 1}) == 1, 'a score of 0 must predict +1'
w = {}
update_weights(w, {"UNI:site": 1, "UNI:,": 2}, -1)
assert w == {"UNI:site": -1, "UNI:,": -2}, 'update for y=-1 should subtract: got %r' % w
update_weights(w, {"UNI:site": 1}, 1)
assert w["UNI:site"] == 0, 'update for y=+1 should add'
`,
      hints: ['sign(v) is +1 when v >= 0.', 'Multiply value by y in the update.']
    }
  ]
});
