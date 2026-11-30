window.LESSONS.push({
  id: 'neuralnets',
  num: '5',
  deck: '5',
  slideCount: 47,
  title: 'Introduction to Neural Networks',
  emoji: '🧠',
  color: 'lavender',
  minutes: 45,
  summary: 'Build a tiny artificial brain cell, stack them into layers, and learn how backpropagation teaches the whole network.',
  objectives: [
    'After this lesson you can compute the output of a neural unit (weighted sum + activation) by hand.',
    'You can write and compare sigmoid, tanh and ReLU, and explain why we need non-linearity.',
    'You can explain why XOR needs a hidden layer and verify the 2-layer ReLU solution.',
    'You can use matrix notation and check the dimensions of a feed-forward network with softmax output.',
    'You can compute cross-entropy loss and run backward differentiation on a small computation graph.'
  ],

  sections: [
    {
      title: 'The neural unit: a tiny decision maker', emoji: '🔬', widget: 'neuron', slides: [4, 5, 8],
      body: `
<p>A neural network is built from one simple brick: the <span class="term">neural unit</span>. It takes several numbers in, mixes them, and gives one number out.</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine a judge at a baking contest. Each cake gets scores for taste, looks and smell. The judge cares more about taste than looks, so she multiplies each score by how much she cares (the <i>weight</i>), adds a personal mood (the <i>bias</i>), and then squashes the total into a final verdict. That judge is a neural unit.</div>
<p>A unit has three ingredients:</p>
<ul>
<li>a <b>weight vector</b> <code>w = w1 ... wn</code> (how much we care about each input),</li>
<li>a <b>bias</b> <code>b</code> (a single number, a built-in nudge),</li>
<li>an <b>activation function</b> <code>f</code> (a non-linear squashing step).</li>
</ul>
<div class="formula">z = &sum;<sub>i</sub> w<sub>i</sub> x<sub>i</sub> + b = w &middot; x + b &nbsp;&nbsp;&nbsp; y = a = f(z)</div>
<p><code>z</code> is the weighted sum; <code>a</code> (or <code>y</code>) is the output after the activation.</p>
<div class="example"><b>The lecturer's example.</b> w = [0.2, 0.3, 0.9], b = 0.5, x = [0.5, 0.6, 0.1], sigmoid activation.<br>
z = 0.5&middot;0.2 + 0.6&middot;0.3 + 0.1&middot;0.9 + 0.5 = 0.1 + 0.18 + 0.09 + 0.5 = <b>0.87</b><br>
y = &sigma;(0.87) = 1 / (1 + e<sup>-0.87</sup>) = 1 / 1.419 &approx; <b>0.70</b></div>
<div class="tip">💡 Try the widget below: move the weights and the bias and watch the output change.</div>`
    },
    {
      title: 'Activation functions: sigmoid, tanh, ReLU', emoji: '🎛️', slides: [6, 7],
      body: `
<p>If we only did <code>w &middot; x + b</code> the unit would be a plain linear function, and stacking linear functions just gives another linear function. The <span class="term">non-linear activation</span> is what gives networks their power.</p>
<div class="eli5"><b>🧸 ELI5:</b> A dimmer switch lets light go smoothly from dark to bright (sigmoid). A bouncer at a club lets nobody in below a certain level, but lets everyone in above it, proportionally (ReLU).</div>
<table class="tbl">
<tr><th>Function</th><th>Formula</th><th>Range</th><th>Notes</th></tr>
<tr><td>Sigmoid</td><td>&sigma;(z) = 1 / (1 + e<sup>-z</sup>)</td><td>(0, 1)</td><td>reads like a probability; used at the output for binary tasks</td></tr>
<tr><td>Tanh</td><td>(e<sup>z</sup> - e<sup>-z</sup>) / (e<sup>z</sup> + e<sup>-z</sup>)</td><td>(-1, 1)</td><td>similar to sigmoid, centred at 0, almost always better inside the network</td></tr>
<tr><td>ReLU</td><td>max(z, 0)</td><td>[0, &infin;)</td><td>super simple, cheap, the usual default for hidden layers</td></tr>
<tr><td>PReLU, ...</td><td>variants of ReLU</td><td></td><td>mentioned as "many more exist"</td></tr>
</table>
<p>In the slide plots: tanh is an S-curve from -1 to 1 passing through 0; ReLU is flat zero for negative inputs and then the line y = x.</p>
<div class="warn">⚠️ Sigmoid and tanh flatten out at both ends, so their slopes become tiny there. Remember this later when we talk about gradients (and vanishing gradients in the sequence lesson).</div>`
    },
    {
      title: 'The XOR problem', emoji: '❌', slides: [13, 14, 15],
      body: `
<p>Take two binary inputs. <b>AND</b> is 1 only if both are 1. <b>OR</b> is 1 if at least one is 1. <b>XOR</b> ("exclusive or") is 1 if <i>exactly one</i> is 1.</p>
<table class="tbl">
<tr><th>x1</th><th>x2</th><th>AND</th><th>OR</th><th>XOR</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td></tr>
</table>
<p>A single perceptron outputs 1 if <code>w &middot; x + b &gt; 0</code>, else 0. With weights (1, 1) and bias <b>-1</b> it computes AND; with weights (1, 1) and bias <b>0</b> it computes OR.</p>
<div class="eli5"><b>🧸 ELI5:</b> Draw the four inputs as dots on paper. A perceptron can only draw <i>one straight line</i> to separate the "1" dots from the "0" dots. For AND and OR one line works. For XOR the 1-dots sit on opposite corners, and no single line can split them.</div>
<p>So <b>a perceptron cannot compute XOR</b>. The fix: neural networks with a hidden layer.</p>`
    },
    {
      title: 'Solving XOR with a 2-layer ReLU network', emoji: '🧩', slides: [16, 17],
      body: `
<p>The slide gives a network with two hidden ReLU units h1, h2 and one output y1.</p>
<ul>
<li>h1 = ReLU(1&middot;x1 + 1&middot;x2 + 0)</li>
<li>h2 = ReLU(1&middot;x1 + 1&middot;x2 - 1)</li>
<li>y1 = 1&middot;h1 + (-2)&middot;h2 + 0</li>
</ul>
<table class="tbl">
<tr><th>x1</th><th>x2</th><th>h1</th><th>h2</th><th>y1</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
<tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
<tr><td>1</td><td>1</td><td>2</td><td>1</td><td>0</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> The hidden layer <i>re-draws the dots</i> on a new sheet of paper. Now the dots (0,1) and (1,0) both land on (1, 0), (0,0) stays, and (1,1) moves to (2, 1). On this new sheet a single line <i>can</i> separate the classes. The output unit draws that line.</div>
<p>Check (1,1): h1 = 1+1 = 2; h2 = max(0, 1+1-1) = 1; y = 2 - 2&middot;1 = 0. Correct!</p>
<div class="tip">💡 Big idea: hidden layers learn a <b>new representation</b> of the input that makes the problem easy.</div>`
    },
    {
      title: 'Feed-forward networks (MLPs) and matrix notation', emoji: '🧮', slides: [19, 20, 21, 22, 23],
      body: `
<p>A <span class="term">feed-forward network</span> passes information in one direction only: input &rarr; hidden &rarr; output, never backwards. For historical reasons it is also called a <span class="term">multi-layer perceptron (MLP)</span>, even though the units are not really perceptrons (they use smooth activations).</p>
<p>Layers: <b>input units</b>, <b>hidden units</b>, <b>output units</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> A factory conveyor belt. Raw material (input) goes through workers in station 1 (hidden), then station 2 (output). Nothing travels back up the belt.</div>
<p>One hidden unit has a weight vector <code>w</code> and a bias <code>b</code>. For a whole layer we stack all weight vectors as rows of a matrix <code>W</code> and all biases into a vector <code>b</code>:</p>
<div class="formula">h = &sigma;(W x + b)</div>
<p>The activation is applied <b>element-wise</b>: g([z1, z2, z3]) = [g(z1), g(z2), g(z3)].</p>
<p><b>Dimensions</b> (a favourite exam topic!):</p>
<ul>
<li>input layer (layer 0): x &isin; R<sup>n0</sup></li>
<li>hidden layer (layer 1): h &isin; R<sup>n1</sup>, b &isin; R<sup>n1</sup></li>
<li>weight matrix: W &isin; R<sup>n1 &times; n0</sup> (one row per hidden unit, one column per input)</li>
</ul>
<div class="example"><b>Example</b> 4 inputs, 3 hidden units: W is 3&times;4, b has 3 numbers, h has 3 numbers. Parameters in this layer: 3&middot;4 + 3 = 15.</div>
<div class="tip">💡 Rule: (n1 &times; n0) times (n0) gives (n1). The inner numbers must match.</div>`
    },
    {
      title: 'Output layers: sigmoid, softmax and logistic regression', emoji: '🎯', slides: [24, 25, 26, 27, 28],
      body: `
<p>The output layer depends on the task.</p>
<ul>
<li><b>Binary classification</b>: one output unit with a sigmoid, which gives P(y=1|x).</li>
<li><b>Multi-class classification</b>: K output units (K = number of classes) with <span class="term">softmax</span>, which gives a probability distribution over the K classes.</li>
</ul>
<p><b>Logistic regression is a 1-layer network.</b> We do not count the input layer when counting layers!</p>
<div class="formula">Binary: y = &sigma;(w &middot; x + b) &nbsp;(y is a scalar)<br>Multinomial: y = softmax(W x + b) &nbsp;(y is a vector, W is a matrix, b a vector)</div>
<p>So a neural network is "logistic regression with hidden layers added in front".</p>
<div class="eli5"><b>🧸 ELI5:</b> Softmax is a fair-share machine: it takes any scores (even negative ones), makes them all positive with e<sup>z</sup>, then divides by the total so the shares add up to 1, like slices of one pizza.</div>
<div class="formula">softmax(z)<sub>i</sub> = e<sup>z<sub>i</sub></sup> / &sum;<sub>j=1..k</sub> e<sup>z<sub>j</sub></sup></div>
<div class="example"><b>Lecture example:</b> z = [0.6, 1.1, -1.5, 1.2, 3.2, -1.1] &rarr; softmax(z) &approx; [0.055, 0.090, 0.006, 0.099, 0.74, 0.010]. The biggest score (3.2) takes 74% of the pizza.</div>
<p>Softmax is a generalisation of sigmoid: with two classes it reduces to the sigmoid.</p>`
    },
    {
      title: 'Two-layer networks and multi-layer notation', emoji: '🏗️', slides: [29, 30, 31, 32, 33, 34],
      body: `
<p>Put a hidden layer between input and output.</p>
<div class="formula">h = g(W x + b) &nbsp;&nbsp; z = U h &nbsp;&nbsp; y = &sigma;(z) (scalar output) &nbsp; or &nbsp; y = softmax(z) (vector output)</div>
<p>The hidden units may use sigmoid, but could be ReLU or tanh. W<sub>ji</sub> is the weight from input i to hidden unit j. The output <code>y</code> is a scalar for binary tasks, a vector for multi-class.</p>
<p>With many layers we use a bracket notation: superscript [l] means "layer l".</p>
<div class="formula">a<sup>[0]</sup> = x<br>z<sup>[1]</sup> = W<sup>[1]</sup> a<sup>[0]</sup> + b<sup>[1]</sup>, &nbsp; a<sup>[1]</sup> = g<sup>[1]</sup>(z<sup>[1]</sup>) &nbsp;(ReLU)<br>z<sup>[2]</sup> = W<sup>[2]</sup> a<sup>[1]</sup> + b<sup>[2]</sup>, &nbsp; a<sup>[2]</sup> = g<sup>[2]</sup>(z<sup>[2]</sup>) &nbsp;(sigmoid or softmax)<br>y = a<sup>[2]</sup></div>
<div class="eli5"><b>🧸 ELI5:</b> Each layer does two chores: <i>mix</i> (z = W a + b) then <i>squash</i> (a = g(z)). Repeat for every layer, always feeding the previous layer's squashed output to the next.</div>
<p>The single-unit picture on slide 34 shows exactly this at small scale: inputs x1, x2, x3 and a +1 bias go into a summation node (z) and then an activation node (a).</p>
<div class="warn">⚠️ Notation clash: a<sup>[1]</sup> is "activations of layer 1", not a power!</div>`
    },
    {
      title: 'The bias trick', emoji: '🪄', slides: [35, 36, 37],
      body: `
<p>Carrying around both <code>W</code> and <code>b</code> is annoying. The <span class="term">bias trick</span> hides the bias inside the weights.</p>
<ol>
<li>Add a dummy node a<sub>0</sub> = 1 to every layer (x<sub>0</sub> = 1 in the input).</li>
<li>Its weight w<sub>0</sub> plays the role of the bias.</li>
<li>So a<sup>[0]</sup><sub>0</sub> = 1, a<sup>[1]</sup><sub>0</sub> = 1, a<sup>[2]</sup><sub>0</sub> = 1, ...</li>
</ol>
<p>Now x = [x<sub>0</sub>=1, x<sub>1</sub>, ..., x<sub>n0</sub>] and the layer is simply h = g(W x). The first column of W is the old bias vector.</p>
<div class="example">Weights w = [2, 3], bias 5, input x = [4, 1]: w&middot;x + b = 2&middot;4 + 3&middot;1 + 5 = 16. With the trick: w' = [5, 2, 3], x' = [1, 4, 1], w'&middot;x' = 5 + 8 + 3 = 16. Same answer!</div>
<div class="tip">💡 It is "just a notational change"; the network computes exactly the same function.</div>`
    },
    {
      title: 'Loss functions', emoji: '📉', slides: [38, 39, 40],
      body: `
<p>To train, we need a number that says "how wrong are we?" This is the <span class="term">loss</span>. We use <b>cross-entropy</b>, exactly as in logistic regression.</p>
<div class="eli5"><b>🧸 ELI5:</b> A quiz show where you bet on the answer. If you bet 99% on the right answer you lose almost nothing. If you bet 1% on the right answer you lose a lot. The loss is -log of the probability you gave to the truth.</div>
<p><b>Binary</b> (sigmoid output, y&circ; = P(y=1|x)):</p>
<div class="formula">L<sub>CE</sub>(y&circ;, y) = -log p(y|x) = -[ y log y&circ; + (1-y) log(1-y&circ;) ]</div>
<p><b>Multi-class</b> (softmax output, one-hot true label y where y<sub>i</sub>=1 for the true class i):</p>
<div class="formula">L<sub>CE</sub>(y&circ;, y) = - &sum;<sub>c=1..C</sub> y<sub>c</sub> log y&circ;<sub>c</sub> = -log y&circ;<sub>i</sub> = -log ( e<sup>z<sub>i</sub></sup> / &sum;<sub>j</sub> e<sup>z<sub>j</sub></sup> )</div>
<p>Because y is one-hot, every term vanishes except the true class.</p>
<div class="example">If the model gives the true class probability 0.5, loss = -ln 0.5 = 0.693. If 0.9: 0.105. If 0.1: 2.303. Lower is better; a perfect 1.0 gives 0.</div>`
    },
    {
      title: 'Computing the gradient: computation graphs and backprop', emoji: '🔁', slides: [41, 42, 43, 44, 45, 46],
      body: `
<p>Training = nudging every weight to make the loss smaller. For that we need the <span class="term">gradient</span>: the partial derivative of the loss with respect to every parameter. In a deep network this is complicated, so we use <span class="term">error backpropagation</span> (Rumelhart et al., 1986), which is the same thing as <b>backward differentiation on a computation graph</b>.</p>
<p>A <span class="term">computation graph</span> breaks a calculation into small steps, one node per operation.</p>
<div class="example"><b>L(a,b,c) = c(a + 2b)</b> becomes: d = 2b, e = a + d, L = c &middot; e.<br>
<b>Forward pass</b> with a=3, b=1, c=-2: d = 2, e = 5, L = -10.</div>
<p>We want dL/da, dL/db, dL/dc. Use the <b>chain rule</b>: du/dx = du/dv &middot; dv/dx.</p>
<div class="eli5"><b>🧸 ELI5:</b> Dominoes. If you want to know how much wiggling the first domino moves the last one, multiply how much each domino moves the next one along the chain. Backward pass: start at the end (dL/dL = 1) and walk back, multiplying local slopes.</div>
<p><b>Local derivatives:</b> L = ce: dL/de = c, dL/dc = e. e = a + d: de/da = 1, de/dd = 1. d = 2b: dd/db = 2.</p>
<p><b>Backward pass</b> (slide numbers):</p>
<ul>
<li>dL/dc = e = <b>5</b></li>
<li>dL/de = c = -2</li>
<li>dL/da = dL/de &middot; de/da = -2 &middot; 1 = <b>-2</b></li>
<li>dL/dd = dL/de &middot; de/dd = -2 &middot; 1 = -2</li>
<li>dL/db = dL/de &middot; de/dd &middot; dd/db = -2 &middot; 1 &middot; 2 = <b>-4</b></li>
</ul>
<p>For a neural network the graph has nodes for each multiplication (w&middot;x), each sum (z), each activation (ReLU, sigmoid) and the loss. We need the derivatives of the activations:</p>
<table class="tbl">
<tr><th>Activation</th><th>Derivative</th></tr>
<tr><td>Sigmoid</td><td>&sigma;(z)(1 - &sigma;(z))</td></tr>
<tr><td>Tanh</td><td>1 - tanh<sup>2</sup>(z)</td></tr>
<tr><td>ReLU</td><td>0 for z &lt; 0, 1 for z &ge; 0</td></tr>
</table>
<div class="tip">💡 Forward pass stores the values; backward pass reuses them. That is why backprop is efficient.</div>`
    },
    {
      title: 'Training neural nets in practice', emoji: '🏋️', slides: [47],
      body: `
<p>Once we have gradients we use gradient-based optimisation: <b>SGD</b>, <b>Adam</b>, and others. Update rule for SGD: <code>w &larr; w - learning_rate &middot; dL/dw</code>.</p>
<p>Things to care about:</p>
<ul>
<li><b>Weight initialisation</b> (do not start with all zeros or huge numbers).</li>
<li><b>Regularisation</b>, e.g. <b>dropout</b> (randomly switch off units during training so the network does not just memorise).</li>
<li><b>Hyperparameter tuning</b>: learning rate, mini-batch size, model architecture.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Learning to shoot basketball. After each miss you adjust a little (learning rate): too big and you overshoot wildly, too small and you take forever.</div>
<p>You almost never code backprop by hand: libraries like <b>PyTorch</b>, <b>TensorFlow</b> and <b>JAX</b> differentiate computation graphs automatically.</p>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'Introduction to Neural Networks - Pham Quang Nhat Minh, December 29, 2024.', explain: 'The title slide. Today: from a single artificial neuron up to training whole networks.' },
    { slides: [2, 3], title: 'Lecture outline', says: 'Neural units; The XOR problem; Feed-Forward Neural Networks; Training Neural Nets.', explain: 'Four parts: (1) the building block, (2) why one unit is not enough (XOR), (3) networks made of many units, (4) how to learn the weights. Slide 3 repeats the outline highlighting the first part.' },
    { slides: [4], title: 'Neural Network unit', says: 'The building block of a neural network. Weight vector w = w1...wn, bias term b, activation function f.', visual: 'A diagram: input layer x1..xn at the bottom with arrows labelled with the weights into a summation node (weighted sum), then a non-linear transform node, then the output value on top. Callout labels name each part.', explain: 'Inputs are multiplied by weights, summed with a bias, and passed through a non-linear function to give one output number. Like a judge scoring cakes with different importance per criterion.' },
    { slides: [5], title: 'Neural unit equations', says: 'Output of a neural unit y = a = f(z). z is the weighted sum z = sum_i w_i x_i + b, z = w . x + b. f is non-linear.', explain: 'Two steps: first the linear step z, then the activation. The name a ("activation") equals y for a single unit; in deeper networks y is reserved for the final output.' },
    { slides: [6], title: 'Non-linear activation functions', says: 'Sigmoid y = 1/(1+e^-z); Tanh y = (e^z - e^-z)/(e^z + e^-z); Rectified Linear (ReLU) y = max(x, 0); PReLU ...', explain: 'Sigmoid squashes to (0,1); tanh to (-1,1); ReLU zeroes negatives and keeps positives. Many other variants exist.' },
    { slides: [7], title: 'Activation functions: tanh and ReLU', says: 'Tanh and ReLU functions.', visual: 'Two plots. (a) y = tanh(x) for x from -10 to 10: flat at -1 on the left, S-shaped rise through 0 near x=0, flat at +1 on the right. (b) y = max(x,0): flat at 0 for x<0, then a straight diagonal line reaching 10 at x=10.', explain: 'Tanh saturates at both ends (slope almost 0), ReLU never saturates for positive inputs. This makes ReLU easy to train.' },
    { slides: [8, 9, 10, 11], title: 'Worked example: a sigmoid unit', says: 'Suppose a unit has w = [0.2, 0.3, 0.9], b = 0.5. Input x = [0.5, 0.6, 0.1]. Output y = sigma(w.x + b) = 1/(1+e^-(w.x+b)) = 1/(1+e^-(.5*.2+.6*.3+.1*.9+.5)) = 1/(1+e^-0.87) = .70. In practice sigmoid is not commonly used as an activation function; tanh is very similar but almost always better. Python: y = 1/(1+np.exp(-(np.dot(w,x)+b))).', visual: 'Slide 8 shows the problem statement with the formula started but unfinished; slides 9-11 build the answer step by step (the text extraction is garbled because the animation frames overlap): substituting the numbers, getting 0.87 in the exponent, and the final value about 0.70. A Python snippet using numpy is shown too.', explain: 'Dot product: 0.5*0.2 + 0.6*0.3 + 0.1*0.9 = 0.37. Add bias 0.5 gives z = 0.87. Then sigmoid(0.87) = 1/(1+0.419) = 0.70. The note says modern networks prefer tanh (or ReLU) inside.', tip: 'Always compute z first, then apply the activation.' },
    { slides: [12], title: 'Lecture outline (part 2)', says: 'Neural units; The XOR problem (highlighted); Feed-Forward Neural Networks; Training Neural Nets.', explain: 'Section break: now we meet a problem a single unit cannot solve.' },
    { slides: [13], title: 'Boolean functions', says: 'AND, OR, XOR functions.', visual: 'Three truth tables (AND, OR, XOR) with columns x1, x2, y. Below, three 2-D plots with axes x1 and x2: for AND only (1,1) is a filled dot and a dashed line separates it from the three open dots; for OR only (0,0) is open and a dashed line separates it; for XOR the filled dots are (0,1) and (1,0), open dots (0,0) and (1,1), and a red question mark in the middle: no line works.', explain: 'AND and OR are linearly separable (one straight line splits the classes). XOR is not.' },
    { slides: [14], title: 'Boolean functions using Perceptron', says: 'Perceptron: y = 0 if w.x + b <= 0, y = 1 if w.x + b > 0. We can use a Perceptron (a) for AND and (b) for OR.', visual: 'Two small perceptron diagrams. (a) inputs x1 and x2 each with weight 1, bias input +1 with weight -1: this is AND. (b) weights 1 and 1 and bias weight 0: this is OR. Truth tables for AND, OR, XOR below.', explain: 'AND: x1 + x2 - 1 > 0 only for (1,1). OR: x1 + x2 > 0 for any input except (0,0).' },
    { slides: [15], title: 'The XOR problem', says: 'It is not possible to build a perceptron to compute logical XOR! The solution: neural networks!', visual: 'The same three scatter plots as before: AND and OR with a dashed separating line, XOR with a red question mark.', explain: 'No straight line separates XOR. We need to add a hidden layer which bends the space.' },
    { slides: [16], title: 'The solution: neural networks (network)', says: 'XOR solution with two-layer neural network and ReLU activation functions.', visual: 'A network: inputs x1 and x2 (plus a +1 bias node) at the bottom; two hidden nodes h1 and h2; output y1 on top. Weights: x1 and x2 connect to h1 with weight 1 each and to h2 with weight 1 each; the bias into h1 is 0 and into h2 is -1; h1 goes to y1 with weight 1, h2 to y1 with weight -2, bias into y1 is 0 (drawn in grey). The XOR truth table on the right.', explain: 'h1 = ReLU(x1 + x2), h2 = ReLU(x1 + x2 - 1), y1 = h1 - 2 h2.' },
    { slides: [17], title: 'The solution: the table of hidden values', says: 'Table: x1 x2 h1 h2 y1: (0,0)->0,0,0; (0,1)->1,0,1; (1,0)->1,0,1; (1,1)->2,1,0.', visual: 'A table with the four input pairs and the hidden/output values computed by the network on the previous slide.', explain: 'Verify row 4: h1=2, h2=1, y1 = 2 - 2 = 0. The hidden layer maps (0,1) and (1,0) to the same point (1,0), so the output can separate them from the others.' },
    { slides: [18], title: 'Lecture outline (part 3)', says: 'Neural units; The XOR problem; Feed-Forward Neural Networks (highlighted); Training Neural Nets.', explain: 'Section break: networks made of many units.' },
    { slides: [19], title: 'Feedforward Neural Networks', says: 'Can also be called multi-layer perceptrons (or MLPs) for historical reasons.', explain: 'Information flows only forward. The name MLP is historical: the units are not really step-function perceptrons.' },
    { slides: [20], title: 'Feed-forward neural networks (layers)', says: 'Simple feed-forward neural networks include: input units, hidden units, output units.', visual: 'A layered diagram with input nodes at the bottom, a row of hidden nodes, and output nodes on top, with arrows between all pairs of neighbouring layers.', explain: 'Fully connected: every unit of one layer feeds every unit of the next.' },
    { slides: [21, 22], title: 'A layer in matrix form', says: 'A single hidden unit has parameters w (weight vector) and bias b (scalar). Combine weight vectors and biases of units into matrix W and vector b. Output of the hidden layer, the vector h with sigmoid activation: h = sigma(Wx + b). The activation is applied element-wise: g(z1,z2,z3) = [g(z1), g(z2), g(z3)].', explain: 'Instead of looping over units, stack their weight vectors into the rows of W. One matrix product computes all hidden units at once. Slide 22 adds the h = sigma(Wx + b) formula.' },
    { slides: [23], title: 'Dimensions of vectors and matrices', says: 'Input layer (layer 0): x in R^n0. Hidden layer (layer 1): h in R^n1, b in R^n1. Weight matrix W in R^(n1 x n0).', explain: 'If you have 4 inputs and 3 hidden units, W is 3x4. Matching inner dimensions is the quick sanity check.' },
    { slides: [24], title: 'Output layer (binary)', says: 'If we do binary classification and use sigmoid at the output layer, we use a single output unit.', visual: 'A network diagram ending with one output node.', explain: 'One sigmoid output = probability of the positive class.' },
    { slides: [25], title: 'Output layer (multi-class)', says: 'For multi-class classification, we use K units in the output layer and softmax function. K is the number of classes.', visual: 'A network diagram ending with K output nodes.', explain: 'One output node per class; softmax makes them a probability distribution.' },
    { slides: [26], title: 'Binary logistic regression as a 1-layer network', says: 'We do not count the input layer in counting layers! y = sigma(w.x + b) (y is a scalar).', visual: 'Input layer x1..xn plus a +1 bias node, arrows with weights w1..wn and b into a single output sigma node. Labels: w is a vector, b is a scalar.', explain: 'Logistic regression is the simplest neural network: no hidden layer, one sigmoid output.' },
    { slides: [27], title: 'Multinomial logistic regression as a 1-layer network', says: 'Fully connected single layer network. y = softmax(Wx + b). y is a vector, W is a matrix, b is a vector.', visual: 'Input nodes x1..xn and +1 on the bottom, fully connected to output nodes y1..yn each with a softmax node. W and b are labelled.', explain: 'Each output row of W scores one class. Still one layer.' },
    { slides: [28], title: 'Reminder: softmax', says: 'softmax(z) = [exp(z1)/sum exp(zi), ..., exp(zk)/sum exp(zi)]. Example z = [0.6, 1.1, -1.5, 1.2, 3.2, -1.1] gives softmax(z) = [0.055, 0.090, 0.006, 0.099, 0.74, 0.010].', visual: 'The formula for the softmax vector, then a numeric example showing a 6-number input vector and its output vector.', explain: 'Notice all outputs are positive and add up to 1. The largest input 3.2 gets 0.74.' },
    { slides: [29, 30, 31], title: 'Two-layer network with scalar output', says: 'y = sigma(z), y is a scalar. z = U h. Hidden units (sigma node; could be ReLU or tanh). Input layer (vector) x1...xn and +1.', visual: 'Three near-identical frames of one network: input vector at the bottom, weight matrix W (with bias b) up to hidden units, weight vector U up to a single sigma output. Slide 30 highlights one weight W_ji connecting input i to hidden unit j.', explain: 'Input goes through W and b to the hidden units, then U combines them into z, and sigmoid gives the final scalar probability. The weight W_ji is the strength of the arrow from input i to hidden unit j.' },
    { slides: [32], title: 'Two-layer network with softmax output', says: 'y = softmax(z), z = U h, y is a vector. Hidden units could be ReLU or tanh.', visual: 'Same network but with several output nodes labelled y and a softmax.', explain: 'Only the last step changes: softmax instead of sigmoid, for multi-class.' },
    { slides: [33], title: 'Multi-layer notation', says: 'y = a[2]; a[2] = g[2](z[2]) sigmoid or softmax; z[2] = W[2] a[1] + b[2]; a[1] = g[1](z[1]) ReLU; z[1] = W[1] a[0] + b[1]; a[0] = x.', visual: 'A two-layer network with W[1], b[1], W[2], b[2] drawn on arrows, and the equations beside it, aligned with each layer.', explain: 'Every layer repeats: linear step (z) then activation (a). Layer index is in square brackets.' },
    { slides: [34], title: 'Multi-layer notation (single unit)', says: 'Diagram of one unit: inputs x1, x2, x3 and +1 with weights w1, w2, w3 and b feed a summation node z and then an activation node a, giving y.', visual: 'A small unit: bottom row x1 x2 x3 +1, arrows into a sigma-sum node z, which connects to a node a, which gives y.', explain: 'This zooms in on what each node of the multi-layer network does.' },
    { slides: [35, 36, 37], title: 'Replacing the bias unit', says: 'Switch to a notation without the bias unit. Add a dummy node a0 = 1 to each layer; its weight w0 will be the bias. x = x0, x1, ..., xn0 instead of x1..xn0.', visual: 'Side-by-side network diagrams. Left, "Instead of": a bias arrow +1 with vector b. Right, "We will do this": an extra input node x0 = 1 and the weight matrix W includes the bias column.', explain: 'The bias becomes just another weight attached to an input that is always 1. Same function, simpler formulas.' },
    { slides: [38], title: 'Lecture outline (part 4)', says: 'Neural units; The XOR problem; Feed-Forward Neural Networks; Training Neural Nets (highlighted).', explain: 'Section break: how do we find good weights?' },
    { slides: [39], title: 'Loss function (binary)', says: 'Binary classification with sigmoid at the output: cross entropy loss (same as logistic regression). L_CE(y^, y) = -log p(y|x) = -[y log y^ + (1-y) log(1-y^)].', visual: 'The cross-entropy formula.', explain: 'If y=1 the loss is -log y^; if y=0 it is -log(1-y^). Confident wrong answers cost a lot.' },
    { slides: [40], title: 'Loss function (multi-class)', says: 'L_CE(y^, y) = - sum_{i=1..C} y_i log y^_i. With y one-hot, y_i = 1 and y_j = 0 for j != i, the loss becomes -log y^_i = -log(e^zi / sum_j e^zj).', explain: 'Only the true class matters: take minus the log of the probability assigned to it.' },
    { slides: [41], title: 'Computing the gradient', says: 'Calculate the partial derivative of the loss with respect to each parameter. In neural networks, computing gradients for weights in layers is complicated! Solution: error backpropagation, or backprop (Rumelhart et al., 1986).', explain: 'We need dL/dw for every weight in every layer. Backprop does this efficiently with the chain rule.' },
    { slides: [42], title: 'Computation graphs (idea)', says: 'Backpropagation is the same as backward differentiation. Backward differentiation depends on computation graphs.', explain: 'To differentiate, first write the computation as a graph of small operations.' },
    { slides: [43], title: 'Computation graphs (example)', says: 'The computation is broken into separate operations, each modeled as a node. Consider L(a,b,c) = c(a + 2b): d = 2*b, e = a + d, L = c*e.', explain: 'Three tiny steps. With a=3, b=1, c=-2 the forward pass gives d=2, e=5, L=-10.' },
    { slides: [44], title: 'Backward differentiation: chain rule', says: 'We would like to compute dL/da, dL/db, dL/dc. Chain rule du/dx = du/dv . dv/dx; it applies to more than two functions. On the graph: L = ce so dL/dc = e; dL/da = dL/de . de/da; dL/db = dL/de . de/dd . dd/db.', visual: 'The graph with leaves a=3, b=1, c=-2; node d = 2b (d=2), node e = d+a (e=5), node L = ce (L=-10). A green arrow labelled "forward pass" runs left to right over the graph.', explain: 'Forward pass fills in values; the derivatives are products of local slopes along the path from L back to each input.' },
    { slides: [45], title: 'Backward differentiation: numbers', says: 'L = ce: dL/de = c, dL/dc = e. e = a + d: de/da = 1, de/dd = 1. d = 2b: dd/db = 2.', visual: 'The same graph annotated in red with the derivatives on each edge: dL/dL = 1; dL/dc = 5 along c-to-L; dL/de = -2 along e-to-L; de/dd = 1, de/da = 1; dL/dd = -2; dd/db = 2; and at the leaves dL/da = -2, dL/db = -4, dL/dc = 5. A big red arrow labelled "backward pass" goes right to left.', explain: 'Start at L with 1. dL/dc = e = 5. dL/de = c = -2. dL/da = -2*1 = -2. dL/db = -2*1*2 = -4. Meaning: raising b by a tiny amount lowers L four times as fast.', tip: 'Parents send gradients to children: multiply the incoming gradient by the local derivative.' },
    { slides: [46], title: 'Backward differentiation for a neural network', says: 'Derivatives of activation functions. Sigmoid: d sigma/dz = sigma(z)(1 - sigma(z)). Tanh: d tanh(z)/dz = 1 - tanh^2(z). ReLU: 0 for x < 0, 1 for x >= 0.', visual: 'A big computation graph of a 2-input, 2-hidden-unit network: leaves x1, x2 and weights w[1]_11, w[1]_21, w[1]_12, w[1]_22, biases b[1]; multiplication nodes (*) feed addition nodes z[1] = + for each hidden unit, then ReLU nodes a[1] = ReLU; weights w[2]_11, w[2]_21 and b[2] feed z[2] = +, then a[2] = sigma, then the loss node L(a[2], y).', explain: 'The same recipe applies, node by node. We only need the local derivative of each operation. Sigmoid slope is largest (0.25) at z=0 and tiny at the ends.' },
    { slides: [47], title: 'Training neural networks', says: 'Gradient-based optimization: SGD, Adam, ... Aspects to care about: weight initialization; regularization (dropout, ...); hyperparameter tuning (learning rate, mini-batch size, model architecture). Libraries supporting differentiation on computation graphs: PyTorch, TensorFlow, Jax.', explain: 'Use an optimiser to follow gradients downhill; tune the learning rate and batch size; use dropout to avoid overfitting; let a library do automatic differentiation.' }
  ],

  flashcards: [
    { front: 'Neural unit formula', back: 'z = w . x + b, then y = a = f(z).' },
    { front: 'Sigmoid', back: '1/(1+e^-z); outputs between 0 and 1.' },
    { front: 'Tanh', back: '(e^z - e^-z)/(e^z + e^-z); outputs between -1 and 1; centred at 0.' },
    { front: 'ReLU', back: 'max(z, 0). Zero for negatives, identity for positives.' },
    { front: 'Why non-linear activations?', back: 'Without them stacked layers collapse to a single linear function.' },
    { front: 'Why can a single perceptron not do XOR?', back: 'XOR is not linearly separable: no single straight line splits the classes.' },
    { front: 'XOR network from the slides', back: 'h1 = ReLU(x1+x2), h2 = ReLU(x1+x2-1), y = h1 - 2*h2.' },
    { front: 'MLP', back: 'Multi-layer perceptron = feed-forward network with hidden layers.' },
    { front: 'Shape of W from n0 inputs to n1 hidden units', back: 'n1 x n0.' },
    { front: 'Softmax', back: 'exp(z_i) / sum_j exp(z_j): turns scores into probabilities that sum to 1.' },
    { front: 'Logistic regression as a network', back: 'A 1-layer network: y = sigmoid(w.x + b) (or softmax(Wx+b) for multinomial).' },
    { front: 'Bias trick', back: 'Add a dummy input x0 = 1 so the bias becomes just weight w0.' },
    { front: 'Cross-entropy with one-hot label', back: 'Loss = -log of the probability given to the true class.' },
    { front: 'Backpropagation', back: 'Backward differentiation on a computation graph using the chain rule.' },
    { front: 'Derivative of sigmoid', back: 'sigma(z) * (1 - sigma(z)).' },
    { front: 'Derivative of ReLU', back: '0 if z < 0, 1 if z >= 0.' },
    { front: 'Name three training concerns', back: 'Weight initialisation, regularisation (dropout), hyperparameter tuning (learning rate, batch size).' }
  ],

  mcq: [
    { q: 'A sigmoid unit has z = 0. What is its output?', options: ['0', '0.5', '1', '0.25'], answer: 1, why: 'sigma(0) = 1/(1+e^0) = 1/2 = 0.5.' },
    { q: 'What does ReLU output for inputs -3 and 2.5?', options: ['-3 and 2.5', '0 and 2.5', '0 and 1', '3 and 2.5'], answer: 1, why: 'ReLU = max(z, 0): negatives become 0, positives stay.' },
    { q: 'A unit has w = [1, -1], b = 1, input x = [2, 3], sigmoid activation. Output?', options: ['0.5', '0.73', '0.27', '1.0'], answer: 0, why: 'z = 2 - 3 + 1 = 0, sigma(0) = 0.5.' },
    { q: 'Why can a single perceptron not compute XOR?', options: ['Too many inputs', 'It cannot use bias', 'XOR is not linearly separable', 'Its output is not binary'], answer: 2, why: 'A perceptron draws one straight line; XOR needs more than that.' },
    { q: 'In the XOR network on the slides, what is y for input (1, 1)?', options: ['2', '1', '0', '-1'], answer: 2, why: 'h1 = 2, h2 = 1, y = 2 - 2*1 = 0.' },
    { q: 'An input of 4 numbers feeds a hidden layer of 3 units. What is the shape of W?', options: ['4 x 3', '3 x 4', '3 x 3', '12 x 1'], answer: 1, why: 'W is n1 x n0 = 3 x 4.' },
    { q: 'A network has 4 inputs, 3 hidden units and 2 outputs (with biases). How many parameters?', options: ['14', '20', '23', '26'], answer: 2, why: 'Layer 1: 3*4 + 3 = 15. Layer 2: 2*3 + 2 = 8. Total 23.' },
    { q: 'Which output setup fits a 5-class classification task?', options: ['1 sigmoid unit', '5 units with softmax', '5 units with ReLU', '2 tanh units'], answer: 1, why: 'K classes need K output units with softmax.' },
    { q: 'The softmax of [0, 0] is:', options: ['[0, 0]', '[1, 1]', '[0.5, 0.5]', '[0.25, 0.75]'], answer: 2, why: 'Equal scores give equal shares: e^0/(e^0+e^0) = 0.5 each.' },
    { q: 'The model gives the true class probability 0.5. The cross-entropy loss (natural log) is about:', options: ['0.5', '0.69', '1.0', '0'], answer: 1, why: '-ln(0.5) = 0.693.' },
    { q: 'In the graph L = c(a + 2b) with a=3, b=1, c=-2, what is dL/dc?', options: ['-2', '5', '-4', '1'], answer: 1, why: 'L = c*e so dL/dc = e = a + 2b = 5.' },
    { q: 'In the same graph, what is dL/db?', options: ['-2', '2', '-4', '5'], answer: 2, why: 'dL/de * de/dd * dd/db = (-2)(1)(2) = -4.' },
    { q: 'The derivative of sigmoid at z = 0 is:', options: ['0', '0.25', '0.5', '1'], answer: 1, why: 'sigma(0)(1 - sigma(0)) = 0.5*0.5 = 0.25.' },
    { q: 'What is the purpose of the bias trick?', options: ['It makes training faster', 'It removes the need for activations', 'It folds b into W using an extra input fixed at 1', 'It adds a layer'], answer: 2, why: 'Just a notation change: w0 acts as the bias on a dummy x0 = 1.' },
    { q: 'Which statement about layers is correct?', options: ['Logistic regression is a 1-layer network', 'The input layer counts as a layer', 'MLPs pass information backwards', 'Softmax is only for 2 classes'], answer: 0, why: 'We do not count the input layer; logistic regression has just one weight layer.' },
    { q: 'What happens if all hidden activations are linear (identity)?', options: ['The network becomes more powerful', 'It is still equivalent to a single linear layer', 'It cannot be trained', 'It becomes a softmax'], answer: 1, why: 'A product of linear maps is one linear map, so depth adds nothing.' }
  ],

  quiz: [
    { type: 'tf', q: 'The output of a neural unit is f(w . x + b).', answer: true, why: 'Weighted sum plus bias, then the activation f.' },
    { type: 'tf', q: 'Tanh outputs values between 0 and 1.', answer: false, why: 'Tanh ranges from -1 to 1; sigmoid is 0 to 1.' },
    { type: 'tf', q: 'A single perceptron can compute AND and OR but not XOR.', answer: true, why: 'AND and OR are linearly separable; XOR is not.' },
    { type: 'tf', q: 'In backpropagation the forward pass is run before the backward pass.', answer: true, why: 'Forward values are needed to compute local derivatives.' },
    { type: 'tf', q: 'A feed-forward network sends information from the output layer back to the input layer during inference.', answer: false, why: 'Feed-forward means only forward.' },
    { type: 'fill', q: 'The activation max(z, 0) is called ___.', answers: ['relu'], why: 'Rectified Linear Unit.' },
    { type: 'fill', q: 'To turn K scores into a probability distribution over classes we use ___.', answers: ['softmax'], why: 'softmax divides e^z_i by the sum.' },
    { type: 'fill', q: 'Backpropagation is based on the ___ rule of calculus.', answers: ['chain'], why: 'Multiply local derivatives along the path.' },
    { type: 'fill', q: 'Randomly switching off units during training to reduce overfitting is called ___.', answers: ['dropout'], why: 'A regularisation method.' },
    { type: 'match', q: 'Match each activation with its description', pairs: [['Sigmoid', 'outputs in (0,1)'], ['Tanh', 'outputs in (-1,1)'], ['ReLU', 'max(z,0)'], ['Softmax', 'probabilities over K classes']] },
    { type: 'match', q: 'Match each derivative', pairs: [['Sigmoid', 'sigma(z)(1-sigma(z))'], ['Tanh', '1 - tanh^2(z)'], ['ReLU', '0 or 1']] },
    { type: 'order', q: 'Order the computation of one layer', items: ['Take the input vector a[l-1]', 'Compute z = W a + b', 'Apply the activation g(z)', 'Pass a[l] to the next layer'] },
    { type: 'order', q: 'Order the training loop', items: ['Forward pass to get predictions', 'Compute the loss', 'Backward pass to get gradients', 'Update the weights with SGD/Adam'] }
  ],

  code: [
    {
      id: 'neuron-forward', title: 'One neuron, sigmoid', level: 'easy', kind: 'fill',
      prompt: `<p>Use the lecture's example: <code>w = [0.2, 0.3, 0.9]</code>, <code>b = 0.5</code>, <code>x = [0.5, 0.6, 0.1]</code>. Compute z = w . x + b and then the sigmoid output y (about 0.70).</p>`,
      starter: `import math
w = [0.2, 0.3, 0.9]
b = 0.5
x = [0.5, 0.6, 0.1]
z = sum(wi * xi for wi, xi in zip(w, x)) + ___
y = ___  # sigmoid of z using math.exp
`,
      solution: `import math
w = [0.2, 0.3, 0.9]
b = 0.5
x = [0.5, 0.6, 0.1]
z = sum(wi * xi for wi, xi in zip(w, x)) + b
y = 1 / (1 + math.exp(-z))
`,
      tests: `assert abs(z - 0.87) < 1e-9, 'z should be 0.87 but got %r' % z
assert abs(y - 0.7047) < 1e-3, 'y should be about 0.7047 but got %r' % y`,
      hints: ['z = dot product plus the bias b.', 'sigmoid(z) = 1 / (1 + exp(-z)).']
    },
    {
      id: 'activations', title: 'Three activation functions', level: 'easy', kind: 'implement',
      prompt: `<p>Implement <code>sigmoid(z)</code>, <code>tanh(z)</code> and <code>relu(z)</code> for a single number. Do not use numpy's tanh; use the formula (e^z - e^-z) / (e^z + e^-z).</p>`,
      starter: `import math
def sigmoid(z):
    pass

def tanh(z):
    pass

def relu(z):
    pass
`,
      solution: `import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def tanh(z):
    return (math.exp(z) - math.exp(-z)) / (math.exp(z) + math.exp(-z))

def relu(z):
    return max(z, 0)
`,
      tests: `assert abs(sigmoid(0) - 0.5) < 1e-9, 'sigmoid(0) should be 0.5'
assert abs(sigmoid(2) - 0.8808) < 1e-3, 'sigmoid(2) wrong: %r' % sigmoid(2)
assert abs(tanh(1) - 0.7616) < 1e-3, 'tanh(1) wrong: %r' % tanh(1)
assert abs(tanh(0)) < 1e-9, 'tanh(0) should be 0'
assert relu(-3) == 0 and relu(2.5) == 2.5, 'relu(-3) should be 0 and relu(2.5) 2.5'`,
      hints: ['relu is max(z, 0).', 'Compute math.exp(z) and math.exp(-z) for tanh.']
    },
    {
      id: 'xor-by-hand', title: 'XOR network by hand', level: 'medium', kind: 'fill',
      prompt: `<p>Build the lecture's XOR network: <code>h1 = ReLU(x1 + x2 + 0)</code>, <code>h2 = ReLU(x1 + x2 - 1)</code>, <code>y = 1*h1 + (-2)*h2</code>. Fill in the three blanks so <code>xor_net(x1, x2)</code> returns 0, 1, 1, 0 for the four inputs.</p>`,
      starter: `def relu(z):
    return max(z, 0)

def xor_net(x1, x2):
    h1 = relu(x1 + x2 + 0)
    h2 = relu(x1 + x2 + ___)
    y = ___ * h1 + ___ * h2
    return y
`,
      solution: `def relu(z):
    return max(z, 0)

def xor_net(x1, x2):
    h1 = relu(x1 + x2 + 0)
    h2 = relu(x1 + x2 - 1)
    y = 1 * h1 + -2 * h2
    return y
`,
      tests: `table = {(0,0):0, (0,1):1, (1,0):1, (1,1):0}
for (a, b), want in table.items():
    got = xor_net(a, b)
    assert got == want, 'xor_net(%d,%d) should be %d but got %r' % (a, b, want, got)`,
      hints: ['The bias of h2 is -1.', 'The output weights are 1 for h1 and -2 for h2.']
    },
    {
      id: 'mlp-forward', title: 'MLP forward pass with numpy', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>mlp_forward(x, W1, b1, W2, b2)</code>: hidden layer with ReLU, output a sigmoid unit. Formulas: <code>h = relu(W1 x + b1)</code>, <code>z = W2 h + b2</code>, <code>y = sigmoid(z)</code>. Return y as a float.</p>`,
      starter: `import numpy as np
def mlp_forward(x, W1, b1, W2, b2):
    # TODO
    pass
`,
      solution: `import numpy as np
def mlp_forward(x, W1, b1, W2, b2):
    h = np.maximum(0, W1 @ x + b1)
    z = W2 @ h + b2
    return float(1 / (1 + np.exp(-z)))
`,
      tests: `import numpy as np
W1 = np.array([[1,1],[1,1]]); b1 = np.array([0,-1])
W2 = np.array([1,-2]); b2 = 0
y = mlp_forward(np.array([1,0]), W1, b1, W2, b2)
assert abs(y - 0.7311) < 1e-3, 'for x=[1,0] expected 0.7311 but got %r' % y
y = mlp_forward(np.array([1,1]), W1, b1, W2, b2)
assert abs(y - 0.5) < 1e-3, 'for x=[1,1] z=0 so expected 0.5 but got %r' % y`,
      hints: ['Use np.maximum(0, ...) for ReLU.', 'W1 @ x does the matrix-vector product.']
    },
    {
      id: 'softmax', title: 'Softmax', level: 'medium', kind: 'implement',
      prompt: `<p>Implement <code>softmax(z)</code> for a list of scores and return a numpy array. Subtract the max first for stability. Lecture example: z = [0.6, 1.1, -1.5, 1.2, 3.2, -1.1] gives about [0.055, 0.090, 0.006, 0.099, 0.74, 0.010].</p>`,
      starter: `import numpy as np
def softmax(z):
    z = np.array(z, dtype=float)
    # TODO
    pass
`,
      solution: `import numpy as np
def softmax(z):
    z = np.array(z, dtype=float)
    e = np.exp(z - z.max())
    return e / e.sum()
`,
      tests: `import numpy as np
p = softmax([0.6, 1.1, -1.5, 1.2, 3.2, -1.1])
assert abs(p.sum() - 1) < 1e-9, 'probabilities must sum to 1'
assert abs(p[4] - 0.738) < 2e-3, 'the 3.2 score should get about 0.74 but got %r' % p[4]
q = softmax([1000, 1000])
assert abs(q[0] - 0.5) < 1e-9, 'softmax([1000,1000]) should be [0.5,0.5] (subtract the max!)'`,
      hints: ['e = exp(z - max(z)).', 'Divide by e.sum().']
    },
    {
      id: 'cross-entropy', title: 'Cross-entropy loss', level: 'medium', kind: 'implement',
      prompt: `<p>Implement two functions. <code>bce(y_hat, y)</code> is binary: -[y log y_hat + (1-y) log(1-y_hat)]. <code>ce(probs, true_index)</code> is multi-class with one-hot target: -log probs[true_index]. Use natural log.</p>`,
      starter: `import math
def bce(y_hat, y):
    pass

def ce(probs, true_index):
    pass
`,
      solution: `import math
def bce(y_hat, y):
    return -(y * math.log(y_hat) + (1 - y) * math.log(1 - y_hat))

def ce(probs, true_index):
    return -math.log(probs[true_index])
`,
      tests: `assert abs(bce(0.8, 1) - 0.2231) < 1e-3, 'bce(0.8,1) should be 0.2231 but got %r' % bce(0.8, 1)
assert abs(bce(0.8, 0) - 1.6094) < 1e-3, 'bce(0.8,0) should be 1.6094 but got %r' % bce(0.8, 0)
assert abs(ce([0.1, 0.5, 0.4], 1) - 0.6931) < 1e-3, 'ce wrong: %r' % ce([0.1, 0.5, 0.4], 1)`,
      hints: ['math.log is the natural log.', 'For one-hot labels only the true class term remains.']
    },
    {
      id: 'backprop-graph', title: 'Backprop on L = c(a + 2b)', level: 'hard', kind: 'implement',
      prompt: `<p>Do the lecture's computation graph: d = 2b, e = a + d, L = c*e. Write <code>backprop(a, b, c)</code> that returns <code>(L, dL_da, dL_db, dL_dc)</code> by running the forward pass and then the backward pass with the chain rule. For a=3, b=1, c=-2 the answer is (-10, -2, -4, 5).</p>`,
      starter: `def backprop(a, b, c):
    # forward
    d = 2 * b
    e = a + d
    L = c * e
    # backward: start with dL/dL = 1
    dL_de = None
    dL_dc = None
    dL_da = None
    dL_dd = None
    dL_db = None
    return L, dL_da, dL_db, dL_dc
`,
      solution: `def backprop(a, b, c):
    d = 2 * b
    e = a + d
    L = c * e
    dL_de = c
    dL_dc = e
    dL_da = dL_de * 1
    dL_dd = dL_de * 1
    dL_db = dL_dd * 2
    return L, dL_da, dL_db, dL_dc
`,
      tests: `r = backprop(3, 1, -2)
assert r == (-10, -2, -4, 5), 'for a=3,b=1,c=-2 expected (-10,-2,-4,5) but got %r' % (r,)
r = backprop(1, 2, 3)
assert r == (15, 3, 6, 5), 'for a=1,b=2,c=3 expected (15,3,6,5) but got %r' % (r,)`,
      hints: ['dL/de = c and dL/dc = e (L = c*e).', 'de/da = 1, de/dd = 1, dd/db = 2; multiply along the path.']
    },
    {
      id: 'sigmoid-grad-debug', title: 'Fix the sigmoid derivative', level: 'hard', kind: 'debug',
      prompt: `<p>Two tiny helpers for training have bugs. The first function should return <code>sigma(z) * (1 - sigma(z))</code> but has a bug. The second, <code>sgd_step(w, grad, lr)</code> should return <code>w - lr * grad</code>. Fix both.</p>`,
      starter: `import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sigmoid_grad(z):
    s = sigmoid(z)
    return s * (1 + s)

def sgd_step(w, grad, lr):
    return w + lr * grad
`,
      solution: `import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sigmoid_grad(z):
    s = sigmoid(z)
    return s * (1 - s)

def sgd_step(w, grad, lr):
    return w - lr * grad
`,
      tests: `assert abs(sigmoid_grad(0) - 0.25) < 1e-9, 'sigmoid_grad(0) should be 0.25 but got %r' % sigmoid_grad(0)
assert abs(sigmoid_grad(2) - 0.105) < 1e-3, 'sigmoid_grad(2) should be about 0.105'
assert abs(sgd_step(1.0, 2.0, 0.1) - 0.8) < 1e-9, 'sgd_step(1,2,0.1) should be 0.8 but got %r' % sgd_step(1.0, 2.0, 0.1)`,
      hints: ['The derivative is s * (1 - s).', 'Gradient descent moves AGAINST the gradient.']
    },
    {
      id: 'predict-bias-trick', title: 'Predict: the bias trick', level: 'easy', kind: 'predict',
      prompt: `<p>Read the code. What does <code>out</code> equal? Set the variable <code>answer</code> to that number (it should be a plain number).</p>`,
      starter: `w = [2, 3]
b = 5
x = [4, 1]
w2 = [b] + w
x2 = [1] + x
out = sum(p * q for p, q in zip(w2, x2))
answer = None  # what is out?
`,
      solution: `w = [2, 3]
b = 5
x = [4, 1]
w2 = [b] + w
x2 = [1] + x
out = sum(p * q for p, q in zip(w2, x2))
answer = 16
`,
      tests: `assert answer == out, 'answer should equal out; work out 5*1 + 2*4 + 3*1'
assert answer == 16, 'answer should be 16'`,
      hints: ['w2 = [5, 2, 3] and x2 = [1, 4, 1].', '5 + 8 + 3.']
    }
  ]
});
