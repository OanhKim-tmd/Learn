window.LESSONS.push({
  id: 'ngram',
  num: '2',
  deck: '2',
  slideCount: 52,
  title: 'N-gram Language Models',
  emoji: '🔮',
  color: 'pink',
  minutes: 40,
  summary: 'Teach a computer to guess the next word by counting what usually follows what, then fix the "never seen it!" problem with smoothing.',
  objectives: [
    'After this lesson you can explain what a language model is and why it is useful (translation, spelling, speech).',
    'You can use the chain rule and the Markov assumption to turn P(sentence) into a product of small bigram probabilities.',
    'You can compute unigram and bigram maximum-likelihood estimates by counting, including with the &lt;s&gt; and &lt;/s&gt; markers.',
    'You can work in log space and compute perplexity (and say how it relates to entropy).',
    'You can explain why zeros are dangerous and fix them with Laplace (add-one) smoothing and linear interpolation.',
    'You can explain how lambdas are chosen on a held-out set.'
  ],

  sections: [
    {
      title: 'What is a language model?',
      emoji: '🔮',
      slides: [4, 5, 6],
      body: `
<p>A <span class="term">language model (LM)</span> is a machine that answers one question: <i>"How likely is this text?"</i> Formally it computes either</p>
<div class="formula">P(W) = P(w<sub>1</sub>, w<sub>2</sub>, ..., w<sub>n</sub>) &nbsp;&nbsp; or &nbsp;&nbsp; P(w<sub>n</sub> | w<sub>1</sub>, ..., w<sub>n-1</sub>)</div>
<p>The first is the probability of a whole sentence. The second is the probability of the <b>next word</b> given the words so far. The lecturer's example: P(Hôm, nay, trời, đẹp, quá) and P(đẹp | Hôm, nay, trời).</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine a friend who has read millions of sentences. If you say "I always order pizza with cheese and ...", they instantly think "mushrooms? pepperoni?" - not "bicycle". A language model is that friend, made of numbers.</div>
<p><b>Why do we want this?</b></p>
<ul>
<li><b>Machine translation:</b> P(high winds tonite) &gt; P(large winds tonite) - pick the more natural wording.</li>
<li><b>Spell correction:</b> "fifteen <i>minuets</i> from my house" - P(about fifteen minutes from) &gt; P(about fifteen minuets from).</li>
<li><b>Speech recognition:</b> P(I saw a van) &gt;&gt; P(eyes awe of an) - they sound alike, but only one is a sentence.</li>
</ul>
<div class="tip">💡 Big idea: an LM does not need to "understand" anything. It just needs to give higher probability to good text than to bad text.</div>`
    },
    {
      title: 'Chain rule and the Markov assumption',
      emoji: '⛓️',
      slides: [7, 8, 9, 10, 11, 12, 13, 14, 15],
      body: `
<p>How do we compute a probability of a whole sentence like P(its, water, is, so, transparent, that)? We lean on the <span class="term">chain rule of probability</span>. It starts from the definition of conditional probability:</p>
<div class="formula">P(B|A) = P(A,B) / P(A) &nbsp;&nbsp;&rArr;&nbsp;&nbsp; P(A,B) = P(A) P(B|A)</div>
<p>With more variables: P(A,B,C,D) = P(A) P(B|A) P(C|A,B) P(D|A,B,C). In general:</p>
<div class="formula">P(x<sub>1</sub>,...,x<sub>n</sub>) = P(x<sub>1</sub>) P(x<sub>2</sub>|x<sub>1</sub>) P(x<sub>3</sub>|x<sub>1</sub>,x<sub>2</sub>) ... P(x<sub>n</sub>|x<sub>1</sub>,...,x<sub>n-1</sub>)</div>
<p>For words: P("its water is so transparent") = P(its) x P(water|its) x P(is|its water) x P(so|its water is) x P(transparent|its water is so).</p>
<div class="eli5"><b>🧸 ELI5:</b> Building a sentence is like building a tower of blocks. The chance of the whole tower = chance of block 1, times chance of block 2 sitting on block 1, times chance of block 3 sitting on blocks 1-2, and so on.</div>
<p><b>Problem:</b> could we simply count? P(the | its water is so transparent that) = Count(its water is so transparent that the) / Count(its water is so transparent that). <b>No!</b> There are far too many possible sentences, we will never see most long histories even once.</p>
<p><b>The fix: the Markov assumption.</b> Only the last few words matter:</p>
<div class="formula">P(w<sub>i</sub> | w<sub>1</sub>...w<sub>i-1</sub>) &asymp; P(w<sub>i</sub> | w<sub>i-k</sub>...w<sub>i-1</sub>)</div>
<p>E.g. P(the | its water is so transparent that) &asymp; P(the | that), or maybe &asymp; P(the | transparent that).</p>
<div class="eli5"><b>🧸 ELI5:</b> To guess what you will say next, I only listen to your last word or two, not your whole life story.</div>
<table class="tbl"><tr><th>Model</th><th>Looks at</th><th>Formula</th></tr>
<tr><td>Unigram</td><td>nothing (no history)</td><td>&prod; P(w<sub>i</sub>)</td></tr>
<tr><td>Bigram</td><td>previous 1 word</td><td>&prod; P(w<sub>i</sub> | w<sub>i-1</sub>)</td></tr>
<tr><td>Trigram</td><td>previous 2 words</td><td>&prod; P(w<sub>i</sub> | w<sub>i-2</sub>, w<sub>i-1</sub>)</td></tr></table>`
    },
    {
      title: 'Estimating unigram and bigram probabilities (MLE)',
      emoji: '🧮',
      widget: 'bigram',
      slides: [17, 18, 19, 20],
      body: `
<p>We estimate probabilities by <b>counting and dividing</b>. This is the <span class="term">Maximum Likelihood Estimate (MLE)</span>: the numbers that make the training data most likely.</p>
<div class="formula">Unigram: P(w) = count(w) / &Sigma;<sub>w'</sub> count(w') = count(w) / N</div>
<div class="formula">Bigram: P(w<sub>i</sub> | w<sub>i-1</sub>) = c(w<sub>i-1</sub>, w<sub>i</sub>) / c(w<sub>i-1</sub>)</div>
<div class="example"><b>Unigram example (N = 20 tokens)</b><br>
i live in osaka . &lt;/s&gt;<br>i am a graduate student . &lt;/s&gt;<br>my school is in nara . &lt;/s&gt;<br>
P(nara) = 1/20 = 0.05, P(i) = 2/20 = 0.1, P(&lt;/s&gt;) = 3/20 = 0.15.<br>
P(i live in nara . &lt;/s&gt;) = 0.1 x 0.05 x 0.1 x 0.05 x 0.15 x 0.15 = 5.625 x 10<sup>-7</sup>.</div>
<div class="example"><b>Bigram example (the classic)</b><br>
&lt;s&gt; I am Sam &lt;/s&gt;<br>&lt;s&gt; Sam I am &lt;/s&gt;<br>&lt;s&gt; I do not like green eggs and ham &lt;/s&gt;<br>
P(I|&lt;s&gt;) = 2/3 = .67, P(Sam|&lt;s&gt;) = 1/3 = .33, P(am|I) = 2/3 = .67,<br>
P(&lt;/s&gt;|Sam) = 1/2 = .5, P(Sam|am) = 1/2 = .5, P(do|I) = 1/3 = .33.</div>
<div class="tip">💡 &lt;s&gt; marks the start of a sentence and &lt;/s&gt; the end. Without &lt;s&gt; we could not say how likely a sentence is to <i>start</i> with "I"; without &lt;/s&gt; we could not say when it stops.</div>
<div class="eli5"><b>🧸 ELI5:</b> P(am | I) asks: "Each time you said <i>I</i>, how often was the next word <i>am</i>?" I appeared 3 times, and 2 of them were followed by am, so 2/3. Try your own text in the playground below!</div>
<div class="warn">⚠️ Divide by the count of the <b>previous word</b> (the context), not by the total number of words. Each row of a bigram table sums to 1.</div>`
    },
    {
      title: 'The Berkeley Restaurant Project',
      emoji: '🍜',
      slides: [21, 22, 23, 24, 25],
      body: `
<p>A bigger real example: 9222 sentences people said to a restaurant-advice system, like "can you tell me about any good cantonese restaurants close by", "mid priced thai food is what i'm looking for", "tell me about chez panisse".</p>
<p><b>Raw bigram counts</b> (row = previous word, column = next word) for 8 words, e.g. c(i, want) = 827, c(want, to) = 608, c(to, eat) = 686, c(chinese, food) = 82, c(eat, chinese) = 16, c(to, spend) = 211. Lots of zeros!</p>
<p><b>Unigram counts</b> used to normalize: i 2533, want 927, to 2417, eat 746, chinese 158, food 1093, lunch 341, spend 278.</p>
<div class="example"><b>From count to probability</b><br>P(want | i) = 827 / 2533 = 0.33. P(to | want) = 608 / 927 = 0.66. P(chinese | eat)... = 16 / 746 = 0.021. P(food | chinese) = 82 / 158 = 0.52.</div>
<div class="example"><b>Sentence probability</b><br>P(&lt;s&gt; I want english food &lt;/s&gt;) = P(I|&lt;s&gt;) x P(want|I) x P(english|want) x P(food|english) x P(&lt;/s&gt;|food) = .25 x .33 x .0011 x .5 x .68 = <b>.000031</b>.</div>
<p><b>What does the model "know"?</b> Just from counts it picked up:</p>
<ul>
<li>P(english|want) = .0011 vs P(chinese|want) = .0065 - people ask for Chinese more than English food (world knowledge).</li>
<li>P(to|want) = .66 - "want to" (grammar).</li>
<li>P(eat|to) = .28 but P(food|to) = 0 - "to eat" is fine, "to food" is ungrammatical.</li>
<li>P(want|spend) = 0 - a grammar fact; P(i|&lt;s&gt;) = .25 - sentences often start with "I" (task fact).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Nobody told the model grammar. It just noticed that "to eat" shows up a lot and "to food" never does.</div>`
    },
    {
      title: 'Practical tricks: log space',
      emoji: '🔢',
      slides: [26, 27],
      body: `
<p>Probabilities are small, and multiplying many small numbers gets tinier and tinier until the computer rounds it to 0 - <span class="term">underflow</span>. Solution: use logs, which turn multiplication into addition.</p>
<div class="formula">log(p<sub>1</sub> x p<sub>2</sub> x p<sub>3</sub> x p<sub>4</sub>) = log p<sub>1</sub> + log p<sub>2</sub> + log p<sub>3</sub> + log p<sub>4</sub></div>
<p>Adding is also faster than multiplying. If you need the real probability at the end, take exp. Logs are negative numbers (log of a number below 1), and a <i>less negative</i> log-prob means a more likely sentence.</p>
<div class="example"><b>Example:</b> 0.1 x 0.01 x 0.001 = 10<sup>-6</sup>. In log10: -1 + -2 + -3 = -6. Same thing, with friendlier numbers.</div>
<p>Real toolkits that build huge N-gram models: <b>SRILM</b> and <b>KenLM</b>.</p>
<div class="warn">⚠️ Never take log of 0 (it is minus infinity). That is exactly why we need smoothing, later.</div>`
    },
    {
      title: 'How good is the model? Evaluation and perplexity',
      emoji: '📏',
      slides: [29, 30, 31, 32, 33, 34, 35, 36, 37],
      body: `
<p>A good LM gives higher probability to "real" or frequently observed sentences than to ungrammatical or rare ones. We train on a <b>training set</b> and test on <b>unseen test data</b> that the model never touched.</p>
<table class="tbl"><tr><th></th><th>Extrinsic</th><th>Intrinsic</th></tr>
<tr><td>Idea</td><td>Plug model A and B into a real task (spelling corrector, speech recognizer, MT) and compare task accuracy</td><td>Compute a number directly on a test set: <b>perplexity</b></td></tr>
<tr><td>Pros</td><td>Best, tells what you really care about</td><td>Fast and cheap</td></tr>
<tr><td>Cons</td><td>Can take days or weeks</td><td>Bad approximation unless test data looks like training data; good for pilot experiments</td></tr></table>
<p><b>The Shannon game:</b> how well can you predict the next word? "I always order pizza with cheese and ____" (mushrooms 0.1, pepperoni 0.1, anchovies 0.01, ..., fried rice 0.0001). A better model gives higher probability to the word that actually occurs. Unigrams are terrible at this game because they ignore the context entirely ("The 33rd President of the US was ____" gets the same answer as anywhere else).</p>
<p><b>Perplexity</b> is the inverse probability of the test set, normalized by the number of words N:</p>
<div class="formula">PP(W) = P(w<sub>1</sub>...w<sub>N</sub>)<sup>-1/N</sup> = <sup>N</sup>&radic;( 1 / P(w<sub>1</sub>...w<sub>N</sub>) )</div>
<p>By the chain rule, and for a bigram model: PP(W) = <sup>N</sup>&radic;( &prod;<sub>i</sub> 1 / P(w<sub>i</sub> | w<sub>i-1</sub>) ). Minimizing perplexity = maximizing probability.</p>
<div class="eli5"><b>🧸 ELI5:</b> Perplexity is "how many words is the model confused between, on average, at each step". PP = 10 means it is as unsure as if it were picking randomly among 10 equally likely words. <b>Lower = less confused = better.</b></div>
<p><b>Link to entropy:</b></p>
<div class="formula">log<sub>2</sub> PP(W) = -(1/N) &Sigma; log<sub>2</sub> P(w<sub>i</sub> | w<sub>i-1</sub>) = H (entropy) &nbsp;&rArr;&nbsp; PP(W) = 2<sup>H</sup></div>
<div class="example"><b>Tiny example:</b> three words with probabilities 0.5, 0.25, 0.125. Product = 1/64, N = 3, PP = 64<sup>1/3</sup> = 4. Using entropy: H = (1+2+3)/3 = 2 bits, PP = 2<sup>2</sup> = 4.</div>
<p><b>Real result (WSJ, 38M training words, 1.5M test words):</b></p>
<table class="tbl"><tr><th>N-gram order</th><th>Unigram</th><th>Bigram</th><th>Trigram</th></tr><tr><td>Perplexity</td><td>962</td><td>170</td><td>109</td></tr></table>
<p>More context = lower perplexity = better model.</p>
<div class="warn">⚠️ Only compare perplexities if the vocabulary and test set are the same. Never train on the test set!</div>`
    },
    {
      title: 'The zero problem',
      emoji: '🕳️',
      slides: [39, 40],
      body: `
<p>N-gram models are only as good as their training data. Suppose the training set has "denied the allegations / reports / claims / request" and the test set has "denied the offer" and "denied the loan". Then P(offer | denied the) = 0, although it is perfectly good English.</p>
<ul>
<li>We <b>underestimate</b> the probability of all sorts of words that might occur.</li>
<li>One zero makes the <b>whole test-set probability 0</b> (product with zero is zero) so we cannot compute perplexity (1/0 !).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> If a child has never seen a purple dog, they might say "purple dogs are impossible!". We need to teach the model: "not seen yet does not mean impossible".</div>`
    },
    {
      title: 'Laplace (add-one) smoothing',
      emoji: '➕',
      slides: [42, 43, 44, 45, 46, 47],
      body: `
<p><span class="term">Smoothing</span> takes a little probability from words we saw and gives it to words we did not. The simplest: <b>pretend we saw every word one more time</b> (add 1 to all counts).</p>
<div class="formula">Unigram: P<sub>Laplace</sub>(w<sub>i</sub>) = (c(w<sub>i</sub>) + 1) / (N + V)</div>
<div class="formula">Bigram: P*(w<sub>i</sub> | w<sub>i-1</sub>) = (c(w<sub>i-1</sub>, w<sub>i</sub>) + 1) / (c(w<sub>i-1</sub>) + V)</div>
<p>V = vocabulary size (number of different word types). We add V to the denominator because we added 1 to each of the V possible words, so the probabilities still sum to 1.</p>
<div class="example"><b>Lecturer's example:</b> corpus "i live in osaka . / i am a graduate student . / my school is in nara .", N = 20, V = 12 (vocab = i, live, in, osaka, am, graduate, student, my, school, is, nara, &lt;/s&gt;).<br>
P(nara) = (1+1)/(20+12) = 0.0625<br>P(i) = (2+1)/32 = 0.09375<br>P(&lt;/s&gt;) = (3+1)/32 = 0.125<br>P(kyoto) = (0+1)/32 = 0.03125 (was 0 before!)</div>
<p>Restaurant corpus: every cell of the 8x8 count table gets +1 (the zeros become 1: e.g. c(i,want) 827 becomes 828, c(to,food) 0 becomes 1). Then divide by c(prev) + V (V is about 1446 there). The old big probability P(want|i) = 0.33 shrinks to 0.21; P(to|want) 0.66 to 0.26; and the zeros become tiny positive numbers like 0.00025.</p>
<div class="warn">⚠️ Add-one is quite blunt: it moves a <b>lot</b> of probability mass to unseen events (0.33 became 0.21 is a big drop). It is fine for teaching, but weaker than interpolation or backoff for real N-gram LMs.</div>
<div class="eli5"><b>🧸 ELI5:</b> A teacher gives every student 1 extra bonus point, even those who got 0. Nobody ends up with exactly nothing, but the top students lose a bit of their relative lead.</div>`
    },
    {
      title: 'Interpolation and held-out lambdas',
      emoji: '🥣',
      slides: [49, 50, 51, 52],
      body: `
<p>Another way to avoid zeros: <b>mix</b> models of different order. If we have never seen the trigram, maybe we have seen the bigram or at least the unigram.</p>
<div class="formula">P(w<sub>i</sub> | w<sub>i-2</sub>, w<sub>i-1</sub>) = &lambda;<sub>1</sub> P<sub>ML</sub>(w<sub>i</sub> | w<sub>i-2</sub>, w<sub>i-1</sub>) + &lambda;<sub>2</sub> P<sub>ML</sub>(w<sub>i</sub> | w<sub>i-1</sub>) + &lambda;<sub>3</sub> P<sub>ML</sub>(w<sub>i</sub>)</div>
<p>with &lambda;<sub>1</sub> + &lambda;<sub>2</sub> + &lambda;<sub>3</sub> = 1 and every &lambda;<sub>i</sub> &ge; 0 (so the result is still a valid probability).</p>
<p>Even the unigram can be missing a word (unknown word), so reserve a little mass for unknowns: P(w<sub>i</sub>) = &lambda; P<sub>ML</sub>(w<sub>i</sub>) + (1 - &lambda;) / N, where N is an assumed vocabulary size that is big enough.</p>
<div class="eli5"><b>🧸 ELI5:</b> Ask three advisors: a very specific one (trigram) who might say "no idea", a medium one (bigram) and a general one (unigram). Take a weighted vote so you always get an answer.</div>
<p><b>How to choose the lambdas?</b> Split the data into <b>training / held-out / test</b>. Fix the N-gram probabilities from the training data, then search for lambdas that give the highest probability to the held-out set: maximize &Sigma;<sub>i</sub> log P<sub>M(&lambda;)</sub>(w<sub>i</sub> | w<sub>i-1</sub>). The test set stays untouched for the final score.</p>
<div class="example"><b>Lecturer's example.</b> Corpus as before. MLE: P(osaka|in) = 1/2, P(nara|in) = 1/2, but P(school|in) = 0/2 = 0. With interpolation:<br>
P(school | in) = &lambda;<sub>2</sub> P<sub>ML</sub>(school | in) + (1 - &lambda;<sub>2</sub>) P(school)<br>
P(school) = &lambda;<sub>1</sub> x 1/20 + (1 - &lambda;<sub>1</sub>) x 1/N.<br>
Now P(school | in) &gt; 0 even though "in school" never occurred. For instance with &lambda;<sub>2</sub> = 0.8, &lambda;<sub>1</sub> = 0.9, N = 100: 0.2 x (0.045 + 0.001) = 0.0092.</div>
<div class="tip">💡 <b>Backoff</b> (on the agenda too) is the cousin of interpolation: use the trigram if it has counts, otherwise "back off" to the bigram, then the unigram.</div>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'N-gram Language Models. Pham Quang Nhat Minh, December 20, 2025.', explain: 'Welcome slide. Today: how to give a computer a feeling for which word sequences are likely.' },
    { slides: [2], title: 'Agenda', says: 'Introduction to N-grams; Estimating N-gram probabilities; Evaluating language model; Generalization and zeros; Smoothing techniques: Add-one (Laplace) smoothing, Interpolation, Backoff.', explain: 'The roadmap: build the model, measure it, notice its biggest weakness (zeros), fix it with smoothing.' },
    { slides: [3], title: 'Suggested readings', says: 'Chapter 3 of Speech and Language Processing (Jurafsky and Martin); Language Models by Michael Collins; NLP Programming Tutorials by Graham Neubig (unigram LM and bigram LM).', explain: 'Optional extra reading. The SLP chapter 3 is the best companion to this lecture.' },
    { slides: [4], title: 'The language modeling problem', says: 'Goal: compute the probability of a sentence or sequence of words, P(W) = P(w1,...,wn), e.g. P(Hôm nay trời đẹp quá). Related task: probability of an upcoming word, P(w4 | w1,w2,w3), e.g. P(đẹp | Hôm, nay, trời). A model that computes either is called a language model.', explain: 'Two views of the same thing: score a whole sentence, or predict the next word. If you can do one, you can do the other using the chain rule. Any model that does this is a "language model".' },
    { slides: [5], title: 'Why language models?', says: 'Machine Translation: P(high winds tonite) > P(large winds tonite). Spell Correction: "The office is about fifteen minuets from my house": P(about fifteen minutes from) > P(about fifteen minuets from). Speech Recognition: P(I saw a van) >> P(eyes awe of an).', explain: 'In all three tasks, there are several candidate outputs; the LM picks the most probable. Translation chooses the more natural phrase, spelling picks a real word that fits, speech picks the sensible sentence among sound-alikes.' },
    { slides: [6], title: 'How to compute P(W)', says: 'How to compute this joint probability: P(its, water, is, so, transparent, that). Intuition: let us rely on the Chain Rule of Probability.', explain: 'We cannot just look up a whole sentence in a table, so we break it down using the chain rule.' },
    { slides: [7], title: 'The Chain Rule', says: 'Conditional probabilities: P(B|A) = P(A,B)/P(A). Rewriting: P(A,B) = P(A) P(B|A).', explain: 'Probability of A and B together = probability of A, times probability of B once A has happened. Example: P(rain and cold) = P(rain) x P(cold | rain).' },
    { slides: [8], title: 'The Chain Rule continued', says: 'P(A,B,C,D) = P(A,B,C) P(D|A,B,C) = P(A,B) P(C|A,B) P(D|A,B,C) = P(A) P(B|A) P(C|A,B) P(D|A,B,C).', explain: 'Peel off the last variable again and again. Each factor is "this item given everything before it".' },
    { slides: [9], title: 'The Chain Rule in general', says: 'P(x1,x2,x3,...,xn) = P(x1) P(x2|x1) P(x3|x1,x2) ... P(xn|x1,...,xn-1).', explain: 'The general formula for n variables. For text, the variables are words in order.' },
    { slides: [10], title: 'Applying the chain rule to words', says: 'P(w1 w2 ... wn) = product over i of P(wi | w1 w2 ... wi-1). P("its water is so transparent") = P(its) x P(water|its) x P(is|its water) x P(so|its water is) x P(transparent|its water is so).', explain: 'Each word is predicted from all the words before it. Five words give five factors.' },
    { slides: [11], title: 'How to estimate these probabilities?', says: 'Could we just count and divide? P(the | its water is so transparent that) = Count(its water is so transparent that the) / Count(its water is so transparent that). No! Too many possible sentences! We will never see enough data.', explain: 'Long histories almost never repeat exactly in any corpus, so the counts would be 0/0 or 1/1. Counting long histories is hopeless.' },
    { slides: [12, 13], title: 'Markov assumption', says: 'Simplifying assumption: P(the | its water is so transparent that) ~ P(the | that), or maybe P(the | transparent that). In general P(wi | w1...wi-1) ~ P(wi | wi-k...wi-1), so P(w1...wn) ~ product P(wi | wi-k...wi-1).', explain: 'Only remember the last k words. With k = 1 you look at one previous word, with k = 2 two words. Short histories repeat often, so we can count them reliably.', tip: 'A bigram model has k = 1, a trigram model k = 2. The "n" in n-gram is k + 1.' },
    { slides: [14], title: 'Simplest case: unigram model', says: 'P(w1 w2 ... wn) ~ product over i of P(wi).', explain: 'No memory at all: every word is drawn independently, like pulling words from a hat. Word order does not matter.' },
    { slides: [15], title: 'Bigram model', says: 'Condition on the previous word: P(wi | w1 w2 ... wi-1) ~ P(wi | wi-1).', explain: 'Each word only depends on the one right before it.' },
    { slides: [16], title: 'Agenda (section 2)', says: 'Agenda repeated, now at "Estimating N-gram probabilities".', explain: 'Section divider: how to get the numbers.' },
    { slides: [17], title: 'Unigram language model', says: 'Do not use history. P(w1...wn) = product P(wi). Estimate P(wi) by Maximum Likelihood Estimate: P(wi) = count(wi) / sum over w of count(w).', explain: 'The probability of a word is just its share of all the words in the corpus. A word seen 2 times in 20 gets 0.1.' },
    { slides: [18], title: 'Unigram language model: an example', says: 'Corpus: "i live in osaka . </s>", "i am a graduate student . </s>", "my school is in nara . </s>". P(nara) = 1/20 = 0.05, P(i) = 2/20 = 0.1, P(</s>) = 3/20 = 0.15. P(W = i live in nara . </s>) = 0.1 * 0.05 * 0.1 * 0.05 * 0.15 * 0.15 = 5.625 * 10^-7.', explain: 'The corpus has 20 tokens in total. Multiply the unigram probability of each word in the test sentence: i = .1, live = .05, in = .1, nara = .05, "." = .15, </s> = .15. The answer is a tiny number, which is the problem logs will solve.' },
    { slides: [19], title: 'Bigram language model', says: 'Condition on the previous word: P(wi | w1...wi-1) ~ P(wi | wi-1). MLE: P(wi | wi-1) = count(wi-1, wi) / count(wi-1).', explain: 'Count how often the pair appears, divide by how often the first word appears.' },
    { slides: [20], title: 'Bigram language model: an example', says: 'Corpus: "<s> I am Sam </s>", "<s> Sam I am </s>", "<s> I do not like green eggs and ham </s>". P(I|<s>) = 2/3 = .67; P(Sam|<s>) = 1/3 = .33; P(am|I) = 2/3 = .67; P(</s>|Sam) = 1/2 = .5; P(Sam|am) = 1/2 = .5; P(do|I) = 1/3 = .33.', explain: 'Three sentences start with <s>: two start with I, one with Sam. "I" occurs 3 times: followed by am twice and do once. "Sam" occurs twice: once followed by </s>, once by I.', tip: 'Add up the probabilities of everything that can follow a word: they must total 1 (e.g. after "I": am .67 + do .33).' },
    { slides: [21], title: 'Berkeley Restaurant Project sentences', says: 'Example sentences: can you tell me about any good cantonese restaurants close by; mid priced thai food is what i am looking for; tell me about chez panisse; can you give me a listing of the kinds of food that are available; i am looking for a good place to eat breakfast; when is caffe venezia open during the day.', explain: 'A real corpus of user questions to a restaurant recommendation system. We will compute bigram statistics from 9222 such sentences.' },
    { slides: [22], title: 'Raw bigram counts', says: 'Out of 9222 sentences: a table of raw bigram counts.', visual: 'An 8x8 table. Rows (previous word) and columns (next word) are i, want, to, eat, chinese, food, lunch, spend. Entries: row i: 5, 827, 0, 9, 0, 0, 0, 2. Row want: 2, 0, 608, 1, 6, 6, 5, 1. Row to: 2, 0, 4, 686, 2, 0, 6, 211. Row eat: 0, 0, 2, 0, 16, 2, 42, 0. Row chinese: 1, 0, 0, 0, 0, 82, 1, 0. Row food: 15, 0, 15, 0, 1, 4, 0, 0. Row lunch: 2, 0, 0, 0, 0, 1, 0, 0. Row spend: 1, 0, 1, 0, 0, 0, 0, 0. Zero entries are shown in blue.', explain: 'Read a cell as "how many times did the column word follow the row word". "i want" 827 times, "want to" 608, "to eat" 686, "chinese food" 82. Notice how many zeros there are even in this small slice: most word pairs never occur.' },
    { slides: [23], title: 'Raw bigram probabilities', says: 'Normalize by unigrams. Results: table of probabilities.', visual: 'Top: a one-row table of unigram counts: i 2533, want 927, to 2417, eat 746, chinese 158, food 1093, lunch 341, spend 278. Bottom: the 8x8 table of bigram probabilities, e.g. row i: 0.002, 0.33, 0, 0.0036, 0, 0, 0, 0.00079; row want: 0.0022, 0, 0.66, 0.0011, 0.0065, 0.0065, 0.0054, 0.0011; row to: 0.00083, 0, 0.0017, 0.28, 0.00083, 0, 0.0025, 0.087; row chinese has 0.52 for food. Zeros in blue.', explain: 'Each count is divided by the count of its ROW word: 827/2533 = 0.33, 608/927 = 0.66, 686/2417 = 0.28, 82/158 = 0.52.', tip: 'The rows do not sum to 1 here because only 8 columns out of the full vocabulary are shown.' },
    { slides: [24], title: 'Bigram estimates of sentence probabilities', says: 'P(<s> I want english food </s>) = P(I|<s>) x P(want|I) x P(english|want) x P(food|english) x P(</s>|food) = .000031.', visual: 'Text only: the five-factor product written one factor per line with the final value .000031.', explain: 'Multiply the five bigram probabilities: .25 x .33 x .0011 x .5 x .68 which is about .000031. Very small, as for every sentence.' },
    { slides: [25], title: 'What kinds of knowledge?', says: 'P(english|want) = .0011; P(chinese|want) = .0065; P(to|want) = .66; P(eat|to) = .28; P(food|to) = 0; P(want|spend) = 0; P(i|<s>) = .25.', explain: 'Different facts are hidden in the numbers. Chinese is more popular than English as a request (world knowledge); "want to" is common and "to food" impossible (grammar); sentences often start with "i" (the task: users talk about themselves).' },
    { slides: [26], title: 'Practical issues: log space', says: 'We do everything in log space: avoid underflow (also adding is faster than multiplying). log(p1 x p2 x p3 x p4) = log p1 + log p2 + log p3 + log p4.', explain: 'Products of many small probabilities become 0 on a computer. Sum of logs does not. To compare sentences, compare their log-probs.' },
    { slides: [27], title: 'Language modeling toolkits', says: 'SRILM and KenLM, with links.', explain: 'Ready-made libraries for building huge N-gram models. KenLM is very fast and memory-efficient.' },
    { slides: [28], title: 'Agenda (section 3)', says: 'Agenda repeated, now at "Evaluating language model".', explain: 'Section divider: how do we know a model is good?' },
    { slides: [29, 30], title: 'Evaluation: how good is our model?', says: 'Does our LM prefer good sentences to bad ones? Assign higher probability to real or frequently observed sentences than ungrammatical or rarely observed ones. We train parameters on a training set and test on data we have not seen: a test set is an unseen dataset different from training, totally unused. An evaluation metric tells how well the model does on the test set.', explain: 'Like an exam: you must not see the exam questions while studying. Train on one set, test on another.', tip: 'Training on the test set gives overly optimistic scores.' },
    { slides: [31], title: 'Two evaluation approaches', says: 'Extrinsic evaluation: compare two LMs in downstream tasks (spelling correction, speech recognition, MT). Intrinsic evaluation: use some measure on the test set; we will use perplexity.', explain: 'Extrinsic = "does it help the real application?". Intrinsic = "does it score well on its own metric?".' },
    { slides: [32], title: 'Extrinsic evaluation of N-gram models', says: 'Best evaluation for comparing models A and B: put each model in a task (spelling corrector, speech recognizer, MT system), run the task, get an accuracy for A and B (how many misspelled words corrected properly, how many words translated correctly), compare accuracy.', explain: 'The gold standard because it measures what you actually care about.' },
    { slides: [33], title: 'Difficulty of extrinsic evaluation', says: 'Time-consuming; can take days or weeks. So sometimes use intrinsic evaluation: perplexity. Bad approximation unless the test data looks just like the training data, so generally only useful in pilot experiments. But is helpful to think about.', explain: 'Running a full speech recognizer for each tiny model change is too slow, so we use perplexity as a quick proxy.' },
    { slides: [34], title: 'Intuition of perplexity: the Shannon game', says: 'How well can we predict the next word? "I always order pizza with cheese and ____" (mushrooms 0.1, pepperoni 0.1, anchovies 0.01, ..., fried rice 0.0001, ..., and 1e-100). "The 33rd President of the US was ____". "I saw a ____". Unigrams are terrible at this game. A better model of a text assigns a higher probability to the word that actually occurs.', visual: 'A list of three prompts on the left, and on the right a ranked list of candidate words with probabilities that fall from 0.1 (mushrooms, pepperoni) to 0.01 (anchovies) to 0.0001 (fried rice) to 1e-100 (and).', explain: 'A good model puts high probability on sensible next words (mushrooms), very low on silly ones (and). Unigrams cannot do that because they ignore the context.' },
    { slides: [35], title: 'Perplexity', says: 'The best LM is one that best predicts an unseen test set (gives the highest P(sentence)). Perplexity is the inverse probability of the test set, normalized by the number of words: PP(W) = P(w1...wN)^(-1/N) = Nth root of 1/P(w1...wN). Minimizing PPL is the same as maximizing probability. (Chain rule; for bigram.)', explain: 'Take the probability of the test set, flip it (1/P), and take the Nth root so that the length of the text does not matter - a geometric average per word. Example: P = 1/64 over N = 3 words gives 64^(1/3) = 4.' },
    { slides: [36], title: 'Perplexity (2): entropy', says: 'log2 PP(W) = (1/N) sum log2 (1 / P(wi|wi-1)) = -(1/N) sum log2 P(wi|wi-1) = Entropy H. PP(W) = 2^H.', explain: 'Perplexity is two raised to the average number of bits needed per word. If each word needs 2 bits, the model is as confused as choosing among 2^2 = 4 words.' },
    { slides: [37], title: 'Lower perplexity = better model', says: 'Training 38 million words, test 1.5 million words, WSJ. N-gram order: Unigram 962, Bigram 170, Trigram 109.', visual: 'A small table with three columns (Unigram, Bigram, Trigram) and perplexities 962, 170 and 109.', explain: 'Unigram is as confused as picking among about 962 words; trigram only about 109. More context helps.' },
    { slides: [38], title: 'Agenda (section 4)', says: 'Agenda repeated, now at "Generalization and zeros".', explain: 'Section divider: what happens with unseen events?' },
    { slides: [39], title: 'Zero probabilities', says: 'Training set: "denied the allegations / reports / claims / request". Test set: "denied the offer / loan". P("offer" | denied the) = 0.', visual: 'Two lists side by side: left the training phrases, right the test phrases.', explain: 'The words offer and loan never followed "denied the" in training, so MLE gives them zero, even though they are perfectly fine.' },
    { slides: [40], title: 'Problems with zero probabilities', says: 'We underestimate the probability of all sorts of words that might occur. The entire probability of the test set is 0, so we cannot calculate perplexity.', explain: 'One zero kills the whole product. Perplexity would divide by zero. We need smoothing.' },
    { slides: [41], title: 'Agenda (section 5)', says: 'Agenda repeated, now at "Smoothing techniques".', explain: 'Section divider: how to repair zeros.' },
    { slides: [42], title: 'Laplace smoothing', says: 'Add one to all the counts. Pretend we saw each word one more time than we did. MLE unigram: P_ML(wi) = c(wi)/N. Add-1: P_Laplace = (c(wi)+1) / sum over w of (c(w)+1) = (c(wi)+1) / (N+V).', explain: 'Every word gets one imaginary extra sighting. N real tokens plus V imaginary ones (one per vocabulary word) gives the denominator N + V.' },
    { slides: [43], title: 'Laplace smoothing: unigram model (before)', says: 'Corpus of three sentences, P(nara) = 1/20 = 0.05, P(i) = 2/20 = 0.1, P(</s>) = 3/20 = 0.15, P(kyoto) = 0/20 = 0. Vocab = {i, live, in, osaka, am, graduate, student, my, school, is, nara, </s>}; V = 12.', explain: 'Before smoothing, "kyoto" (not in the corpus) has probability 0. The vocabulary has 12 entries so V = 12.' },
    { slides: [44], title: 'Laplace smoothing: unigram model (after)', says: 'P(nara) = (1+1)/(20+12) = 0.0625; P(i) = (2+1)/(20+12) = 0.09375; P(</s>) = (3+1)/(20+12) = 0.125; P(kyoto) = (0+1)/(20+12) = 0.03125.', explain: 'Add 1 on top and 12 below. Frequent words lose a little (i: 0.1 falls to 0.09375, &lt;/s&gt;: 0.15 falls to 0.125), rare words gain a little (nara: 0.05 rises to 0.0625), and the unseen word kyoto gets 0.03125. All probabilities still sum to 1.', tip: 'Check: 20 tokens + 12 pseudo-counts = 32 in the denominator.' },
    { slides: [45], title: 'Laplace smoothing: bigrams', says: 'MLE: P(wi|wi-1) = c(wi-1,wi)/c(wi-1). Add-1: P_Laplace = (c(wi-1,wi)+1) / sum over w of (c(wi-1,w)+1) = (c(wi-1,wi)+1) / (c(wi-1)+V).', explain: 'Same idea for pairs: add 1 to the numerator, and add V to the denominator because there are V possible next words, each getting +1.' },
    { slides: [46], title: 'Berkeley corpus: Laplace-smoothed bigram counts', says: 'Table of add-one smoothed counts.', visual: 'The same 8x8 table as the raw counts but with 1 added to every cell. Original zeros are now 1 and drawn in blue. E.g. row i: 6, 828, 1, 10, 1, 1, 1, 3; row want: 3, 1, 609, 2, 7, 7, 6, 2; row to: 3, 1, 5, 687, 3, 1, 7, 212; row chinese: 2, 1, 1, 1, 1, 83, 2, 1.', explain: '827 became 828, 0 became 1, and so on. No empty cells remain.' },
    { slides: [47], title: 'Laplace-smoothed bigrams', says: 'P*(wi|wi-1) = (c(wi-1,wi)+1) / (c(wi-1)+V).', visual: 'The formula on top, below an 8x8 probability table. E.g. row i: 0.0015, 0.21, 0.00025, 0.0025, 0.00025, 0.00025, 0.00025, 0.00075; row want: 0.0013, 0.00042, 0.26, 0.00084, 0.0029, 0.0029, 0.0025, 0.00084; row to: 0.00078, 0.00026, 0.0013, 0.18, 0.00078, 0.00026, 0.0018, 0.055. The formerly-zero cells are blue and small but positive.', explain: 'Compare with the unsmoothed table: P(want|i) fell from 0.33 to 0.21 and P(to|want) from 0.66 to 0.26, and P(eat|to) from 0.28 to 0.18. Probability was moved to the unseen pairs (the blue cells).', tip: 'Add-one changes the common counts a lot - that is its main weakness.' },
    { slides: [48], title: 'Agenda (interpolation)', says: 'Agenda repeated, now at "Interpolation".', explain: 'Section divider: a better way to smooth.' },
    { slides: [49], title: 'Linear interpolation', says: 'Mix trigrams, bigrams and unigrams: P(wi|wi-2,wi-1) = l1 P_ML(wi|wi-2,wi-1) + l2 P_ML(wi|wi-1) + l3 P_ML(wi), where l1+l2+l3 = 1 and li >= 0. Sometimes all trigram, bigram, unigram may not exist. Recall: P(wi) = l P_ML(wi) + (1-l) 1/N.', explain: 'A weighted average of models of different order. The lambdas are weights that must be non-negative and sum to 1. The last line reserves a tiny share 1/N for completely unknown words.' },
    { slides: [50], title: 'How to set lambdas?', says: 'Use a held-out corpus. Choose lambdas to maximize the probability of held-out data: fix the N-gram probabilities (on the training data), then search for lambdas that give the largest probability to the held-out set: log P(w1...wn | M(l1...lk)) = sum over i of log P_M(l1...lk)(wi|wi-1).', visual: 'A horizontal bar split into three blocks: Training Data (widest), Held-Out Data, and Test Data.', explain: 'Three-way split. Training data gives the counts, held-out data picks the lambdas, test data gives the final honest score. Try several lambda settings and keep the one with the highest held-out log-probability.' },
    { slides: [51], title: 'Example: bigrams (MLE)', says: 'Corpus: i live in osaka . </s> / i am a graduate student . </s> / my school is in nara . </s>. MLE: P(osaka|in) = c(in osaka)/c(in) = 1/2 = 0.5; P(nara|in) = 1/2 = 0.5; P(school|in) = 0/2 = 0.', explain: '"in" appears twice, followed by osaka once and nara once. "school" never follows "in", so it gets 0.' },
    { slides: [52], title: 'Example: interpolation', says: 'Using interpolation: P(school|in) = l2 P_ML(school|in) + (1-l2) P(school); P(school) = l1 P_ML(school) + (1-l1) 1/N = l1 x 1/20 + (1-l1) x 1/N.', explain: 'P_ML(school|in) = 0, but the unigram part gives school a share: 1/20 of the first lambda, and 1/N for the unknown part. So the final answer is above 0. Example: l2 = 0.8, l1 = 0.9, N = 100 gives 0.2 x (0.045 + 0.001) = 0.0092.' }
  ],

  flashcards: [
    { front: 'Language model', back: 'A model that assigns a probability to a sentence P(w1..wn) or to the next word P(wn | w1..wn-1).' },
    { front: 'Chain rule of probability', back: 'P(x1..xn) = P(x1) P(x2|x1) P(x3|x1,x2) ... P(xn|x1..xn-1).' },
    { front: 'Markov assumption', back: 'The next word depends only on the last k words, not the whole history.' },
    { front: 'Unigram MLE', back: 'P(w) = count(w) / N (N = total number of tokens).' },
    { front: 'Bigram MLE', back: 'P(wi | wi-1) = c(wi-1, wi) / c(wi-1).' },
    { front: 'Why use <s> and </s>?', back: 'To model how sentences begin and end, so the first word has a context and the sentence has a stopping point.' },
    { front: 'Why compute in log space?', back: 'Multiplying many small probabilities underflows to 0; sums of logs are stable and faster.' },
    { front: 'Extrinsic evaluation', back: 'Compare models by plugging them into a downstream task (MT, speech, spelling). Best but slow.' },
    { front: 'Intrinsic evaluation', back: 'Score the model directly on a test set, e.g. with perplexity. Fast but only an approximation.' },
    { front: 'Perplexity', back: 'PP(W) = P(w1..wN)^(-1/N): inverse test-set probability normalized by length. Lower is better.' },
    { front: 'Relation of perplexity and entropy', back: 'PP(W) = 2^H where H = -(1/N) sum log2 P(wi | wi-1).' },
    { front: 'WSJ perplexities', back: 'Unigram 962, bigram 170, trigram 109.' },
    { front: 'Zero probability problem', back: 'Unseen n-grams get probability 0, which makes the whole test sentence 0 and perplexity undefined.' },
    { front: 'Laplace (add-one) smoothing, bigram', back: 'P*(wi|wi-1) = (c(wi-1,wi)+1) / (c(wi-1)+V).' },
    { front: 'Linear interpolation', back: 'Weighted mix of trigram, bigram and unigram estimates; lambdas are >= 0 and sum to 1.' },
    { front: 'How to choose lambdas?', back: 'On a held-out set: fix the n-gram probabilities from training, pick lambdas that maximize held-out log-probability.' }
  ],

  mcq: [
    { q: 'Which expression is the chain rule applied to P(w1, w2, w3)?', options: ['P(w1) P(w2) P(w3)', 'P(w1) P(w2|w1) P(w3|w1,w2)', 'P(w3|w2) P(w2|w1)', 'P(w1|w2) P(w2|w3)'], answer: 1, why: 'The chain rule multiplies each word given ALL previous words. Option A is the unigram assumption, C is a bigram approximation.' },
    { q: 'What does a bigram model assume?', options: ['Each word is independent of the others', 'Each word depends only on the previous word', 'Each word depends on the next word', 'Each word depends on the whole sentence'], answer: 1, why: 'Bigram = Markov assumption with one previous word: P(wi | w1..wi-1) ~ P(wi | wi-1).' },
    { q: 'Corpus: "<s> I am Sam </s>", "<s> Sam I am </s>", "<s> I do not like green eggs and ham </s>". What is P(am | I)?', options: ['1/3', '1/2', '2/3', '1'], answer: 2, why: '"I" appears 3 times, followed by "am" twice: 2/3.' },
    { q: 'In the same corpus, what is P(Sam | <s>)?', options: ['1/3', '2/3', '1/2', '1/9'], answer: 0, why: 'Three sentences start with <s>, one of them with Sam: 1/3.' },
    { q: 'Why do we sum log probabilities instead of multiplying probabilities?', options: ['Logs are always positive', 'To avoid numerical underflow', 'To make probabilities sum to 1', 'To remove zeros'], answer: 1, why: 'Products of many small numbers become 0 in floating point. Sums of logs stay in a usable range.' },
    { q: 'A model assigns probabilities 0.5, 0.25 and 0.125 to the three words of a test set. What is the perplexity?', options: ['2', '4', '8', '64'], answer: 1, why: 'Product = 1/64, PP = 64^(1/3) = 4. (Entropy: (1+2+3)/3 = 2 bits, 2^2 = 4.)' },
    { q: 'A model that predicts every word with probability 1/10 has perplexity:', options: ['1/10', '1', '10', '100'], answer: 2, why: 'PP = (1/10)^(-1) = 10. It is as confused as choosing among 10 equally likely words.' },
    { q: 'Which statement about perplexity is TRUE?', options: ['Higher perplexity means a better model', 'Lower perplexity means a better model', 'Perplexity is computed on the training set', 'Perplexity does not depend on probability'], answer: 1, why: 'PP is the inverse probability: lower perplexity means higher probability for the test data.' },
    { q: 'Which is an EXTRINSIC evaluation of a language model?', options: ['Measuring perplexity on a test set', 'Measuring the spelling-correction accuracy when the LM is plugged in', 'Counting words in the corpus', 'Computing the entropy of the training data'], answer: 1, why: 'Extrinsic means measuring the benefit in a downstream task.' },
    { q: 'If H = 3 bits per word, the perplexity is:', options: ['3', '6', '8', '9'], answer: 2, why: 'PP = 2^H = 2^3 = 8.' },
    { q: 'Corpus of 20 tokens, V = 12. What is the Laplace unigram probability of a word that never occurred (e.g. kyoto)?', options: ['0', '1/20', '1/32', '1/12'], answer: 2, why: '(0 + 1) / (20 + 12) = 1/32 = 0.03125.' },
    { q: 'Bigram "in school" never occurs, c(in) = 2, V = 12. What is the add-one P(school | in)?', options: ['0', '1/14', '1/2', '1/12'], answer: 1, why: '(0 + 1) / (2 + 12) = 1/14.' },
    { q: 'Why is a zero bigram probability so harmful?', options: ['It makes training slower', 'It makes the probability of the whole test sentence 0, so perplexity cannot be computed', 'It increases perplexity by exactly 1', 'It only affects that one word'], answer: 1, why: 'The sentence probability is a product, and anything times 0 is 0.' },
    { q: 'Which constraint must interpolation weights satisfy?', options: ['They must be equal', 'They must be non-negative and sum to 1', 'They must be integers', 'They must sum to V'], answer: 1, why: 'So the mixture is itself a valid probability distribution.' },
    { q: 'On which data should we tune the lambdas of interpolation?', options: ['The training data', 'The test data', 'A held-out set', 'Any of them, it does not matter'], answer: 2, why: 'Training would favor high-order n-grams (overfit); test must stay unseen for an honest final score.' },
    { q: 'WSJ results: unigram 962, bigram 170, trigram 109. What does it show?', options: ['Longer context lowers perplexity', 'Unigrams are best', 'Perplexity is unrelated to order', 'Trigrams are worse'], answer: 0, why: 'Lower perplexity for higher orders: more history gives better prediction.' }
  ],

  quiz: [
    { type: 'tf', q: 'A unigram model uses the previous word as context.', answer: false, why: 'A unigram model uses no history at all; bigram uses one previous word.' },
    { type: 'tf', q: 'The sum of P(w | I) over all w in the vocabulary equals 1 under MLE.', answer: true, why: 'Counts of all next words add up to c(I), so the ratios sum to 1.' },
    { type: 'tf', q: 'A lower perplexity on the test set means a better language model.', answer: true, why: 'Perplexity is the inverse probability, normalized by length.' },
    { type: 'tf', q: 'Laplace smoothing adds 1 to every count and V to the denominator.', answer: true, why: 'Because V different words each received +1.' },
    { type: 'tf', q: 'We should tune the interpolation lambdas on the test set.', answer: false, why: 'Use a held-out set; the test set must remain unseen.' },
    { type: 'fill', q: 'The ___ assumption says the next word only depends on the last few words.', answers: ['markov'], why: 'Markov assumption.' },
    { type: 'fill', q: 'Multiplying many small probabilities causes numerical ___, so we use logs.', answers: ['underflow'], why: 'Underflow rounds tiny values to 0.' },
    { type: 'fill', q: 'PP(W) = 2^H, where H is the ___ of the model on the test set.', answers: ['entropy', 'cross-entropy', 'cross entropy'], why: 'H is the average negative log2 probability per word.' },
    { type: 'match', q: 'Match each term with its meaning', pairs: [['Perplexity', 'Inverse test-set probability normalized by length'], ['Laplace smoothing', 'Add one to every count'], ['Interpolation', 'Weighted mix of n-gram orders'], ['Extrinsic evaluation', 'Measure the model inside a downstream task'], ['Held-out data', 'Used to choose lambdas']] },
    { type: 'match', q: 'Match each formula with its model', pairs: [['P(wi)', 'Unigram'], ['P(wi | wi-1)', 'Bigram'], ['P(wi | wi-2, wi-1)', 'Trigram'], ['P(wi | w1..wi-1)', 'Full chain rule']] },
    { type: 'order', q: 'Put the steps of evaluating an interpolated LM in the right order', items: ['Count n-grams on the training set', 'Compute MLE probabilities from the counts', 'Pick lambdas that maximize held-out log-probability', 'Compute perplexity on the test set'] },
    { type: 'order', q: 'Order the chain rule factors for "its water is"', items: ['P(its)', 'P(water | its)', 'P(is | its water)'] }
  ],

  code: [
    {
      id: 'bigram-count', title: 'Count the bigrams', level: 'easy', kind: 'fill',
      prompt: `<p>Our corpus is the <i>&lt;s&gt; I am Sam &lt;/s&gt;</i> corpus. Complete <code>bigram_counts(sentences)</code>: it returns a dict mapping each pair <code>(prev, word)</code> to how often it appears.</p>
<p>Example: <code>bigram_counts(["a b a b"])</code> gives <code>{("a","b"): 2, ("b","a"): 1}</code>.</p>`,
      starter: `def bigram_counts(sentences):
    counts = {}
    for s in sentences:
        words = s.split()
        for prev, w in zip(words, words[1:]):
            # TODO: add 1 to counts[(prev, w)]
            pass
    return counts
`,
      solution: `def bigram_counts(sentences):
    counts = {}
    for s in sentences:
        words = s.split()
        for prev, w in zip(words, words[1:]):
            counts[(prev, w)] = counts.get((prev, w), 0) + 1
    return counts
`,
      tests: `corpus = ["<s> I am Sam </s>", "<s> Sam I am </s>", "<s> I do not like green eggs and ham </s>"]
c = bigram_counts(corpus)
assert c.get(("<s>", "I")) == 2, 'count of (<s>, I) should be 2 but got %r' % c.get(("<s>", "I"))
assert c.get(("I", "am")) == 2, 'count of (I, am) should be 2'
assert c.get(("am", "Sam")) == 1, 'count of (am, Sam) should be 1'
assert bigram_counts(["a b a b"]) == {("a","b"): 2, ("b","a"): 1}, 'a b a b example failed'
`,
      hints: ['Use dict.get(key, 0) to read a count with a default of 0.', 'counts[(prev, w)] = counts.get((prev, w), 0) + 1']
    },
    {
      id: 'bigram-prob', title: 'Bigram MLE probability', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>bigram_prob(prev, w, sentences)</code> that returns the MLE <code>c(prev, w) / c(prev)</code> from the corpus (count <code>prev</code> only where it is followed by something, i.e. as a context). Return 0.0 if <code>prev</code> never appears.</p>
<p>Check with the lecture: P(I | &lt;s&gt;) = 2/3, P(am | I) = 2/3, P(Sam | am) = 1/2.</p>`,
      starter: `def bigram_prob(prev, w, sentences):
    # count pairs (prev, w) and the number of times prev appears as a context
    return 0.0
`,
      solution: `def bigram_prob(prev, w, sentences):
    pair = 0
    ctx = 0
    for s in sentences:
        words = s.split()
        for a, b in zip(words, words[1:]):
            if a == prev:
                ctx += 1
                if b == w:
                    pair += 1
    return pair / ctx if ctx else 0.0
`,
      tests: `corpus = ["<s> I am Sam </s>", "<s> Sam I am </s>", "<s> I do not like green eggs and ham </s>"]
assert abs(bigram_prob("<s>", "I", corpus) - 2/3) < 1e-9, 'P(I|<s>) should be 0.667 but got %r' % bigram_prob("<s>", "I", corpus)
assert abs(bigram_prob("I", "am", corpus) - 2/3) < 1e-9, 'P(am|I) should be 0.667'
assert abs(bigram_prob("am", "Sam", corpus) - 0.5) < 1e-9, 'P(Sam|am) should be 0.5'
assert abs(bigram_prob("Sam", "</s>", corpus) - 0.5) < 1e-9, 'P(</s>|Sam) should be 0.5'
assert bigram_prob("zzz", "I", corpus) == 0.0, 'unknown context should give 0.0'
`,
      hints: ['Loop over adjacent word pairs with zip(words, words[1:]).', 'Increase ctx whenever the first word equals prev, and pair only when the second equals w too.']
    },
    {
      id: 'sentence-prob', title: 'Probability of a sentence', level: 'easy', kind: 'implement',
      prompt: `<p>The probabilities below are given as a dict. Write <code>sentence_prob(words, P)</code> that multiplies <code>P[(prev, w)]</code> over every consecutive pair in <code>words</code> (a list that already includes &lt;s&gt; and &lt;/s&gt;). Missing pairs count as 0.</p>
<p>Lecture example: P(&lt;s&gt; I want english food &lt;/s&gt;) is about .000031.</p>`,
      starter: `def sentence_prob(words, P):
    prob = 1.0
    # TODO: multiply P.get((prev, w), 0.0) for each consecutive pair
    return prob
`,
      solution: `def sentence_prob(words, P):
    prob = 1.0
    for prev, w in zip(words, words[1:]):
        prob *= P.get((prev, w), 0.0)
    return prob
`,
      tests: `P = {("<s>","I"): .25, ("I","want"): .33, ("want","english"): .0011, ("english","food"): .5, ("food","</s>"): .68}
p = sentence_prob("<s> I want english food </s>".split(), P)
assert abs(p - 0.000031) < 2e-7, 'expected about .000031 but got %r' % p
assert sentence_prob("<s> I want chinese food </s>".split(), P) == 0.0, 'a missing bigram should give 0'
`,
      hints: ['Start from prob = 1.0 and multiply in a loop.', 'for prev, w in zip(words, words[1:]): prob *= P.get((prev, w), 0.0)']
    },
    {
      id: 'log-prob', title: 'Log-probability (no underflow)', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>sentence_logprob(words, P)</code> that returns the <b>natural log</b> of the sentence probability by summing <code>math.log</code> of each bigram probability. If a bigram is missing (probability 0) return <code>float("-inf")</code>.</p>
<p>Why? A sentence of 1000 words multiplies 1000 small numbers - the plain product becomes 0.0, while the sum of logs stays fine.</p>`,
      starter: `import math

def sentence_logprob(words, P):
    total = 0.0
    # TODO: add math.log(p) for each bigram; handle missing/zero probabilities
    return total
`,
      solution: `import math

def sentence_logprob(words, P):
    total = 0.0
    for prev, w in zip(words, words[1:]):
        p = P.get((prev, w), 0.0)
        if p <= 0:
            return float("-inf")
        total += math.log(p)
    return total
`,
      tests: `import math
P = {("<s>","I"): .25, ("I","want"): .33, ("want","english"): .0011, ("english","food"): .5, ("food","</s>"): .68}
lp = sentence_logprob("<s> I want english food </s>".split(), P)
assert abs(lp - math.log(.25*.33*.0011*.5*.68)) < 1e-9, 'log-prob should be about %.4f but got %r' % (math.log(.25*.33*.0011*.5*.68), lp)
assert sentence_logprob(["<s>", "zzz"], P) == float("-inf"), 'unseen bigram should give -inf'
long_sentence = ["a"] * 2000
assert sentence_logprob(long_sentence, {("a","a"): 0.1}) < -4000, 'long sentences must not underflow'
`,
      hints: ['math.log(0) raises an error, so check p first.', 'total += math.log(p) for every pair.']
    },
    {
      id: 'perplexity', title: 'Compute perplexity', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>perplexity(probs)</code> where <code>probs</code> is the list of conditional probabilities P(w<sub>i</sub> | w<sub>i-1</sub>) of every word in a test set. Return <code>PP = P(w1..wN)^(-1/N)</code>. Use logs to be safe.</p>
<p>Example: <code>perplexity([0.5, 0.25, 0.125])</code> is 4.0.</p>`,
      starter: `import math

def perplexity(probs):
    # TODO: average negative log-probability, then exponentiate
    return 0.0
`,
      solution: `import math

def perplexity(probs):
    n = len(probs)
    avg_neg_log = -sum(math.log(p) for p in probs) / n
    return math.exp(avg_neg_log)
`,
      tests: `assert abs(perplexity([0.5, 0.25, 0.125]) - 4.0) < 1e-9, 'perplexity([0.5,0.25,0.125]) should be 4.0 but got %r' % perplexity([0.5, 0.25, 0.125])
assert abs(perplexity([0.1] * 7) - 10.0) < 1e-9, 'seven words of prob 0.1 should give 10.0'
assert abs(perplexity([1.0, 1.0]) - 1.0) < 1e-9, 'a perfect model has perplexity 1'
`,
      hints: ['H = -(1/N) * sum(log p). Perplexity is exp(H) when using natural logs.', 'You can also use log2 and return 2 ** H - same answer.']
    },
    {
      id: 'laplace', title: 'Laplace smoothing', level: 'medium', kind: 'fill',
      prompt: `<p>Fill in the formula. <code>laplace_bigram(c_pair, c_prev, V)</code> should return <code>(c_pair + 1) / (c_prev + V)</code>.</p>
<p>Lecture corpus: V = 12, the word "in" appears twice and "in school" never (c_pair = 0), so P(school | in) = 1/14.</p>`,
      starter: `def laplace_bigram(c_pair, c_prev, V):
    return ___ / ___

def laplace_unigram(c_w, N, V):
    return ___ / ___
`,
      solution: `def laplace_bigram(c_pair, c_prev, V):
    return (c_pair + 1) / (c_prev + V)

def laplace_unigram(c_w, N, V):
    return (c_w + 1) / (N + V)
`,
      tests: `assert abs(laplace_bigram(0, 2, 12) - 1/14) < 1e-9, 'P(school|in) should be 1/14 but got %r' % laplace_bigram(0, 2, 12)
assert abs(laplace_bigram(1, 2, 12) - 2/14) < 1e-9, 'P(osaka|in) should be 2/14'
assert abs(laplace_unigram(1, 20, 12) - 0.0625) < 1e-9, 'P(nara) should be 0.0625'
assert abs(laplace_unigram(0, 20, 12) - 0.03125) < 1e-9, 'P(kyoto) should be 0.03125'
`,
      hints: ['Numerator: the count plus 1.', 'Denominator: the context count (or N) plus V.']
    },
    {
      id: 'interp', title: 'Linear interpolation', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>interp_prob(p_bigram, p_unigram, lam)</code> returning <code>lam * p_bigram + (1 - lam) * p_unigram</code>. Then write <code>unigram_unk(p_ml, lam1, N)</code> returning <code>lam1 * p_ml + (1 - lam1) / N</code> (reserve mass for unknown words).</p>
<p>Lecture example: P(school | in): bigram MLE = 0. P(school) = 0.9 x 1/20 + 0.1 x 1/100 = 0.046, so P(school | in) = 0.8 x 0 + 0.2 x 0.046 = 0.0092.</p>`,
      starter: `def interp_prob(p_bigram, p_unigram, lam):
    return 0.0

def unigram_unk(p_ml, lam1, N):
    return 0.0
`,
      solution: `def interp_prob(p_bigram, p_unigram, lam):
    return lam * p_bigram + (1 - lam) * p_unigram

def unigram_unk(p_ml, lam1, N):
    return lam1 * p_ml + (1 - lam1) / N
`,
      tests: `pu = unigram_unk(1/20, 0.9, 100)
assert abs(pu - 0.046) < 1e-9, 'P(school) should be 0.046 but got %r' % pu
p = interp_prob(0.0, pu, 0.8)
assert abs(p - 0.0092) < 1e-9, 'P(school|in) should be 0.0092 but got %r' % p
assert abs(interp_prob(0.5, 0.1, 1.0) - 0.5) < 1e-9, 'lam=1 should return the bigram probability'
`,
      hints: ['Weights: lam for the higher-order model and 1 - lam for the lower-order one.', 'They sum to 1, so the result is still a probability.']
    },
    {
      id: 'next-word', title: 'Predict the next word', level: 'hard', kind: 'implement',
      prompt: `<p>Write <code>next_word(prev, sentences)</code>: count bigrams in the corpus and return the most likely word to follow <code>prev</code> (highest count). Use it to see what the bigram model "wants" to say after &lt;s&gt;, after I, and after am. (Only test cases without ties are checked.)</p>`,
      starter: `def next_word(prev, sentences):
    counts = {}
    # TODO: count the words that follow prev, then return the most frequent
    return None
`,
      solution: `def next_word(prev, sentences):
    counts = {}
    for s in sentences:
        words = s.split()
        for a, b in zip(words, words[1:]):
            if a == prev:
                counts[b] = counts.get(b, 0) + 1
    if not counts:
        return None
    return max(counts, key=counts.get)
`,
      tests: `corpus = ["<s> I am Sam </s>", "<s> Sam I am </s>", "<s> I do not like green eggs and ham </s>"]
assert next_word("<s>", corpus) == "I", 'after <s> the best word is I but got %r' % next_word("<s>", corpus)
assert next_word("I", corpus) == "am", 'after I the best word is am but got %r' % next_word("I", corpus)
assert next_word("am", corpus) == "Sam", 'after am the best word is Sam'
assert next_word("unknown", corpus) is None, 'unknown context should give None'
`,
      hints: ['Count words that follow prev in a dict.', 'max(counts, key=counts.get) returns the key with the biggest value.']
    },
    {
      id: 'debug-ppl', title: 'Debug the perplexity', level: 'hard', kind: 'debug',
      prompt: `<p>This perplexity function gives wrong numbers (it even returns values below 1!). Find the two bugs. Expected: <code>perplexity([0.5, 0.25, 0.125]) == 4.0</code>.</p>`,
      starter: `import math

def perplexity(probs):
    n = len(probs)
    total = 0.0
    for p in probs:
        total += math.log(p)
    return math.exp(total) / n
`,
      solution: `import math

def perplexity(probs):
    n = len(probs)
    total = 0.0
    for p in probs:
        total += math.log(p)
    return math.exp(-total / n)
`,
      tests: `assert abs(perplexity([0.5, 0.25, 0.125]) - 4.0) < 1e-9, 'expected 4.0 but got %r' % perplexity([0.5, 0.25, 0.125])
assert abs(perplexity([0.2] * 5) - 5.0) < 1e-9, 'five words of probability 0.2 should give perplexity 5'
`,
      hints: ['Perplexity uses the NEGATIVE average log-probability.', 'Divide by N inside the exponent, not outside: exp(-total / n).']
    }
  ]
});
