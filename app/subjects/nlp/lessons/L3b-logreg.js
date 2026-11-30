window.LESSONS.push({
  id: 'logreg',
  num: '3b',
  deck: '3b',
  slideCount: 100,
  title: 'Logistic Regression & Classifier Evaluation',
  emoji: '🍯',
  color: 'butter',
  minutes: 60,
  summary: 'Teach a tiny model to say yes/no: turn words into numbers, squash them into a probability, learn by walking downhill, and judge it with precision, recall and F1.',
  objectives: [
    'After this lesson you can explain what text classification is and name classic tasks (spam, authorship, sentiment, language modeling).',
    'After this lesson you can compute z = w·x + b, apply the sigmoid and make a 0/1 decision with the 0.5 boundary.',
    'After this lesson you can compute cross-entropy loss and explain why it is small when the model is right and big when it is confused.',
    'After this lesson you can explain gradient descent (learning rate, convex loss) and do one SGD update by hand.',
    'After this lesson you can build a confusion matrix and compute accuracy, precision, recall, F1, and micro/macro averages.',
    'After this lesson you can describe harms of classifiers: representational harm, censorship, performance disparities.'
  ],

  sections: [
    {
      title: 'What is text classification?', emoji: '🗂️', slides: [2, 3, 4, 5, 6, 7],
      body: `
<p>Text classification means: <b>read a piece of text and put a label on it</b>. The text (we call it a <span class="term">document</span> <i>d</i>, even if it is just a tweet) goes in, and one class from a fixed list comes out.</p>
<div class="eli5"><b>🧸 ELI5:</b> Think of a post office sorting letters into boxes: "bills", "birthday cards", "junk mail". The sorter reads each letter and drops it in exactly one box. Text classification is that sorter, but for words.</div>
<p>Classic tasks from the lecture:</p>
<ul>
<li><b>Spam detection</b> - is this email spam or not? (The slide shows a polite-looking "study abroad" email that is actually a scam.)</li>
<li><b>Authorship identification</b> - who wrote this? The Federalist Papers: 85 essays from 1787-8 by Hamilton, Madison and Jay. 12 were disputed between Hamilton and Madison, until Mosteller and Wallace solved it in 1963 with Bayesian methods.</li>
<li><b>Language identification</b> - is this Portuguese?</li>
<li><b>Sentiment analysis</b> - positive or negative review? ("unbelievably disappointing" is negative, "the greatest screwball comedy ever filmed" is positive.)</li>
<li><b>Subject / topic / genre</b> assignment.</li>
<li><b>Language modeling</b> - even this is classification! Let the classes be the words of the vocabulary V. Predicting the next word = classifying the context-so-far into one class per possible next word.</li>
</ul>
<div class="example"><b>Formal definition.</b> Input: a document d and a fixed set of classes Y = {y<sub>1</sub>, ..., y<sub>J</sub>}. Output: a predicted class ŷ ∈ Y. The little "hat" on ŷ always means <i>estimated / predicted</i> value (as opposed to the true y).</div>`
    },
    {
      title: 'Supervised machine learning', emoji: '🎓', slides: [8, 9, 12, 13, 14],
      body: `
<p>You could write rules by hand ("if it contains 'free money', spam"), but the most common approach is <span class="term">supervised machine learning</span>: show the computer many examples with the right answers and let it find the rules.</p>
<div class="eli5"><b>🧸 ELI5:</b> Showing a toddler 100 photos labelled "cat" or "dog" until she can label new photos on her own. The labels are the "supervision".</div>
<table class="tbl">
<tr><th>Phase</th><th>Input</th><th>Output</th></tr>
<tr><td><b>Training</b></td><td>fixed classes Y + m hand-labelled pairs (x<sup>(1)</sup>,y<sup>(1)</sup>) ... (x<sup>(m)</sup>,y<sup>(m)</sup>)</td><td>a learned classifier γ: d → ŷ</td></tr>
<tr><td><b>Inference / test</b></td><td>a new document d</td><td>a class ŷ</td></tr>
</table>
<p>Many classifiers exist: <b>logistic regression</b> (today), Naive Bayes, neural networks, k-nearest neighbours, and LLMs (fine-tuned as classifiers, or prompted to give a label).</p>
<p>Why logistic regression? It is an important analytic tool in natural and social sciences, the <b>baseline</b> supervised tool for classification, and the <b>foundation of neural networks</b> (a neural unit is basically a logistic regression).</p>
<h3>The 4 ingredients of a probabilistic classifier</h3>
<ol>
<li>A <b>feature representation</b>: each input becomes a vector of numbers [x<sub>1</sub>, ..., x<sub>n</sub>].</li>
<li>A <b>classification function</b> that computes p(y|x): the sigmoid (2 classes) or softmax (many classes).</li>
<li>An <b>objective function</b> to learn: cross-entropy loss.</li>
<li>An <b>optimisation algorithm</b>: stochastic gradient descent.</li>
</ol>
<div class="tip">💡 This lecture's two phases: <b>test/inference</b> first (given learned w and b, compute p(y|x) and pick the more probable label), then <b>training</b> (learn w and b with SGD and cross-entropy).</div>`
    },
    {
      title: 'Features, weights and the bias', emoji: '⚖️', slides: [15, 16, 17, 18],
      widget: 'neuron',
      body: `
<p>Computers need numbers. For each input observation x we build a <span class="term">feature vector</span> x = [x<sub>1</sub>, x<sub>2</sub>, ..., x<sub>n</sub>]. A feature can be anything you can measure: "does the review contain 'awesome'?", "how many words?".</p>
<p>The model keeps one <span class="term">weight</span> per feature: w = [w<sub>1</sub>, ..., w<sub>n</sub>] (sometimes written θ). The weight says <b>how important and in which direction</b>:</p>
<ul>
<li>x<sub>i</sub> = "contains 'awesome'" has w<sub>i</sub> = <b>+10</b> (strong vote for positive)</li>
<li>x<sub>j</sub> = "contains 'abysmal'" has w<sub>j</sub> = <b>-10</b> (strong vote for negative)</li>
<li>x<sub>k</sub> = "contains 'mediocre'" has w<sub>k</sub> = <b>-2</b> (mild vote for negative)</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Imagine a jury. Each word in the review is a juror who casts a vote. Features say who showed up, weights say how loud each juror shouts (positive = "good!", negative = "bad!"), and the bias is the judge's own mood before hearing anyone.</div>
<div class="formula">z = ( Σ<sub>i=1..n</sub> w<sub>i</sub> x<sub>i</sub> ) + b = w · x + b</div>
<p>The dot product w·x multiplies matching entries and adds them up. The <span class="term">bias</span> b is a single extra number added at the end (it is the evidence for the class when all features are zero). If the sum is high we say y = 1, if low y = 0. The output is ŷ ∈ {0,1}. (Multinomial logistic regression has more classes, e.g. ŷ ∈ {0,1,2,3,4}.)</p>
<div class="tip">💡 Play with the neuron widget: move the weights and the bias and watch the output change.</div>`
    },
    {
      title: 'The sigmoid turns a score into a probability', emoji: '🎢', slides: [19, 20, 21, 22, 23, 24],
      widget: 'neuron',
      body: `
<p>Problem: z = w·x + b can be any real number, from -∞ to +∞. A probability must live between 0 and 1. We need a squasher.</p>
<div class="formula">σ(z) = 1 / (1 + e<sup>-z</sup>) = 1 / (1 + exp(-z))</div>
<p>The <span class="term">sigmoid</span> (also called the <span class="term">logistic function</span>, which gives the method its name) draws an "S": it is near 0 for very negative z, exactly 0.5 at z = 0, and near 1 for very positive z. It is nearly linear around 0 but squashes outliers toward 0 or 1, and it is differentiable - handy for learning.</p>
<div class="eli5"><b>🧸 ELI5:</b> A dimmer switch that can never be fully off or fully on. Push the evidence far to the left and the light stays almost dark; far to the right and it is almost fully bright; in the middle it is half-lit (0.5).</div>
<h3>Making two probabilities that sum to 1</h3>
<div class="formula">P(y=1) = σ(w·x + b) = 1 / (1 + exp(-(w·x+b)))<br>P(y=0) = 1 - σ(w·x + b) = exp(-(w·x+b)) / (1 + exp(-(w·x+b)))</div>
<p>Handy identity: 1 - σ(x) = σ(-x), so P(y=0) = σ(-(w·x+b)).</p>
<div class="example"><b>Numbers.</b> σ(0) = 0.5, σ(2) ≈ 0.88, σ(-2) ≈ 0.12 (and 0.88 + 0.12 = 1).</div>`
    },
    {
      title: 'Decision boundary at 0.5', emoji: '🚦', slides: [25, 26, 27],
      body: `
<p>We now have P(y=1|x). To get a hard label we use a threshold, the <span class="term">decision boundary</span>:</p>
<div class="formula">ŷ = 1 if P(y=1|x) &gt; 0.5, otherwise 0</div>
<p>Since σ(z) &gt; 0.5 exactly when z &gt; 0, this is the same as: <b>ŷ = 1 if w·x + b &gt; 0, and ŷ = 0 if w·x + b ≤ 0</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> A seesaw. If the "good" side is heavier than the "bad" side (z &gt; 0), say positive. If not, say negative. 0.5 is the balance point.</div>
<p>On the lecture's graph, the red dashed line at 0.5 meets the S-curve at wx+b = 0; everything to the right (shaded) is classified as 1.</p>`
    },
    {
      title: 'Worked example: sentiment with 6 features', emoji: '🎬', slides: [30, 31, 32, 33],
      widget: 'neuron',
      body: `
<p>The lecture classifies this mini review: <i>"It's hokey. There are virtually no surprises, and the writing is second-rate. So why was it so enjoyable? For one thing, the cast is great. Another nice touch is the music. I was overcome with the urge to get off the couch and start dancing. It sucked me in, and it'll do the same to you."</i></p>
<table class="tbl">
<tr><th>Var</th><th>Definition</th><th>Value</th></tr>
<tr><td>x<sub>1</sub></td><td>count(positive lexicon words in doc)</td><td>3</td></tr>
<tr><td>x<sub>2</sub></td><td>count(negative lexicon words in doc)</td><td>2</td></tr>
<tr><td>x<sub>3</sub></td><td>1 if "no" is in doc, else 0</td><td>1</td></tr>
<tr><td>x<sub>4</sub></td><td>count(1st and 2nd person pronouns)</td><td>3</td></tr>
<tr><td>x<sub>5</sub></td><td>1 if "!" is in doc, else 0</td><td>0</td></tr>
<tr><td>x<sub>6</sub></td><td>log(word count of doc)</td><td>ln(66) = 4.19</td></tr>
</table>
<p>(In the picture: positive words "enjoyable, great, nice"; negative "hokey, second-rate"; "no"; pronouns "I, me, you"; no exclamation mark.)</p>
<p>Suppose the weights are already learned: w = [2.5, -5.0, -1.2, 0.5, 2.0, 0.7] and b = 0.1. Notice negative words get a big negative weight (-5.0).</p>
<div class="formula">z = 2.5·3 + (-5.0)·2 + (-1.2)·1 + 0.5·3 + 2.0·0 + 0.7·4.19 + 0.1<br>&nbsp;&nbsp;= 7.5 - 10 - 1.2 + 1.5 + 0 + 2.933 + 0.1 = 0.833</div>
<div class="formula">p(+|x) = σ(0.833) = 0.70 &nbsp;&nbsp; p(-|x) = 1 - 0.70 = 0.30</div>
<p>0.70 &gt; 0.5, so the model says <b>positive</b>. It's a mixed review, but the weights decided positive wins - a not very confident yes.</p>
<div class="eli5"><b>🧸 ELI5:</b> Count the happy words, count the grumpy words, multiply each count by how much we trust it, add everything, squash the total into a 0-1 "how happy?" meter.</div>
<div class="tip">💡 Features can be anything: log of the length, the presence of "!", a word list... Logistic regression is flexible because you choose the features.</div>`
    },
    {
      title: 'Features for other tasks, and the summary', emoji: '🧰', slides: [34, 35],
      body: `
<p>Any property of the input can be a feature. The lecture's second example is <b>period disambiguation</b>: is a "." the end of a sentence (EOS) or part of a word? Compare "This ends in a period." (end) with "The house at 465 Main St. is new." (the period after "St." is <i>not</i> an end).</p>
<ul>
<li>x<sub>1</sub> = 1 if Case(w<sub>i</sub>) = Lower, else 0 (a lower-case word then a period: maybe EOS, positive weight).</li>
<li>x<sub>2</sub> = 1 if w<sub>i</sub> ∈ AcronymDict (like "Prof.": probably not EOS, negative weight).</li>
<li>x<sub>3</sub> = 1 if w<sub>i</sub> = "St." and Case(w<sub>i-1</sub>) = Cap (street abbreviation, not EOS).</li>
</ul>
<p>Binary logistic regression summary: given a set of classes (+ / -), a feature vector x (e.g. x<sub>1</sub> = count("awesome"), x<sub>2</sub> = log(number of words)), and a weight vector w (one w<sub>i</sub> per feature f<sub>i</sub>): P(y=1) = σ(w·x+b) = 1/(1+e<sup>-(w·x+b)</sup>).</p>`
    },
    {
      title: 'Learning: where do w and b come from? Cross-entropy loss', emoji: '📏', slides: [38, 39, 40, 41, 42, 43, 44],
      body: `
<p>We know the correct label y (0 or 1) for each training x, but the model outputs an estimate ŷ = σ(w·x+b). We want w and b that make ŷ <b>close to</b> y. So we need:</p>
<ul>
<li>a <span class="term">loss function</span> (a distance between ŷ and y): <b>cross-entropy loss</b>;</li>
<li>an <span class="term">optimisation algorithm</span> to adjust w and b to reduce the loss: <b>stochastic gradient descent</b>.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Playing "hot and cold". The loss is how cold you are (far from the treasure). Gradient descent is the rule for taking a step that makes you warmer.</div>
<h3>Where the loss comes from (conditional maximum likelihood)</h3>
<p>We pick the parameters that maximise the (log) probability of the <b>true labels</b> in the training data, given the inputs. With only two outcomes, the probability of the correct label is a Bernoulli:</p>
<div class="formula">p(y|x) = ŷ<sup>y</sup> (1 - ŷ)<sup>1-y</sup></div>
<p>If y = 1 this is just ŷ; if y = 0 it is 1 - ŷ. Take the log (mathematically handy; whatever maximises log p also maximises p):</p>
<div class="formula">log p(y|x) = y log ŷ + (1 - y) log(1 - ŷ)</div>
<p>That should be maximised; we want something to <i>minimise</i>, so flip the sign:</p>
<div class="formula">L<sub>CE</sub>(ŷ, y) = -log p(y|x) = -[ y log ŷ + (1 - y) log(1 - ŷ) ] = -[ y log σ(w·x+b) + (1-y) log(1 - σ(w·x+b)) ]</div>
<p>This is the <span class="term">negative log likelihood loss</span>, better known as <span class="term">cross-entropy loss</span>.</p>`
    },
    {
      title: 'Does the loss behave? Worked loss numbers', emoji: '🧪', slides: [45, 46, 47, 48],
      body: `
<p>We want the loss <b>small when the model is nearly right</b> and <b>big when it is confused</b>. Check with the sentiment review, where the model said p(+|x) = 0.70 and p(-|x) = 0.30.</p>
<div class="cols">
<div><b>True label y = 1 (positive)</b><div class="formula">L = -[log σ(w·x+b)] = -log(0.70) = <b>0.36</b></div>Pretty well! Small loss.</div>
<div><b>True label y = 0 (negative)</b><div class="formula">L = -[log(1 - σ(w·x+b))] = -log(0.30) = <b>1.2</b></div>The model was wrong, so the loss is bigger.</div>
</div>
<p>Only one of the two terms survives each time (the other is multiplied by 0).</p>
<div class="eli5"><b>🧸 ELI5:</b> A teacher who gives a tiny scolding when you were 70% sure of the right answer, and a big scolding when you were only 30% sure of the right answer. Being confidently wrong gets the biggest scolding of all (log of a tiny number is hugely negative).</div>
<div class="tip">💡 Handy numbers: -ln(0.7) ≈ 0.357, -ln(0.3) ≈ 1.204, -ln(0.5) ≈ 0.693, -ln(0.99) ≈ 0.01.</div>`
    },
    {
      title: 'Gradient descent: walking down the river canyon', emoji: '⛰️', slides: [51, 52, 53, 54, 55, 56, 57, 58],
      widget: 'gradient',
      body: `
<p>Our goal: find the parameters θ = (w, b) that minimise the loss averaged over all m training examples:</p>
<div class="formula">θ̂ = argmin<sub>θ</sub> (1/m) Σ<sub>i=1..m</sub> L<sub>CE</sub>( f(x<sup>(i)</sup>; θ), y<sup>(i)</sup> )</div>
<div class="eli5"><b>🧸 ELI5:</b> You are on a foggy mountainside (the X on the map) and want to reach the river at the bottom. Look around 360°, find the direction where the ground slopes down most steeply, take a step that way, repeat.</div>
<p>For logistic regression the loss is <span class="term">convex</span>: a bowl with only <b>one</b> minimum, so gradient descent from any starting point is guaranteed to find it. (Neural network losses are non-convex and have many dips.)</p>
<h3>One parameter first</h3>
<p>Picture loss against a single weight w. At the current w<sup>1</sup> the slope is negative (going down toward the right), so we should <b>increase</b> w. Rule: <b>move w in the opposite direction of the slope</b>.</p>
<div class="formula">w<sup>t+1</sup> = w<sup>t</sup> - η · d/dw L(f(x; w), y)</div>
<p>η (eta) is the <span class="term">learning rate</span>: how big a step to take. A higher learning rate means w moves faster. The <span class="term">gradient</span> of a function of many variables is the vector pointing to the direction of greatest increase, so we go the opposite way.</p>
<div class="tip">💡 Try the gradient widget with a tiny, medium and huge learning rate.</div>`
    },
    {
      title: 'Gradient descent in many dimensions', emoji: '🧭', slides: [59, 60, 61, 62],
      widget: 'gradient',
      body: `
<p>Real models have N parameters, not one. The gradient is a vector with one slope per parameter: for each w<sub>i</sub> the component ∂L/∂w<sub>i</sub> answers "how much would a small change in w<sub>i</sub> change the total loss?" (a <span class="term">partial derivative</span>).</p>
<div class="formula">∇<sub>θ</sub>L(f(x;θ), y) = [ ∂L/∂w<sub>1</sub>, ∂L/∂w<sub>2</sub>, ..., ∂L/∂w<sub>n</sub> ]<sup>T</sup></div>
<div class="formula">θ<sub>t+1</sub> = θ<sub>t</sub> - η ∇L(f(x;θ), y)</div>
<p>The lecture draws a 3-D bowl Cost(w,b) with only two parameters (w and b in the floor plane), with a red arrow showing the gradient direction at the red point. In practice there are "lots and lots" of weights, so imagine the same bowl in thousands of dimensions.</p>
<div class="eli5"><b>🧸 ELI5:</b> Standing on a hill with many compass directions: for each direction you ask "uphill or downhill here, and how steeply?" Then you move all knobs at once a little in the downhill direction.</div>`
    },
    {
      title: 'The gradient for logistic regression and the SGD algorithm', emoji: '🔁', slides: [63, 64, 65],
      widget: 'gradient',
      body: `
<p>The partial derivative of the cross-entropy loss for one observation is wonderfully simple (derivation in the textbook, section 5.8):</p>
<div class="formula">∂L<sub>CE</sub>(ŷ, y) / ∂w<sub>j</sub> = [ σ(w·x + b) - y ] · x<sub>j</sub> = (ŷ - y) x<sub>j</sub></div>
<p>and for the bias, ∂L/∂b = σ(w·x+b) - y. Read it as: <b>(error) × (feature value)</b>. The error is the difference between our estimate and the truth.</p>
<div class="eli5"><b>🧸 ELI5:</b> If you over-guessed (ŷ too big) turn down the weights of features that were present; if you under-guessed turn them up. Features that were bigger get nudged more, because they had more influence.</div>
<h3>Stochastic Gradient Descent (pseudo-code)</h3>
<ol>
<li>θ ← 0</li>
<li>repeat until done: for each training tuple (x<sup>(i)</sup>, y<sup>(i)</sup>) in random order:
 <ol><li>(optional, for reporting) compute ŷ<sup>(i)</sup> = f(x<sup>(i)</sup>; θ) and the loss.</li>
 <li>g ← ∇<sub>θ</sub> L(f(x<sup>(i)</sup>; θ), y<sup>(i)</sup>) - how to move θ to <i>increase</i> the loss.</li>
 <li>θ ← θ - η g - go the other way instead.</li></ol></li>
<li>return θ</li>
</ol>
<h3>Hyperparameters</h3>
<p>The learning rate η is a <span class="term">hyperparameter</span>: a special parameter not learned from data but <b>chosen by the designer</b>. <b>Too high</b>: giant steps overshoot the valley. <b>Too low</b>: takes forever.</p>`
    },
    {
      title: 'One SGD step by hand', emoji: '✍️', slides: [68, 69, 70, 71, 72, 73, 74, 75, 76, 77],
      body: `
<p>Mini-sentiment example with true label y = 1 (positive) and two features: x<sub>1</sub> = 3 (count of positive lexicon words), x<sub>2</sub> = 2 (count of negative lexicon words). Start with all 3 parameters (w<sub>1</sub>, w<sub>2</sub>, b) = 0 and learning rate η = 0.1.</p>
<p>With w = 0, b = 0: z = 0 so σ(0) = 0.5. The gradient has 3 dimensions:</p>
<div class="formula">∇ = [ (σ(0)-1)·x<sub>1</sub>, (σ(0)-1)·x<sub>2</sub>, σ(0)-1 ] = [ -0.5·3, -0.5·2, -0.5 ] = [ -1.5, -1.0, -0.5 ]</div>
<p>Now move opposite to the gradient:</p>
<div class="formula">θ<sup>1</sup> = [0, 0, 0] - 0.1·[-1.5, -1.0, -0.5] = [ <b>0.15</b>, <b>0.1</b>, <b>0.05</b> ]</div>
<p>So w<sub>1</sub> = 0.15, w<sub>2</sub> = 0.1, b = 0.05. The positive weights rose, so next time this review will get a probability above 0.5. (Note that w<sub>2</sub> went up only because this example happened to be positive; after enough negative examples with many negative words, w<sub>2</sub> would eventually become negative.)</p>
<div class="eli5"><b>🧸 ELI5:</b> The model guessed "50/50", but the answer was "yes". So it nudges every dial toward "yes", dials that saw bigger numbers (x<sub>1</sub> = 3) get a bigger nudge than ones that saw smaller numbers.</div>
<div class="warn">⚠️ Common mistake: adding the gradient instead of subtracting it. That climbs uphill and the loss grows!</div>`
    },
    {
      title: 'Batch, mini-batch and stochastic training', emoji: '🥣', slides: [78],
      body: `
<p>SGD picks <b>one</b> random example at a time, which makes choppy, noisy movements. More common is to compute the gradient over a group of examples:</p>
<ul>
<li><b>Batch training</b>: use the entire dataset for each step (smooth, but slow and memory hungry).</li>
<li><b>Mini-batch training</b>: use m examples at a time (e.g. 512 or 1024), the usual compromise.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Asking one friend for directions gives noisy advice. Asking the whole city is accurate but takes all day. Asking a small group of 512 gets you good directions fast.</div>`
    },
    {
      title: 'Evaluating classifiers: the confusion matrix', emoji: '🧮', slides: [81, 82, 83],
      widget: 'prf1',
      body: `
<p>To judge a binary classifier (spam vs not spam; about Delicious Pie Co. or not) we need to know (1) what the classifier said and (2) what it <i>should</i> have said - the human <span class="term">gold label</span>. A <span class="term">confusion matrix</span> counts all 4 combinations:</p>
<table class="tbl">
<tr><th></th><th>gold positive</th><th>gold negative</th></tr>
<tr><th>system positive</th><td>true positive (tp)</td><td>false positive (fp)</td></tr>
<tr><th>system negative</th><td>false negative (fn)</td><td>true negative (tn)</td></tr>
</table>
<div class="formula">accuracy = (tp + tn) / (tp + fp + tn + fn)</div>
<div class="eli5"><b>🧸 ELI5:</b> A smoke alarm. Rings and there is fire = true positive. Rings but no fire = false positive (annoying). Silent during a fire = false negative (dangerous). Silent and no fire = true negative.</div>`
    },
    {
      title: 'Why accuracy can lie: the pie example', emoji: '🥧', slides: [84, 85, 86, 88],
      body: `
<p>Accuracy fails with <b>rare / imbalanced classes</b>. Imagine searching 1,000,000 social media posts for lovers (or haters) of Delicious Pie Co.: 100 posts are about our pie, 999,900 are unrelated. A "stupid classifier" says <b>"not about pie" for every post</b>.</p>
<div class="example">tn = 999,900, fn = 100, tp = 0, fp = 0.<br>accuracy = 999,900 / 1,000,000 = <b>99.99%</b>. Amazing... and completely useless: it finds not a single pie fan, which was the whole goal.</div>
<p>Its recall = 0/(0+100) = 0, so precision/recall are not fooled by the "just say no" strategy.</p>
<div class="eli5"><b>🧸 ELI5:</b> A guard asked to catch 1 thief among 10,000 visitors who simply says "nobody is a thief" is right 99.99% of the time, yet catches no thieves.</div>`
    },
    {
      title: 'Precision, recall and F1', emoji: '🎯', slides: [87, 89, 90],
      widget: 'prf1',
      body: `
<table class="tbl">
<tr><th>Metric</th><th>Question it answers</th><th>Formula</th></tr>
<tr><td><b>Precision</b></td><td>Of the items we selected, what % are correct?</td><td>tp / (tp + fp)</td></tr>
<tr><td><b>Recall</b></td><td>Of the correct items out there, what % did we select?</td><td>tp / (tp + fn)</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> Fishing with a net. Precision: of everything in the net, how much is fish (not boots)? Recall: of all fish in the lake, how many did you catch?</div>
<p>Often we want a single number. <span class="term">F1</span> is the <b>harmonic mean</b> of precision and recall:</p>
<div class="formula">F<sub>1</sub> = 2PR / (P + R)</div>
<p>The harmonic mean of a, ..., a<sub>n</sub> is n / (1/a<sub>1</sub> + ... + 1/a<sub>n</sub>) - it is dragged toward the <i>smaller</i> value, so you cannot cheat by excelling at only one. The general F-measure is F = (β<sup>2</sup>+1)PR / (β<sup>2</sup>P + R); β &gt; 1 favours recall, β &lt; 1 favours precision; F1 is the special case β = 1 (α = ½).</p>
<div class="example"><b>Example.</b> tp = 8, fp = 11, fn = 8: P = 8/19 ≈ 0.42, R = 8/16 = 0.5, F1 = 2·0.42·0.5/0.92 ≈ 0.46.</div>
<div class="tip">💡 In the pie example P and R (and F1) are terrible even though accuracy is 99.99%.</div>`
    },
    {
      title: 'More than 2 classes: micro vs macro averaging', emoji: '📊', slides: [91, 92],
      widget: 'prf1',
      body: `
<p>Many tasks have more than two classes (sentiment: positive/negative/neutral; named entities). For a 3-way email task (urgent / normal / spam) the lecture's confusion matrix (rows = system output, columns = gold) is:</p>
<table class="tbl">
<tr><th>system \\ gold</th><th>urgent</th><th>normal</th><th>spam</th></tr>
<tr><th>urgent</th><td>8</td><td>10</td><td>1</td></tr>
<tr><th>normal</th><td>5</td><td>60</td><td>50</td></tr>
<tr><th>spam</th><td>3</td><td>30</td><td>200</td></tr>
</table>
<p>Precision for a class = diagonal cell / its <b>row</b> total; recall = diagonal cell / its <b>column</b> total.<br>precision<sub>u</sub> = 8/(8+10+1) = .42, precision<sub>n</sub> = 60/(5+60+50) = .52, precision<sub>s</sub> = 200/(3+30+200) = .86. recall<sub>u</sub> = 8/(8+5+3) = .5, recall<sub>n</sub> = 60/(10+60+30) = .6, recall<sub>s</sub> = 200/(1+50+200) = .8.</p>
<p>How to combine them into one number?</p>
<ul>
<li><span class="term">Macroaveraging</span>: compute the metric per class, then average the classes. Every class counts equally: (.42 + .52 + .86)/3 = <b>.60</b>.</li>
<li><span class="term">Microaveraging</span>: pool all decisions into one 2x2 table (yes/no), then compute the metric once: 268/(268+99) = <b>.73</b>. Big classes dominate.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Macro = each class is one voter, one vote each. Micro = each example is one voter, so big classes win elections.</div>
<div class="tip">💡 If you care about rare classes, look at macro; if you care about overall per-item performance, look at micro.</div>`
    },
    {
      title: 'Avoiding harms in classification', emoji: '🛡️', slides: [95, 96, 97, 98, 99],
      body: `
<p>Classifiers - Naive Bayes, logistic regression, LLMs - can cause real harm.</p>
<ul>
<li><b>Representational harms</b>: a system demeans a social group, e.g. by perpetuating stereotypes. Kiritchenko and Mohammad (2018) tested 200 sentiment systems on sentence pairs identical except for the name (e.g. "I talked to Shaniqua yesterday" vs "I talked to Stephanie yesterday"). Systems gave lower sentiment and more negative emotion to sentences with African American names. Downstream, those tools (used in marketing research, mental-health studies...) treat people differently.</li>
<li><b>Harms of censorship</b>: toxicity detection (hate speech, abuse, harassment; used in content moderation) wrongly flags non-toxic sentences that merely mention identities (e.g. "blind", "gay"), affecting women (Park et al. 2018), disabled people (Hutchinson et al. 2020) and gay people (Dixon et al. 2018; Oliva et al. 2021). Their speech becomes less visible, and writers may avoid those words or topics.</li>
<li><b>Performance disparities</b>: classifiers do worse on many languages (little data or labels), and on varieties of high-resource languages like English, e.g. language identification works worse for African American writers (Blodgett and O'Connor 2017) or writers from India (Jurgens et al. 2017).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> A spell-checker trained only on one town's accent keeps "correcting" the neighbours' way of talking. It is not mean on purpose, it just learned from a narrow sample.</div>
<p><b>Causes</b>: biased training data (systems amplify it), problems in labels, problems in the algorithm's objective. <b>Prevalence</b>: everywhere in NLP, including LLMs. <b>Solutions</b>: no general fix, but harm mitigation is an active research area and there are benchmarks and tools to measure some harms.</p>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Section title: The Task of Text Classification', says: 'The Task of Text Classification - Logistic Regression', explain: 'A title slide that opens the first part: what text classification is.' },
    { slides: [2], title: 'Is this spam?', says: 'Dear Sir, Please find attached the forms you requested. Special Note: Student needs to provide the hand signed forms on the very first day of registration... IMPORTANT NOTE: We will be needing additional bank statements and proof... Please feel free to reach us in case any queries arise. Study Abroad Partners', visual: 'A screenshot of a plain-looking email with bold headings, asking a student for bank statements and documents.', explain: 'Our first classification task: spam detection. Looks harmless but asking for bank statements is a warning sign. A classifier must decide spam or not spam from the words alone.' },
    { slides: [3], title: 'Who wrote which Federalist Papers?', says: '1787-8: essays anonymously written by Alexander Hamilton, James Madison, and John Jay to convince New York to ratify the U.S. Constitution. Authorship of 12 of the letters unclear between Hamilton and Madison. 1963: solved by Mosteller and Wallace using Bayesian methods.', visual: 'Cover of the Federalist book at top right and two portraits labelled Alexander Hamilton and James Madison.', explain: 'Authorship identification is classification too: classes = possible authors. Mosteller and Wallace looked at word-usage counts to decide who wrote the disputed essays - a famous early statistical NLP success.' },
    { slides: [4], title: 'Positive or negative movie review?', says: 'unbelievably disappointing; Full of zany characters and richly applied satire, and some great plot twists; this is the greatest screwball comedy ever filmed; It was pathetic. The worst part about it was the boxing scenes.', visual: 'Four reviews each with a thumbs-up or thumbs-down icon: down, up, up, down.', explain: 'Sentiment analysis. Words like "disappointing", "pathetic", "worst" push toward negative; "great", "greatest", "richly" toward positive.' },
    { slides: [5], title: 'Even language modeling is classification', says: 'Let the set of classes be the words (vocabulary V). Predicting the next word is classifying the context-so-far into a class for each possible next word.', explain: 'Big idea: a language model is a classifier with one class per vocabulary word. The "document" is the context so far; the label is the next word.' },
    { slides: [6], title: 'Text classification tasks', says: 'Assigning subject categories, topics, or genres; Spam detection; Authorship identification (who wrote this?); Language Identification (is this Portuguese?); Sentiment analysis; Language modeling (what next word does this context expect)', explain: 'A list of all the tasks we just saw. They all share the same shape: text in, label out.' },
    { slides: [7], title: 'Text classification: definition', says: 'Input: a "document" (which can be any text) d; a fixed set of classes Y = {y1, y2,..., yJ}. Output: a predicted class ŷ ∈ Y. The hat or circumflex notation ŷ is used to refer to an estimated or predicted value.', explain: 'Formally: document + class list in, one predicted class out. The hat means "our estimate", as opposed to the true label y.' },
    { slides: [8], title: 'Supervised machine learning: training and inference', says: 'Training - Input: a fixed set of classes Y; a training set of m hand-labeled inputs (x(1),y(1)),...,(x(m),y(m)). Output: a learned classifier γ: d → ŷ. Inference or Test - Input: a document d. Output: a class ŷ.', explain: 'Two phases. First learn from labelled examples, then use the learned classifier on new text. Like studying with an answer key, then taking the real exam.' },
    { slides: [9], title: 'Many kinds of classifiers', says: 'Logistic regression (this lecture), Naive Bayes, Neural networks, k-nearest neighbors, LLMs (fine-tuned as classifiers, prompted to give a classification).', explain: 'Logistic regression is just one of the options, but it is the key stepping stone to neural networks.' },
    { slides: [10, 11], title: 'Section dividers', says: 'The Task of Text Classification / Logistic Regression: Classification', explain: 'Title slides: we finish the task overview and begin the logistic regression classification part.' },
    { slides: [12], title: 'Why logistic regression?', says: 'Important analytic tool in natural and social sciences. Baseline supervised machine learning tool for classification. Is also the foundation of neural networks.', explain: 'Simple, interpretable, and a neural network unit is basically a logistic regression, so understanding it pays off later.' },
    { slides: [13], title: 'Components of a probabilistic ML classifier', says: 'Given m input/output pairs (x(i),y(i)): 1. A feature representation of the input: a vector [x1,...,xn]. 2. A classification function that computes ŷ via p(y|x), like sigmoid or softmax. 3. An objective function for learning, like cross-entropy loss. 4. An algorithm for optimizing the objective function: stochastic gradient descent.', explain: 'The four-part recipe that organises the whole lecture: features, function, loss, optimiser.' },
    { slides: [14], title: 'The two phases of logistic regression', says: 'Training (next lecture): we learn weights w and b using stochastic gradient descent and cross-entropy loss. Test (also called inference) (this lecture): given a test example x we compute p(y|x) using learned weights w and b, and return whichever label (y = 1 or y = 0) has higher probability.', explain: 'We first pretend the weights are given and learn how to predict; later we learn how to learn them.' },
    { slides: [15], title: 'Binary classification in logistic regression', says: 'Given a series of input/output pairs (x(i), y(i)). For each observation x(i): we represent x(i) by a feature vector [x1, x2,..., xn]; we compute an output: a predicted class ŷ(i) ∈ {0,1}.', explain: 'Binary means two classes, coded as 1 (e.g. positive) and 0 (e.g. negative).' },
    { slides: [16], title: 'Features in logistic regression', says: 'For feature xi, weight wi tells us how important is xi. xi = "review contains awesome": wi = +10; xj = "review contains abysmal": wj = -10; xk = "review contains mediocre": wk = -2', explain: 'A positive weight pushes toward class 1, a negative weight toward class 0, and the size says how strongly. "Mediocre" is only mildly negative.' },
    { slides: [17], title: 'Logistic regression for one observation x', says: 'Input observation: vector x = [x1, x2,..., xn]. Weights: one per feature: W = [w1,...,wn] (sometimes we call the weights θ). Output: a predicted class ŷ ∈ {0,1}. (multinomial logistic regression: ŷ ∈ {0,1,2,3,4})', explain: 'The notation. With more than two classes it is called multinomial logistic regression.' },
    { slides: [18], title: 'How to do classification: z = w·x + b', says: 'For each feature xi, weight wi tells us the importance of xi (plus we will have a bias b). We will sum up all the weighted features and the bias: z = (Σ wi xi) + b = w·x + b. If this sum is high, we say y=1; if low, then y=0.', visual: 'Two equations: z = (sum from i=1 to n of wi xi) + b and its dot-product form z = w·x + b.', explain: 'Multiply each feature by its weight, add them all, add the bias. Example: w=[2,-1], x=[3,4], b=0.5 gives z = 6-4+0.5 = 2.5.' },
    { slides: [19], title: 'But we want a probabilistic classifier', says: 'We need to formalize "sum is high". We would like a principled classifier that gives us a probability, just like Naive Bayes did. We want a model that can tell us p(y=1|x;θ) and p(y=0|x;θ).', explain: '"High" is vague. We want real probabilities that add up to 1.' },
    { slides: [20], title: 'The problem: z is not a probability', says: 'z = w·x + b. Solution: use a function of z that goes from 0 to 1: y = σ(z) = 1/(1+e^-z) = 1/(1+exp(-z)).', visual: 'The equation z = w·x + b above the sigmoid formula.', explain: 'z can be -50 or +300, not a legal probability. The sigmoid squashes any number into the interval (0,1).' },
    { slides: [21], title: 'The sigmoid / logistic function', says: 'y = σ(z) = 1/(1+e^-z)', visual: 'A plot with z on the x-axis from -8 to 8 and y from 0.0 to 1.0. A blue S-shaped curve is flat near 0 on the left, rises steeply through (0, 0.5), and flattens near 1 on the right.', explain: 'At z=0 the output is exactly 0.5; at z=+4 it is ~0.98; at z=-4 ~0.02. Extreme values get squashed to near 0 or 1.' },
    { slides: [22], title: 'Idea of logistic regression', says: "We'll compute w·x+b and then pass it through the sigmoid function: σ(w·x+b). And we'll just treat it as a probability.", explain: 'Two steps: a linear score, then a sigmoid. That is the entire model.' },
    { slides: [23], title: 'Making probabilities with sigmoids', says: 'P(y=1) = σ(w·x+b) = 1/(1+exp(-(w·x+b))). P(y=0) = 1 - σ(w·x+b) = 1 - 1/(1+exp(-(w·x+b))) = exp(-(w·x+b))/(1+exp(-(w·x+b))).', visual: 'Two derivations stacked, one for P(y=1) and one for P(y=0), each simplified step by step.', explain: 'The two probabilities add to 1 automatically. If P(y=1)=0.7 then P(y=0)=0.3.' },
    { slides: [24], title: 'By the way: 1 - σ(x) = σ(-x)', says: 'P(y=0) = 1 - σ(w·x+b) = ... = σ(-(w·x+b)). Because 1 - σ(x) = σ(-x).', visual: 'The same P(y=0) derivation on the left, with the result σ(-(w·x+b)) on the right and the identity in the corner.', explain: 'The sigmoid is symmetric: flipping the sign of z swaps the two probabilities. Example: σ(2)=0.88 and σ(-2)=0.12.' },
    { slides: [25], title: 'Turning a probability into a classifier', says: 'ŷ = 1 if P(y=1|x) > 0.5, 0 otherwise. 0.5 here is called the decision boundary.', explain: 'A threshold turns a probability into a hard yes/no answer.' },
    { slides: [26], title: 'The decision boundary on the S-curve', says: 'The probabilistic classifier P(y=1) = σ(w·x+b) = 1/(1+e^-(w·x+b)). Axes: P(y=1) vs wx + b.', visual: 'The sigmoid plot with a horizontal red dashed line at 0.5, a circled crossing point at wx+b = 0, and the region to the right of 0 shaded pink (the class 1 region).', explain: 'Wherever the curve is above the red line (z>0), we answer 1. Where it is below, we answer 0.' },
    { slides: [27], title: 'Same rule in terms of w·x+b', says: 'ŷ = 1 if P(y=1|x) > 0.5 (that is, if w·x+b > 0), 0 otherwise (if w·x+b ≤ 0).', explain: 'Because σ(0)=0.5, we do not even need to compute the sigmoid to decide: just check the sign of w·x+b.', tip: 'Sign of z decides the class; the sigmoid only tells you how confident.' },
    { slides: [28, 29], title: 'Section dividers', says: 'Classification in Logistic Regression / Logistic Regression: a text example on sentiment classification', explain: 'Title slides. Next up: the worked sentiment example.' },
    { slides: [30], title: 'Sentiment example: does y=1 or y=0?', says: "It's hokey. There are virtually no surprises, and the writing is second-rate. So why was it so enjoyable? For one thing, the cast is great. Another nice touch is the music. I was overcome with the urge to get off the couch and start dancing. It sucked me in, and it'll do the same to you.", explain: 'A mixed review: some negative bits (hokey, second-rate), but it ends happy. We will let the model decide.' },
    { slides: [31], title: 'Extracting the features from the review', says: 'x1=3, x2=2, x3=1, x4=3, x5=0, x6=4.19, with a table: x1 count(positive lexicon) = 3; x2 count(negative lexicon) = 2; x3 1 if "no" in doc = 1; x4 count(1st and 2nd pronouns) = 3; x5 1 if "!" in doc = 0; x6 log(word count) = ln(66) = 4.19.', visual: 'The review text with words circled and linked by dashed lines to labels: positive words (enjoyable, great, nice) in yellow give x1=3; negative words (hokey, second-rate) in orange give x2=2; the word "no" gives x3=1; pronouns (I, me, you) in purple give x4=3; no exclamation mark gives x5=0; the length gives x6=4.19. A table below lists definitions and values.', explain: 'This is how a text becomes the vector x = [3, 2, 1, 3, 0, 4.19]. ln(66)=4.19 because the document has 66 words.' },
    { slides: [32], title: 'The learned weights', says: 'Table of the 6 features and values. Suppose w = [2.5, -5.0, -1.2, 0.5, 2.0, 0.7], b = 0.1.', visual: 'The feature table (x1..x6 with values 3,2,1,3,0,4.19) with the weight vector and bias written underneath.', explain: 'Assume these weights were learned already. Positive words add (+2.5 each); negative words subtract strongly (-5.0 each); "no" subtracts a bit; "!" would add but is absent.' },
    { slides: [33], title: 'Classifying sentiment for input x', says: 'p(+|x) = P(Y=1|x) = σ(w·x+b) = σ([2.5,-5.0,-1.2,0.5,2.0,0.7]·[3,2,1,3,0,4.19]+0.1) = σ(.833) = 0.70. p(-|x) = P(Y=0|x) = 1 - σ(w·x+b) = 0.30.', visual: 'Two blocks of equations showing the dot product plugged in, ending with 0.70 and 0.30.', explain: 'Dot product: 7.5-10-1.2+1.5+0+2.933 = 0.733, plus b=0.1 gives 0.833. σ(0.833)=0.70 > 0.5, so predict positive.' },
    { slides: [34], title: 'Features for period disambiguation', says: 'We can build features for logistic regression for any classification task: period disambiguation. "This ends in a period." (End of sentence) / "The house at 465 Main St. is new." (Not end). x1 = 1 if Case(wi)=Lower; x2 = 1 if wi ∈ AcronymDict; x3 = 1 if wi = St. & Case(wi-1) = Cap; otherwise 0.', visual: 'Two example sentences with red circles on the periods; an arrow labelled "End of sentence" points to the period of the first, and "Not end" to the period after "St." in the second. Three feature definitions appear underneath.', explain: 'Features are just yes/no questions about the text, like "is this word an acronym?". Each gets its own weight.' },
    { slides: [35], title: 'Binary logistic regression: summary', says: 'Given: a set of classes (+ sentiment, - sentiment); a vector x of features [x1,x2,...,xn] (x1 = count("awesome"), x2 = log(number of words in review)); a vector w of weights [w1,...,wn], wi for each feature fi. P(y=1) = σ(w·x+b) = 1/(1+e^-(w·x+b)).', explain: 'The whole recipe in one box: features and weights go in a dot product, then a sigmoid.' },
    { slides: [36, 37], title: 'Section dividers', says: 'Logistic Regression: a text example on sentiment classification / Learning: Cross-Entropy Loss', explain: 'Title slides. Now we learn how the weights are found.' },
    { slides: [38], title: "Wait, where did the W's come from?", says: 'Supervised classification: we know the correct label y (0 or 1) for each x. But what the system produces is an estimate ŷ. We want to set w and b to minimize the distance between our estimate ŷ(i) and the true y(i). We need a distance estimator: a loss function or a cost function. We need an optimization algorithm to update w and b to minimize the loss.', explain: 'Learning = measure how wrong we are (loss), then change w and b to be less wrong (optimisation).' },
    { slides: [39], title: 'Learning components', says: 'A loss function: cross-entropy loss. An optimization algorithm: stochastic gradient descent.', explain: 'The names of our two tools.' },
    { slides: [40], title: 'The distance between ŷ and y', says: 'We want to know how far is the classifier output ŷ = σ(w·x+b) from the true output y [= either 0 or 1]. We will call this difference L(ŷ, y) = how much ŷ differs from the true y.', explain: 'ŷ is a number between 0 and 1; y is exactly 0 or 1. The loss L measures the gap.' },
    { slides: [41], title: 'Intuition: negative log likelihood = cross-entropy', says: 'A case of conditional maximum likelihood estimation. We choose the parameters w,b that maximize the log probability of the true y labels in the training data given the observations x.', explain: 'Pick the weights that make the training labels as probable as possible. Maximising the probability of the right answers is the same as minimising a (negative log) loss.' },
    { slides: [42], title: 'Deriving cross-entropy loss: the Bernoulli trick', says: 'Goal: maximize probability of the correct label p(y|x). Since there are only 2 discrete outcomes (0 or 1) we can express p(y|x) = ŷ^y (1-ŷ)^(1-y), noting: if y=1 this simplifies to ŷ; if y=0 this simplifies to 1-ŷ.', explain: 'One compact formula that picks the right probability. For y=1 the exponent (1-y) is 0 so the second factor vanishes; for y=0 the first one vanishes.' },
    { slides: [43, 44], title: 'Take the log, flip the sign', says: 'Maximize: log p(y|x) = log[ŷ^y (1-ŷ)^(1-y)] = y log ŷ + (1-y) log(1-ŷ). Now flip sign to turn this into a loss: something to minimize. Cross-entropy loss: L_CE(ŷ,y) = -log p(y|x) = -[y log ŷ + (1-y) log(1-ŷ)]. Or, plugging in ŷ: L_CE = -[y log σ(w·x+b) + (1-y) log(1-σ(w·x+b))].', visual: 'Step-by-step equations in blue: log of the probability expanded into two terms, then the final loss with a minus sign.', explain: 'The log turns the power into multiplication and makes numbers easy. Whatever maximises log p also maximises p. The minus sign makes "good" = small.' },
    { slides: [45], title: "Let's see if this works for our sentiment example", says: 'We want loss to be smaller if the model estimate is close to correct, bigger if the model is confused. Let us first suppose the true label of this review is y=1 (positive).', explain: 'We will test the loss on the same review (shown below the text) for both possible truths.' },
    { slides: [46], title: 'True y=1: the loss is small', says: 'True value is y=1. p(+|x) = σ(...) = σ(.833) = 0.70. Pretty well! What is the loss? L_CE = -[y log σ(w·x+b) + (1-y) log(1-σ(w·x+b))] = -[log σ(w·x+b)] = -log(.70) = .36', visual: 'The probability computation from earlier at the top, then the loss simplified line by line down to .36.', explain: 'With y=1 the second term disappears. -ln(0.70)=0.357, rounded to .36 - a small penalty.' },
    { slides: [47], title: 'Suppose the true y=0: the loss is big', says: 'Suppose true value instead was y=0. p(-|x) = P(Y=0|x) = 1 - σ(w·x+b) = 0.30. What is the loss? L_CE = -[(log(1-σ(w·x+b)))] = -log(.30) = 1.2', visual: 'Calculation lines reducing the loss formula to -log(.30) = 1.2.', explain: 'With y=0 the first term disappears. The model gave the correct label only 30% probability, so the loss is -ln(0.30) = 1.204.' },
    { slides: [48], title: 'Comparing: right vs wrong', says: 'The loss when model was right (if true y=1): -log(.70) = .36. Is lower than the loss when model was wrong (if true y=0): -log(.30) = 1.2. Sure enough, loss was bigger when model was wrong!', visual: 'Both loss derivations stacked: the first ending in .36, the second ending in 1.2.', explain: 'The loss does its job: 0.36 for the nearly-right case and 1.2 for the wrong case.', tip: 'Exam favourite: loss is small when the model assigns high probability to the TRUE label.' },
    { slides: [49, 50], title: 'Section dividers', says: 'Cross-Entropy Loss / Stochastic Gradient Descent', explain: 'Title slides. We move on to how to minimise the loss.' },
    { slides: [51], title: 'Our goal: minimize the loss (averaged)', says: 'Let us make explicit that the loss function is parameterized by weights θ=(w,b), and we will represent ŷ as f(x;θ). We want the weights that minimize the loss, averaged over all examples: θ̂ = argmin_θ (1/m) Σ L_CE(f(x(i);θ), y(i)).', visual: 'The argmin formula with a sum over i=1..m of the loss, divided by m.', explain: 'argmin means "the θ that makes this smallest". We average the loss over all m training examples.' },
    { slides: [52], title: 'Intuition of gradient descent: the river canyon', says: 'How do I get to the bottom of this river canyon? Look around me 360°. Find the direction of steepest slope down. Go that way.', visual: 'An old contour map with a diagonal river labelled RIVER; a black X marks the hiker on the left bank among wavy contour lines.', explain: 'Contour lines that are close together mean steep ground. You do not need a map of the whole canyon, only the local slope, and you repeat the step many times.' },
    { slides: [53], title: 'For logistic regression, the loss is convex', says: 'A convex function has just one minimum. Gradient descent starting from any point is guaranteed to find the minimum. (Loss for neural networks is non-convex.)', explain: 'No tricky local dips for logistic regression - there is a single valley, so wherever you start you reach the bottom.' },
    { slides: [54], title: 'Visualise for a single scalar w', says: 'Q: Given current w, should we make it bigger or smaller? A: Move w in the reverse direction from the slope of the function. Should we move right or left from here?', visual: 'A loss curve vs w. A black dot sits on the left side of the curve at w1 (start, labelled 0). The curve dips to a minimum at w-min (goal), then rises to a bump and a plateau to the right.', explain: 'The question the optimiser asks at every point: left or right? The answer comes from the slope.' },
    { slides: [55, 56], title: 'Negative slope means move positive', says: 'Slope of loss at w1 is negative, so we will move positive. Then: one step of gradient descent.', visual: 'The same curve with a dashed tangent line at the dot that slopes downward. In the second slide a small arrow shows one step toward the minimum, labelled "one step of gradient descent".', explain: 'The slope is negative (going down as w grows). Opposite of negative is positive, so w increases and we get closer to w-min.' },
    { slides: [57], title: 'Gradients', says: 'The gradient of a function of many variables is a vector pointing in the direction of the greatest increase in a function. Gradient Descent: find the gradient of the loss function at the current point and move in the opposite direction.', explain: 'Gradient = the uphill direction. Move opposite for downhill.' },
    { slides: [58], title: 'How much do we move? The learning rate', says: 'The value of the gradient (slope in our example) d/dw L(f(x;w),y) weighted by a learning rate η. Higher learning rate means move w faster. w^(t+1) = w^t - η d/dw L(f(x;w),y).', visual: 'The update formula for one weight at the bottom of the slide.', explain: 'Step size = η × slope. Example: slope=-2, η=0.1: w increases by 0.2.' },
    { slides: [59], title: 'Now N dimensions', says: 'We want to know where in the N-dimensional space (of the N parameters that make up θ) we should move. The gradient is just such a vector; it expresses the directional components of the sharpest slope along each of the N dimensions.', explain: 'Same idea with many knobs: one slope per knob.' },
    { slides: [60], title: 'Imagine 2 dimensions, w and b', says: 'Visualizing the gradient vector at the red point. It has two dimensions shown in the x-y plane.', visual: 'A 3-D blue wireframe bowl, Cost(w,b) on the vertical axis, w and b on the floor axes. A red dot on the bowl wall, a dotted line dropping to the floor, and a red arrow on the floor pointing the direction to move.', explain: 'The bowl is the loss surface. The red arrow, in the (w,b) plane, shows which way to change the parameters to go down.' },
    { slides: [61], title: 'Real gradients', says: 'Are much longer; lots and lots of weights. For each dimension wi the gradient component i tells us the slope with respect to that variable. "How much would a small change in wi influence the total loss function L?" We express the slope as a partial derivative ∂ of the loss ∂/∂wi. The gradient is then defined as a vector of these partials.', explain: 'A partial derivative changes one weight while freezing the others.' },
    { slides: [62], title: 'The gradient and final update equation', says: '∇_θ L(f(x;θ),y) = [∂L/∂w1, ∂L/∂w2, ..., ∂L/∂wn]. The final equation for updating θ based on the gradient is thus θ_(t+1) = θ_t - η ∇L(f(x;θ),y).', visual: 'A tall column vector of partial derivatives and the update rule below it.', explain: 'The stacked vector of slopes is the gradient. Subtract η times it from θ.' },
    { slides: [63], title: 'The partial derivatives for logistic regression', says: 'The loss function L_CE(ŷ,y) = -[y log σ(w·x+b) + (1-y) log(1-σ(w·x+b))]. The elegant derivative of this function (see textbook 5.8 for derivation): ∂L_CE(ŷ,y)/∂wj = [σ(w·x+b) - y] xj.', explain: 'All the calculus collapses to (ŷ - y) × xj. Example: ŷ=0.7, y=1, xj=3 gives -0.3×3 = -0.9, so the gradient says: increase this weight.', tip: 'Memorise: gradient = (prediction - truth) × feature.' },
    { slides: [64], title: 'The SGD algorithm (pseudo-code)', says: 'function STOCHASTIC GRADIENT DESCENT(L(), f(), x, y) returns θ. # L is the loss function, f is a function parameterized by θ, x the training inputs, y the training outputs. θ←0. repeat til done: for each training tuple (x(i),y(i)) (in random order): 1. Optional (for reporting): compute ŷ(i) = f(x(i);θ) and compute the loss L(ŷ(i),y(i)). 2. g ← ∇θ L(f(x(i);θ),y(i)) # how should we move θ to maximize loss? 3. θ ← θ - η g # go the other way instead. return θ', visual: 'A boxed pseudo-code listing with comments on the right in grey.', explain: 'Start at zero. Loop through training examples in random order; for each, compute the gradient and step opposite. Stop when the loss stops improving.' },
    { slides: [65], title: 'Hyperparameters', says: 'The learning rate η is a hyperparameter. Too high: the learner will take big steps and overshoot. Too low: the learner will take too long. Hyperparameters: briefly, a special kind of parameter for an ML model. Instead of being learned by the algorithm from supervision (like regular parameters), they are chosen by the algorithm designer.', explain: 'Weights w are learned; η is picked by you (like the temperature on an oven). Try several values.' },
    { slides: [66, 67], title: 'Section dividers', says: 'Stochastic Gradient Descent / Stochastic Gradient Descent: An example and more details', explain: 'Title slides. Time for a worked numeric example.' },
    { slides: [68], title: 'Working through an example: setup', says: 'One step of gradient descent. A mini-sentiment example, where the true y=1 (positive). Two features: x1 = 3 (count of positive lexicon words), x2 = 2 (count of negative lexicon words). Assume 3 parameters (2 weights and 1 bias) in Θ0 are zero: w1 = w2 = b = 0. η = 0.1', explain: 'Small enough to compute by hand. Start with everything at zero and take one step with η = 0.1.' },
    { slides: [69, 70, 71], title: 'Gradient vector has 3 dimensions', says: 'Update step: θ_(t+1) = θ_t - η∇L(f(x;θ),y), where ∂L_CE/∂wj = [σ(w·x+b)-y]xj. Gradient vector ∇_(w,b) has 3 dimensions: [∂L/∂w1, ∂L/∂w2, ∂L/∂b] = [(σ(w·x+b)-y)x1, (σ(w·x+b)-y)x2, σ(w·x+b)-y].', visual: 'The vertical 3-component gradient vector, first empty, then filling in with the formulas for w1, w2 and b (the bias has no x multiplier).', explain: 'The slide builds up the vector step by step. For the bias the "feature" is effectively 1, so its gradient is just (ŷ - y).' },
    { slides: [72, 73], title: 'Plugging in the numbers', says: '= [(σ(0)-1)x1, (σ(0)-1)x2, σ(0)-1] = [-0.5x1, -0.5x2, -0.5] = [-1.5, -1.0, -0.5]', visual: 'The gradient vector evaluated: a column of three expressions with σ(0), then -0.5·3, -0.5·2, -0.5, and finally the column [-1.5, -1.0, -0.5].', explain: 'Because all weights are 0, z=0 and σ(0)=0.5. Error = 0.5-1 = -0.5. Multiply by x1=3 gives -1.5, by x2=2 gives -1.0, and the bias gets -0.5.' },
    { slides: [74, 75], title: 'Now compute the new parameters', says: 'Now that we have a gradient, we compute the new parameter vector θ1 by moving θ0 in the opposite direction from the gradient: θ1 = [w1; w2; b] - η [-1.5; -1.0; -0.5], η = 0.1.', visual: 'The gradient is repeated at the top. Below is the update equation with an empty result, then with the unknowns [w1, w2, b] minus η times the gradient.', explain: 'Subtracting a negative number = adding. So all three parameters will increase.' },
    { slides: [76, 77], title: 'Result: θ1 = [.15, .1, .05]', says: 'θ1 = [w1; w2; b] - η[-1.5; -1.0; -0.5] = [.15; .1; .05]. Note that enough negative examples would eventually make w2 negative.', visual: 'The final column vector [.15, .1, .05]. Slide 77 adds a note at the bottom.', explain: '0 - 0.1×(-1.5) = 0.15; 0 - 0.1×(-1.0) = 0.1; 0 - 0.1×(-0.5) = 0.05. The weight for positive-word count is now bigger than for negative-word count. After seeing more negative examples w2 would drop below zero, as it should.' },
    { slides: [78], title: 'Mini-batch training', says: 'Stochastic gradient descent chooses a single random example at a time. That can result in choppy movements. More common to compute gradient over batches of training instances. Batch training: entire dataset. Mini-batch training: m examples (512, or 1024).', explain: 'Average the gradient over a small group for smoother and still-fast learning.' },
    { slides: [79, 80], title: 'Section dividers', says: 'Stochastic Gradient Descent: An example and more details / Text Classification and Naive Bayes: Precision, Recall, and F1', explain: 'Title slides. Next: how do we measure whether the classifier is any good?' },
    { slides: [81], title: 'Evaluating classifiers: how well does our classifier work?', says: 'Let us first address binary classifiers: Is this email spam? spam (+) or not spam (-). Is this post about Delicious Pie Company? about Del. Pie Co (+) or not (-). We will need to know: 1. What did our classifier say about each email or post? 2. What should our classifier have said, i.e. the correct answer, usually as defined by humans ("gold label")', explain: 'Evaluation needs two columns: system answers and gold answers.' },
    { slides: [82], title: 'The confusion matrix', says: 'First step in evaluation: the confusion matrix. Rows: system output labels (system positive / negative). Columns: gold standard labels (gold positive / negative).', visual: 'A 2x2 grid: top-left blue "true positive", top-right red "false positive", bottom-left red "false negative", bottom-right blue "true negative". Blue cells are correct, red cells are errors.', explain: 'Rows are what the system said, columns are what was true. The diagonal (blue) is correct; the off-diagonal (red) is wrong.' },
    { slides: [83], title: 'Accuracy on the confusion matrix', says: 'accuracy = (tp + tn)/(tp + fp + tn + fn)', visual: 'The same 2x2 grid with the accuracy formula under it.', explain: 'Accuracy = fraction of all decisions that are right. Easy but dangerous - see next.' },
    { slides: [84], title: "Why don't we use accuracy?", says: "Accuracy doesn't work well when we are dealing with uncommon or imbalanced classes. Suppose we look at 1,000,000 social media posts to find Delicious Pie-lovers (or haters): 100 of them talk about our pie; 999,900 are posts about something unrelated. Imagine the following simple classifier: every post is \"not about pie\".", explain: 'Setting up the trap: a lazy classifier that answers "no" every time.' },
    { slides: [85], title: 'Accuracy re: pie posts', says: '100 posts are about pie; 999,900 are not. Confusion matrix with accuracy = (tp+tn)/(tp+fp+tn+fn).', visual: 'The 2x2 confusion matrix again, ready to be filled in with the pie numbers.', explain: 'For the lazy classifier: tp=0, fp=0, fn=100, tn=999,900.' },
    { slides: [86], title: 'Accuracy of the "nothing is pie" classifier', says: 'Accuracy of our "nothing is pie" classifier: 999,900 true negatives and 100 false negatives. Accuracy is 999,900/1,000,000 = 99.99%! But useless at finding pie-lovers (or haters)!! Which was our goal! Accuracy does not work well for unbalanced classes. Most tweets are not about pie!', explain: 'A near-perfect score for a useless system. Whenever the interesting class is rare, ignore plain accuracy.', tip: 'Imbalanced classes: use precision, recall, F1 instead of accuracy.' },
    { slides: [87], title: 'Instead of accuracy we use precision and recall', says: 'Precision = tp/(tp+fp). Recall = tp/(tp+fn). Accuracy = (tp+tn)/(tp+fp+tn+fn). Precision: % of selected items that are correct. Recall: % of correct items that are selected.', visual: 'The confusion matrix with a dashed extra column on the right giving precision = tp/(tp+fp) (read along the system-positive row), an extra row below giving recall = tp/(tp+fn) (read down the gold-positive column), and accuracy in the corner.', explain: 'Precision looks across the top row (everything we said was positive). Recall looks down the left column (everything that really is positive). True negatives never appear in either, so a huge pile of easy negatives cannot inflate them.' },
    { slides: [88], title: "Precision/Recall aren't fooled by the \"just call everything negative\" classifier", says: 'Stupid classifier: just say no: every tweet is "not about pie". 100 tweets talk about pie, 999,900 tweets do not. Accuracy = 999,900/1,000,000 = 99.99%. But the recall and precision for this classifier are terrible: Recall = true positives / (true positives + false negatives); Precision = true positives / (true positives + false positives).', explain: 'tp=0, so recall = 0/(0+100) = 0; precision = 0/0 (undefined, treated as 0). Both expose the useless classifier.' },
    { slides: [89], title: 'A combined measure: F1', says: 'F1 is a combination of precision and recall. F1 = 2PR/(P+R)', visual: 'The big formula F1 = 2PR over (P + R).', explain: 'Harmonic mean of P and R. Example: P=0.9, R=0.1 gives F1 = 2×0.09/1.0 = 0.18 (far below the average 0.5), punishing lopsided systems.' },
    { slides: [90], title: 'F1 is a special case of the F-measure', says: 'F-measure is the (weighted) harmonic mean of precision and recall. HarmonicMean(a1,...,an) = n / (1/a1 + 1/a2 + ... + 1/an). F = 1/(α/P + (1-α)/R), or (with β² = (1-α)/α) F = (β²+1)PR/(β²P+R). F1 is a special case of F-measure with β=1, α=½.', visual: 'Three formulas: the general harmonic mean, F in terms of alpha, and F in terms of beta.', explain: 'β controls what you value: bigger β weights recall more, smaller β weights precision more. β=1 treats them equally.' },
    { slides: [91], title: 'More than 2 classes', says: 'Lots of text classification tasks have more than two classes: sentiment analysis (positive, negative, neutral), named entities (person, location, organization). We can define precision and recall for multiple classes like this 3-way email task.', visual: 'A 3x3 yellow grid, rows = system output (urgent, normal, spam), columns = gold labels (urgent, normal, spam): row urgent: 8, 10, 1; row normal: 5, 60, 50; row spam: 3, 30, 200. To the right dashed boxes show precision_u = 8/(8+10+1), precision_n = 60/(5+60+50), precision_s = 200/(3+30+200); below, recall_u = 8/(8+5+3), recall_n = 60/(10+60+30), recall_s = 200/(1+50+200).', explain: 'Per-class precision divides the diagonal by its row total; recall divides by its column total. Spam: precision 200/233 = .86, recall 200/251 = .80.' },
    { slides: [92], title: 'Microaveraging vs macroaveraging', says: 'How to combine P/R values for different classes. Class 1 Urgent: tp 8, fp 11, fn 8, tn 340, precision = 8/(8+11) = .42. Class 2 Normal: 60, 55, 40, 212, precision = 60/(60+55) = .52. Class 3 Spam: 200, 33, 51, 83, precision = 200/(200+33) = .86. Pooled: yes/yes 268, yes/no 99, no/yes 99, no/no 635. Microaverage precision = 268/(268+99) = .73. Macroaverage precision = (.42+.52+.86)/3 = .60.', visual: 'Four small 2x2 tables side by side (Urgent, Normal, Spam, then Pooled) with precision under each and two combined results underneath: macroaverage .60 (average of the three class precisions) and microaverage .73 (from the pooled table).', explain: 'Macro: average of per-class numbers, so the small urgent class matters as much as spam. Micro: pool everything first, so the big spam/normal classes dominate. That is why micro (.73) is higher than macro (.60) here.', tip: 'Macro = average of classes; micro = pool then compute.' },
    { slides: [93, 94], title: 'Section dividers', says: 'Text Classification and Naive Bayes: Precision, Recall, and F1 / Avoiding Harms in Classification', explain: 'Title slides. The last topic is ethical: what can go wrong when classifiers are deployed?' },
    { slides: [95], title: 'Harms of classification', says: 'Classifiers, like any NLP algorithm, can cause harms. This is true for any classifier, whether Naive Bayes or other algorithms.', explain: 'High F1 does not guarantee fairness. Always ask who might be hurt.' },
    { slides: [96], title: 'Representational harms', says: 'Harms caused by a system that demeans a social group, such as by perpetuating negative stereotypes about them. Kiritchenko and Mohammad 2018 study: examined 200 sentiment analysis systems on pairs of sentences identical except for names: common African American (Shaniqua) or European American (Stephanie), like "I talked to Shaniqua yesterday" vs "I talked to Stephanie yesterday". Result: systems assigned lower sentiment and more negative emotion to sentences with African American names. Downstream harm: perpetuates stereotypes; African Americans treated differently by NLP tools like sentiment (widely used in marketing research, mental health studies, etc.).', explain: 'A clean experiment: change only the name, and the sentiment score changes. That reveals learned bias from data.' },
    { slides: [97], title: 'Harms of censorship', says: 'Toxicity detection is the text classification task of detecting hate speech, abuse, harassment, or other kinds of toxic language; widely used in online content moderation. Toxicity classifiers incorrectly flag non-toxic sentences that simply mention minority identities (like the words "blind" or "gay"): women (Park et al., 2018), disabled people (Hutchinson et al., 2020), gay people (Dixon et al., 2018; Oliva et al., 2021). Downstream harms: censorship of speech by disabled people and other groups; speech by these groups becomes less visible online; writers might be nudged by these algorithms to avoid these words, making people less likely to write about themselves or these groups.', explain: 'A false positive for toxicity silences real people. The model confuses "mentions an identity" with "is hateful".' },
    { slides: [98], title: 'Performance disparities', says: '1. Text classifiers perform worse on many languages of the world due to lack of data or labels. 2. Text classifiers perform worse on varieties of even high-resource languages like English. Example task: language identification, a first step in the NLP pipeline ("Is this post in English or not?"). English language detection performance is worse for writers who are African American (Blodgett and O\'Connor 2017) or from India (Jurgens et al., 2017).', explain: 'If the first step wrongly says "not English", that writer is silently dropped from everything downstream.' },
    { slides: [99], title: 'Harms in text classification: causes and solutions', says: 'Causes: issues in the data (NLP systems amplify biases in training data); problems in the labels; problems in the algorithms (like what the model is trained to optimize). Prevalence: the same problems occur throughout NLP (including large language models). Solutions: there are no general mitigations or solutions, but harm mitigation is an active area of research, and there are standard benchmarks and tools that we can use for measuring some of the harms.', explain: 'Data, labels, algorithm: three places bias sneaks in. No silver bullet, but we can measure and reduce harms.' },
    { slides: [100], title: 'Closing title slide', says: 'Text Classification and Naive Bayes: Avoiding Harms in Classification', explain: 'Final divider slide of the deck.' }
  ],

  flashcards: [
    { front: 'Text classification', back: 'Assigning a label from a fixed set of classes to a document (spam, sentiment, author, language...).' },
    { front: 'Supervised learning', back: 'Learning a classifier from many hand-labelled (x, y) examples.' },
    { front: 'Feature vector x', back: 'The input turned into numbers [x1,...,xn], e.g. word counts or yes/no flags.' },
    { front: 'Weight w_i', back: 'How important (and in which direction) feature x_i is for the class.' },
    { front: 'Bias b', back: 'A single extra number added to the weighted sum: z = w·x + b.' },
    { front: 'Sigmoid', back: 'σ(z) = 1/(1+e^-z). Squashes any real number into (0,1); σ(0)=0.5.' },
    { front: 'Decision boundary', back: 'Predict 1 if P(y=1|x) > 0.5, i.e. if w·x+b > 0.' },
    { front: 'Cross-entropy loss', back: 'L = -[y log ŷ + (1-y) log(1-ŷ)]; negative log probability of the true label.' },
    { front: 'Why is the loss bigger when the model is wrong?', back: 'The true label gets low probability, and -log of a small number is large (-ln .70 = .36; -ln .30 = 1.2).' },
    { front: 'Gradient descent', back: 'Move parameters opposite to the gradient of the loss: θ ← θ - η∇L.' },
    { front: 'Learning rate η', back: 'Step size; a hyperparameter. Too high overshoots, too low is slow.' },
    { front: 'Gradient of logistic regression', back: '∂L/∂w_j = (σ(w·x+b) - y)·x_j ; for the bias, σ(w·x+b) - y.' },
    { front: 'Convex loss', back: 'Only one minimum, so gradient descent always finds it (true for logistic regression, not for neural nets).' },
    { front: 'Mini-batch training', back: 'Compute the gradient over m examples (e.g. 512) per step: smoother than SGD, cheaper than full batch.' },
    { front: 'Precision', back: 'tp / (tp + fp): of items we selected, the % that are correct.' },
    { front: 'Recall', back: 'tp / (tp + fn): of the correct items, the % we selected.' },
    { front: 'F1', back: '2PR / (P+R), the harmonic mean of precision and recall.' },
    { front: 'Macro vs micro averaging', back: 'Macro = average the per-class metrics; micro = pool all decisions then compute once (big classes dominate).' },
    { front: 'Why not accuracy?', back: 'With rare classes a "say no to everything" classifier gets 99.99% accuracy but zero recall.' },
    { front: 'Representational harm', back: 'A system demeans a social group, e.g. lower sentiment for sentences with certain names.' }
  ],

  mcq: [
    { q: 'Which task is an example of text classification?', options: ['Sorting emails into spam / not spam', 'Computing sqrt(2)', 'Resizing an image', 'Sorting numbers'], answer: 0, why: 'A document goes in and a class label comes out.' },
    { q: 'How can language modeling be viewed as classification?', options: ['Classes are the words of the vocabulary and we classify the context into the next word', 'Classes are the sentences in the corpus', 'There are exactly two classes', 'It cannot'], answer: 0, why: 'One class per possible next word.' },
    { q: 'In z = w·x + b, what does b represent?', options: ['A bias term added after the weighted sum', 'The number of features', 'The learning rate', 'The label'], answer: 0, why: 'b is a single learned number added to the weighted sum.' },
    { q: 'What is σ(0)?', options: ['0', '0.5', '1', 'Undefined'], answer: 1, why: '1/(1+e^0) = 1/2.' },
    { q: 'A model has w·x + b = -3. Which class does it predict?', options: ['1, since the number is large in magnitude', '0, since z ≤ 0 means P(y=1) ≤ 0.5', 'Cannot tell without the sigmoid', 'Both equally'], answer: 1, why: 'Negative z gives σ(z) < 0.5, so ŷ = 0.' },
    { q: 'Lecture example: w=[2.5,-5.0,-1.2,0.5,2.0,0.7], x=[3,2,1,3,0,4.19], b=0.1. What is p(+|x)?', options: ['About 0.30', 'About 0.50', 'About 0.70', 'About 0.99'], answer: 2, why: 'z = 0.833, σ(0.833) ≈ 0.70.' },
    { q: 'If P(y=1|x) = 0.8, what is P(y=0|x)?', options: ['0.8', '0.2', '0.5', '1.8'], answer: 1, why: 'The two probabilities sum to 1.' },
    { q: 'The cross-entropy loss for true y=1 and ŷ=0.70 is approximately', options: ['0.36', '1.2', '0.70', '0'], answer: 0, why: '-ln(0.70) ≈ 0.357.' },
    { q: 'True y=0 and the model says p(y=0|x)=0.30. The loss is approximately', options: ['0.36', '1.2', '0.30', '0.70'], answer: 1, why: '-ln(0.30) ≈ 1.204.' },
    { q: 'Which statement about cross-entropy loss is right?', options: ['It is large when the model puts high probability on the true label', 'It is small when the model puts high probability on the true label', 'It does not depend on ŷ', 'It is always 0.5'], answer: 1, why: 'Loss = -log p(true label): high probability means small loss.' },
    { q: 'Why is logistic regression nicely trainable by gradient descent?', options: ['Its loss is convex: one minimum', 'It has no parameters', 'It uses no data', 'Its loss has many local minima'], answer: 0, why: 'Convex = every start reaches the same global minimum.' },
    { q: 'At w^1 the slope of the loss is negative. Gradient descent will', options: ['increase w', 'decrease w', 'leave w unchanged', 'reset w to 0'], answer: 0, why: 'Move opposite to the slope; opposite of negative is positive.' },
    { q: 'What happens if the learning rate is far too high?', options: ['Steps overshoot the minimum and may diverge', 'Training is slow but safe', 'The loss becomes exactly 0', 'Nothing'], answer: 0, why: 'Too high overshoots; too low takes forever.' },
    { q: 'What is ∂L_CE/∂w_j for logistic regression?', options: ['(σ(w·x+b) - y)·x_j', '(y - σ(w·x+b))/x_j', 'σ(w·x+b)·y', 'x_j + y'], answer: 0, why: 'Error times feature value.' },
    { q: 'All parameters are 0, x=[3,2], y=1. What is the gradient [w1, w2, b]?', options: ['[-1.5, -1.0, -0.5]', '[1.5, 1.0, 0.5]', '[-3, -2, -1]', '[0, 0, 0]'], answer: 0, why: '(0.5-1)·[3,2,1] = [-1.5,-1.0,-0.5].' },
    { q: 'Continuing: with η=0.1, the new parameters are', options: ['[.15, .1, .05]', '[-.15, -.1, -.05]', '[1.5, 1.0, 0.5]', '[0, 0, 0]'], answer: 0, why: '0 - 0.1·(-1.5) = 0.15, etc.' },
    { q: 'What is a hyperparameter?', options: ['A parameter chosen by the designer, not learned from data (like η)', 'A weight learned by SGD', 'A very large weight', 'The label'], answer: 0, why: 'Learning rate and batch size are examples.' },
    { q: 'Mini-batch training computes the gradient over', options: ['one example', 'a small group of examples (e.g. 512)', 'the entire dataset', 'no examples'], answer: 1, why: 'A compromise between SGD (1) and full batch (all).' },
    { q: 'A system flags 10 emails as spam; 8 truly are spam; there are 20 spam emails in total. Precision and recall?', options: ['P=0.8, R=0.4', 'P=0.4, R=0.8', 'P=0.8, R=0.8', 'P=0.2, R=0.5'], answer: 0, why: 'P = 8/10, R = 8/20.' },
    { q: 'With P = 0.5 and R = 0.5, F1 is', options: ['0.25', '0.5', '1.0', '0.75'], answer: 1, why: '2·0.25/1.0 = 0.5.' },
    { q: 'The "nothing is pie" classifier on 1,000,000 posts (100 pie): its recall is', options: ['99.99%', '0%', '50%', '100%'], answer: 1, why: 'tp = 0, so recall = 0/(0+100) = 0, even though accuracy is 99.99%.' },
    { q: 'Macroaveraged precision of .42, .52, .86 is about', options: ['.60', '.73', '.52', '.86'], answer: 0, why: '(.42+.52+.86)/3 = .60. The micro average is .73.' },
    { q: 'Which averaging lets large classes dominate?', options: ['Microaveraging', 'Macroaveraging', 'Neither', 'Both equally'], answer: 0, why: 'Micro pools all decisions, so big classes contribute more.' },
    { q: 'Toxicity classifiers that flag "I am gay" as toxic mainly cause which harm?', options: ['Censorship of minority voices', 'Faster training', 'Higher accuracy', 'Smaller models'], answer: 0, why: 'Non-toxic speech by these groups is suppressed.' }
  ],

  quiz: [
    { type: 'tf', q: 'In logistic regression, z = w·x + b can be any real number.', answer: true, why: 'It ranges from -∞ to +∞; the sigmoid maps it to (0,1).' },
    { type: 'tf', q: 'The sigmoid outputs 0.5 when z = 0.', answer: true, why: '1/(1+1) = 0.5.' },
    { type: 'tf', q: 'Gradient descent moves parameters in the same direction as the gradient.', answer: false, why: 'It moves opposite to the gradient (downhill).' },
    { type: 'tf', q: 'For logistic regression, gradient descent from any start reaches the global minimum.', answer: true, why: 'The loss is convex.' },
    { type: 'tf', q: 'A classifier with 99.99% accuracy must be useful.', answer: false, why: 'On imbalanced data a trivial classifier can score that high with zero recall.' },
    { type: 'tf', q: 'F1 is the arithmetic mean of precision and recall.', answer: false, why: 'It is the harmonic mean, 2PR/(P+R).' },
    { type: 'tf', q: 'The learning rate is learned automatically from the training labels by SGD.', answer: false, why: 'It is a hyperparameter chosen by the designer.' },
    { type: 'fill', q: 'The ___ function squashes z into a probability between 0 and 1.', answers: ['sigmoid', 'logistic'], why: 'σ(z) = 1/(1+e^-z).' },
    { type: 'fill', q: 'The loss used for logistic regression is called ___ loss.', answers: ['cross-entropy', 'cross entropy', 'crossentropy', 'negative log likelihood'], why: 'Also known as negative log likelihood loss.' },
    { type: 'fill', q: 'Precision = tp / (tp + ___).', answers: ['fp', 'false positives', 'false positive'], why: 'Precision looks at everything the system selected.' },
    { type: 'fill', q: 'Recall = tp / (tp + ___).', answers: ['fn', 'false negatives', 'false negative'], why: 'Recall looks at everything that really is positive.' },
    { type: 'fill', q: 'The decision boundary of logistic regression is at probability ___.', answers: ['0.5', '.5', '50%'], why: 'Equivalent to w·x+b = 0.' },
    { type: 'match', q: 'Match each term with its meaning', pairs: [['Precision', 'of the items selected, % that are correct'], ['Recall', 'of the correct items, % that were selected'], ['Accuracy', '(tp+tn)/(all decisions)'], ['F1', 'harmonic mean of P and R'], ['Hyperparameter', 'set by the designer, e.g. learning rate']] },
    { type: 'match', q: 'Match each harm with an example', pairs: [['Representational harm', 'lower sentiment for sentences with certain names'], ['Censorship', 'non-toxic sentences mentioning "gay" flagged toxic'], ['Performance disparity', 'language ID worse for some English varieties']] },
    { type: 'order', q: 'Put the SGD loop steps in the right order', items: ['Initialise θ to 0', 'Pick a training example (x, y)', 'Compute ŷ and the gradient of the loss', 'Update θ ← θ - η g', 'Repeat until done'] },
    { type: 'order', q: 'Put the logistic regression prediction pipeline in order', items: ['Extract features x', 'Compute z = w·x + b', 'Apply the sigmoid', 'Compare P(y=1|x) with 0.5', 'Output the class ŷ'] }
  ],

  code: [
    {
      id: 'sigmoid', title: 'Build the sigmoid', level: 'easy', kind: 'fill',
      prompt: `<p>The sigmoid squashes any number into (0,1): <code>σ(z) = 1 / (1 + e^-z)</code>. Fill in the blank. Expected: <code>sigmoid(0) = 0.5</code>, <code>sigmoid(0.833) ≈ 0.70</code>.</p>`,
      starter: `import math

def sigmoid(z):
    return 1 / (1 + ___)
`,
      solution: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))
`,
      tests: `assert abs(sigmoid(0) - 0.5) < 1e-9, 'sigmoid(0) should be 0.5 but got %r' % sigmoid(0)
assert abs(sigmoid(0.833) - 0.70) < 0.01, 'sigmoid(0.833) should be about 0.70 but got %r' % sigmoid(0.833)
assert abs(sigmoid(2) + sigmoid(-2) - 1) < 1e-9, 'sigma(z) + sigma(-z) should be 1'`,
      hints: ['math.exp(x) computes e to the power x.', 'The denominator is 1 + math.exp(-z).']
    },
    {
      id: 'features', title: 'Extract sentiment features', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>features(text, pos_lex, neg_lex)</code> that lowercases the text, splits it on spaces into tokens, and returns <code>[x1, x2, x3, x4, x5]</code>:</p><ul><li>x1 = number of tokens in pos_lex</li><li>x2 = number of tokens in neg_lex</li><li>x3 = 1 if the token "no" appears, else 0</li><li>x4 = 1 if the token "!" appears, else 0</li><li>x5 = math.log(number of tokens)</li></ul>`,
      starter: `import math

def features(text, pos_lex, neg_lex):
    tokens = text.lower().split()
    # TODO: compute and return [x1, x2, x3, x4, x5]
    return []
`,
      solution: `import math

def features(text, pos_lex, neg_lex):
    tokens = text.lower().split()
    x1 = sum(1 for t in tokens if t in pos_lex)
    x2 = sum(1 for t in tokens if t in neg_lex)
    x3 = 1 if 'no' in tokens else 0
    x4 = 1 if '!' in tokens else 0
    x5 = math.log(len(tokens))
    return [x1, x2, x3, x4, x5]
`,
      tests: `x = features('It was hokey . no surprises but the cast is great !', {'great', 'enjoyable'}, {'hokey', 'second-rate'})
assert len(x) == 5, 'should return 5 features, got %r' % x
assert x[:4] == [1, 1, 1, 1], 'first four features should be [1,1,1,1], got %r' % x[:4]
assert abs(x[4] - math.log(12)) < 1e-9, 'x5 should be log(12) = %r, got %r' % (math.log(12), x[4])
y = features('boring and bad', set(), {'boring', 'bad'})
assert y[:4] == [0, 2, 0, 0], 'got %r' % y[:4]`,
      hints: ['Use sum(1 for t in tokens if t in pos_lex).', 'x3 and x4 are 1 or 0: 1 if "no" in tokens else 0.']
    },
    {
      id: 'predict-lecture', title: 'Predict: the lecture example', level: 'easy', kind: 'predict',
      prompt: `<p>This is the lecture's sentiment example. Using the code, work out the probability <code>p(+|x)</code> rounded to 2 decimals and put it into the variable <code>answer</code>. (Compute it by hand, or add code that does it.)</p>`,
      starter: `import math
w = [2.5, -5.0, -1.2, 0.5, 2.0, 0.7]
x = [3, 2, 1, 3, 0, 4.19]
b = 0.1

# z = w . x + b ; p = 1 / (1 + exp(-z))
answer = None
`,
      solution: `import math
w = [2.5, -5.0, -1.2, 0.5, 2.0, 0.7]
x = [3, 2, 1, 3, 0, 4.19]
b = 0.1

z = sum(wi * xi for wi, xi in zip(w, x)) + b
answer = round(1 / (1 + math.exp(-z)), 2)
`,
      tests: `assert answer == 0.70, 'p(+|x) should be 0.70, got %r' % (answer,)`,
      hints: ['First z = sum of w_i * x_i, plus b. You should get 0.833.', 'Then apply 1/(1+exp(-z)) and round to 2 decimals.']
    },
    {
      id: 'ce-loss', title: 'Cross-entropy loss', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>ce_loss(y_hat, y)</code> returning <code>-[y log ŷ + (1-y) log(1-ŷ)]</code> (natural log). The lecture's numbers: <code>ce_loss(0.70, 1) ≈ 0.36</code>, <code>ce_loss(0.70, 0) ≈ 1.2</code> (because 1-0.70 = 0.30).</p>`,
      starter: `import math

def ce_loss(y_hat, y):
    # TODO
    return 0
`,
      solution: `import math

def ce_loss(y_hat, y):
    return -(y * math.log(y_hat) + (1 - y) * math.log(1 - y_hat))
`,
      tests: `assert abs(ce_loss(0.70, 1) - 0.357) < 0.01, 'ce_loss(.7,1) should be about 0.36, got %r' % ce_loss(0.70, 1)
assert abs(ce_loss(0.70, 0) - 1.204) < 0.01, 'ce_loss(.7,0) should be about 1.2, got %r' % ce_loss(0.70, 0)
assert ce_loss(0.99, 1) < ce_loss(0.6, 1), 'a more confident correct answer should have smaller loss'`,
      hints: ['math.log is the natural logarithm.', 'Remember the leading minus sign in front of the whole bracket.']
    },
    {
      id: 'gradient', title: 'Gradient of logistic regression', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>gradient(w, b, x, y)</code> returning a list <code>[g1, ..., gn, gb]</code> where <code>gj = (σ(w·x+b) - y)·xj</code> and <code>gb = σ(w·x+b) - y</code>. Lecture example: w=[0,0], b=0, x=[3,2], y=1 gives <code>[-1.5, -1.0, -0.5]</code>.</p>`,
      starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def gradient(w, b, x, y):
    # TODO: y_hat first, then the error (y_hat - y)
    return []
`,
      solution: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def gradient(w, b, x, y):
    y_hat = sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b)
    err = y_hat - y
    return [err * xj for xj in x] + [err]
`,
      tests: `g = gradient([0, 0], 0, [3, 2], 1)
assert len(g) == 3, 'gradient should have 3 entries (2 weights + bias), got %r' % g
assert all(abs(a - b) < 1e-9 for a, b in zip(g, [-1.5, -1.0, -0.5])), 'expected [-1.5,-1.0,-0.5] but got %r' % g
g2 = gradient([0, 0], 0, [3, 2], 0)
assert all(abs(a - b) < 1e-9 for a, b in zip(g2, [1.5, 1.0, 0.5])), 'for y=0 expected [1.5,1.0,0.5] but got %r' % g2`,
      hints: ['y_hat = sigmoid(w . x + b).', 'Gradient for weight j is err * x[j]; for the bias it is just err.']
    },
    {
      id: 'sgd-step', title: 'Debug the SGD step', level: 'medium', kind: 'debug',
      prompt: `<p>This function should do <b>one SGD update</b> and return the new <code>(w, b)</code>. But the loss goes UP instead of down. Find and fix the bug. Lecture example: w=[0,0], b=0, x=[3,2], y=1, η=0.1 should give w=[.15, .1], b=.05.</p>`,
      starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sgd_step(w, b, x, y, lr):
    y_hat = sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b)
    err = y_hat - y
    new_w = [wi + lr * err * xi for wi, xi in zip(w, x)]
    new_b = b + lr * err
    return new_w, new_b
`,
      solution: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sgd_step(w, b, x, y, lr):
    y_hat = sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b)
    err = y_hat - y
    new_w = [wi - lr * err * xi for wi, xi in zip(w, x)]
    new_b = b - lr * err
    return new_w, new_b
`,
      tests: `w, b = sgd_step([0, 0], 0, [3, 2], 1, 0.1)
assert abs(w[0] - 0.15) < 1e-9 and abs(w[1] - 0.1) < 1e-9, 'w should be [.15, .1] but got %r' % w
assert abs(b - 0.05) < 1e-9, 'b should be .05 but got %r' % b`,
      hints: ['Gradient descent goes OPPOSITE to the gradient.', 'Change both + signs to - signs.']
    },
    {
      id: 'train-loop', title: 'Train logistic regression with SGD', level: 'hard', kind: 'implement',
      prompt: `<p>Write <code>train(data, lr, epochs)</code>. <code>data</code> is a list of <code>(x, y)</code> pairs with x a list of features. Start with w = zeros and b = 0. For each epoch, go over the examples in order and apply the SGD update (w_j -= lr*(ŷ-y)*x_j, b -= lr*(ŷ-y)). Return <code>(w, b)</code>.</p>`,
      starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train(data, lr, epochs):
    n = len(data[0][0])
    w = [0.0] * n
    b = 0.0
    # TODO: loop epochs, then examples, and update w and b
    return w, b
`,
      solution: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def train(data, lr, epochs):
    n = len(data[0][0])
    w = [0.0] * n
    b = 0.0
    for _ in range(epochs):
        for x, y in data:
            y_hat = sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b)
            err = y_hat - y
            w = [wi - lr * err * xi for wi, xi in zip(w, x)]
            b = b - lr * err
    return w, b
`,
      tests: `data = [([3, 2], 1), ([1, 4], 0), ([4, 1], 1), ([0, 3], 0)]
w, b = train(data, 0.1, 200)
def p(x):
    return sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b)
