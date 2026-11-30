window.LESSONS.push({
  id: 'bert',
  num: '8',
  deck: '8',
  slideCount: 24,
  title: 'BERT and Masked Language Models',
  emoji: '🧩',
  color: 'lavender',
  minutes: 45,
  summary: 'Learn how BERT reads text in both directions, how it is pre-trained by playing fill-in-the-blank, and how to fine-tune it for real tasks.',
  objectives: [
    'After this lesson you can explain why left-to-right models are limited and how BERT fixes this.',
    'You can state BERT-base and BERT-large sizes (L, H, A, parameters).',
    'You can describe masked language modeling with the 15% rule and the 80/10/10 split.',
    'You can describe next sentence prediction and the [CLS]/[SEP] input format.',
    'You can fine-tune BERT for sequence classification, sequence labeling (with WordPiece) and sentence-pair tasks.'
  ],

  sections: [
    { title: 'Why we need bidirectional models', emoji: '↔️', slides: [2,3,4],
      body: `
<p>The lecture follows four stops: <b>research context</b>, the <b>Bidirectional Transformer Encoder (BERT)</b>, <b>training</b> bidirectional encoders, and <b>fine-tuning</b>.</p>
<p>Left-to-right Transformers (like GPT) can only look at words that came before. The lecturer says this <b>restricts the power of pre-trained representations</b>. In tasks such as <span class="term">named entity recognition (NER)</span> we want to use <b>both the left and the right context</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> Read "I went to the bank to ___ money." The word after "bank" (money) tells you it is a money-bank, not a river-bank. A reader who only looks left would be confused; a reader who looks both ways understands.</div>
<div class="example"><b>Example</b> "Washington went to Washington". To tag the first word as PERSON and the second as LOCATION, the model benefits from seeing words on both sides of each.</div>` },

    { title: 'BERT architecture and sizes', emoji: '📐', slides: [5,6,7,8],
      body: `
<p>BERT's architecture is a <b>multi-layer bidirectional Transformer encoder</b>. It uses the same self-attention as the causal models of the last lecture, except it <b>does not mask the future</b>. Every word sees every other word.</p>
<p>The stack: input sequence at the bottom, then Encoder block, Encoder block, Encoder block... (L of them).</p>
<p><b>Self-attention recap</b>: project each input x<sub>i</sub> with W<sup>Q</sup>, W<sup>K</sup>, W<sup>V</sup>:</p>
<div class="formula">q<sub>i</sub> = W<sup>Q</sup>x<sub>i</sub> &nbsp; k<sub>i</sub> = W<sup>K</sup>x<sub>i</sub> &nbsp; v<sub>i</sub> = W<sup>V</sup>x<sub>i</sub><br>score<sub>ij</sub> = (q<sub>i</sub> &middot; k<sub>j</sub>) / &radic;d<sub>k</sub><br>&alpha;<sub>ij</sub> = exp(score<sub>ij</sub>) / &Sigma;<sub>k=1..n</sub> exp(score<sub>ik</sub>) &nbsp;&nbsp; y<sub>i</sub> = &Sigma;<sub>j=1..n</sub> &alpha;<sub>ij</sub> v<sub>j</sub></div>
<p>Notice the sum runs over <b>all n words</b> (j = 1..n), not just j &le; i. That is the whole difference from GPT.</p>
<p>Each encoder block is the Transformer block: multi-head attention, feedforward, residual connections, layer norm.</p>
<p>The original BERT paper studied two sizes:</p>
<table class="tbl">
<tr><th>Model</th><th>L (layers)</th><th>H (hidden size)</th><th>A (attention heads)</th><th>Parameters</th></tr>
<tr><td>BERT<sub>BASE</sub></td><td>12</td><td>768</td><td>12</td><td>110M</td></tr>
<tr><td>BERT<sub>LARGE</sub></td><td>24</td><td>1024</td><td>16</td><td>340M</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> L is how many floors the building has, H is how wide each floor is, A is how many detectives work on each floor.</div>
<div class="tip">💡 Quick estimate: each layer has about 12 &times; H<sup>2</sup> parameters. For BASE: 12 &times; 12 &times; 768<sup>2</sup> is about 85M, plus about 23M for word embeddings (30,522 words &times; 768) gives about 108M, close to the quoted 110M.</div>` },

    { title: 'Pre-training task 1: Masked Language Modeling', emoji: '🎭', slides: [9,10,11,12], widget: 'attention',
      body: `
<p>You cannot train a bidirectional model with "predict the next word": it would just peek at the answer. So BERT plays <b>fill in the blank</b>:</p>
<ul>
<li>Causal LM: <i>Please turn your homework ___ .</i></li>
<li>Masked LM: <i>Please turn ___ homework in .</i> Predict the missing item given the <b>rest of the sentence</b> (left and right).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Like a word puzzle where some letters are covered with stickers. You use everything around the sticker to guess what is under it.</div>
<p><span class="term">Masked Language Model (MLM)</span>: <b>15% of the tokens</b> are chosen at random and the model must predict them from left and right context. But not every chosen token is treated the same (example "My dog is hairy"; suppose "hairy" is chosen):</p>
<table class="tbl">
<tr><th>Chance</th><th>What we do</th><th>Result</th></tr>
<tr><td>80%</td><td>replace with [MASK]</td><td>My dog is [MASK]</td></tr>
<tr><td>10%</td><td>replace with a random token</td><td>My dog is apple</td></tr>
<tr><td>10%</td><td>leave unchanged</td><td>My dog is hairy</td></tr>
</table>
<p>Why the odd mix? At fine-tuning time there is no [MASK] token. The random/unchanged cases force the model to keep a good representation of <i>every</i> word, since it never knows which words are tampered with.</p>
<p><b>MLM training picture</b> (Figure 11.4): "So long and thanks for all the fish". Three tokens are selected: "long" and "thanks" become [mask], "the" becomes the random word "apricot". The bidirectional encoder outputs z<sub>1</sub>..z<sub>8</sub>; for the three selected positions only, a matrix W<sub>V</sub> and softmax over the vocabulary give probabilities and the loss is -log y<sub>long</sub>, -log y<sub>thanks</sub>, -log y<sub>the</sub>. The other 5 words play <b>no role in the loss</b>.</p>
<div class="warn">⚠️ The loss includes tokens that were replaced by random words or left unchanged too. The label is always the original word.</div>` },

    { title: 'Pre-training task 2: Next Sentence Prediction', emoji: '📖', slides: [13,14],
      body: `
<p>Many tasks (question answering, <span class="term">natural language inference</span>) depend on how <b>two sentences relate</b>. Plain language modeling does not directly teach that. So BERT adds a second task: <span class="term">Next Sentence Prediction (NSP)</span>, a binary question: does sentence B actually follow sentence A?</p>
<p>The input format uses special tokens:</p>
<ul><li><code>[CLS]</code> at the very start, its final vector represents the whole input.</li><li><code>[SEP]</code> after each sentence to separate them.</li></ul>
<div class="example"><b>isNext</b>: [CLS] the man went to [MASK] store [SEP] he bought a gallon [MASK] milk [SEP]<br><b>NotNext</b>: [CLS] the man [MASK] to the store [SEP] penguin [MASK] are flight ##less birds [SEP]</div>
<p>Notice "flight ##less": WordPiece splits rare words into pieces; "##" means "continues the previous piece".</p>
<p><b>NSP training picture</b>: the tokens [CLS] Cancel my flight [SEP] And the hotel [SEP] each get a token embedding + segment embedding (s1 for sentence A, s2 for sentence B) + positional embedding (p1..p9). The encoder processes everything; only the vector z<sub>CLS</sub> is passed to W<sub>NSP</sub> and a softmax; the loss is -log y<sub>1</sub> (label "isNext").</p>
<div class="eli5"><b>🧸 ELI5:</b> Show two pages from a book. Are they neighbours, or did someone glue in a random page? [CLS] is the student's final answer sheet.</div>` },

    { title: 'The pre-training recipe', emoji: '🍳', slides: [15],
      body: `
<ul>
<li><b>Data</b>: BooksCorpus (800M words) + English Wikipedia (2,500M words).</li>
<li>To make each training example: sample two spans A and B from the corpus; combined length &le; <b>512 tokens</b>.</li>
<li>50% of the time B is the true next sentence after A; 50% it is a random sentence.</li>
<li>Loss = <b>mean masked-LM likelihood term + mean next-sentence-prediction likelihood term</b> (the two tasks are trained together).</li>
</ul>
<div class="example"><b>Numbers</b> 800M + 2,500M = 3,300M words (3.3 billion).</div>
<div class="eli5"><b>🧸 ELI5:</b> BERT reads a giant library and does puzzle homework (blanks + "are these neighbours?") on every page. Nobody needs to mark the homework: the answers are in the text itself.</div>` },

    { title: 'Transfer learning and fine-tuning', emoji: '🔄', slides: [16,17],
      body: `
<p><span class="term">Fine-tuning</span> is an instance of <span class="term">transfer learning</span>: learn general knowledge on a big source task (pre-training), then move that knowledge to a small target task.</p>
<p>The slide figure shows a circle of triangles (source task / domain) feeding Model A, a box labelled Knowledge, and then Model B trained on a circle of squares (target task / domain).</p>
<div class="eli5"><b>🧸 ELI5:</b> Someone who has learned to play piano finds the guitar easier. They transfer what they know about music instead of starting from zero.</div>
<p>Recipe: take pre-trained BERT, add a tiny task-specific layer, train on a small labeled dataset. You need far less labeled data than training from scratch.</p>` },

    { title: 'Fine-tuning 1: sequence classification', emoji: '🏷️', slides: [18,19],
      body: `
<p>Goal: label a whole sentence (positive/negative, spam/not spam, topic ...).</p>
<ol>
<li>Feed the text with [CLS] in front.</li>
<li>Take the final hidden state at the [CLS] position: C &isin; R<sup>H</sup>. It is the sentence summary.</li>
<li>Add one classification layer with weights W &isin; R<sup>K&times;H</sup> (K = number of labels) and apply softmax:</li>
</ol>
<div class="formula">P = softmax(C W<sup>T</sup>)</div>
<p>All parameters of BERT <b>and</b> W are fine-tuned jointly. Most hyperparameters stay as in pre-training, except the <b>batch size, learning rate and number of training epochs</b>.</p>
<div class="example"><b>Example</b> H=768, K=3 labels: W has 3&times;768 = 2,304 numbers (plus a bias, if used). Suppose C W<sup>T</sup> = (2.0, 0.5, -1.0): softmax gives (0.79, 0.18, 0.04).</div>
<div class="eli5"><b>🧸 ELI5:</b> [CLS] is the class president who listens to everybody in the room and then announces the group's opinion. The little classifier just reads the president's note.</div>` },

    { title: 'Fine-tuning 2: sequence labeling and WordPiece', emoji: '🪧', slides: [20,21],
      body: `
<p>For token tagging (NER, POS) feed the final vector z<sub>i</sub> of <b>each token</b> into a classification layer over the tagset and take the argmax. Slide figure: [CLS] Janet will back the bill gives NNP MD VB DT NN (part-of-speech tags) through a shared W<sub>K</sub> + softmax at each position.</p>
<p><b>Problem: WordPiece.</b> BERT splits words into sub-tokens, so there may be more tokens than words. Slide example:</p>
<table class="tbl">
<tr><td>Words</td><td>Mt.</td><td>Sanitas</td><td>is</td><td>in</td><td>Sunshine</td><td>Canyon</td><td>.</td></tr>
<tr><td>Tags</td><td>B-LOC</td><td>I-LOC</td><td>O</td><td>O</td><td>B-LOC</td><td>I-LOC</td><td>O</td></tr>
</table>
<table class="tbl">
<tr><td>Tokens</td><td>Mt</td><td>.</td><td>San</td><td>##itas</td><td>is</td><td>in</td><td>Sunshine</td><td>Canyon</td><td>.</td></tr>
<tr><td>Labels</td><td>B-LOC</td><td>X</td><td>I-LOC</td><td>X</td><td>O</td><td>O</td><td>B-LOC</td><td>I-LOC</td><td>O</td></tr>
</table>
<p>Rule: <b>predict the tag for the first sub-token of each word</b>; the other sub-tokens get the dummy label <b>X</b> and <b>no prediction is made</b> for X (ignored in loss and decoding).</p>
<div class="eli5"><b>🧸 ELI5:</b> A long word is cut into LEGO pieces. Only the first piece wears the name tag; the rest get a blank sticker (X).</div>` },

    { title: 'Fine-tuning 3: sentence-pair tasks', emoji: '👯', slides: [22,23],
      body: `
<p>Because BERT was pre-trained with two-sentence inputs, pair tasks are natural: <b>[CLS] sentence 1 [SEP] sentence 2 [SEP]</b>, then classify using the [CLS] vector with a Dense layer. The slide figure shows &lt;cls&gt;, Token<sub>1</sub>, Token<sub>2</sub> (text sequence 1), &lt;sep&gt;, Token<sub>3..5</sub> (text sequence 2), &lt;sep&gt; going into BERT; the output Rep<sub>&lt;cls&gt;</sub> goes into Dense, which outputs the label.</p>
<p>Two famous examples:</p>
<ul>
<li><span class="term">Paraphrase detection</span>: do the two sentences mean the same? (yes/no)</li>
<li><span class="term">Natural Language Inference (NLI)</span>: does B follow from A? Three labels:</li>
</ul>
<table class="tbl">
<tr><th>Label</th><th>Sentence a</th><th>Sentence b</th></tr>
<tr><td>Neutral</td><td>Jon walked back to the town to the smithy.</td><td>Jon traveled back to his hometown.</td></tr>
<tr><td>Contradicts</td><td>Tourist Information offices can be very helpful.</td><td>Tourist Information offices are never of any help.</td></tr>
<tr><td>Entails</td><td>I'm confused.</td><td>Not all of it is very clear to me.</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> Two friends say sentences. Do they agree (entails), disagree (contradicts), or are they just talking about different things (neutral)?</div>` },

    { title: 'Tools: HuggingFace', emoji: '🤗', slides: [24],
      body: `
<p>You do not have to build BERT yourself. The <b>HuggingFace transformers</b> library (github.com/huggingface/transformers) gives pre-trained models and tokenizers, and the free NLP course (huggingface.co/learn/nlp-course) explains how to use them.</p>
<div class="eli5"><b>🧸 ELI5:</b> A giant toy-shop of pre-built Transformer models: download one, add your small layer, fine-tune.</div>
<div class="tip">💡 Typical flow: tokenizer turns text into token ids (adds [CLS]/[SEP]), model returns hidden vectors, a small head turns them into labels.</div>` }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'Fine-tuning and Masked Language Models. Pham Quang Nhat Minh.', explain: 'Title slide. Today: BERT, how it is pre-trained and how to fine-tune it.' },
    { slides: [2, 4, 9, 16], title: 'Outline (repeated)', says: 'Outline: Research context; Bidirectional Transformers Encoder (BERT); Training Bidirectional Encoders; Fine-tuning language models. (Shown again with the next topic highlighted.)',
      explain: 'The same agenda repeated as a progress marker. Four parts: motivation, architecture, pre-training, fine-tuning.' },
    { slides: [3], title: 'Limitation of left-to-right Transformers', says: 'Left-to-right architecture restricts the power of pre-trained representations. In some tasks, such as named entity recognition, we want to use information of both left and right contexts.',
      explain: 'GPT-style models cannot use the words on the right. For NER you want both sides. This motivates BERT.' },
    { slides: [5], title: 'The architecture of bidirectional models', says: 'BERT\'s model architecture is a multi-layer bidirectional Transformer encoder. The Transformer encoder uses the same self-attention mechanism as causal models, but does not mask the future.',
      visual: 'A stack of three boxes labelled Encoder block, one above another, with the Input sequence at the bottom.',
      explain: 'Same block repeated L times. No mask means every word can attend to every other word.' },
    { slides: [6], title: 'Self-Attention', says: 'Use matrices W^Q, W^K and W^V to project input x_i into query, key, value vectors: q_i = W^Q x_i, k_i = W^K x_i, v_i = W^V x_i. Output y_i = sum_j=1..n alpha_ij v_j. alpha_ij = exp(score_ij) / sum_k=1..n exp(score_ik); score_ij = q_i . k_j / sqrt(d_k).',
      explain: 'Make q, k, v; compare q with every key; softmax; take weighted sum of values. The sums run over all n words (bidirectional).',
      tip: 'The only difference from GPT: j goes over ALL words, not just j <= i.' },
    { slides: [7], title: 'Transformer Block', says: 'Figure 11.3: A transformer block showing all the layers.',
      visual: 'A green dashed box "Transformer Block". From bottom: inputs x1..xn, MultiHead Attention (pink), residual connection arrow + plus circle, Layer Normalize (yellow), Feedforward (purple with small funnels), second residual + plus, second Layer Normalize, outputs h1..hn on top.',
      explain: 'Recap of the block from lecture 7: two sub-layers, each followed by add-and-normalize. BERT stacks L of these.' },
    { slides: [8], title: 'Model Architecture (sizes)', says: 'Two models: BERT_BASE: L=12, H=768, A=12, total parameters = 110M. (L: number of layers/Transformer blocks, H: hidden size, A: number of self-attention heads.) BERT_LARGE: L=24, H=1024, A=16, total parameters = 340M.',
      explain: 'BASE is 12 floors of width 768 with 12 heads; LARGE doubles the layers and widens everything: 3 times the parameters.' },
    { slides: [10], title: 'Two pre-training tasks', says: 'Task 1: Masked Language Models. Instead of predicting next words as in causal transformers ("Please turn your homework ___ .") predict a missing item given the rest of the sentence ("Please turn ___ homework in ."). Task 2: Next Sentence Prediction (details later).',
      explain: 'Causal LM guesses the end; masked LM guesses a hole in the middle using both sides.' },
    { slides: [11], title: 'Task 1: Masked Language Model (MLM)', says: '15% of the words are masked at random and the task is to predict the masked words based on left and right context. Not all tokens were masked in the same way (example "My dog is hairy"): 80% replaced by [MASK]: "My dog is [MASK]"; 10% replaced by a random token: "My dog is apple"; 10% left intact: "My dog is hairy".',
      explain: 'Pick 15% of tokens. Of those: 80/10/10. On 100 tokens: about 15 chosen, about 12 become [MASK], about 1.5 random, about 1.5 untouched.',
      tip: 'The 80/10/10 split applies to the chosen 15%, not to all tokens.' },
    { slides: [12], title: 'MLM Training', says: 'Figure 11.4: Masked language model training. Three of the input tokens are selected; two are masked and the third is replaced with an unrelated word. The probabilities assigned by the model to these three items are used as the training loss. The other 5 words do not play a role in training loss.',
      visual: 'Bottom: tokens with positional embeddings p1..p8: "So [mask] and [mask] for all apricot fish" (top line, input) over "So long and thanks for all the fish" (original). A big Bidirectional Transformer Encoder outputs z1..z8. From z2, z4 and z7 a W_V box leads to a softmax over the vocabulary and red CE Loss boxes -log y_long, -log y_thanks, -log y_the. Words long, thanks, the are the targets above.',
      explain: 'Only the three selected positions produce a loss. The label is the original word even if the input shows apricot.' },
    { slides: [13], title: 'Task 2: Next Sentence Prediction (NSP)', says: 'Motivation: many downstream tasks (question answering, NLI) are based on understanding the relationship between two sentences; language modeling does not directly capture that. Binarized next sentence prediction. Input = [CLS] the man went to [MASK] store [SEP] he bought a gallon [MASK] milk [SEP], Label = isNext. Input = [CLS] the man [MASK] to the store [SEP] penguin [MASK] are flight ##less birds [SEP], Label = NotNext.',
      explain: 'Two sentences glued with [SEP]. If B follows A the label is isNext, else NotNext. ##less is a WordPiece suffix. Both examples also contain MLM masks since both tasks are trained together.' },
    { slides: [14], title: 'NSP Training', says: 'Figure: NSP training with [CLS] Cancel my flight [SEP] And the hotel [SEP].',
      visual: 'Bottom: nine tokens [CLS] Cancel my flight [SEP] And the hotel [SEP], each as a stack of three small embedding bars: token + segment (s1 for the first sentence, s2 for the second) + position (p1..p9). A wide Bidirectional Transformer Encoder. From the [CLS] output z_CLS an arrow goes to W_NSP, then Softmax, then red CE Loss -log y1 with the label 1 (isNext).',
      explain: 'The [CLS] output vector alone makes the isNext/NotNext decision. Segment embeddings tell the model which sentence each token belongs to.' },
    { slides: [15], title: 'Pre-training procedure', says: 'Training data: BooksCorpus (800M words) + English Wikipedia (2,500M words). To generate each training input sequence, sample two spans of text (A and B) from the corpus; combined length <= 512 tokens; 50% B is the actual next sentence, 50% a random sentence. Training loss is the sum of the mean masked LM likelihood and the mean next sentence prediction likelihood.',
      explain: 'Huge unlabeled data, 512-token limit, balanced NSP examples, and the two losses are added.' },
    { slides: [17], title: 'Transfer Learning', says: 'Fine-tuning is an instance of transfer learning. (Image source: ruder.io)',
      visual: 'Left circle with three triangles, labelled Source task/domain, feeding Model A; right circle with three squares labelled Target task/domain feeding Model B; a box Knowledge connects Model A to Model B with arrows.',
      explain: 'Knowledge learned in Model A is passed to Model B, which works on a different but related task.' },
    { slides: [18], title: 'Sequence Classification', says: 'Obtain the representation of the input sequence from the final hidden state at the position of the special token [CLS], C in R^H. Add a classification layer and use softmax to calculate label probabilities. Parameters W in R^(K x H). P = softmax(C W^T).',
      explain: 'C is a vector of H numbers. W maps it to K label scores; softmax makes probabilities. Example K=2 sentiment: P=(0.9, 0.1).' },
    { slides: [19], title: 'Sequence Classification (2)', says: 'All of the parameters of BERT and W are fine-tuned jointly. Most model hyperparameters are the same as in pre-training, except the batch size, learning rate and number of training epochs.',
      explain: 'The whole network is updated, not only the new layer. Usually a small learning rate and few epochs.' },
    { slides: [20], title: 'Sequence Labeling', says: 'Token tagging task (e.g., Named Entity Recognition). Feed the final hidden representation z_i for each token i into a classification layer for the tagset.',
      visual: 'Bottom: embedding layer for [CLS] Janet will back the bill. A big Bidirectional Transformer Encoder. Above each token a vector z_i passes through W_K, then softmax, then argmax giving NNP MD VB DT NN.',
      explain: 'The same classifier is applied to every position, giving one tag per token. (This figure is part-of-speech tagging; NER works identically.)' },
    { slides: [21], title: 'Sequence Labeling: Decoding', says: 'Mt. Sanitas is in Sunshine Canyon . with B-LOC I-LOC O O B-LOC I-LOC O; after WordPiece: Mt . San ##itas is in Sunshine Canyon . with B-LOC X I-LOC X O O B-LOC I-LOC O. To make the task compatible with WordPiece: predict the tag for the first sub-token of a word; no prediction is made for X.',
      visual: 'Two rows of words with tags beneath. First row: original words with tags. Second row: the WordPiece version, in which "Mt." became "Mt" and ".", and "Sanitas" became "San" and "##itas". The extra pieces carry the label X.',
      explain: 'The first piece keeps the word\'s tag; extra pieces get X. At decoding time we read the tag of the first piece only. (On the slide the second token "." is a split-off piece of "Mt." so it also gets X.)' },
    { slides: [22], title: 'Pair-wise Sequence Classification (1)', says: 'Paraphrase detection. Natural Language Inference. Neutral: a: Jon walked back to the town to the smithy. b: Jon traveled back to his hometown. Contradicts: a: Tourist Information offices can be very helpful. b: Tourist Information offices are never of any help. Entails: a: I\'m confused. b: Not all of it is very clear to me.',
      explain: 'Neutral: unrelated or not decidable. Contradicts: cannot both be true. Entails: b follows from a.' },
    { slides: [23], title: 'Pair-wise Sequence Classification (2)', says: 'Diagram (image source d2l).',
      visual: 'Bottom row: <cls>, Token1, Token2, <sep>, Token3, Token4, Token5, <sep>. Under Token1-2 a dashed bracket "Text sequence 1", under Token3-5 a dashed bracket "Text sequence 2". All go into one big BERT box. Outputs Rep<cls>, Rep1 ... Rep<sep>. Only Rep<cls> goes into a blue Dense box which gives the Label.',
      explain: 'Sentence pair goes in as one sequence; the [CLS] representation is classified into paraphrase / entails / contradicts / neutral.' },
    { slides: [24], title: 'Implementation of Transformers', says: 'github.com/huggingface/transformers and huggingface.co/learn/nlp-course/chapter1.', explain: 'Links to the HuggingFace library and free course. Use them for practice.' }
  ],

  flashcards: [
    { front: 'Why is BERT bidirectional?', back: 'It uses an encoder whose self-attention is not masked, so each word sees left and right context.' },
    { front: 'BERT-base sizes', back: 'L=12, H=768, A=12, 110M parameters.' },
    { front: 'BERT-large sizes', back: 'L=24, H=1024, A=16, 340M parameters.' },
    { front: 'L, H, A mean?', back: 'Layers (Transformer blocks), hidden size, number of attention heads.' },
    { front: 'MLM masking rate', back: '15% of tokens are selected for prediction.' },
    { front: 'The 80/10/10 rule', back: 'Of selected tokens: 80% become [MASK], 10% a random token, 10% unchanged.' },
    { front: 'Why random/unchanged tokens?', back: 'No [MASK] appears at fine-tuning; forces good representations for every token.' },
    { front: 'NSP task', back: 'Binary: is sentence B the real next sentence after A (isNext) or random (NotNext)?' },
    { front: '[CLS] and [SEP]', back: '[CLS] at the start whose output represents the sequence; [SEP] separates/ends sentences.' },
    { front: 'Pre-training data', back: 'BooksCorpus (800M words) + English Wikipedia (2,500M words); sequences up to 512 tokens.' },
    { front: 'BERT training loss', back: 'Sum of mean MLM likelihood loss and mean NSP likelihood loss.' },
    { front: 'Transfer learning', back: 'Reuse knowledge from a source task (pre-training) for a target task (fine-tuning).' },
    { front: 'Sequence classification with BERT', back: 'P = softmax(C W^T) where C is the [CLS] final hidden state, W is K x H.' },
    { front: 'What changes between pre-training and fine-tuning?', back: 'Mostly batch size, learning rate and number of epochs; all parameters are tuned jointly.' },
    { front: 'WordPiece in sequence labeling', back: 'Predict the tag on the first sub-token; other sub-tokens get X and are ignored.' },
    { front: 'NLI labels', back: 'Neutral, contradicts, entails.' }
  ],

  mcq: [
    { q: 'Why can a left-to-right model be a poor choice for NER?', options: ['It is too slow', 'It cannot use right context', 'It has no softmax', 'It needs labels'], answer: 1, why: 'NER often needs both sides of a word.' },
    { q: 'What is the difference between BERT\'s self-attention and GPT\'s?', options: ['BERT does not mask the future', 'BERT has no queries', 'GPT has no keys', 'BERT is smaller'], answer: 0, why: 'BERT is an encoder: every token attends to all tokens.' },
    { q: 'BERT-large has how many layers and parameters?', options: ['12 layers, 110M', '24 layers, 340M', '24 layers, 110M', '16 layers, 340M'], answer: 1, why: 'LARGE: L=24, H=1024, A=16, 340M.' },
    { q: 'In BERT-base the hidden size H is...', options: ['512', '768', '1024', '12'], answer: 1, why: 'BASE: H=768.' },
    { q: 'In a 200-token text, about how many tokens are selected by MLM?', options: ['15', '30', '60', '160'], answer: 1, why: '15% of 200 = 30.' },
    { q: 'Of 1,000 selected tokens, about how many are replaced by [MASK]?', options: ['100', '150', '800', '850'], answer: 2, why: '80% of the selected tokens.' },
    { q: 'What is the purpose of leaving 10% of selected tokens unchanged?', options: ['To save time', 'So the model cannot rely on [MASK] and must represent every token well', 'To increase NSP accuracy', 'To shorten sequences'], answer: 1, why: 'At fine-tuning there is no [MASK]; the model must not trust any token blindly.' },
    { q: 'In MLM, which positions contribute to the loss?', options: ['All positions', 'Only the selected 15%', 'Only [MASK] tokens', 'Only [CLS]'], answer: 1, why: 'Selected tokens, including the random/unchanged ones.' },
    { q: 'NSP training examples: what fraction have B as the true next sentence?', options: ['10%', '25%', '50%', '100%'], answer: 2, why: '50% real, 50% random.' },
    { q: 'Which output vector is used for NSP and for sentence classification?', options: ['The last token', 'The [SEP] vector', 'The [CLS] vector', 'The average of all'], answer: 2, why: 'The final hidden state at [CLS].' },
    { q: 'H=768 and K=4 labels. How many entries in W for classification?', options: ['768', '3,072', '4', '12,288'], answer: 1, why: '4 x 768 = 3,072.' },
    { q: 'For the words "Sanitas is" tokenized "San ##itas is" with tag I-LOC then O, which labels are used?', options: ['I-LOC I-LOC O', 'I-LOC X O', 'X I-LOC O', 'O O O'], answer: 1, why: 'First sub-token gets the tag, the rest X.' },
    { q: 'Premise "I\'m confused." Hypothesis "Not all of it is very clear to me." The NLI label is...', options: ['Neutral', 'Contradicts', 'Entails', 'Not a pair'], answer: 2, why: 'If you are confused, then not all is clear: entails.' },
    { q: 'Which sizes of pre-training text did BERT use in total (words)?', options: ['800M', '2,500M', '3,300M', '110M'], answer: 2, why: '800M + 2,500M = 3,300M.' },
    { q: 'What is fine-tuning an instance of?', options: ['Transfer learning', 'Reinforcement learning', 'Clustering', 'Beam search'], answer: 0, why: 'Source task knowledge is transferred to the target task.' },
    { q: 'Which hyperparameters most often change from pre-training to fine-tuning?', options: ['Number of layers', 'Hidden size', 'Batch size, learning rate, epochs', 'Vocabulary'], answer: 2, why: 'The architecture stays the same.' }
  ],

  quiz: [
    { type: 'tf', q: 'BERT is trained to predict the next word from left context only.', answer: false, why: 'It is trained with masked language modeling and NSP.' },
    { type: 'tf', q: 'In MLM, 10% of the selected tokens are replaced by a random token.', answer: true, why: 'Example: "My dog is apple".' },
    { type: 'tf', q: 'During sequence classification only the new layer W is fine-tuned.', answer: false, why: 'All BERT parameters and W are tuned jointly.' },
    { type: 'tf', q: 'WordPiece sub-tokens after the first one get the label X and no prediction is made.', answer: true, why: 'Only the first sub-token of a word is predicted.' },
    { type: 'tf', q: 'BERT input sequences can be up to 512 tokens long.', answer: true, why: 'Combined length of A and B is at most 512.' },
    { type: 'fill', q: 'The special token at the start of a BERT input is ___ .', answers: ['[cls]', 'cls'], why: 'Its final vector represents the whole sequence.' },
    { type: 'fill', q: 'MLM selects ___ percent of the tokens.', answers: ['15', '15%', 'fifteen'], why: 'The 15% rule.' },
    { type: 'fill', q: 'The two NLI labels besides neutral are entails and ___ .', answers: ['contradicts', 'contradiction'], why: 'Neutral, contradicts, entails.' },
    { type: 'fill', q: 'BERT-base has ___ M parameters.', answers: ['110'], why: 'BERT-large has 340M.' },
    { type: 'match', q: 'Match the BERT piece with its role', pairs: [['[CLS]', 'summary vector of the input'], ['[SEP]', 'separates sentences'], ['[MASK]', 'hides a token to be predicted'], ['##itas', 'WordPiece continuation sub-token'], ['X', 'label for non-first sub-tokens']] },
    { type: 'match', q: 'Match the NLI label with a description', pairs: [['Entails', 'b follows from a'], ['Contradicts', 'a and b cannot both be true'], ['Neutral', 'b is neither implied nor denied']] },
    { type: 'order', q: 'Order the 80/10/10 decision for a selected token', items: ['Select 15% of tokens', 'Draw a random number', 'If below 0.8 use [MASK]', 'Else if below 0.9 use a random word', 'Otherwise keep the original'] },
    { type: 'order', q: 'Put the BERT life-cycle in order', items: ['Collect unlabeled text', 'Pre-train with MLM + NSP', 'Add a small task layer', 'Fine-tune on labeled data', 'Predict on new inputs'] }
  ],

  code: [
    { id: 'bert-input', title: 'Build a BERT input', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>bert_input(a, b)</code> where a and b are lists of tokens. Return the token list: <code>[CLS]</code> + a + <code>[SEP]</code> + b + <code>[SEP]</code>.</p>
<p>Example: a=['the','man'], b=['he','left'] gives ['[CLS]','the','man','[SEP]','he','left','[SEP]'].</p>`,
      starter: `def bert_input(a, b):
    # TODO
    return []
`,
      solution: `def bert_input(a, b):
    return ['[CLS]'] + a + ['[SEP]'] + b + ['[SEP]']
`,
      tests: `r = bert_input(['the','man'], ['he','left'])
assert r == ['[CLS]','the','man','[SEP]','he','left','[SEP]'], 'got %r' % (r,)
assert bert_input([], ['x']) == ['[CLS]','[SEP]','x','[SEP]'], 'empty A wrong'
`,
      hints: ['Lists can be added with +.', "['[CLS]'] + a + ['[SEP]'] + ..."] },

    { id: 'segment-ids', title: 'Segment ids', level: 'easy', kind: 'implement',
      prompt: `<p>BERT adds a segment embedding: tokens of sentence A (including [CLS] and the first [SEP]) get segment 0, tokens of B (and the last [SEP]) get 1. Write <code>segment_ids(a, b)</code> returning a list of 0/1 with the same length as the input from the previous exercise.</p>
<p>Example: a=['hi'], b=['yo','you'] gives [0,0,0,1,1,1] (tokens: [CLS] hi [SEP] yo you [SEP]).</p>`,
      starter: `def segment_ids(a, b):
    # TODO
    return []
`,
      solution: `def segment_ids(a, b):
    return [0] * (len(a) + 2) + [1] * (len(b) + 1)
`,
      tests: `assert segment_ids(['hi'], ['yo','you']) == [0,0,0,1,1,1], 'got %r' % (segment_ids(['hi'], ['yo','you']),)
assert segment_ids([], ['x']) == [0,0,1,1], 'empty A: expected [0,0,1,1]'
`,
      hints: ['A part has len(a)+2 tokens ([CLS] and [SEP]).', 'B part has len(b)+1 tokens.'] },

    { id: 'mlm-decide', title: 'The 80/10/10 decision', level: 'medium', kind: 'fill',
      prompt: `<p>For a token that was <b>selected</b> for MLM, write <code>corrupt(token, r, random_word)</code>: given a random number r in [0,1), return <code>'[MASK]'</code> if r &lt; 0.8, <code>random_word</code> if r &lt; 0.9, otherwise the original token.</p>`,
      starter: `def corrupt(token, r, random_word):
    if r < 0.8:
        return ___
    elif r < 0.9:
        return random_word
    return token
`,
      solution: `def corrupt(token, r, random_word):
    if r < 0.8:
        return '[MASK]'
    elif r < 0.9:
        return random_word
    return token
`,
      tests: `assert corrupt('hairy', 0.0, 'apple') == '[MASK]', 'r=0.0 should give [MASK]'
assert corrupt('hairy', 0.79, 'apple') == '[MASK]', 'r=0.79 should give [MASK]'
assert corrupt('hairy', 0.85, 'apple') == 'apple', 'r=0.85 should give the random word'
assert corrupt('hairy', 0.95, 'apple') == 'hairy', 'r=0.95 should keep the token'
`,
      hints: ['The first branch returns the string [MASK].', "return '[MASK]'"] },

    { id: 'mlm-mask', title: 'Mask a sentence (seeded)', level: 'hard', kind: 'implement',
      prompt: `<p>Write <code>mask_tokens(tokens, vocab, seed)</code>. Use <code>rng = random.Random(seed)</code>. For every token, in order: draw <code>rng.random() &lt; 0.15</code> to decide if it is selected. If selected, draw another <code>r = rng.random()</code> and apply 80/10/10 (below 0.8 [MASK]; below 0.9 <code>rng.choice(vocab)</code>; else keep). Return a pair <code>(new_tokens, labels)</code> where labels[i] is the original token if i was selected, otherwise None.</p>
<p>Tests check the statistics over many tokens and that unselected tokens are unchanged.</p>`,
      starter: `import random
def mask_tokens(tokens, vocab, seed):
    rng = random.Random(seed)
    new, labels = [], []
    for t in tokens:
        # TODO
        new.append(t)
        labels.append(None)
    return new, labels
`,
      solution: `import random
def mask_tokens(tokens, vocab, seed):
    rng = random.Random(seed)
    new, labels = [], []
    for t in tokens:
        if rng.random() < 0.15:
            labels.append(t)
            r = rng.random()
            if r < 0.8:
                new.append('[MASK]')
            elif r < 0.9:
                new.append(rng.choice(vocab))
            else:
                new.append(t)
        else:
            labels.append(None)
            new.append(t)
    return new, labels
`,
      tests: `toks = ['w%d' % i for i in range(20000)]
vocab = ['apple','pear','plum']
new, labels = mask_tokens(toks, vocab, 0)
assert len(new) == len(toks) and len(labels) == len(toks), 'lengths must match'
sel = [i for i, l in enumerate(labels) if l is not None]
frac = len(sel) / len(toks)
assert 0.14 < frac < 0.16, 'about 15%% should be selected, got %.3f' % frac
assert all(labels[i] == toks[i] for i in sel), 'labels must be the original tokens'
assert all(new[i] == toks[i] for i, l in enumerate(labels) if l is None), 'unselected tokens must not change'
m = sum(new[i] == '[MASK]' for i in sel) / len(sel)
assert 0.77 < m < 0.83, 'about 80%% of selected should be [MASK], got %.3f' % m
rnd = sum(new[i] in vocab for i in sel) / len(sel)
assert 0.07 < rnd < 0.13, 'about 10%% should be random, got %.3f' % rnd
a1 = mask_tokens(toks[:50], vocab, 7); a2 = mask_tokens(toks[:50], vocab, 7)
assert a1 == a2, 'same seed must give same result'
`,
      hints: ['One rng.random() decides selection; a second decides the type.', 'Always store the original token in labels when selected.'] },

    { id: 'cls-softmax', title: 'Classify from [CLS]', level: 'medium', kind: 'implement',
      prompt: `<p>Implement <code>classify(C, W)</code> with <b>P = softmax(C W^T)</b>. C is a vector of length H (numpy), W is a K x H matrix. Return the probabilities (numpy array of length K).</p>
<p>Example: C=[1,0], W=[[2,0],[0,0],[-1,0]] gives logits (2,0,-1) and probabilities about (0.844, 0.114, 0.042).</p>`,
      starter: `import numpy as np
def classify(C, W):
    # TODO
    return None
`,
      solution: `import numpy as np
def classify(C, W):
    z = np.array(C, dtype=float) @ np.array(W, dtype=float).T
    e = np.exp(z - z.max())
    return e / e.sum()
`,
      tests: `p = classify([1,0], [[2,0],[0,0],[-1,0]])
assert np.allclose(p, [0.844,0.114,0.042], atol=1e-3), 'expected about (0.844,0.114,0.042), got %r' % (p,)
assert abs(p.sum()-1) < 1e-9, 'must sum to 1'
`,
      hints: ['Logits = C @ W.T gives K numbers.', 'Then softmax.'] },

    { id: 'wordpiece-align', title: 'Align labels to WordPiece', level: 'hard', kind: 'implement',
      prompt: `<p>Words are split into sub-tokens. Write <code>align_labels(words, pieces_per_word, labels)</code> that returns a flat list of labels for the sub-tokens: the word's tag for its <b>first</b> sub-token and <code>'X'</code> for the rest. <code>pieces_per_word[i]</code> is the number of sub-tokens of word i.</p>
<p>Example: words=['Mt.','Sanitas','is'], pieces=[2,2,1], labels=['B-LOC','I-LOC','O'] gives ['B-LOC','X','I-LOC','X','O'].</p>`,
      starter: `def align_labels(words, pieces_per_word, labels):
    out = []
    # TODO
    return out
`,
      solution: `def align_labels(words, pieces_per_word, labels):
    out = []
    for lab, n in zip(labels, pieces_per_word):
        out.append(lab)
        out.extend(['X'] * (n - 1))
    return out
`,
      tests: `r = align_labels(['Mt.','Sanitas','is'], [2,2,1], ['B-LOC','I-LOC','O'])
assert r == ['B-LOC','X','I-LOC','X','O'], 'got %r' % (r,)
r = align_labels(['a','b'], [3,1], ['O','O'])
assert r == ['O','X','X','O'], 'got %r' % (r,)
`,
      hints: ['For each word: append its label, then n-1 copies of X.', "out.extend(['X'] * (n-1))"] },

    { id: 'decode-first', title: 'Decode predictions from first sub-tokens', level: 'medium', kind: 'implement',
      prompt: `<p>The model outputs a tag for every sub-token. Write <code>word_tags(tokens, preds)</code> that keeps only the predictions of the <b>first</b> sub-token of each word. A token starting with <code>##</code> continues the previous word and is ignored.</p>
<p>Example: tokens ['San','##itas','is'], preds ['I-LOC','X','O'] gives ['I-LOC','O'].</p>`,
      starter: `def word_tags(tokens, preds):
    # TODO
    return []
`,
      solution: `def word_tags(tokens, preds):
    return [p for t, p in zip(tokens, preds) if not t.startswith('##')]
`,
      tests: `r = word_tags(['San','##itas','is'], ['I-LOC','X','O'])
assert r == ['I-LOC','O'], 'got %r' % (r,)
r = word_tags(['play','##ing','foot','##ball','now'], ['O','O','O','X','O'])
assert r == ['O','O','O'], 'got %r' % (r,)
`,
      hints: ['Skip tokens that start with ##.', 'Use a list comprehension with zip.'] },

    { id: 'bert-params', title: 'Estimate BERT parameters', level: 'medium', kind: 'implement',
      prompt: `<p>Rule of thumb: each Transformer layer has about 12 x H^2 parameters, and the word embeddings add vocab x H. Write <code>approx_params(L, H, vocab=30522)</code> returning <code>12*L*H*H + vocab*H</code> (an integer).</p>
<p>BERT-base (12, 768) should be about 108 million; BERT-large (24, 1024) about 333 million. Both are close to the quoted 110M and 340M.</p>`,
      starter: `def approx_params(L, H, vocab=30522):
    # TODO
    return 0
`,
      solution: `def approx_params(L, H, vocab=30522):
    return 12 * L * H * H + vocab * H
`,
      tests: `b = approx_params(12, 768)
assert 107e6 < b < 110e6, 'BERT-base should be about 108M, got %r' % b
l = approx_params(24, 1024)
assert 330e6 < l < 340e6, 'BERT-large should be about 333M, got %r' % l
assert approx_params(1, 10, vocab=0) == 1200, 'tiny case: 12*1*10*10 = 1200'
`,
      hints: ['12 * L * H * H for the layers.', 'Add vocab * H for the embeddings.'] },

    { id: 'mlm-count', title: 'How many tokens get selected?', level: 'easy', kind: 'predict',
      prompt: `<p>A 512-token input is masked with the 15% rule, and we expect 80% of the selected tokens to become [MASK]. Compute the expected number of selected tokens (round to the nearest integer), then the expected number that are replaced by [MASK] (round too). Set <code>answer = (selected, masked)</code>.</p>`,
      starter: `n = 512
selected = round(n * 0.15)
masked = round(selected * 0.8)
answer = (0, 0)
`,
      solution: `n = 512
selected = round(n * 0.15)
masked = round(selected * 0.8)
answer = (selected, masked)
`,
      tests: `assert answer == (77, 62), 'expected (77, 62) but got %r' % (answer,)
`,
      hints: ['512 x 0.15 = 76.8, rounded to 77.', '77 x 0.8 = 61.6, which rounds to 62.'] }
  ]
});
