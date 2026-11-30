window.LESSONS.push({
  id: 'sequence',
  num: '6',
  deck: '6',
  slideCount: 35,
  title: 'Sequence Modeling: RNNs and LSTMs',
  emoji: '🔗',
  color: 'sky',
  minutes: 45,
  summary: 'Teach a network to read a sentence word by word, label every word, and remember things for a long time.',
  objectives: [
    'After this lesson you can explain sequence labeling, POS tagging and NER with BIO, IO and BIOES tags.',
    'You can write the RNN equations h_t = g(U h_(t-1) + W x_t), y_t = f(V h_t) and unroll them over time.',
    'You can explain how an RNN is used for classification versus labeling, and how BPTT trains it.',
    'You can describe stacked and bidirectional RNNs and when they help.',
    'You can explain the vanishing gradient problem and how the LSTM cell state and its three gates fix it.'
  ],

  sections: [
    {
      title: 'Why sequences? Sequence labeling and POS tagging', emoji: '📖', slides: [3, 4, 5],
      body: `
<p>Language is a <span class="term">sequence</span>: words in sentences, characters in words, sentences in a discourse. Order matters: "dog bites man" is not "man bites dog".</p>
<p>In <span class="term">sequence labeling</span> we give <b>every item in the sequence one label</b>. The classic example is <span class="term">part-of-speech (POS) tagging</span>: assign a grammatical tag to each word.</p>
<div class="example"><b>Input:</b> Jane will back the bill<br><b>Output:</b> Jane/NOUN will/AUX back/VERB the/DET bill/NOUN</div>
<div class="eli5"><b>🧸 ELI5:</b> Put a coloured sticker on every word: red for naming words (nouns), blue for action words (verbs), and so on. The same word can need different stickers depending on its neighbours.</div>
<p>Words are often <b>ambiguous</b>. "book" is a VERB in "Book that flight" but a NOUN in "Hand me that book". The tagger must look at the context, which is exactly what sequence models do.</p>`
    },
    {
      title: 'Named Entity Recognition (NER)', emoji: '🏷️', slides: [6, 7, 8, 9, 10],
      body: `
<p>A <span class="term">named entity</span> is anything that can be referred to with a proper name. The four most common tags:</p>
<ul>
<li><b>PER</b> person: "Marie Curie"</li>
<li><b>LOC</b> location: "New York City"</li>
<li><b>ORG</b> organisation: "Stanford University"</li>
<li><b>GPE</b> geo-political entity: "Boulder, Colorado"</li>
</ul>
<p>Entities are often multi-word phrases. The term is also stretched to dates, times and prices (TIME, MONEY).</p>
<p><b>NER task:</b> (1) find the spans of text that are proper names, (2) tag each span with its type. Example from the slides: [ORG United Airlines] said [TIME Friday] it has increased fares by [MONEY $6] ...; [PER Tim Wagner]; [LOC Chicago] to [LOC Dallas].</p>
<p><b>Why NER?</b> Sentiment toward a company or person; question answering about an entity; information extraction (facts about entities).</p>
<p><b>Why is NER hard?</b></p>
<ul>
<li><b>Segmentation:</b> in POS every word gets a tag, but in NER we must find the boundaries ("United Airlines Holding" is one entity of three words).</li>
<li><b>Type ambiguity:</b> "Washington" can be a PER (the person), ORG (the sports team), LOC (the city) or GPE (the state), depending on context.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Like highlighting names in a newspaper with different colours. First decide where each highlight starts and stops, then decide the colour.</div>`
    },
    {
      title: 'BIO, IO and BIOES tagging', emoji: '🧷', slides: [11, 12, 13],
      body: `
<p>Trick: turn span-finding into <b>one-tag-per-word</b> labeling, so POS-style models can do NER.</p>
<ul>
<li><b>B-X</b>: Beginning of an entity of type X</li>
<li><b>I-X</b>: Inside an entity of type X</li>
<li><b>O</b>: Outside of any entity</li>
</ul>
<table class="tbl">
<tr><th>Word</th><th>IO</th><th>BIO</th><th>BIOES</th></tr>
<tr><td>Jane</td><td>I-PER</td><td>B-PER</td><td>B-PER</td></tr>
<tr><td>Villanueva</td><td>I-PER</td><td>I-PER</td><td>E-PER</td></tr>
<tr><td>of</td><td>O</td><td>O</td><td>O</td></tr>
<tr><td>United</td><td>I-ORG</td><td>B-ORG</td><td>B-ORG</td></tr>
<tr><td>Airlines</td><td>I-ORG</td><td>I-ORG</td><td>I-ORG</td></tr>
<tr><td>Holding</td><td>I-ORG</td><td>I-ORG</td><td>E-ORG</td></tr>
<tr><td>discussed</td><td>O</td><td>O</td><td>O</td></tr>
<tr><td>the</td><td>O</td><td>O</td><td>O</td></tr>
<tr><td>Chicago</td><td>I-LOC</td><td>B-LOC</td><td>S-LOC</td></tr>
<tr><td>route</td><td>O</td><td>O</td><td>O</td></tr>
<tr><td>.</td><td>O</td><td>O</td><td>O</td></tr>
</table>
<ul>
<li><b>IO</b>: simpler, but cannot tell two adjacent entities apart.</li>
<li><b>BIO</b>: the standard; B marks the start of each new entity.</li>
<li><b>BIOES</b>: adds <b>E</b> (End) and <b>S</b> (Single-word entity) for even more precise boundaries.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> A train: B is the engine (start), I are the carriages, O is the empty platform. A single-car train is S in BIOES.</div>
<p>To decode: scan the tags; a B starts a new span, I continues it (same type), anything else closes it.</p>
<p><b>Standard NER algorithms</b> (supervised, trained on human-labelled data): Hidden Markov Models; CRF / MEMM; neural sequence models (RNNs or Transformers); fine-tuned large pre-trained models like BERT.</p>`
    },
    {
      title: 'Recurrent neural networks: the idea', emoji: '🔄', slides: [14, 15, 16, 18],
      body: `
<p>A normal feed-forward net looks at a fixed-size input. A <span class="term">recurrent neural network (RNN)</span> reads words one at a time and carries a <b>memory</b> from step to step.</p>
<ul>
<li>A <b>recurrent link</b>: the hidden state of step t-1 is fed in at step t.</li>
<li>The <b>same weights</b> are used at every step.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> You read a story sentence by sentence while keeping a running summary in your head. After each new sentence, you update the summary (h). You use the same "summarising brain" each time.</div>
<div class="formula">h<sub>t</sub> = g( U h<sub>t-1</sub> + W x<sub>t</sub> ) &nbsp;&nbsp;&nbsp; y<sub>t</sub> = f( V h<sub>t</sub> )</div>
<p>Shapes: W &isin; R<sup>d<sub>h</sub> &times; d<sub>in</sub></sup>, U &isin; R<sup>d<sub>h</sub> &times; d<sub>h</sub></sup>, V &isin; R<sup>d<sub>out</sub> &times; d<sub>h</sub></sup>. (d<sub>in</sub>, d<sub>h</sub>, d<sub>out</sub> = input, hidden, output sizes.) g is usually tanh or ReLU; f is often softmax.</p>
<p><b>Unrolled view:</b> draw one copy of the network per time step: x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub> go in, hidden states h<sub>1</sub>, h<sub>2</sub>, h<sub>3</sub> are chained left to right starting from h<sub>0</sub>, and each gives an output y<sub>t</sub>. U, W, V are <b>shared across time</b>; only the values of h and y change.</p>
<p><b>Forward inference algorithm:</b> h<sub>0</sub> = 0; for i = 1 to length(x): h<sub>i</sub> = g(U h<sub>i-1</sub> + W x<sub>i</sub>); y<sub>i</sub> = f(V h<sub>i</sub>); return y.</p>
<div class="example"><b>Tiny scalar example:</b> U = 0.5, W = 1, g = identity, h<sub>0</sub> = 0, x = [1, 2, 3]. h<sub>1</sub> = 1, h<sub>2</sub> = 0.5&middot;1 + 2 = 2.5, h<sub>3</sub> = 0.5&middot;2.5 + 3 = 4.25. Each state remembers a faded echo of earlier inputs.</div>`
    },
    {
      title: 'Inputs: word embeddings', emoji: '🔢', slides: [17],
      body: `
<p>An RNN needs a vector for each word. We turn a word into a <b>one-hot vector</b> x<sub>i</sub> (size |V|, a 1 at the word's index), and multiply by an embedding matrix E (shape d &times; |V|):</p>
<div class="formula">e<sub>i</sub> = E &times; x<sub>i</sub> &nbsp;&nbsp; (E &isin; R<sup>d&times;|V|</sup>)</div>
<p>Multiplying by a one-hot vector just <b>picks out one column</b> of E, so it is really a <i>table lookup</i>. In the slide: "Natural", "Language", "Processing" each pick a different column, giving a dense vector like [0.12, 0.33, 0.89, -0.1].</p>
<div class="eli5"><b>🧸 ELI5:</b> A dictionary where every word has a short list of numbers describing it. "Looking up" a word means copying its list.</div>
<p>The embeddings can be learned with the network or pre-trained (e.g. word2vec).</p>`
    },
    {
      title: 'RNNs for classification and for labeling', emoji: '🎯', slides: [19, 20],
      body: `
<p><b>Sequence classification</b> (one label for the whole text, e.g. sentiment of "I hate this movie"): run the RNN over all words, then use the <b>last hidden state</b> h<sub>n</sub> as a summary of the whole sentence and feed it to a classifier (feed-forward net + softmax). Alternative: average all hidden states:</p>
<div class="formula">h<sub>mean</sub> = (1/n) &sum;<sub>i=1..n</sub> h<sub>i</sub></div>
<p><b>Sequence labeling</b> (one label per word, e.g. POS tagging): at <b>every</b> step put a softmax over tags on top of h<sub>t</sub> (via V) and take the argmax. Slide example: Janet/NNP will/MD back/VB the/DT bill/NN.</p>
<table class="tbl">
<tr><th></th><th>Classification</th><th>Labeling</th></tr>
<tr><td>Outputs used</td><td>only the final (or averaged) hidden state</td><td>every y<sub>t</sub></td></tr>
<tr><td>Output count</td><td>1 per sequence</td><td>1 per word</td></tr>
<tr><td>Examples</td><td>sentiment, topic</td><td>POS, NER</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> Classification: read the whole book then give one star rating. Labeling: put a sticker on every page as you read.</div>`
    },
    {
      title: 'Training RNNs: backpropagation through time', emoji: '⏪', slides: [21, 22],
      body: `
<p>To train an RNN: (1) <b>unroll</b> it over the input, (2) run ordinary <b>backpropagation</b> on the unrolled graph. This is called <span class="term">backpropagation through time (BPTT)</span> (Werbos, 1990).</p>
<p>For tagging, every step makes a prediction and has its own loss (e.g. cross-entropy against the gold label). The <b>total loss is the sum</b> of the per-step losses; gradients flow back from every step to the shared weights and also backwards through the hidden states h<sub>t</sub> &rarr; h<sub>t-1</sub> &rarr; ... Since U, W, V are shared, their gradient is the <b>sum</b> of the contributions from every time step.</p>
<div class="eli5"><b>🧸 ELI5:</b> A teacher grades every word of your essay and adds the marks. Then she tells you which earlier habits caused the later mistakes, passing blame backwards through time.</div>
<div class="tip">💡 In the slide: words "I hate this movie" each go through an RNN cell, produce prediction 1..4, each compared to label 1..4, giving loss 1..4 that are summed to a total loss.</div>`
    },
    {
      title: 'Stacked RNNs', emoji: '🥞', slides: [24],
      body: `
<p>Stack several RNN layers: the output sequence of layer 1 is the input sequence of layer 2, and so on. The last layer gives the final output.</p>
<ul>
<li>Lower layers tend to learn simpler patterns; higher layers more abstract ones.</li>
<li>Stacked RNNs <b>generally outperform</b> single-layer networks, but <b>training costs more</b>.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> A team of readers: reader 1 underlines words, reader 2 reads the underlines and writes notes, reader 3 reads the notes and decides the final answer.</div>`
    },
    {
      title: 'Bidirectional RNNs', emoji: '↔️', slides: [26, 27, 28],
      body: `
<p>A plain RNN only sees the <b>past</b> (words to the left). But often the future helps too: in "The movie was terribly exciting !" the meaning of "terribly" depends on "exciting" to its right. Use two RNNs:</p>
<div class="formula">forward: h<sup>fw</sup><sub>t</sub> = RNN<sub>FW</sub>(x<sub>1</sub>, ..., x<sub>t</sub>)<br>backward: h<sup>bw</sup><sub>t</sub> = RNN<sub>BW</sub>(x<sub>t</sub>, ..., x<sub>n</sub>)<br>concatenate: h<sub>t</sub> = [ h<sup>fw</sup><sub>t</sub> ; h<sup>bw</sup><sub>t</sub> ]</div>
<p>The concatenated vector has twice the size and contains context from both sides. Great for POS tagging and NER.</p>
<p><b>For classification</b>: take the final forward state h<sup>fw</sup><sub>n</sub> (it has read the whole sentence left to right) and the final backward state h<sup>bw</sup><sub>1</sub> (read right to left), concatenate them, and feed them to a feed-forward net with softmax.</p>
<div class="eli5"><b>🧸 ELI5:</b> Two friends read the same sentence, one from the left end and the other from the right end, then they compare notes about every word.</div>`
    },
    {
      title: 'Vanishing gradients and long-term dependencies', emoji: '🌫️', slides: [30, 31],
      body: `
<p>Standard RNNs struggle with <b>long-term dependencies</b>: "I grew up in France... [many words] ... I speak fluent <i>French</i>". To guess "French" the network must remember "France" from far back.</p>
<p>Reason: the <span class="term">vanishing gradient</span>. In BPTT the gradient is a product of many derivatives:</p>
<div class="formula">dl/dh<sub>0</sub> = dh<sub>1</sub>/dh<sub>0</sub> &times; dh<sub>2</sub>/dh<sub>1</sub> &times; dh<sub>3</sub>/dh<sub>2</sub> &times; dl/dh<sub>3</sub></div>
<p>If each factor is smaller than 1, the product shrinks fast: gradient wrt h<sub>0</sub> = tiny, h<sub>1</sub> = small, h<sub>3</sub> = medium, the last step = large. Early words get almost no learning signal. (If factors are bigger than 1 we get <b>exploding</b> gradients instead.)</p>
<div class="example">Ten factors of 0.5: 0.5<sup>10</sup> &approx; 0.001. The signal from 10 steps ago is a thousand times weaker.</div>
<div class="eli5"><b>🧸 ELI5:</b> The telephone game. Each person whispers a little quieter; by the 10th person nobody hears the message.</div>`
    },
    {
      title: 'LSTM: cell state and gates', emoji: '🚪', slides: [32, 33, 34, 35],
      body: `
<p>The <span class="term">Long Short-Term Memory (LSTM)</span> adds a second memory line. At step t it has a <b>hidden state h<sub>t</sub></b> and a <b>cell state c<sub>t</sub></b> (the context). The cell stores long-term information; the LSTM can <b>erase, write and read</b> it, controlled by <span class="term">gates</span> (sigmoid values between 0 = closed and 1 = open, applied by element-wise multiplication &odot;).</p>
<div class="eli5"><b>🧸 ELI5:</b> A notebook (cell) with three helpers: an <i>eraser</i> (forget gate) that wipes old notes that are no longer useful, a <i>pen</i> (input gate) that writes new notes, and a <i>reader</i> (output gate) that decides which notes to say out loud right now.</div>
<table class="tbl">
<tr><th>Gate</th><th>Equations</th></tr>
<tr><td>Forget</td><td>f<sub>t</sub> = &sigma;(U<sub>f</sub> h<sub>t-1</sub> + W<sub>f</sub> x<sub>t</sub>); &nbsp; k<sub>t</sub> = c<sub>t-1</sub> &odot; f<sub>t</sub></td></tr>
<tr><td>Input</td><td>g<sub>t</sub> = tanh(U<sub>g</sub> h<sub>t-1</sub> + W<sub>g</sub> x<sub>t</sub>); &nbsp; i<sub>t</sub> = &sigma;(U<sub>i</sub> h<sub>t-1</sub> + W<sub>i</sub> x<sub>t</sub>); &nbsp; j<sub>t</sub> = g<sub>t</sub> &odot; i<sub>t</sub>; &nbsp; <b>c<sub>t</sub> = j<sub>t</sub> + k<sub>t</sub></b></td></tr>
<tr><td>Output</td><td>o<sub>t</sub> = &sigma;(U<sub>o</sub> h<sub>t-1</sub> + W<sub>o</sub> x<sub>t</sub>); &nbsp; <b>h<sub>t</sub> = o<sub>t</sub> &odot; tanh(c<sub>t</sub>)</b></td></tr>
</table>
<p>Inputs of a unit: x<sub>t</sub>, h<sub>t-1</sub>, c<sub>t-1</sub>. Outputs: h<sub>t</sub> and c<sub>t</sub>.</p>
<div class="example"><b>Tiny numbers:</b> c<sub>t-1</sub> = 2; forget gate 0.5, so k = 1. Candidate g = 0.8, input gate 0.25, so j = 0.2. New cell c<sub>t</sub> = 1.2. If the output gate is 0.5, h<sub>t</sub> = 0.5 &middot; tanh(1.2) = 0.5 &middot; 0.834 = 0.417.</div>
<p><b>Why it helps with vanishing gradients:</b> the cell state is updated mostly by <i>addition</i> and a forget gate close to 1 copies c<sub>t-1</sub> almost unchanged, so information and gradients can travel across many time steps. The LSTM does <b>not guarantee</b> no vanishing/exploding gradient, but it gives the model an <i>easier</i> way to learn long-distance dependencies.</p>
<div class="tip">💡 The agenda also mentions the <b>GRU</b>, a lighter gated variant of the LSTM with fewer gates.</div>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'Sequence Modeling - Pham Quang Nhat Minh, January 11, 2025.', explain: 'Title slide. This lecture is about neural models that process text word by word.' },
    { slides: [2], title: 'Lecture outline', says: 'Sequence Labeling Problem; Recurrent neural networks; Multi-layer RNNs (Stacked RNNs); Bidirectional RNNs; Two types of RNNs: LSTM and GRU.', explain: 'Roadmap: first what the task is, then the basic RNN, then ways to make it deeper, two-directional, and better at remembering.' },
    { slides: [3], title: 'NLP and Sequential Data', says: 'NLP is full of sequential data: words in sentences, characters in words, sentences in discourse, ...', explain: 'Almost everything in language comes in an order, so we need models that respect order.' },
    { slides: [4], title: 'Part-of-Speech Tagging (ambiguity)', says: 'Assigning a part-of-speech to each word in a text. Words often have more than one POS. book: VERB (Book that flight), NOUN (Hand me that book).', explain: 'POS tagging gives each word a grammatical label. The same word can have different tags, so context decides.' },
    { slides: [5], title: 'Part-of-Speech Tagging (example)', says: 'INPUT: Jane will back the bill. OUTPUT: Jane/NOUN will/AUX back/VERB the/DET bill/NOUN.', explain: 'Notice "back" is a VERB here (support) and "bill" a NOUN. One tag per word: the number of tags equals the number of words.' },
    { slides: [6], title: 'Named Entities', says: 'Named entity: anything that can be referred to with a proper name. Most common 4 tags: PER (Marie Curie), LOC (New York City), ORG (Stanford University), GPE (Boulder, Colorado). Often multi-word phrases. Also extended to dates, times, prices.', explain: 'Entities are names of people, places, organisations, geo-political entities. Dates and prices are included too even though they are not strictly "named".' },
    { slides: [7], title: 'Named Entity Tagging', says: 'The task of named entity recognition (NER): find spans of text that constitute proper names; tag the type of the entity.', explain: 'Two jobs: find the boundaries and choose the type.' },
    { slides: [8], title: 'NER Output', says: 'A news paragraph about United Airlines raising fares, with entities in brackets: [ORG United Airlines], [TIME Friday], [MONEY $6], [ORG American Airlines], [ORG AMR Corp.], [PER Tim Wagner], [ORG United], [ORG UAL Corp.], [TIME Thursday], [LOC Chicago], [LOC Dallas], [LOC Denver], [LOC San Francisco].', visual: 'A paragraph of text in which each entity is wrapped in blue square brackets with its type as a small subscript label (ORG, TIME, MONEY, PER, LOC).', explain: 'This is what a finished NER system produces: coloured spans with types. Notice several entity types in one short text.' },
    { slides: [9], title: 'Why NER?', says: 'Sentiment analysis: consumer sentiment toward a company or person. Question answering: answer questions about an entity. Information extraction: extract facts about entities from text.', explain: 'NER is a building block for many applications: you must first know which entity the opinion or fact is about.' },
    { slides: [10], title: 'Why NER is hard', says: 'Segmentation: in POS tagging there is no segmentation problem since each word gets one tag; in NER we have to find and segment the entities! Type ambiguity.', visual: 'Four sentences with "Washington" tagged differently: [PER Washington] was born into slavery...; [ORG Washington] went up 2 games to 1 in the four-game series; Blair arrived in [LOC Washington] for ...; In June, [GPE Washington] passed a primary seatbelt law.', explain: 'The same word is a person, a team, a place or a state depending on context. This is why we need context-aware models.' },
    { slides: [11], title: 'BIO Tagging', says: 'Define many new tags: B-PERS, B-DATE, ...: beginning of a mention of a person/date. I-PERS, I-DATE, ...: inside of a mention. O: outside of any mention of a named entity.', explain: 'B starts an entity, I continues it, O is everything else. This turns span finding into per-word labeling.' },
    { slides: [12], title: 'BIO variants: IO and BIOES', says: '[PER Jane Villanueva] of [ORG United], a unit of [ORG United Airlines Holding], said the fare applies to the [LOC Chicago] route.', visual: 'A table with columns Words, IO Label, BIO Label, BIOES Label for the tokens Jane, Villanueva, of, United, Airlines, Holding, discussed, the, Chicago, route, "." For example Jane is I-PER / B-PER / B-PER; Villanueva is I-PER / I-PER / E-PER; United Airlines Holding is I-ORG x3 / B-ORG I-ORG I-ORG / B-ORG I-ORG E-ORG; Chicago is I-LOC / B-LOC / S-LOC; all other words O.', explain: 'IO has no begin marker; BIO marks starts; BIOES also marks ends and single-word entities. More tags give more precise boundaries but more labels to learn.' },
    { slides: [13], title: 'Standard algorithms for NER', says: 'Supervised machine learning given a human-labeled training set of text annotated with tags: Hidden Markov Models; Conditional Random Fields / Maximum Entropy Markov Models; neural sequence models (RNNs or Transformers); large language models (like BERT), fine-tuned.', explain: 'A historical ladder from HMM/CRF to neural nets to fine-tuned pretrained models. This lecture covers the neural sequence models.' },
    { slides: [14], title: 'Basic ideas of RNNs', says: 'Use a recurrent link: output of step t-1 is used as input for step t. Use the same weights among steps. Diagram: x_t -> h_t -> y_t.', visual: 'A small diagram with input x_t feeding a hidden node h_t, which outputs y_t, and a loop arrow from h_t back to itself (the recurrent link).', explain: 'The loop is the memory: what the network computed a moment ago influences what it computes now, and the same weights are reused every step.' },
    { slides: [15], title: 'Unrolled representation of RNNs', says: 'x_i are vectors. h_0, then x_1, x_2, x_3 each with U, W into h_1, h_2, h_3; each h goes through V to y_1, y_2, y_3.', visual: 'The loop is unfolded in time: a chain of hidden nodes h_1 -> h_2 -> h_3 starting from h_0, with arrows from inputs x_1..x_3 below (weights W) and recurrent arrows between hidden nodes (weights U), and outputs y_1..y_3 above (weights V). The same labels U, W, V appear at every step.', explain: 'Unrolling shows the RNN as a deep feed-forward net whose layers share weights. This is the picture used for training.' },
    { slides: [16], title: 'Equations in RNN', says: 'h_t = g(U h_(t-1) + W x_t); y_t = f(V h_t). W in R^(d_h x d_in), U in R^(d_h x d_h), V in R^(d_out x d_h).', visual: 'The two equations, the matrix shapes, and the unrolled diagram repeated below.', explain: 'W turns the current input into hidden space, U carries the previous hidden state, they are added, then squashed by g (tanh). V turns the hidden state into an output, e.g. softmax over tags.' },
    { slides: [17], title: 'Input layers of RNN in NLP tasks', says: 'Each word is a vector: a dense vector obtained by an embedding layer (lookup matrix). e_i = Sigma x_i, with Sigma in R^(d x |V|).', visual: 'Three one-hot vectors (for "Natural", "Language", "Processing") with a single 1 at different positions; a grid (the embedding matrix) where one column is highlighted in blue for the word "Language"; above each, a dense 4-number vector like [0.12, 0.33, 0.89, -0.1].', explain: 'Multiplying the matrix by a one-hot vector selects one column, i.e. looks up the word vector.' },
    { slides: [18], title: 'Forward inference in RNN', says: 'function ForwardRNN(x, network) returns output sequence y: h_0 <- 0; for i <- 1 to Length(x): h_i <- g(U h_(i-1) + W x_i); y_i <- f(V h_i); return y. The matrices U, V and W are shared across time, while new values for h and y are calculated with each time step.', visual: 'A boxed pseudo-code algorithm.', explain: 'Just a for-loop over the words. Start with h_0 = zeros. Same U, V, W every iteration.' },
    { slides: [19], title: 'RNN for sequence classification', says: 'Use the output of the hidden layer of the last token as the representation of the entire sequence. Or take the average of hidden states: h_mean = (1/n) sum h_i.', visual: 'Top: "I hate this movie" processed by RNN cells with embeddings; only the last hidden state goes to a "predict" box giving one prediction. Bottom: RNN over x_1..x_n, the final h_n goes through a feed-forward network and a Softmax.', explain: 'We squeeze the whole sentence into one vector (last state or mean of all states) and classify it, e.g. positive or negative.' },
    { slides: [20], title: 'RNN for sequence labeling', says: 'POS tagging as sequence labeling with a simple RNN. Pre-trained word embeddings serve as inputs and a softmax layer provides a probability distribution over the POS tags as output at each time step.', visual: 'Words Janet, will, back, the, bill at the bottom; each gets an embedding e; RNN layer boxes connected left to right by h arrows; V h goes up to a softmax over tags (small bar charts) and an argmax outputs NNP, MD, VB, DT, NN.', explain: 'One softmax per time step. Janet/NNP will/MD back/VB the/DT bill/NN. The hidden state carries information from earlier words, so "back" is read as a verb after "will".' },
    { slides: [21], title: 'Training RNNs', says: 'Training steps: unroll the recurrent neural network; apply backpropagation to calculate gradients. The algorithm is called backpropagation through time (BPTT) (Werbos, 1990).', explain: 'BPTT = ordinary backprop on the unrolled network. Gradients for shared weights are summed over time steps.' },
    { slides: [22], title: 'Training RNNs in tagging problems', says: 'Diagram of the words "I hate this movie".', visual: 'Four RNN boxes in a row linked by purple hidden-state vectors. Each takes a word embedding (red circles) and produces a "predict" box, then prediction 1..4, which is compared to label 1..4 to give loss 1..4; all four losses flow into a "sum" box producing the total loss.', explain: 'Each position has its own loss; the total loss is their sum, and gradients flow back from all of them.' },
    { slides: [23], title: 'Lecture outline (part 2)', says: 'Recurrent neural networks; Multi-layer RNNs (Stacked RNNs) highlighted; Bidirectional RNNs; LSTM and GRU.', explain: 'Next topic: stacking layers.' },
    { slides: [24], title: 'Stacked RNNs', says: 'The output of a lower level serves as the input to higher levels, with the output of the last network serving as the final output. Stacked RNNs generally outperform single-layer networks but the training cost is higher.', visual: 'Three horizontal bands labelled RNN 1 (bottom), RNN 2, RNN 3 (top). Inputs x_1, x_2, x_3, ..., x_n enter the bottom band; each band is a chain of boxes linked left to right; vertical arrows pass each position up one layer; outputs y_1..y_n come from the top.', explain: 'Deeper = more abstract features but slower, more expensive training.' },
    { slides: [25], title: 'Lecture outline (part 3)', says: 'Recurrent neural networks; Multi-layer RNNs; Bidirectional RNNs highlighted; LSTM and GRU.', explain: 'Next topic: reading in both directions.' },
    { slides: [26], title: 'Bidirectional RNNs', says: 'Context in both directions (left and right) is useful in some tasks (such as POS tagging).', visual: 'Sentence "The movie was terribly exciting !" at the bottom. A Forward RNN row (red vectors) with arrows pointing right, a Backward RNN row (green vectors) with arrows pointing left; above each word, the red and green vectors are stacked into a "concatenated hidden state".', explain: 'Left-to-right gives the past, right-to-left gives the future; glue them together for a full-context vector per word.' },
    { slides: [27], title: 'Bidirectional RNN: formulas', says: 'On time step t: forward RNN h_fw(t) = RNN_FW(x_1, ..., x_t); backward RNN h_bw(t) = RNN_BW(x_t, ..., x_n); concatenated hidden states h(t) = [h_fw(t); h_bw(t)].', explain: 'The final vector is twice as long. Example: if each direction has 100 units, you get 200 per word.' },
    { slides: [28], title: 'Bidirectional RNN for sequence classification', says: 'The final hidden units from the forward and backward passes are combined to represent the entire sequence. This combined representation serves as input to the subsequent classifier.', visual: 'RNN 1 runs left to right over x_1..x_n; its last state h_n (forward) is highlighted. RNN 2 runs right to left; its last state h_1 (backward) is highlighted. Both arrows go up to a feed-forward network (FFN) and a Softmax.', explain: 'We take the end-of-reading state of each direction, concatenate them and classify.' },
    { slides: [29], title: 'Lecture outline (part 4)', says: 'Recurrent neural networks; Multi-layer RNNs; Bidirectional RNNs; Two types of RNNs: LSTM and GRU highlighted.', explain: 'Last topic: gated RNNs that remember longer.' },
    { slides: [30], title: 'Why LSTM? Long-term dependencies', says: 'Standard RNNs could not handle long-term dependencies well. "I grew up in France... I speak fluent French."', explain: 'To predict "French" you need "France" from far earlier. Plain RNNs forget over long distances.' },
    { slides: [31], title: 'Why LSTM? Vanishing gradient', says: 'Vanishing gradient problem: gradients decrease as they get pushed back. dl/dh0 = dh1/dh0 x dh2/dh1 x dh3/dh2 x dl/dh3. dl/dh0 = tiny, dl/dh1 = small, dl/dh3 = med, dl/dh4 = large.', visual: 'A chain h_0 -> RNN -> h_1 -> RNN -> h_2 -> RNN -> h_3 -> square_err -> loss l, with inputs x_1, x_2, x_3 feeding the RNN boxes and a target y* feeding the error node.', explain: 'The gradient is a product of many small numbers, so it shrinks as it travels back. Early time steps barely learn.' },
    { slides: [32], title: 'Basic ideas of LSTM', says: 'On step t there is a hidden state and a cell state. The cell stores long-term information. The LSTM can erase, write and read information from the cell. Which information is erased/written/read is controlled by gates.', explain: 'Think of the cell as a notebook and gates as three valves: erase (forget), write (input), read (output).' },
    { slides: [33], title: 'LSTM network architecture', says: 'A single LSTM unit displayed as a computation graph. Inputs: current input x, previous hidden state h_(t-1), previous context c_(t-1). Outputs: new hidden state h_t and updated context c_t.', visual: 'A box labelled LSTM. On the left three inputs stacked: c_(t-1) at the top, h_(t-1), x_t. h_(t-1) and x_t feed four parallel blocks (blue fan of weights) each with a + node followed by an activation: sigma for f (forget), tanh for g, sigma for i (input), sigma for o (output). The c_(t-1) line runs along the top to a multiplication node with f, then an addition node that also receives g times i, producing c_t (exits right). c_t goes through tanh and is multiplied by o to produce h_t (exits right).', explain: 'Follow the top line: old memory is scaled by forget gate, then new candidate scaled by input gate is added, giving the new memory. Then tanh of the memory is filtered by the output gate to give h_t.' },
    { slides: [34], title: 'LSTM network equations', says: 'Forget gate: delete information from the context that is no longer needed: f_t = sigma(U_f h_(t-1) + W_f x_t), k_t = c_(t-1) (.) f_t. Input gate: select information to add: g_t = tanh(U_g h_(t-1) + W_g x_t), i_t = sigma(U_i h_(t-1) + W_i x_t), j_t = g_t (.) i_t, c_t = j_t + k_t. Output gate: decide what is needed for the current hidden state: o_t = sigma(U_o h_(t-1) + W_o x_t), h_t = o_t (.) tanh(c_t).', visual: 'Three blocks of equations (forget, input, output). The symbol (.) in a circle means element-wise multiplication.', explain: 'Forget: keep a fraction of the old memory. Input: candidate g (what we could write) times gate i (how much we do write). Add them to get the new memory. Output: gate o filters tanh of the memory to make h_t.', tip: 'Memorise: c_t = f*c_(t-1) + i*g and h_t = o*tanh(c_t).' },
    { slides: [35], title: 'How does LSTM solve vanishing gradients?', says: 'The LSTM architecture makes it easier for the RNN to preserve information over many timesteps. LSTM does not guarantee that there is no vanishing/exploding gradient, but it does provide an easier way for the model to learn long-distance dependencies.', explain: 'With a forget gate near 1, the cell copies information forward almost unchanged and gradients travel along that additive path. It helps a lot but is not a mathematical guarantee.' }
  ],

  flashcards: [
    { front: 'Sequence labeling', back: 'Assign one label to every item in a sequence (e.g. POS tag per word).' },
    { front: 'POS tagging', back: 'Assigning a part of speech (NOUN, VERB, ...) to each word in a text.' },
    { front: 'NER', back: 'Named entity recognition: find spans that are proper names and tag their type.' },
    { front: 'Four common NER types', back: 'PER, LOC, ORG, GPE.' },
    { front: 'Why is NER harder than POS tagging?', back: 'Segmentation (boundaries) and type ambiguity (Washington).' },
    { front: 'BIO tags', back: 'B = begin entity, I = inside entity, O = outside.' },
    { front: 'BIOES', back: 'Adds E (end) and S (single-word entity).' },
    { front: 'RNN hidden state equation', back: 'h_t = g(U h_(t-1) + W x_t).' },
    { front: 'RNN output equation', back: 'y_t = f(V h_t), e.g. softmax.' },
    { front: 'Shapes of W, U, V', back: 'W: d_h x d_in; U: d_h x d_h; V: d_out x d_h.' },
    { front: 'What is shared across time in an RNN?', back: 'The weight matrices U, W and V.' },
    { front: 'Embedding lookup', back: 'e = E x with x one-hot: picks one column of E.' },
    { front: 'RNN for sequence classification', back: 'Use the last hidden state (or the mean of all hidden states) as the sentence vector.' },
    { front: 'BPTT', back: 'Backpropagation through time: unroll the RNN and apply backprop; losses of all steps are summed.' },
    { front: 'Stacked RNN', back: 'Output sequence of one RNN layer is the input of the next; better but costlier.' },
    { front: 'Bidirectional RNN', back: 'Forward and backward RNNs whose hidden states are concatenated: h_t = [h_fw; h_bw].' },
    { front: 'Vanishing gradient', back: 'Gradients shrink as they are multiplied through many time steps, so far-back inputs are not learned.' },
    { front: 'LSTM cell state', back: 'A separate memory line c_t, updated mostly by addition, controlled by gates.' },
    { front: 'LSTM gates', back: 'Forget (erase), input (write), output (read).' },
    { front: 'LSTM update', back: 'c_t = f*c_(t-1) + i*g ; h_t = o*tanh(c_t).' }
  ],

  mcq: [
    { q: 'In "Hand me that book" the word "book" is tagged:', options: ['VERB', 'NOUN', 'DET', 'AUX'], answer: 1, why: 'Here it names a thing. In "Book that flight" it would be a VERB.' },
    { q: 'Which is an extra difficulty of NER compared with POS tagging?', options: ['Words have no context', 'Entity boundaries must be found (segmentation)', 'Only one tag exists', 'It cannot use neural nets'], answer: 1, why: 'POS gives each word a tag; NER must find multi-word spans.' },
    { q: 'BIO tags for "Marie Curie visited Paris" (PER, LOC) are:', options: ['B-PER I-PER O B-LOC', 'I-PER I-PER O I-LOC', 'B-PER B-PER O B-LOC', 'B-PER I-PER B-LOC O'], answer: 0, why: 'Marie begins a PER, Curie continues it, visited is O, Paris begins a LOC.' },
    { q: 'In BIOES, a one-word entity such as "Chicago" is tagged:', options: ['B-LOC', 'I-LOC', 'E-LOC', 'S-LOC'], answer: 3, why: 'S = Single.' },
    { q: 'Which equation is the RNN hidden-state update?', options: ['h_t = g(U h_(t-1) + W x_t)', 'h_t = g(W x_t) only', 'y_t = V x_t', 'h_t = h_(t-1) + y_t'], answer: 0, why: 'It combines the previous hidden state (via U) and the current input (via W).' },
    { q: 'An RNN has d_in = 50, d_h = 100, d_out = 10. What is the shape of U?', options: ['100 x 50', '100 x 100', '10 x 100', '50 x 100'], answer: 1, why: 'U maps hidden to hidden: d_h x d_h.' },
    { q: 'With the same sizes, how many numbers are in W (ignoring bias)?', options: ['5000', '10000', '1000', '500'], answer: 0, why: 'W is d_h x d_in = 100 x 50 = 5000.' },
    { q: 'Scalar RNN: U = 0.5, W = 1, g = identity, h0 = 0, x = [1, 2, 3]. What is h3?', options: ['3', '4.25', '6', '2.5'], answer: 1, why: 'h1 = 1; h2 = 0.5 + 2 = 2.5; h3 = 1.25 + 3 = 4.25.' },
    { q: 'For sentiment classification of a whole sentence with an RNN, you typically use:', options: ['Only the first hidden state', 'The final (or average) hidden state', 'A softmax at every step', 'The embedding matrix'], answer: 1, why: 'The last state summarises the sentence; averaging all states is an alternative.' },
    { q: 'What does BPTT stand for?', options: ['Batch processing through tokens', 'Backpropagation through time', 'Bidirectional pass through text', 'Back-prediction of tagged tokens'], answer: 1, why: 'Unroll the RNN over time, then run backprop.' },
    { q: 'What is the main benefit of a bidirectional RNN for tagging?', options: ['Fewer parameters', 'Each word sees both left and right context', 'It removes the need for embeddings', 'It avoids softmax'], answer: 1, why: 'Concatenating forward and backward states gives full-sentence context.' },
    { q: 'A bidirectional RNN has 64 hidden units per direction. What is the size of the concatenated state per word?', options: ['64', '128', '32', '4096'], answer: 1, why: 'Concatenation: 64 + 64 = 128.' },
    { q: 'If each gradient factor is 0.5, the product after 5 steps is:', options: ['0.5', '0.25', '0.03125', '0.0001'], answer: 2, why: '0.5^5 = 1/32 = 0.03125.' },
    { q: 'Which LSTM gate decides what to throw away from the old cell state?', options: ['Input gate', 'Output gate', 'Forget gate', 'Candidate gate'], answer: 2, why: 'The forget gate scales c_(t-1) (k_t = c_(t-1) * f_t).' },
    { q: 'LSTM: c_(t-1) = 2, f = 0.5, i = 0.25, g = 0.8. What is c_t?', options: ['1.0', '1.2', '2.2', '0.4'], answer: 1, why: 'c_t = 0.5*2 + 0.25*0.8 = 1 + 0.2 = 1.2.' },
    { q: 'Does the LSTM guarantee that gradients never vanish?', options: ['Yes, always', 'No, but it makes long-distance learning easier', 'Only when stacked', 'Only with bidirectional layers'], answer: 1, why: 'The slide says it provides an easier way but no guarantee.' }
  ],

  quiz: [
    { type: 'tf', q: 'In an RNN, the weights U, W and V are different at every time step.', answer: false, why: 'They are shared across all steps.' },
    { type: 'tf', q: 'In POS tagging the number of tags output equals the number of input words.', answer: true, why: 'One tag per word.' },
    { type: 'tf', q: 'IO tagging can distinguish two adjacent entities of the same type.', answer: false, why: 'Without B you cannot see where a new entity starts.' },
    { type: 'tf', q: 'A forward and backward RNN are concatenated in a bidirectional RNN.', answer: true, why: 'h_t = [h_fw; h_bw].' },
    { type: 'tf', q: 'Stacked RNNs usually perform better but cost more to train.', answer: true, why: 'Straight from the slide.' },
    { type: 'fill', q: 'The label that marks the first word of an entity is ___.', answers: ['b', 'b-', 'begin', 'beginning'], why: 'B = Beginning.' },
    { type: 'fill', q: 'Training an RNN by unrolling it and applying backprop is called backpropagation through ___.', answers: ['time'], why: 'BPTT.' },
    { type: 'fill', q: 'When gradients shrink as they travel back through time we call it the ___ gradient problem.', answers: ['vanishing'], why: 'Vanishing gradient.' },
    { type: 'fill', q: 'In an LSTM, the ___ state stores long-term information.', answers: ['cell', 'context'], why: 'The cell state c_t.' },
    { type: 'match', q: 'Match each task with its output', pairs: [['POS tagging', 'one tag per word'], ['Sentiment classification', 'one label per sentence'], ['NER with BIO', 'B/I/O tag per word'], ['Language modeling', 'next-word distribution']] },
    { type: 'match', q: 'Match each LSTM gate with its job', pairs: [['Forget gate', 'erase old memory'], ['Input gate', 'write new memory'], ['Output gate', 'decide what to expose as h_t']] },
    { type: 'order', q: 'Order the steps of one LSTM time step', items: ['Compute forget, input and output gates from h_(t-1) and x_t', 'Scale the old cell state by the forget gate', 'Add the gated new candidate to get c_t', 'Compute h_t = o * tanh(c_t)'] },
    { type: 'order', q: 'Order the steps of training an RNN tagger', items: ['Embed each word', 'Run the RNN over the sentence', 'Compute a loss at each step and sum them', 'Backpropagate through time and update weights'] }
  ],

  code: [
    {
      id: 'rnn-step', title: 'One RNN step', level: 'easy', kind: 'implement',
      prompt: `<p>Implement one step of a simple RNN: <code>h_t = tanh(U h_prev + W x)</code>. U, W are numpy matrices, h_prev and x numpy vectors. Return a numpy vector.</p>`,
      starter: `import numpy as np
def rnn_step(x, h_prev, U, W):
    # TODO
    pass
`,
      solution: `import numpy as np
def rnn_step(x, h_prev, U, W):
    return np.tanh(U @ h_prev + W @ x)
`,
      tests: `import numpy as np
U = np.array([[0.5]]); W = np.array([[1.0]])
h = rnn_step(np.array([1.0]), np.array([0.0]), U, W)
assert abs(h[0] - np.tanh(1.0)) < 1e-9, 'expected tanh(1)=0.7616 but got %r' % h
h2 = rnn_step(np.array([2.0]), h, U, W)
assert abs(h2[0] - np.tanh(0.5*np.tanh(1.0) + 2.0)) < 1e-9, 'second step wrong: %r' % h2`,
      hints: ['U @ h_prev + W @ x', 'np.tanh applies element-wise.']
    },
    {
      id: 'rnn-unroll', title: 'Unroll an RNN', level: 'medium', kind: 'implement',
      prompt: `<p>Run the RNN over a whole sequence. <code>unroll(xs, U, W, V)</code> starts with <code>h = zeros</code>, then for each x: <code>h = tanh(U h + W x)</code> and <code>y = V h</code>. Return the list of hidden states and the list of outputs. Remember U, W, V are shared across time.</p>`,
      starter: `import numpy as np
def unroll(xs, U, W, V):
    h = np.zeros(U.shape[0])
    hs, ys = [], []
    # TODO: loop over xs
    return hs, ys
`,
      solution: `import numpy as np
def unroll(xs, U, W, V):
    h = np.zeros(U.shape[0])
    hs, ys = [], []
    for x in xs:
        h = np.tanh(U @ h + W @ x)
        hs.append(h)
        ys.append(V @ h)
    return hs, ys
`,
      tests: `import numpy as np
U = np.array([[0.5]]); W = np.array([[1.0]]); V = np.array([[2.0]])
xs = [np.array([1.0]), np.array([2.0]), np.array([3.0])]
hs, ys = unroll(xs, U, W, V)
assert len(hs) == 3 and len(ys) == 3, 'need one h and one y per input'
h1 = np.tanh(1.0); h2 = np.tanh(0.5*h1 + 2.0); h3 = np.tanh(0.5*h2 + 3.0)
assert abs(hs[2][0] - h3) < 1e-9, 'h3 should be %r but got %r' % (h3, hs[2][0])
assert abs(ys[0][0] - 2*h1) < 1e-9, 'y1 should be V h1'`,
      hints: ['Update h inside the loop and append it each time.', 'y = V @ h.']
    },
    {
      id: 'embedding-lookup', title: 'One-hot times embedding matrix', level: 'easy', kind: 'fill',
      prompt: `<p>The embedding matrix E has shape (d, |V|). Multiplying by a one-hot vector picks a column. Fill the blanks: build a one-hot vector for word index <code>idx</code> and compute <code>e = E @ onehot</code>.</p>`,
      starter: `import numpy as np
E = np.array([[0.1, 0.3, 0.5, 0.7],
              [0.2, 0.4, 0.6, 0.8]])   # d=2, |V|=4
idx = 2
onehot = np.zeros(4)
onehot[___] = 1
e = E @ ___
`,
      solution: `import numpy as np
E = np.array([[0.1, 0.3, 0.5, 0.7],
              [0.2, 0.4, 0.6, 0.8]])   # d=2, |V|=4
idx = 2
onehot = np.zeros(4)
onehot[idx] = 1
e = E @ onehot
`,
      tests: `assert list(onehot) == [0, 0, 1, 0], 'one-hot should be [0,0,1,0]'
assert list(e) == [0.5, 0.6], 'e should be column 2 = [0.5, 0.6] but got %r' % list(e)`,
      hints: ['Put the 1 at position idx.', 'e = E @ onehot equals E[:, idx].']
    },
    {
      id: 'bio-decode', title: 'Decode BIO tags into spans', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>bio_to_spans(tags)</code> that returns a list of <code>(type, start, end)</code> with <code>end</code> exclusive. A <code>B-X</code> starts a span, <code>I-X</code> continues it, <code>O</code> closes it. Example: <code>['B-PER','I-PER','O','B-ORG']</code> gives <code>[('PER',0,2), ('ORG',3,4)]</code>.</p>`,
      starter: `def bio_to_spans(tags):
    spans = []
    # TODO
    return spans
`,
      solution: `def bio_to_spans(tags):
    spans = []
    start, typ = None, None
    for i, t in enumerate(tags + ['O']):
        if t == 'O' or t.startswith('B-') or (t.startswith('I-') and t[2:] != typ):
            if typ is not None:
                spans.append((typ, start, i))
                typ, start = None, None
            if t != 'O':
                typ, start = t[2:], i
    return spans
`,
      tests: `assert bio_to_spans(['B-PER','I-PER','O','B-ORG']) == [('PER',0,2), ('ORG',3,4)], 'simple example failed: %r' % bio_to_spans(['B-PER','I-PER','O','B-ORG'])
tags = ['B-PER','I-PER','O','B-ORG','I-ORG','I-ORG','O','O','B-LOC','O','O']
assert bio_to_spans(tags) == [('PER',0,2), ('ORG',3,6), ('LOC',8,9)], 'Jane Villanueva example failed: %r' % bio_to_spans(tags)
assert bio_to_spans(['B-LOC','B-LOC']) == [('LOC',0,1), ('LOC',1,2)], 'two adjacent B- tags are two entities'
assert bio_to_spans(['O','O']) == [], 'no entities expected'`,
      hints: ['Track the current type and start index.', 'Append a final O to flush the last span.']
    },
    {
      id: 'bio-to-bioes', title: 'BIO to BIOES', level: 'hard', kind: 'implement',
      prompt: `<p>Convert BIO tags to BIOES. A one-word entity becomes <code>S-X</code>, the last word of a multi-word entity becomes <code>E-X</code>. Example: <code>['B-PER','I-PER','O','B-LOC']</code> gives <code>['B-PER','E-PER','O','S-LOC']</code>.</p>`,
      starter: `def bio_to_bioes(tags):
    out = []
    # TODO: look at the next tag to know whether the entity continues
    return out
`,
      solution: `def bio_to_bioes(tags):
    out = []
    n = len(tags)
    for i, t in enumerate(tags):
        if t == 'O':
            out.append('O')
            continue
        kind, typ = t.split('-')
        nxt = tags[i + 1] if i + 1 < n else 'O'
        continues = nxt == 'I-' + typ
        if kind == 'B':
            out.append(('B-' if continues else 'S-') + typ)
        else:
            out.append(('I-' if continues else 'E-') + typ)
    return out
`,
      tests: `assert bio_to_bioes(['B-PER','I-PER','O','B-LOC']) == ['B-PER','E-PER','O','S-LOC'], 'got %r' % bio_to_bioes(['B-PER','I-PER','O','B-LOC'])
tags = ['B-PER','I-PER','O','B-ORG','I-ORG','I-ORG','O','O','B-LOC','O','O']
want = ['B-PER','E-PER','O','B-ORG','I-ORG','E-ORG','O','O','S-LOC','O','O']
assert bio_to_bioes(tags) == want, 'slide example wrong: %r' % bio_to_bioes(tags)`,
      hints: ['Entity continues if the next tag is I-<same type>.', 'B + continues = B, B + not continues = S; I + continues = I, else E.']
    },
    {
      id: 'mean-pool', title: 'Sentence vector from hidden states', level: 'easy', kind: 'implement',
      prompt: `<p>For sequence classification we can use the last hidden state or the mean of all hidden states. Write <code>last_state(hs)</code> and <code>mean_state(hs)</code> where hs is a list of numpy vectors. mean_state = (1/n) sum h_i.</p>`,
      starter: `import numpy as np
def last_state(hs):
    pass

def mean_state(hs):
    pass
`,
      solution: `import numpy as np
def last_state(hs):
    return hs[-1]

def mean_state(hs):
    return np.mean(hs, axis=0)
`,
      tests: `import numpy as np
hs = [np.array([1.0, 2.0]), np.array([3.0, 4.0]), np.array([5.0, 6.0])]
assert list(last_state(hs)) == [5.0, 6.0], 'last_state wrong'
assert list(mean_state(hs)) == [3.0, 4.0], 'mean_state should be [3,4] but got %r' % list(mean_state(hs))`,
      hints: ['The last one is hs[-1].', 'np.mean(hs, axis=0) averages over time.']
    },
    {
      id: 'bidir-concat', title: 'Bidirectional hidden states', level: 'medium', kind: 'implement',
      prompt: `<p>You are given a function <code>step(h, x)</code> (scalar RNN step: <code>h*0.5 + x</code>). Write <code>bidirectional(xs)</code>: run forward over xs from h=0, run backward (from the end to the start) from h=0, then return, for each position t, the pair <code>[h_fw(t), h_bw(t)]</code> (backward states must be aligned to positions!).</p>`,
      starter: `def step(h, x):
    return h * 0.5 + x

def bidirectional(xs):
    # TODO
    pass
`,
      solution: `def step(h, x):
    return h * 0.5 + x

def bidirectional(xs):
    fw, h = [], 0
    for x in xs:
        h = step(h, x)
        fw.append(h)
    bw, h = [], 0
    for x in reversed(xs):
        h = step(h, x)
        bw.append(h)
    bw.reverse()
    return [[f, b] for f, b in zip(fw, bw)]
`,
      tests: `r = bidirectional([1, 2, 3])
assert r[0][0] == 1 and abs(r[0][1] - 2.75) < 1e-9, 'position 0 should be [1, 2.75] but got %r' % (r[0],)
assert r[2][0] == 4.25 and r[2][1] == 3, 'position 2 should be [4.25, 3] but got %r' % (r[2],)`,
      hints: ['Backward: loop over reversed(xs) and collect states.', 'Reverse the backward list so index t matches word t.']
    },
    {
      id: 'vanishing', title: 'Vanishing gradient demo', level: 'easy', kind: 'predict',
      prompt: `<p>A gradient passes through 10 time steps and is multiplied by 0.5 at each step. Run the code mentally and set <code>answer</code> to the remaining fraction (a float).</p>`,
      starter: `g = 1.0
for t in range(10):
    g = g * 0.5
answer = None  # what is g?
`,
      solution: `g = 1.0
for t in range(10):
    g = g * 0.5
answer = 0.5 ** 10
`,
      tests: `assert answer is not None, 'set answer to a number'
assert abs(answer - 0.5 ** 10) < 1e-12, 'answer should be 0.5**10 = 0.0009765625 but got %r' % answer`,
      hints: ['It is 0.5 to the power of 10.', '1/1024.']
    },
    {
      id: 'lstm-step', title: 'One LSTM step (scalars)', level: 'hard', kind: 'implement',
      prompt: `<p>Implement a scalar LSTM step. <code>P</code> is a dict with keys <code>Uf,Wf,Ug,Wg,Ui,Wi,Uo,Wo</code>. Compute: f = sigmoid(Uf h + Wf x); g = tanh(Ug h + Wg x); i = sigmoid(Ui h + Wi x); o = sigmoid(Uo h + Wo x); c_t = f*c_prev + i*g; h_t = o * tanh(c_t). Return <code>(h_t, c_t)</code>.</p>`,
      starter: `import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def lstm_step(x, h, c_prev, P):
    # TODO
    pass
`,
      solution: `import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def lstm_step(x, h, c_prev, P):
    f = sigmoid(P['Uf'] * h + P['Wf'] * x)
    g = math.tanh(P['Ug'] * h + P['Wg'] * x)
    i = sigmoid(P['Ui'] * h + P['Wi'] * x)
    o = sigmoid(P['Uo'] * h + P['Wo'] * x)
    c = f * c_prev + i * g
    return o * math.tanh(c), c
`,
      tests: `import math
Z = {k: 0.0 for k in ['Uf','Wf','Ug','Wg','Ui','Wi','Uo','Wo']}
h, c = lstm_step(1.0, 0.0, 2.0, Z)
assert abs(c - 1.0) < 1e-9, 'all-zero params: f=0.5, i=0.5, g=0 so c should be 1.0 but got %r' % c
assert abs(h - 0.5 * math.tanh(1.0)) < 1e-9, 'h should be 0.5*tanh(1)=0.3808 but got %r' % h
P = dict(Z); P['Wf'] = 100.0; P['Wi'] = -100.0
h, c = lstm_step(1.0, 0.0, 2.0, P)
assert abs(c - 2.0) < 1e-6, 'forget gate ~1 and input gate ~0 should keep c about 2.0 but got %r' % c`,
      hints: ['Compute the four gate values first.', 'c = f * c_prev + i * g, then h = o * tanh(c).']
    }
  ]
});
