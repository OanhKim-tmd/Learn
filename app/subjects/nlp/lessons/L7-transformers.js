window.LESSONS.push({
  id: 'transformers',
  num: '7',
  deck: '7',
  slideCount: 28,
  title: 'Transformers and Large Language Models',
  emoji: '🤖',
  color: 'sky',
  minutes: 50,
  summary: 'Meet attention and the Transformer, the engine behind ChatGPT-style models, and learn how they pick the next word.',
  objectives: [
    'After this lesson you can explain why a single context vector is a bottleneck in encoder-decoder models.',
    'You can compute attention weights and a context vector c_i = sum alpha_ij h_j by hand.',
    'You can describe queries, keys and values and compute scaled dot-product self-attention, with and without a causal mask.',
    'You can name the parts of a Transformer block: multi-head attention, feedforward, residual connections, layer norm.',
    'You can explain how an LLM does sentiment analysis and question answering just by predicting the next token.',
    'You can apply greedy, top-k, top-p and temperature sampling to a small distribution.'
  ],

  sections: [
    { title: 'Text in, text out: the encoder-decoder idea', emoji: '🔁', slides: [2,3,4,5,6,7,8],
      body: `
<p>In the sequence-labeling lecture every input word got exactly one tag: "A dog is chasing a boy" gave 9 words and 9 tags. But what if the <b>output has a different length</b> than the input? Think of <span class="term">machine translation</span>, <span class="term">text summarization</span> or <span class="term">title generation</span>. A long article becomes a short title, and an English sentence may become a longer French one.</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine a friend who reads a whole story (the <b>encoder</b>), squeezes it into one little thought in their head (the <b>context vector</b>), and then tells it to you in their own words (the <b>decoder</b>). The story and the retelling do not need the same number of words.</div>
<p>The <span class="term">encoder-decoder model</span> has three parts:</p>
<ol>
<li><b>Encoder</b>: reads the input (for example the words "I hate that movie") with an RNN. It produces hidden vectors h<sub>1</sub>...h<sub>n</sub>, one per word. These are <i>contextualized representations</i>.</li>
<li><b>Context vector c</b>: a function of the encoder states h<sub>1</sub>..h<sub>n</sub>. In the vanilla model it is simply the <b>last hidden state</b>.</li>
<li><b>Decoder</b>: takes c and generates a sequence of hidden states h<sup>d</sup><sub>1..m</sub> of any length m, producing one output word at a time.</li>
</ol>
<div class="formula">c = h<sup>e</sup><sub>n</sub> &nbsp;&nbsp; (vanilla encoder-decoder)</div>
<p>How does the decoder write? It starts with the special token <code>&lt;s&gt;</code>, predicts y<sub>1</sub> with a softmax over the vocabulary, then feeds y<sub>1</sub> back in to predict y<sub>2</sub>, and so on until it emits <code>&lt;/s&gt;</code> (end of sentence). The context vector c is shown to the decoder at every step. During encoding the encoder's own outputs are ignored.</p>
<div class="tip">💡 Everything the decoder knows about the input must pass through c. Remember this, it is the problem that attention solves next.</div>` },

    { title: 'The bottleneck and the attention fix', emoji: '🔦', slides: [9,10,11], widget: 'attention',
      body: `
<p>If c is only the last hidden state, a 50-word sentence is squashed into one vector. Information from the <b>beginning</b> of the sentence is badly represented because it had to survive many RNN steps. This is the <span class="term">bottleneck problem</span>.</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine summarizing a whole book on one sticky note and then translating only from that note. Attention lets you keep the whole book open and, for each word you write, <b>look at the pages that matter right now</b>.</div>
<p><span class="term">Attention</span> builds a fresh, fixed-length context vector for <i>every</i> decoder step as a <b>weighted sum of ALL encoder hidden states</b>:</p>
<div class="formula">c<sub>i</sub> = &Sigma;<sub>j</sub> &alpha;<sub>ij</sub> h<sub>j</sub></div>
<p>The weights &alpha;<sub>ij</sub> are large for source words that are relevant to the word the decoder is producing now.</p>
<p><b>How do we get the weights?</b> With <span class="term">dot-product attention</span>:</p>
<ol>
<li>Score = similarity of the previous decoder state with each encoder state: score(h<sup>d</sup><sub>i-1</sub>, h<sup>e</sup><sub>j</sub>) = h<sup>d</sup><sub>i-1</sub> &middot; h<sup>e</sup><sub>j</sub></li>
<li>Normalize with softmax: &alpha;<sub>ij</sub> = exp(score<sub>ij</sub>) / &Sigma;<sub>k</sub> exp(score<sub>ik</sub>)</li>
</ol>
<div class="example"><b>Tiny example</b> Encoder states h<sub>1</sub>=(1,0), h<sub>2</sub>=(0,1), h<sub>3</sub>=(1,1); decoder state d=(2,0). Scores: 2, 0, 2. exp: 7.39, 1, 7.39 (sum 15.78). Weights: 0.468, 0.063, 0.468. Context c = 0.468(1,0)+0.063(0,1)+0.468(1,1) = (0.937, 0.531).</div>
<p>Try the attention widget below to see weights as a heatmap. The weights always sum to 1, like slices of a pie of attention.</p>` },

    { title: 'Transformers: the big intuition', emoji: '🧠', slides: [12,13],
      body: `
<p>RNNs read one word at a time. The <span class="term">Transformer</span> instead looks at <b>all words at once</b> and stacks many layers. The lecturer's key sentence: <i>"across a series of layers, we build up richer and richer contextualized representations of the meanings of input words or tokens."</i></p>
<p>At each layer, to compute the representation of word i we <b>combine</b> the representation of i from the layer below with information from its <b>neighbouring words</b>. So we need a mechanism to (1) weight the different context words from the prior layer and (2) combine them. That mechanism is <span class="term">self-attention</span>.</p>
<div class="eli5"><b>🧸 ELI5:</b> In the sentence "The animal didn't cross the street because <b>it</b> was too tired", what does "it" mean? You look back and decide "animal" is the answer, not "street". Self-attention lets the word "it" do exactly this: look at all other words and borrow meaning mostly from "animal".</div>
<p>The slide's picture shows layer 6 and layer 5: the word "it" (layer 6) draws a line to "The", "animal" and "street" in layer 5. The darker the line, the more attention. "animal" is darkest.</p>` },

    { title: 'Self-attention: queries, keys, values', emoji: '🔑', slides: [14,15,16], widget: 'attention',
      body: `
<p>Self-attention is attention where the words attend to <b>each other</b> in the same sentence. To make it flexible, every word plays three roles, each made by multiplying its vector x<sub>i</sub> with a learned matrix:</p>
<div class="formula">q<sub>i</sub> = x<sub>i</sub> W<sup>Q</sup> &nbsp;&nbsp; k<sub>i</sub> = x<sub>i</sub> W<sup>K</sup> &nbsp;&nbsp; v<sub>i</sub> = x<sub>i</sub> W<sup>V</sup></div>
<ul>
<li><b>Query</b>: "what am I looking for?"</li>
<li><b>Key</b>: "what do I offer / how can I be found?"</li>
<li><b>Value</b>: "the actual information I will hand over if chosen."</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> A library. Your <b>query</b> is the question in your head. Each book's <b>key</b> is its label on the spine. You compare your question with every label; the better the match, the more of that book's <b>value</b> (its content) you take home.</div>
<p>We map a query to an output by comparing the query with keys. The <b>scaled dot product</b>:</p>
<div class="formula">score(x<sub>i</sub>, x<sub>j</sub>) = (q<sub>i</sub> &middot; k<sub>j</sub>) / &radic;d<sub>k</sub><br>&alpha;<sub>ij</sub> = softmax(score(x<sub>i</sub>, x<sub>j</sub>)) &nbsp; for all j &le; i<br>a<sub>i</sub> = &Sigma;<sub>j&le;i</sub> &alpha;<sub>ij</sub> v<sub>j</sub></div>
<p>Why divide by &radic;d<sub>k</sub>? Dot products of long vectors get big, and a softmax with huge inputs becomes almost one-hot (and learns badly). Dividing by &radic;d<sub>k</sub> keeps scores tame.</p>
<p>The slide figure (Figure 10.3) computes a<sub>3</sub> in six steps: (1) make k, q, v for x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>; (2) compare x<sub>3</sub>'s query with the keys of x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>; (3) divide by &radic;d<sub>k</sub>; (4) softmax gives the weights &alpha;<sub>3,j</sub>; (5) weigh each value vector; (6) sum them to get a<sub>3</sub>.</p>
<div class="example"><b>Numbers</b> d<sub>k</sub>=4 so &radic;d<sub>k</sub>=2. If q&middot;k = 6 and 2 and 0 for three words: scaled = 3, 1, 0. Softmax: e<sup>3</sup>=20.09, e<sup>1</sup>=2.72, e<sup>0</sup>=1 (sum 23.8) gives 0.844, 0.114, 0.042.</div>` },

    { title: 'Causal vs bidirectional attention', emoji: '↔️', slides: [14],
      body: `
<p>There are two flavours of self-attention:</p>
<table class="tbl">
<tr><th>Type</th><th>Who can word i see?</th><th>Example model</th><th>Good for</th></tr>
<tr><td><b>Causal</b> (backward-looking, left-to-right)</td><td>itself and words before it (j &le; i)</td><td>GPT</td><td>generating text</td></tr>
<tr><td><b>Bidirectional</b></td><td>all words, left and right</td><td>BERT</td><td>understanding text</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> Writing a story word by word, you can't peek at words you haven't written yet (that would be cheating!). Reading a finished story, you can look anywhere.</div>
<p>In the slide figure, x<sub>5</sub>'s output a<sub>5</sub> has arrows from x<sub>1</sub>..x<sub>5</sub>, while a<sub>1</sub> only uses x<sub>1</sub>. This is the lower-triangular pattern.</p>
<p>Implementation trick: compute all scores QK<sup>T</sup>, then set every entry above the diagonal to <b>-&infin;</b> before the softmax. exp(-&infin;)=0, so those words get weight 0 and the future is hidden.</p>
<div class="warn">⚠️ Mask <i>before</i> softmax, not after. Zeroing after softmax would leave weights that no longer sum to 1.</div>` },

    { title: 'Multi-head attention', emoji: '🎭', slides: [17,18],
      body: `
<p>One attention pattern may not be enough. A word may need to look at its <b>syntax</b> partner (the verb), its <b>meaning</b> neighbour (a related noun), and an earlier <b>discourse</b> link (a pronoun's referent) all at once. Idea: run several attentions in parallel, called <span class="term">heads</span>.</p>
<p>Each head i has <b>its own</b> matrices W<sup>Q</sup><sub>i</sub>, W<sup>K</sup><sub>i</sub>, W<sup>V</sup><sub>i</sub>, so it learns to look for different things.</p>
<div class="eli5"><b>🧸 ELI5:</b> Several detectives read the same case file. One only hunts for who did what, another for who is related to whom, another for what happened earlier. At the end they pool their notes.</div>
<p>Slide figure: input x<sub>1</sub>..x<sub>N</sub> (each size d) goes into h=4 heads. Each head outputs an [N x d<sub>v</sub>] block. The four blocks are <b>concatenated</b> into [N x h&middot;d<sub>v</sub>], then multiplied by an output matrix W<sup>O</sup> [h&middot;d<sub>v</sub> x d] to project back to size d. The result a<sub>1</sub>..a<sub>N</sub> is again [N x d], so layers can be stacked.</p>
<div class="example"><b>Sizes</b> d=768, h=12 heads gives d<sub>v</sub>=64 per head. Concatenate: 12x64=768, W<sup>O</sup> is 768x768.</div>` },

    { title: 'The Transformer block', emoji: '🧱', slides: [19,20,21,22],
      body: `
<p>A <span class="term">Transformer block</span> is the repeated Lego brick. From bottom to top in the figure:</p>
<ol>
<li><b>Multi-head self-attention</b> (the pink box).</li>
<li><b>Residual connection</b> plus <b>Layer Normalize</b>.</li>
<li><b>Feedforward layer</b> (the purple box).</li>
<li>Another <b>residual connection</b> plus <b>Layer Normalize</b>.</li>
</ol>
<p><b>Feedforward layer</b>: N position-wise networks, one per position. The same small two-layer network is applied independently to each word's vector (attention is where words talk to each other; the FFN is where each word "thinks" privately).</p>
<p><b>Residual connection</b>: add the layer's <i>input</i> to its <i>output</i> before passing it on: output = x + F(x). It lets information and gradients flow straight through deep stacks.</p>
<div class="eli5"><b>🧸 ELI5:</b> You edit an essay. Instead of rewriting it from scratch, you keep the original and just add improvements on top. Nothing important gets lost.</div>
<p><b>Layer norm</b>: normalize a vector by its own mean and standard deviation, then rescale with learned &gamma; and &beta;:</p>
<div class="formula">&mu; = (1/d<sub>h</sub>) &Sigma; x<sub>i</sub> &nbsp;&nbsp; &sigma; = &radic;( (1/d<sub>h</sub>) &Sigma; (x<sub>i</sub> - &mu;)<sup>2</sup> )<br>x&#770; = (x - &mu;) / &sigma; &nbsp;&nbsp; LayerNorm = &gamma; x&#770; + &beta;</div>
<div class="example"><b>Example</b> x = (2, 4, 6): &mu;=4, &sigma;=&radic;((4+0+4)/3)=1.633, x&#770;=(-1.22, 0, 1.22). With &gamma;=1, &beta;=0 the output is the same.</div>
<p>Keeping numbers in a friendly range makes training stable. The input and output of a block have the same shape, so we can stack 12, 24 or more blocks.</p>` },

    { title: 'Using an LLM: just predict the next token', emoji: '💬', slides: [23],
      body: `
<p>A Transformer language model estimates P(next word | everything so far). This one skill solves many tasks if we phrase the task as text to continue.</p>
<p><b>Sentiment analysis</b>. Context: <i>The sentiment of the sentence "I like Jackie Chan" is:</i> Compare two probabilities:</p>
<ul><li>P(positive | The sentiment of the sentence "I like Jackie Chan" is:)</li><li>P(negative | The sentiment of the sentence "I like Jackie Chan" is:)</li></ul>
<p>Whichever is larger is the predicted label. No special classifier needed.</p>
<p><b>Question answering</b>. Context: <i>Q: Who wrote the book "The Origin of Species"? A:</i> Now generate next tokens w with P(w | Q: ... A:). The model hopefully continues with "Charles Darwin".</p>
<div class="eli5"><b>🧸 ELI5:</b> It is an auto-complete on a super-computer. Start a sentence the right way ("... A:") and the most natural ending is the answer.</div>
<div class="example"><b>Example</b> If P(positive)=0.62 and P(negative)=0.07 for the review "I like Jackie Chan", choose positive.</div>` },

    { title: 'Training: self-supervision', emoji: '🎓', slides: [24],
      body: `
<p>How do we get training data for next-word prediction? From plain text itself! The text supplies its own answers: this is <span class="term">self-supervision</span> (or self-training). No human labels needed.</p>
<p>Slide figure (Figure 10.18): the text "So long and thanks for all". At each position the model reads the words so far and must predict the <b>next</b> word: after "So" predict "long", after "So long" predict "and", then "thanks", "for", "all". Bottom to top: input embeddings, Transformer blocks (each position only sees the left), a linear layer, softmax over the vocabulary, and a loss.</p>
<div class="formula">L<sub>CE</sub> = - &Sigma;<sub>w&in;V</sub> y<sub>t</sub>[w] log &#375;<sub>t</sub>[w] &nbsp;&nbsp; (= -log of the probability given to the true word)<br>Total loss = (1/T) &Sigma;<sub>t=1..T</sub> L<sub>CE</sub>(t)</div>
<p>y<sub>t</sub> is a one-hot vector for the true next word, so only one term survives: -log &#375;<sub>t</sub>[true word]. Confident and right means small loss; unsure means big loss.</p>
<div class="example"><b>Example</b> The model gives the true next word probability 0.5, loss = -ln 0.5 = 0.693. If it gave 0.1, loss = 2.303.</div>
<div class="eli5"><b>🧸 ELI5:</b> Cover the next word in a book, guess it, uncover and check. Do this billions of times and you become really good at language.</div>` },

    { title: 'Generation by sampling', emoji: '🎲', slides: [25,26,27,28], widget: 'sampling',
      body: `
<p>To generate text, at each step the model gives a distribution over the vocabulary and we <b>choose</b> one word. Two goals pull in different directions: <b>quality</b> (sensible text) and <b>diversity</b> (not boring, not always the same).</p>
<p><b>Greedy decoding</b>: always take the most probable word. Safe, but repetitive.</p>
<p><span class="term">Top-k sampling</span> (a generalization of greedy):</p>
<ol><li>Choose k in advance.</li><li>Compute P(w<sub>t</sub> | w<sub>&lt;t</sub>) for all words.</li><li>Sort, keep only the k most probable.</li><li><b>Renormalize</b> those k to sum to 1.</li><li>Randomly sample according to those probabilities.</li></ol>
<p>k=1 is greedy.</p>
<p><span class="term">Nucleus (top-p) sampling</span>: keep not k words but the top p percent of the probability mass: the smallest set V<sup>(p)</sup> with &Sigma; P(w | w<sub>&lt;t</sub>) &ge; p. It adapts: if the model is sure (one word has 0.9) the set is tiny; if unsure the set is bigger.</p>
<p><span class="term">Temperature sampling</span>: divide the logits u by &tau; before softmax: y = softmax(u / &tau;). Softmax pushes high values toward 1 and low toward 0; temperature controls how strongly.</p>
<ul><li>&tau; &lt; 1 (cold): sharper, more greedy, safer.</li><li>&tau; = 1: unchanged.</li><li>&tau; &gt; 1 (hot): flatter, more random and creative.</li></ul>
<div class="example"><b>Example</b> Probabilities A=0.5, B=0.3, C=0.15, D=0.05. Top-k with k=2 keeps A, B and renormalizes: 0.625, 0.375. Top-p with p=0.9: 0.5, 0.8, 0.95 reached at C, so keep A, B, C (the smallest set with mass &ge; 0.9).</div>
<div class="eli5"><b>🧸 ELI5:</b> Picking an ice-cream flavour. Greedy: always your favourite. Top-k: pick from your k best. Top-p: pick from the flavours that together make up most of your wishes. Temperature: how adventurous you feel today.</div>` }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'Transformers and Large Language Models. Pham Quang Nhat Minh. January 18, 2025.',
      explain: 'The lecture title. Today you will learn about the architecture behind modern LLMs.' },
    { slides: [2], title: 'The Encoder-Decoder Model: Motivation', says: 'Recall: sequence labeling models. "A dog is chasing a boy on the playground". How can we handle the task where the input sequence and the output sequence have different length?',
      visual: 'Two rows: the sentence "A dog is chasing a boy on the playground", then the same words each with a tag below: Det Noun Aux Verb Det Noun Prep Det Noun. Each word has exactly one tag directly under it.',
      explain: 'In tagging, input length = output length. Many tasks break that rule, so we need a different design: the encoder-decoder.' },
    { slides: [3], title: 'Some text-to-text tasks', says: 'Machine Translation, Text summarization, Title generation.',
      explain: 'All three read text and write new text of a different length. A summary is shorter; a translation may be longer.' },
    { slides: [4], title: 'The Encoder-Decoder Model', says: 'Components: an encoder, a context vector, a decoder.',
      explain: 'Three boxes in a row: read (encoder), remember (context vector), write (decoder).' },
    { slides: [5], title: 'Encoder', says: 'Given an input sequence, the encoder generates a sequence of hidden vectors (contextualized representations).',
      visual: 'Four RNN boxes in a row reading the words "I hate that movie". Under each RNN is a row of orange embedding circles; between boxes are arrows carrying blue three-circle hidden vectors h0, h1, h2, h3, h4.',
      explain: 'Each RNN step reads one word and updates the hidden state. The vector h4 has seen the whole sentence, h1 only the word "I".' },
    { slides: [6], title: 'Context vector', says: 'Context vector c is a function of h_1^n.',
      visual: 'The same RNN picture as before for "I hate that movie" (the extra arrow pointing to c comes from the last state).',
      explain: 'c summarizes the encoder states. In the simplest model it is just the last one, h4.' },
    { slides: [7], title: 'Decoder', says: 'A decoder accepts context vector c as input and generates an arbitrary length sequence of hidden states h_1^m.',
      explain: 'The decoder is another RNN that turns c into an output sequence whose length m can be anything.' },
    { slides: [8], title: 'How the decoder generates output', says: 'Diagram: Encoder, Decoder, softmax, hidden layers, embedding layer. (Output is ignored during encoding.)',
      visual: 'Left blue-grey box: the encoder reads x1, x2, x3, xn through an embedding layer and hidden layers; its last state is a green box labelled h^e_n = c = h^d_0. Right box: the decoder, starting with the token <s>, produces y1, y2, y3, y4, ..., </s>. Each output y has a softmax bar chart above it; each output is fed back as the next input (y1, y2, y3, yn at the bottom). Many arrows from the green c box go to every decoder step.',
      explain: 'Decoder loop: input <s>, get softmax, pick y1; feed y1 back, get y2; continue until </s>. The green context vector is given to every decoder step so it never forgets the source.' },
    { slides: [9], title: 'Attention Mechanism: the bottleneck', says: 'Attention mechanism is to solve the bottleneck problem in vanilla encoder-decoder models. The last hidden state in the encoder is used as the context vector c. Information at the beginning of the sequence is not well represented.',
      explain: 'One vector cannot hold a long sentence. The first words fade. Attention fixes this.' },
    { slides: [10], title: 'Attention Mechanism: weighted sum', says: 'Idea: create a fixed-length context vector by taking a weighted sum of all encoder hidden states. The weights focus more on a particular part of the source text that is relevant for the token the decoder is currently producing. c_i = sum_j alpha_ij h_j. How to calculate attention weights alpha_ij?',
      explain: 'For each output word i make a new context c_i. If alpha_i2 = 0.8 then source word 2 contributes 80 percent. Example: weights (0.5,0.5) on h1=(2,0), h2=(0,2) give c=(1,1).' },
    { slides: [11], title: 'Dot-product attention', says: 'Measure how similar the decoder hidden state is to the encoder hidden state: score(h^d_(i-1), h^e_j) = h^d_(i-1) . h^e_j. Normalize scores with a softmax: alpha_ij = softmax(score) = exp(score_ij) / sum_k exp(score_ik).',
      visual: 'Two formulas. First the dot-product score between the previous decoder state and an encoder state. Second, alpha_ij equals softmax over all encoder states j, spelled out as exp(score) divided by the sum over k of exp(score).',
      explain: 'Dot product is big when two vectors point the same way, so similar states get big scores. Softmax turns scores into positive weights that sum to 1.' },
    { slides: [12], title: 'Transformers: Intuition', says: '"Across a series of layers, we build up richer and richer contextualized representations of the meanings of input words or tokens". At each layer, the representation of word i combines the representation of i at the previous layer with the neighbouring words. We need a mechanism to weight representations of different context words at the prior level and combine them.',
      explain: 'Layer by layer each word gathers more and more context. Self-attention provides the weighting and combining.' },
    { slides: [13], title: 'Self-Attention Mechanism', says: 'Self-attention: look at the context; integrate the representations from words in that context from layer k-1 to build the new representation.',
      visual: 'Sentence "The animal didn\'t cross the street because it was too tired" shown twice, Layer 6 on top and Layer 5 below. The word "it" in layer 6 is highlighted; lines go from it down to "The" (very pale), "animal" (darkest) and "street" (medium), labelled "self-attention distribution".',
      explain: 'The model resolves "it" mostly to "animal". Line darkness equals attention weight.' },
    { slides: [14], title: 'Causal or backward-looking self-attention', says: 'Two types of self-attention: backward-looking (e.g., GPT) and bidirectional (e.g., BERT).',
      visual: 'Five inputs x1..x5 at the bottom, five outputs a1..a5 at the top, with a self-attention layer between. Arrows: a1 receives only x1; a2 gets x1,x2; ...; a5 gets all x1..x5.',
      explain: 'Causal means no peeking at the future. Needed for generating text word by word. Bidirectional models like BERT see everything.' },
    { slides: [15], title: 'Self-Attention in details (1)', says: 'Based on the idea of the attention mechanism, but more sophisticated. Map a query to an output by comparing the query with keys. Equations 10.11 to 10.14.',
      visual: 'Four numbered equations. 10.11: q_i = x_i W^Q; k_i = x_i W^K; v_i = x_i W^V. 10.12: score(x_i,x_j) = q_i . k_j / sqrt(d_k). 10.13: alpha_ij = softmax(score(x_i,x_j)) for all j <= i. 10.14: a_i = sum over j <= i of alpha_ij v_j.',
      explain: 'Make q, k, v; score every earlier word; softmax; take a weighted sum of values. The condition j <= i is the causal mask.',
      tip: 'Remember the sqrt(d_k): scores are divided by it, not multiplied.' },
    { slides: [16], title: 'Self-Attention in details (2)', says: 'Figure 10.3: Calculating the value of a3, the third element of a sequence using causal (left-to-right) self-attention.',
      visual: 'Bottom row: three inputs x1, x2, x3, each feeding a small fan of three arrows into k, q, v boxes. Going up: step 2 compares x3\'s query with keys of x1, x2, x3 (green dot nodes); step 3 divides by sqrt(d_k); step 4 a blue bar of softmax producing alpha_ij; step 5 weigh each value vector; step 6 a sigma node sums them into the output a3 at the top.',
      explain: 'This is the six-step recipe: make k,q,v; compare query with keys; scale; softmax; weight the values; add. Only x3\'s query is used here, but all keys and values are involved.' },
    { slides: [17], title: 'Multihead Attention: idea', says: 'Idea: use multi-heads to capture relationships between tokens in different ways: syntactic, semantic, discourse relationships. Each head i is provided with its own sets of key, query, value matrices.',
      explain: 'Different heads specialize. One may track grammar, another meaning, another reference.' },
    { slides: [18], title: 'Multihead Attention: diagram', says: 'Multihead Attention Layer with h=4 heads; concatenate outputs; project from h d_v to d with W^O.',
      visual: 'Bottom: input [N x d] with x1..xN. Four stacked overlapping boxes Head 1 to Head 4, each labelled with its own W^Q, W^K, W^V. Each head produces an output value block [N x d_v]. Four blocks sit side by side as the concatenation [N x h d_v]. A light-blue trapezoid W^O [h d_v x d] projects them back; at top the outputs a1..aN of size [N x d].',
      explain: 'Heads run in parallel, results are glued together, and W^O squeezes them back to the original width so the next layer can use them.' },
    { slides: [19], title: 'Transformer Block', says: 'A Transformer block includes: a multihead self-attention layer, a feedforward layer, residual connections, normalizing layer (layer norm).',
      visual: 'Small block diagram inside a dashed green box labelled "Transformer Block". Bottom: inputs x1..xn. Up: MultiHead Attention (pink), a plus circle with the residual arrow curving around it, Layer Normalize (yellow), Feedforward (purple, with small funnel shapes), another plus circle with residual arrow, another Layer Normalize, outputs h1..hn at the top.',
      explain: 'Two sub-layers (attention and feedforward), each wrapped by add-residual then layer norm.' },
    { slides: [20], title: 'Feedforward layer', says: 'Contains N position-wise networks, one for each position.',
      visual: 'The same transformer block figure; the purple Feedforward box is the focus, showing one small funnel network per position.',
      explain: 'The same little network is applied to each word vector separately. Words do not talk to each other in this step.' },
    { slides: [21], title: 'Residual Connections', says: 'Adding a layer\'s input to its output vector before passing it forward.',
      visual: 'The same block figure, now emphasising the curved arrows on the left labelled Residual connection that go around the attention box and around the feedforward box into the plus circles.',
      explain: 'out = x + layer(x). It keeps the original signal and helps training deep stacks.' },
    { slides: [22], title: 'Layer Norm', says: 'Normalize by the mean mu and standard deviation sigma. mu = (1/d_h) sum x_i; sigma = sqrt((1/d_h) sum (x_i - mu)^2); x_hat = (x - mu)/sigma; LayerNorm = gamma x_hat + beta.',
      visual: 'Four formulas stacked: the mean, the standard deviation, the normalized vector x_hat, and the final LayerNorm with learnable scale gamma and shift beta.',
      explain: 'Shift the vector so its mean is 0, scale so its spread is 1, then let the model rescale with gamma and beta. For (2,4,6): mean 4, sigma 1.633, result (-1.22, 0, 1.22).',
      tip: 'Layer norm works across the features of ONE word vector, not across the batch.' },
    { slides: [23], title: 'LLM with Transformers', says: 'Sentiment analysis: "The sentiment of the sentence "I like Jackie Chan" is:" Compare P(positive | ...) and P(negative | ...). Question answering: generate the next tokens given the context: "Q: Who wrote the book "The Origin of Species"? A:", P(w | Q: ... A:).',
      explain: 'Classify by comparing next-word probabilities; answer questions by continuing the text after "A:".' },
    { slides: [24], title: 'Training Transformer Language Models', says: 'Self-supervision (or self-training). Figure 10.18: Training a transformer as a language model. L_CE = - sum_w y_t[w] log y_hat_t[w].',
      visual: 'Bottom to top: the words "So long and thanks for all" as input embeddings; a big purple Transformer Block layer with arrows from earlier positions to later ones (left context only); Linear Layer; Softmax over Vocabulary (small bar charts); red Loss boxes -log y_long, -log y_and, -log y_thanks, -log y_for, -log y_all; Next word row: long, and, thanks, for, all. On the right: total loss = 1/T sum of L_CE.',
      explain: 'The next word is the label at every position. Average the cross-entropy over all positions and adjust the weights.' },
    { slides: [25], title: 'Generation by Sampling', says: 'Two important factors in generation: quality and diversity. Sampling methods: top-k, nucleus (top-p), temperature.',
      explain: 'Quality wants the safe choice; diversity wants variety. Sampling methods trade these off.' },
    { slides: [26], title: 'Top-k sampling', says: 'A simple generalization of greedy decoding. Choose k in advance; compute p(w_t | w_<t) for every word in V; sort and throw away all but the top k; renormalize; randomly sample from the k words.',
      explain: 'Example: A=0.5, B=0.3, C=0.15, D=0.05, k=2: keep A and B, renormalize to 0.625 and 0.375, then roll the dice.' },
    { slides: [27], title: 'Nucleus or top-p sampling', says: 'Keep not the top k words but the top p percent of the probability mass. Given P(w_t | w_<t), the top-p vocabulary V^(p) is the smallest set of words such that sum over V^(p) of P(w | w_<t) >= p.',
      visual: 'Formula: the sum of P(w | w_<t) over the words w in V^(p) is at least p.',
      explain: 'Add words from most to least probable until you reach p. With p=0.9 and probabilities 0.5, 0.3, 0.15, 0.05 you keep the first three.' },
    { slides: [28], title: 'Temperature sampling', says: 'Instead of y = softmax(u) we compute y = softmax(u / tau). Useful property of softmax: tends to push high values toward 1 and low values toward 0.',
      explain: 'Dividing logits by tau less than 1 exaggerates differences (sharper); greater than 1 flattens them. Logits (2,1,0): at tau=1 probabilities about (0.665,0.245,0.090); at tau=0.5 logits become (4,2,0) giving (0.867,0.117,0.016).' }
  ],

  flashcards: [
    { front: 'Encoder-decoder: three parts?', back: 'Encoder, context vector, decoder.' },
    { front: 'Bottleneck problem?', back: 'The whole input is squeezed into one context vector (last hidden state); early information gets lost.' },
    { front: 'Attention context vector formula', back: 'c_i = sum_j alpha_ij h_j (weighted sum of all encoder hidden states).' },
    { front: 'Dot-product attention weights', back: 'score = h_dec . h_enc, then alpha = softmax of the scores.' },
    { front: 'Query, key, value?', back: 'Query = what I look for, key = what I offer for matching, value = the information passed on.' },
    { front: 'Scaled dot-product attention', back: 'softmax(q . k / sqrt(d_k)) weights times the value vectors, summed.' },
    { front: 'Why divide by sqrt(d_k)?', back: 'Keeps dot products from growing large, so softmax does not saturate.' },
    { front: 'Causal self-attention', back: 'Word i sees only words j <= i (GPT). Future scores masked to -inf.' },
    { front: 'Bidirectional self-attention', back: 'Each word sees all words, left and right (BERT).' },
    { front: 'Why multiple heads?', back: 'Each head has its own W^Q, W^K, W^V and captures a different relationship (syntax, meaning, discourse).' },
    { front: 'Parts of a Transformer block', back: 'Multi-head self-attention, feedforward layer, residual connections, layer norm.' },
    { front: 'Residual connection', back: 'Add the layer input to its output: x + F(x).' },
    { front: 'Layer norm', back: 'x_hat = (x - mu)/sigma, then gamma * x_hat + beta.' },
    { front: 'LLM sentiment analysis', back: 'Compare P(positive | prompt) with P(negative | prompt).' },
    { front: 'Self-supervision in LMs', back: 'The next word in raw text is the label; loss is cross-entropy -log p(true next word).' },
    { front: 'Top-k vs top-p', back: 'Top-k keeps a fixed number of words; top-p keeps the smallest set whose probability sum is at least p.' },
    { front: 'Temperature tau', back: 'softmax(u/tau): tau<1 sharper, tau>1 flatter and more random.' }
  ],

  mcq: [
    { q: 'What is the main weakness of the vanilla encoder-decoder with a single context vector?', options: ['It cannot read words', 'Information from the start of a long input is poorly represented', 'It has no softmax', 'It only works for tagging'], answer: 1, why: 'The last hidden state must summarize everything, and early information fades. This is the bottleneck attention fixes.' },
    { q: 'In attention, c_i is computed as...', options: ['the last encoder state', 'the sum of all alpha_ij h_j', 'the product of all h_j', 'the maximum h_j'], answer: 1, why: 'c_i = sum_j alpha_ij h_j, a weighted sum of all encoder hidden states.' },
    { q: 'Scores for three encoder states are 0, 0, 0. What are the attention weights?', options: ['0, 0, 0', '1, 0, 0', '1/3 each', '0.5, 0.5, 0'], answer: 2, why: 'exp(0)=1 for all three; each weight = 1/3.' },
    { q: 'Dot-product score of h_dec=(1,2) and h_enc=(3,4)?', options: ['7', '11', '10', '14'], answer: 1, why: '1*3 + 2*4 = 11.' },
    { q: 'Which model type uses causal (backward-looking) self-attention?', options: ['BERT', 'GPT', 'Both', 'Neither'], answer: 1, why: 'GPT sees only the past. BERT is bidirectional.' },
    { q: 'If d_k = 64, by what number is q . k divided?', options: ['64', '32', '8', '4096'], answer: 2, why: 'sqrt(64) = 8.' },
    { q: 'How is a causal mask applied?', options: ['Set future scores to -infinity before the softmax', 'Delete the future words from the vocabulary', 'Multiply the output by 0 after training', 'Set future scores to +infinity'], answer: 0, why: 'exp(-inf)=0 so future positions get zero weight and the rest still sum to 1.' },
    { q: 'What is the purpose of the matrix W^O in multi-head attention?', options: ['Create the queries', 'Project the concatenated heads back to size d', 'Normalize the values', 'Mask the future'], answer: 1, why: 'Head outputs are concatenated to size h*d_v and projected back to d by W^O.' },
    { q: 'With d=512 and h=8 heads, what is d_v per head (if heads concatenate back to d)?', options: ['8', '64', '512', '4096'], answer: 1, why: '512/8 = 64.' },
    { q: 'Which is NOT part of the Transformer block in the lecture?', options: ['Residual connection', 'Layer norm', 'Feedforward layer', 'Convolution layer'], answer: 3, why: 'The block has multi-head attention, feedforward, residual connections and layer norm.' },
    { q: 'Layer norm of x=(2,4,6) with gamma=1, beta=0 gives about...', options: ['(2,4,6)', '(-1.22, 0, 1.22)', '(0, 0.5, 1)', '(-1, 0, 1)'], answer: 1, why: 'mu=4, sigma=sqrt(8/3)=1.633; (x-4)/1.633 = -1.22, 0, 1.22.' },
    { q: 'How does an LLM classify the sentiment of "I like Jackie Chan" using the lecture method?', options: ['It trains a new classifier', 'It compares P(positive|prompt) and P(negative|prompt)', 'It counts positive words', 'It uses WordPiece'], answer: 1, why: 'The prompt ends with "is:" and we compare the probabilities of the label words.' },
    { q: 'What label does a language model use during self-supervised training?', options: ['A human annotation', 'The next word in the text', 'The sentence length', 'A random token'], answer: 1, why: 'The text provides its own labels: the next token.' },
    { q: 'The true next word gets probability 0.25. What is the cross-entropy loss (natural log)?', options: ['0.25', '0.75', '1.386', '4'], answer: 2, why: '-ln(0.25) = 1.386.' },
    { q: 'Probabilities are 0.5, 0.3, 0.15, 0.05. With top-k, k=2, what is the renormalized probability of the top word?', options: ['0.5', '0.625', '0.8', '0.375'], answer: 1, why: '0.5 / (0.5+0.3) = 0.625.' },
    { q: 'Same distribution, top-p with p=0.9: which words are kept?', options: ['Top 2', 'Top 3', 'Top 4', 'Only the top 1'], answer: 1, why: 'Cumulative: 0.5, 0.8, 0.95. 0.95 is the first value at least 0.9, so 3 words.' },
    { q: 'What does a temperature tau < 1 do?', options: ['Makes the distribution flatter', 'Makes it sharper and closer to greedy', 'Removes low-probability words', 'Nothing'], answer: 1, why: 'Dividing logits by a small tau amplifies differences, so the top word gets even more probability.' }
  ],

  quiz: [
    { type: 'tf', q: 'In the vanilla encoder-decoder model the context vector is the last encoder hidden state.', answer: true, why: 'Yes, that is exactly what causes the bottleneck.' },
    { type: 'tf', q: 'Attention weights alpha_ij for one decoder step sum to 1.', answer: true, why: 'They are produced by a softmax.' },
    { type: 'tf', q: 'BERT uses causal (left-to-right) self-attention.', answer: false, why: 'BERT is bidirectional; GPT is causal.' },
    { type: 'tf', q: 'A larger temperature makes the output distribution more uniform.', answer: true, why: 'softmax(u/tau) flattens as tau grows.' },
    { type: 'tf', q: 'Top-k with k=1 is the same as greedy decoding.', answer: true, why: 'Only the single most probable word is kept.' },
    { type: 'fill', q: 'In self-attention each word is turned into a query, a key and a ___ vector.', answers: ['value'], why: 'q, k, v.' },
    { type: 'fill', q: 'We divide q . k by the square root of ___ .', answers: ['d_k', 'dk', 'd k', 'the key dimension'], why: 'Scaled dot-product attention divides by sqrt(d_k).' },
    { type: 'fill', q: 'Adding a layer input to its output is called a ___ connection.', answers: ['residual'], why: 'Residual (skip) connection.' },
    { type: 'fill', q: 'Training an LM on raw text with the next word as the label is called ___ learning.', answers: ['self-supervised', 'self supervised', 'self-supervision', 'selfsupervised'], why: 'The text supplies its own labels.' },
    { type: 'match', q: 'Match each term with its meaning', pairs: [['Query', 'what a word is looking for'], ['Key', 'what a word offers for matching'], ['Value', 'the information that is passed on'], ['Head', 'one parallel attention with its own matrices'], ['Layer norm', 'subtract mean, divide by standard deviation']] },
    { type: 'match', q: 'Match each sampling method with its rule', pairs: [['Greedy', 'always take the most probable word'], ['Top-k', 'keep a fixed number of best words'], ['Top-p', 'keep smallest set with mass >= p'], ['Temperature', 'divide logits before softmax']] },
    { type: 'order', q: 'Order the steps of self-attention for one word', items: ['Make q, k, v from the inputs', 'Compare the query with keys (dot product)', 'Divide by sqrt(d_k)', 'Softmax to get weights', 'Sum the weighted values'] },
    { type: 'order', q: 'Order the sub-layers of a Transformer block, bottom to top', items: ['Multi-head attention', 'Residual + layer norm', 'Feedforward layer', 'Residual + layer norm (output)'] }
  ],

  code: [
    { id: 'softmax', title: 'Softmax warm-up', level: 'easy', kind: 'fill',
      prompt: `<p>Attention weights come from a <b>softmax</b>. Finish <code>softmax(scores)</code> so it returns a numpy array of weights summing to 1. Example: <code>softmax([0,0,0])</code> is [1/3, 1/3, 1/3].</p>`,
      starter: `import numpy as np
def softmax(scores):
    e = np.exp(np.array(scores, dtype=float))
    return ___   # divide e by its sum
`,
      solution: `import numpy as np
def softmax(scores):
    e = np.exp(np.array(scores, dtype=float))
    return e / e.sum()
`,
      tests: `w = softmax([0,0,0])
assert abs(w[0]-1/3) < 1e-9, 'softmax([0,0,0]) should be 1/3 each'
w = softmax([2,0,2])
assert abs(w.sum()-1) < 1e-9, 'weights must sum to 1'
assert abs(w[0]-0.468) < 1e-3, 'first weight should be about 0.468 but got %r' % w[0]
`,
      hints: ['exp of each score, then divide by the total.', 'return e / e.sum()'] },

    { id: 'dot-attn', title: 'Dot-product attention weights', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>attn_weights(d, H)</code>. <code>d</code> is the decoder state (list of numbers), <code>H</code> is a list of encoder states. Score each encoder state by dot product with d, then softmax. Return a numpy array.</p>
<p>Example: d=(2,0), H=[(1,0),(0,1),(1,1)] gives about [0.468, 0.063, 0.468].</p>`,
      starter: `import numpy as np
def attn_weights(d, H):
    # TODO
    pass
`,
      solution: `import numpy as np
def attn_weights(d, H):
    scores = np.array(H, dtype=float) @ np.array(d, dtype=float)
    e = np.exp(scores)
    return e / e.sum()
`,
      tests: `w = attn_weights([2,0], [[1,0],[0,1],[1,1]])
assert abs(w[0]-0.468) < 1e-3 and abs(w[1]-0.063) < 1e-3, 'expected about [0.468,0.063,0.468] but got %r' % (w,)
assert abs(w.sum()-1) < 1e-9, 'must sum to 1'
`,
      hints: ['Scores = H times d (a matrix-vector product).', 'Then exp and normalize.'] },

    { id: 'context-vec', title: 'Build the context vector', level: 'easy', kind: 'implement',
      prompt: `<p>Given attention weights <code>alpha</code> and encoder states <code>H</code>, compute <b>c = sum_j alpha_j h_j</b>. Write <code>context(alpha, H)</code> returning a numpy array.</p>
<p>Example: alpha=[0.5,0.5], H=[[2,0],[0,2]] gives [1,1].</p>`,
      starter: `import numpy as np
def context(alpha, H):
    # TODO weighted sum
    return None
`,
      solution: `import numpy as np
def context(alpha, H):
    return np.array(alpha, dtype=float) @ np.array(H, dtype=float)
`,
      tests: `c = context([0.5,0.5], [[2,0],[0,2]])
assert np.allclose(c, [1,1]), 'expected [1,1] but got %r' % (c,)
c = context([1,0,0], [[3,4],[9,9],[7,7]])
assert np.allclose(c, [3,4]), 'weight 1 on first state should return it, got %r' % (c,)
`,
      hints: ['Multiply each state by its weight and add them.', 'alpha @ H does exactly that.'] },

    { id: 'self-attn', title: 'Scaled dot-product self-attention', level: 'medium', kind: 'implement',
      prompt: `<p>Implement <code>self_attention(Q, K, V)</code> with numpy: <b>softmax(Q K^T / sqrt(d_k)) V</b>. Softmax is applied to each row. Q, K, V are 2-D arrays with n rows; d_k is the number of columns of K.</p>
<p>Return the n x d_v output array.</p>`,
      starter: `import numpy as np
def self_attention(Q, K, V):
    d_k = K.shape[1]
    # TODO scores, row-wise softmax, multiply by V
    return None
`,
      solution: `import numpy as np
def self_attention(Q, K, V):
    d_k = K.shape[1]
    scores = Q @ K.T / np.sqrt(d_k)
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    A = e / e.sum(axis=1, keepdims=True)
    return A @ V
`,
      tests: `Q = np.array([[1.,0.],[0.,1.]]); K = Q.copy(); V = np.array([[1.,2.],[3.,4.]])
out = self_attention(Q, K, V)
s = 1/np.sqrt(2); a = np.exp(s)/(np.exp(s)+1)
exp0 = a*V[0] + (1-a)*V[1]
assert out.shape == (2,2), 'output shape should be (2,2) but got %r' % (out.shape,)
assert np.allclose(out[0], exp0), 'row 0 should be %r but got %r' % (exp0, out[0])
assert np.allclose(out[1], (1-a)*V[0] + a*V[1]), 'row 1 wrong: %r' % (out[1],)
`,
      hints: ['scores = Q @ K.T / sqrt(d_k)', 'Normalize each row: e / e.sum(axis=1, keepdims=True), then A @ V.'] },

    { id: 'causal-mask', title: 'Add a causal mask', level: 'medium', kind: 'implement',
      prompt: `<p>Make the attention <b>causal</b>. Write <code>causal_weights(scores)</code>: given an n x n score matrix, set every entry above the diagonal (j &gt; i) to -infinity, then softmax each row. Return the weight matrix. Row 0 must be [1,0,0,...]; each row sums to 1.</p>
<p>Hint: <code>np.triu(np.ones((n,n)), k=1)</code> marks the future.</p>`,
      starter: `import numpy as np
def causal_weights(scores):
    scores = np.array(scores, dtype=float)
    n = scores.shape[0]
    # TODO mask future, then softmax each row
    return scores
`,
      solution: `import numpy as np
def causal_weights(scores):
    scores = np.array(scores, dtype=float)
    n = scores.shape[0]
    mask = np.triu(np.ones((n, n)), k=1).astype(bool)
    scores = np.where(mask, -np.inf, scores)
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)
`,
      tests: `W = causal_weights(np.zeros((3,3)))
assert np.allclose(W[0], [1,0,0]), 'row 0 should be [1,0,0] but got %r' % (W[0],)
assert np.allclose(W[1], [0.5,0.5,0]), 'row 1 should be [.5,.5,0] but got %r' % (W[1],)
assert np.allclose(W[2], [1/3,1/3,1/3]), 'row 2 should be 1/3 each but got %r' % (W[2],)
assert np.allclose(W.sum(axis=1), 1), 'rows must sum to 1'
`,
      hints: ['np.where(mask, -np.inf, scores) replaces masked entries.', 'exp(-inf) = 0 so those get weight 0.'] },

    { id: 'layer-norm', title: 'Layer norm by hand', level: 'medium', kind: 'fill',
      prompt: `<p>Complete <code>layer_norm(x, gamma=1.0, beta=0.0)</code>: subtract the mean, divide by the standard deviation (population: divide by d, as on the slide), then apply gamma and beta. Example: (2,4,6) gives about (-1.22, 0, 1.22).</p>`,
      starter: `import numpy as np
def layer_norm(x, gamma=1.0, beta=0.0):
    x = np.array(x, dtype=float)
    mu = x.mean()
    sigma = ___   # standard deviation
    xhat = (x - mu) / sigma
    return gamma * xhat + beta
`,
      solution: `import numpy as np
def layer_norm(x, gamma=1.0, beta=0.0):
    x = np.array(x, dtype=float)
    mu = x.mean()
    sigma = np.sqrt(((x - mu) ** 2).mean())
    xhat = (x - mu) / sigma
    return gamma * xhat + beta
`,
      tests: `y = layer_norm([2,4,6])
assert np.allclose(y, [-1.2247, 0, 1.2247], atol=1e-3), 'expected about (-1.22,0,1.22) but got %r' % (y,)
y = layer_norm([2,4,6], gamma=2.0, beta=1.0)
assert np.allclose(y, [-1.4495, 1, 3.4495], atol=1e-3), 'gamma/beta wrong: %r' % (y,)
`,
      hints: ['sigma = sqrt(mean of squared differences).', 'np.sqrt(((x-mu)**2).mean()) or x.std()'] },

    { id: 'temperature', title: 'Softmax with temperature', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>softmax_temp(logits, tau)</code> returning softmax(u / tau) as a numpy array. Example: logits (2,1,0), tau=1 gives about (0.665, 0.245, 0.090); tau=0.5 gives about (0.867, 0.117, 0.016).</p>`,
      starter: `import numpy as np
def softmax_temp(logits, tau):
    # TODO
    pass
`,
      solution: `import numpy as np
def softmax_temp(logits, tau):
    u = np.array(logits, dtype=float) / tau
    e = np.exp(u - u.max())
    return e / e.sum()
`,
      tests: `p = softmax_temp([2,1,0], 1)
assert np.allclose(p, [0.665,0.245,0.090], atol=1e-3), 'tau=1 wrong: %r' % (p,)
p = softmax_temp([2,1,0], 0.5)
assert np.allclose(p, [0.867,0.117,0.016], atol=1e-3), 'tau=0.5 wrong: %r' % (p,)
assert softmax_temp([2,1,0], 5)[0] < softmax_temp([2,1,0], 1)[0], 'higher tau should flatten the distribution'
`,
      hints: ['Divide the logits by tau first.', 'Then the normal softmax.'] },

    { id: 'top-k', title: 'Top-k filtering', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>top_k(probs, k)</code>: keep only the k largest probabilities, set the others to 0, and <b>renormalize</b> so they sum to 1. Return a list of floats in the original order.</p>
<p>Example: top_k([0.5,0.3,0.15,0.05], 2) gives [0.625, 0.375, 0, 0].</p>`,
      starter: `def top_k(probs, k):
    # TODO
    return probs
`,
      solution: `def top_k(probs, k):
    order = sorted(range(len(probs)), key=lambda i: probs[i], reverse=True)[:k]
    total = sum(probs[i] for i in order)
    return [probs[i] / total if i in order else 0.0 for i in range(len(probs))]
`,
      tests: `r = top_k([0.5,0.3,0.15,0.05], 2)
assert [round(x,3) for x in r] == [0.625,0.375,0,0], 'expected [0.625,0.375,0,0] but got %r' % (r,)
r = top_k([0.1,0.6,0.3], 1)
assert [round(x,3) for x in r] == [0,1,0], 'k=1 is greedy, got %r' % (r,)
`,
      hints: ['Find indices of the k largest values.', 'Divide kept values by their sum.'] },

    { id: 'top-p', title: 'Nucleus (top-p) filtering', level: 'hard', kind: 'implement',
      prompt: `<p>Write <code>top_p(probs, p)</code>: sort words by probability (largest first), keep adding words until the cumulative probability is <b>at least p</b> (the smallest such set), zero the rest, renormalize, and return the list in original order.</p>
<p>Example: top_p([0.5,0.3,0.15,0.05], 0.9) keeps 3 words: [0.526, 0.316, 0.158, 0].</p>`,
      starter: `def top_p(probs, p):
    # TODO
    return probs
`,
      solution: `def top_p(probs, p):
    order = sorted(range(len(probs)), key=lambda i: probs[i], reverse=True)
    kept, cum = [], 0.0
    for i in order:
        kept.append(i)
        cum += probs[i]
        if cum >= p - 1e-12:
            break
    total = sum(probs[i] for i in kept)
    return [probs[i] / total if i in kept else 0.0 for i in range(len(probs))]
`,
      tests: `r = top_p([0.5,0.3,0.15,0.05], 0.9)
assert [round(x,3) for x in r] == [0.526,0.316,0.158,0], 'expected [0.526,0.316,0.158,0] but got %r' % (r,)
r = top_p([0.5,0.3,0.15,0.05], 0.5)
assert [round(x,3) for x in r] == [1,0,0,0], 'p=0.5 keeps only the top word, got %r' % (r,)
r = top_p([0.1,0.6,0.3], 0.85)
assert [round(x,3) for x in r] == [0,0.667,0.333], 'unordered input wrong: %r' % (r,)
`,
      hints: ['Walk through words in sorted order with a running sum.', 'Stop right after the running sum reaches p.'] },

    { id: 'choose-label', title: 'Sentiment by comparing probabilities', level: 'easy', kind: 'implement',
      prompt: `<p>An LLM gives P(word | prompt). Write <code>classify(p_pos, p_neg)</code> returning the string <code>'positive'</code> if p_pos is larger, else <code>'negative'</code>. Example: classify(0.62, 0.07) is 'positive'.</p>`,
      starter: `def classify(p_pos, p_neg):
    # TODO
    pass
`,
      solution: `def classify(p_pos, p_neg):
    return 'positive' if p_pos > p_neg else 'negative'
`,
      tests: `assert classify(0.62, 0.07) == 'positive', 'classify(0.62,0.07) should be positive'
assert classify(0.01, 0.30) == 'negative', 'classify(0.01,0.30) should be negative'
`,
      hints: ['Just compare the two numbers.', 'return the label of the larger one'] }
  ]
});