for x, y in data:
    assert (p(x) > 0.5) == (y == 1), 'example %r (label %d) got probability %.2f' % (x, y, p(x))
assert w[0] > 0 and w[1] < 0, 'positive-word weight should be > 0 and negative-word weight < 0, got %r' % w`,
      hints: ['Two loops: for each epoch, for each (x, y) in data.', 'Inside: compute y_hat, err = y_hat - y, then subtract lr*err*x_j from each weight and lr*err from b.']
    },
    {
      id: 'prf1', title: 'Precision, recall and F1', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>prf1(tp, fp, fn)</code> returning <code>(precision, recall, f1)</code>. If a denominator is 0, return 0 for that value. Try the lecture's "nothing is pie" classifier: tp=0, fp=0, fn=100 gives (0,0,0), even though accuracy is 99.99%.</p>`,
      starter: `def prf1(tp, fp, fn):
    # TODO
    return 0, 0, 0.5
`,
      solution: `def prf1(tp, fp, fn):
    p = tp / (tp + fp) if tp + fp > 0 else 0
    r = tp / (tp + fn) if tp + fn > 0 else 0
    f1 = 2 * p * r / (p + r) if p + r > 0 else 0
    return p, r, f1
`,
      tests: `assert prf1(0, 0, 100) == (0, 0, 0), 'nothing-is-pie classifier should give (0,0,0), got %r' % (prf1(0, 0, 100),)
p, r, f = prf1(8, 11, 8)
assert abs(p - 8/19) < 1e-9, 'precision should be 8/19, got %r' % p
assert abs(r - 0.5) < 1e-9, 'recall should be 0.5, got %r' % r
assert abs(f - 2*p*r/(p+r)) < 1e-9, 'f1 wrong, got %r' % f`,
      hints: ['precision = tp/(tp+fp) and recall = tp/(tp+fn).', 'F1 = 2*p*r/(p+r); guard against dividing by zero.']
    },
    {
      id: 'macro-micro', title: 'Macro vs micro precision', level: 'hard', kind: 'implement',
      prompt: `<p>The 3-class email matrix has rows = system output, columns = gold:</p><pre>m = [[8, 10, 1],
     [5, 60, 50],
     [3, 30, 200]]</pre><p>Write <code>macro_micro_precision(m)</code> returning <code>(macro, micro)</code>. Precision of class i = m[i][i] / sum of row i. Macro = mean of the class precisions. Micro = sum of the diagonal / sum of all cells. Expected about (0.60, 0.73).</p>`,
      starter: `def macro_micro_precision(m):
    # TODO
    return 0, 0
`,
      solution: `def macro_micro_precision(m):
    precs = [m[i][i] / sum(m[i]) for i in range(len(m))]
    macro = sum(precs) / len(precs)
    micro = sum(m[i][i] for i in range(len(m))) / sum(sum(row) for row in m)
    return macro, micro
`,
      tests: `m = [[8, 10, 1], [5, 60, 50], [3, 30, 200]]
macro, micro = macro_micro_precision(m)
assert abs(macro - 0.60) < 0.01, 'macro should be about 0.60, got %r' % macro
assert abs(micro - 268/367) < 1e-9, 'micro should be 268/367 = 0.73, got %r' % micro`,
      hints: ['Row i of m holds everything the system labelled as class i.', 'Micro: add up the diagonal (268) and divide by the total of all nine cells (367).']
    }
  ]
});
