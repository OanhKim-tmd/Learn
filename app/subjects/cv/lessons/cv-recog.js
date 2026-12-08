(function(){
window.LESSONS.push({
"id": "cv-recog",
"num": "3",
"title": "Image Recognition",
"emoji": "🧠",
"color": "lavender",
"minutes": 52,
"summary": "LeNet to ResNet, HOG, learning theory, metrics.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p3-01",
"n": "4.1",
"level": 1,
"q": "How is the image recognition problem formulated mathematically?",
"a": "f: Rᵈ → Y; x ↦ y = f(x). x is a feature vector (e.g. a 28×28 image gives d = 784), y is a label (e.g. '5'). Finding the function f from data is **supervised learning**. Discrete labels → **classification**; continuous → **regression**.",
"tags": [
"SLIDE"
]
},
{
"id": "p3-02",
"n": "4.2",
"level": 1,
"q": "What are the two main blocks of a recognition system?",
"a": "**Feature extraction** (image → x ∈ Rᵈ) + **Classification** (x → y), e.g. the linear classifier y = sign(Σ wᵢxᵢ + b).",
"tags": [
"SLIDE"
]
},
{
"id": "p3-03",
"n": "4.3",
"level": 1,
"q": "Why is the image in the slide (\"Why image recognition is hard\") difficult to recognize?",
"a": "Variation in pose, handwriting style, lighting, size, noise, and similarity between classes (4 vs 9, 1 vs 7).",
"tags": []
},
{
"id": "p3-04",
"n": "4.4",
"level": 1,
"q": "What properties should a good feature have?",
"a": "**Informative** (improves performance), **Non-redundant** (removing it does not reduce performance), **Explainable** (understandable by humans).",
"tags": [
"SLIDE"
]
},
{
"id": "p3-05",
"n": "4.5",
"level": 2,
"q": "Feature Engineering vs Feature Learning: state the differences.",
"a": "- *Engineering*: uses expert knowledge to design features (HOG, SIFT, Haar). Pipeline: **Creation → Selection → Extraction → Validation**. Quote from Andrew Ng: *\"Coming up with features is difficult, time-consuming, requires expert knowledge.\"*\n- *Learning* (LeCun 2010): the network learns features automatically from data, **hierarchical, end-to-end**: pixels → edges → parts → objects.",
"tags": [
"SLIDE"
]
},
{
"id": "p3-06",
"n": "4.6",
"level": 2,
"q": "Examples of \"Feature extraction\" for: ICR, color images, radio signals.",
"a": "Each data type (Object) is vectorized into a \"Vector\": ICR (characters → pixels/strokes), color images (color histogram, pixels), radio (frequency spectrum via FFT). Key point: features depend on the application domain (domain-specific).",
"tags": [
"SLIDE"
]
},
{
"id": "p3-07",
"n": "4.7",
"level": 2,
"q": "What is the architecture of LeNet-5?",
"a": "Input 32×32 → **C1**: conv 5×5, 6 feature maps of 28×28 → **S2**: subsampling/pooling 2×2 → 6@14×14 → **C3**: conv 5×5, **16** feature maps of 10×10 → **S4**: 16@5×5 → **C5**: conv 5×5 → 120 → **F6**: 84 → **Output**: 10 classes. Uses tanh/sigmoid; later replaced by ReLU.",
"tags": [
"SLIDE"
]
},
{
"id": "p3-08",
"n": "4.8",
"level": 2,
"q": "What does the convolution operation do? What is a kernel/filter?",
"a": "Slide a small filter (kernel) over the image; at each position take the sum of element-wise products → feature map. A kernel detects a local pattern. Example: the **edge detection kernel** (Sobel) [-1 0 1; -2 0 2; -1 0 1] detects vertical edges. What is special about CNNs: **kernels are learned**, not hand-designed.\n\n⚠️ In practice deep learning computes *cross-correlation* (the kernel is not flipped); since the kernel is learned, this makes no difference.",
"tags": [
"SLIDE",
"WARNING"
]
},
{
"id": "p3-09",
"n": "4.9",
"level": 2,
"q": "How is HOG (Histogram of Oriented Gradients) computed?",
"a": "Slide: \"Gradient feature [gx,gy]\", \"Discrete direction: sampling\", \"concatenation\".\n\n1. Compute the gradients gx, gy at each pixel.\n2. **Magnitude** Mag = √(gx²+gy²) and **direction** Ang = arctan(gy/gx). ⚠️ *The slide writes the squared form (gx², gy²) – this is a way of writing it to contrast with the nonlinear operation; the correct formulation is the square root and the arctan of the ratio.*\n3. **Discretize the direction** into 8 bins (sampling), accumulating magnitudes per bin within each **cell**.\n4. **Concatenate** the histograms of the cells → vector. Slide example: a 4×4 grid of cells × 8 orientations = **4×4×8 = 128 dimensions**.\n5. (Original Dalal–Triggs version) normalization over overlapping **blocks**.",
"tags": [
"SLIDE",
"WARNING"
]
},
{
"id": "p3-10",
"n": "4.10",
"level": 3,
"q": "Why is HOG commonly used with SVM, and what are the MNIST error rates?",
"a": "Slide: MNIST table. Test errors on the slide: **1-layer NN 12.0%; …5.0; 4.7; 1.4; LeNet-4 1.1; 0.95; 0.61; 0.23**. Reading the table: from the 1-layer linear network at 12% down to LeNet-4 at 1.1% → adding hidden layers + convolution reduces the error by an order of magnitude. Gradient in HOG (slide): **gx = I(x+1,y)−I(x−1,y)** (or Sobel 3×3), **gy** similarly; magnitude √(gx²+gy²), direction atan2(gy,gx); 8×8 cells, 9-bin histogram, 16×16 block normalization. HOG+SVM: high-dimensional vector, few samples, large margin → SVM is a good fit.\n\nk-NN 5.0% → 2-layer NN 4.7% → SVM (raw pixels) 1.4% → LeNet-5 0.95% → **SVM + HOG 0.61%** → **MCDNN (Multi-Column DNN) 0.23%**.\n\nWorth noting: **HOG+SVM (0.61) beats LeNet-5 (0.95)** – i.e. *good features + a simple classifier* can beat a shallow network; but *deep and wide, multi-column (MCDNN)* beats everything. The lecturer's message: there is no \"free lunch\"; what matters is fundamentally the **features**.",
"tags": [
"SLIDE"
]
},
{
"id": "p3-11",
"n": "4.11",
"level": 3,
"q": "What is the \"handcrafted convolution\" in C3 of LeNet-5? Why does it have 1,516 parameters?",
"a": "Slide: very characteristic of the lecturer.\n\nC3 does not fully connect the 6 maps of S2 to the 16 output maps; each output map is connected to only a **subset** (a manually designed connection table). Thanks to this:\n- (1) fewer parameters: **1,516** instead of the \"normal\" full convolution **5×5×6×16 (+16 biases) = 2,416 (~2,400+)**;\n- (2) it **breaks symmetry** so that the maps learn different, complementary features.\n\nIn the slide: m⁽ˡ⁻¹⁾=6, m⁽ˡ⁾=16, K=5×5. Check: C1 = (5×5+1)×6 = 156 parameters. Modern CNNs use full convolution.",
"tags": [
"SLIDE"
]
},
{
"id": "p3-12",
"n": "4.12",
"level": 3,
"q": "Why do we need nonlinear activation functions? Relate HOG vs CNN.",
"a": "Slide: \"Non-linear transform of features\", \"Nonlinearity: HOG vs CNN\".\n\nIf we only stack linear layers (conv/FC), **the whole network is still just a linear map** → no increase in representational power. Nonlinearities in a CNN: **ReLU/tanh/sigmoid**. Nonlinearities in HOG: **gradient magnitude (square root of the sum of squares), arctan for the direction, block normalization** – i.e. HOG is also a \"shallow network with hand-designed nonlinearities\" (paper by Suleiman: *\"Towards closing the energy gap between HOG and CNN features\"*).",
"tags": [
"SLIDE"
]
},
{
"id": "p3-13",
"n": "4.13",
"level": 3,
"q": "\"Deep\" vs \"Shallow\", \"Domain specific feature\" vs \"Designed architecture\" in the slide?",
"a": "HOG = *domain-designed* features (shallow: 1–2 fixed processing stages). CNN = *designed architecture*, with features produced by learning (deep). Same general structure: conv/gradient → nonlinearity → pooling/histogram → classifier.",
"tags": []
},
{
"id": "p3-14",
"n": "4.14",
"level": 3,
"q": "How does the number of layers (depth) relate to performance?",
"a": "Slide \"#Layers vs Performance\" – bar chart of ILSVRC top-5 error. Exact numbers in the figure: 2010: 28.2 → 2011: 25.8 → **AlexNet 2012: 16.4 (8 layers)** → 2013: 11.7 → **VGG 2014: 7.3 (19 layers)** → **GoogLeNet 2014: 6.7 (22 layers)** → **ResNet 2015: 3.57 (152 layers)** – surpassing human level (~5.1). Trend: deeper → lower error. But simply stacking more layers makes training hard (vanishing gradient, *degradation*: a 56-layer net is worse than a 20-layer net even on the training set) → ResNet uses skip connections y=F(x)+x.\n\n⚠️ The lecturer often points at a bar and asks: \"why was 2012 the biggest jump?\" → ReLU, GPUs, dropout, the large ImageNet dataset, data augmentation.",
"tags": [
"SLIDE",
"WARNING"
]
},
{
"id": "p3-15",
"n": "4.15",
"level": 3,
"q": "The figure \"Convolution, Reception\" – what is the Inception module of GoogLeNet?",
"a": "Slide: figure.\n\n⚠️ This is NOT the receptive field but the **Inception** block: the same input goes through parallel 1×1, 3×3, 5×5 conv branches and a 3×3 max-pool, then the outputs are **concatenated** along the channel dimension → the network chooses the scale mix itself. Problem: 5×5 over many channels is very expensive → insert a **1×1 conv for dimensionality reduction (bottleneck)** before the 3×3/5×5, greatly reducing computation/parameters. GoogLeNet has 22 layers yet fewer parameters than AlexNet (~5M vs 60M). Side question: receptive field – two 3×3 layers → 5×5, three layers → 7×7; VGG uses stacked 3×3 (fewer parameters + more nonlinearity than 7×7).",
"tags": [
"SLIDE",
"WARNING"
]
},
{
"id": "p3-16",
"n": "4.16",
"level": 3,
"q": "Why is a CNN better than a fully-connected network on images?",
"a": "(1) **Weight sharing** → fewer parameters (a 5×5 kernel is used over the whole image). (2) **Local connectivity** → matches the locality of images. (3) **Translation invariance/equivariance**. Example: a 224×224×3 image fully connected to 1000 neurons = ~150 million parameters; a 3×3 conv has only 27 weights per filter.",
"tags": []
},
{
"id": "p3-17",
"n": "4.17",
"level": 2,
"q": "What is machine learning?",
"a": "Slide: \"What is ML?\" A learning algorithm takes **training data** → produces a **trained machine**; it takes a **query** → returns an **answer**. (Isabelle Guyon.)",
"tags": [
"SLIDE"
]
},
{
"id": "p3-18",
"n": "4.18",
"level": 3,
"q": "Vapnik's learning problem: write down the risk.",
"a": "- **Expected risk** R(f) = ∫ L(y, f(x)) dP(x,y) – what *we want* to minimize but **cannot compute** because the distribution P is unknown.\n- **Empirical risk** R_emp(f) = (1/n) Σ L(yᵢ, f(xᵢ)) – what *we can compute* on the training set.\n- The slide's three phrases \"What we have / what we can compute / what we expected\": we have sample data → we can compute R_emp → we want the true R (generalization).\n- **Loss function**: classification (0–1 loss), regression (squared), density estimation (−log p).",
"tags": [
"SLIDE"
]
},
{
"id": "p3-19",
"n": "4.19",
"level": 3,
"q": "Model selection and Structural Risk Minimization (SRM)?",
"a": "A model that is too simple → underfit (high bias); too complex → **overfit** (high variance: low R_emp but large R). Vapnik's SRM: choose the model minimizing **R_emp + penalty(complexity, e.g. VC-dimension)** → this is the reason for **regularization**, and the theoretical foundation of **SVM** (maximizing the margin = controlling complexity). In practice: **train/validation/test**, **k-fold cross-validation**.",
"tags": [
"SLIDE"
]
},
{
"id": "p3-20",
"n": "4.20",
"level": 2,
"q": "Explain the confusion matrix and the performance metrics.",
"a": "Slide: \"Performance metric\" – certain to be asked.\n\nMatrix: tn, fp, fn, tp; neg = tn+fp; pos = fn+tp; m = total.\n- **Error rate** = (fn+fp)/m.\n- **Hit rate = Recall = Sensitivity = TPR = tp/pos** = 1 − type II error = **test power**.\n- **False alarm rate = FPR = fp/neg = type I error = 1 − specificity**.\n- **Precision = tp/(fp+tp)** = tp/sel.\n- **F-measure** = 2·P·R/(P+R) (harmonic mean).\n- **BER** (Balanced Error Rate) = (fn/pos + fp/neg)/2 = 1 − (sensitivity+specificity)/2.\n- Curves obtained by varying the threshold θ in sign(f(x)+θ): **ROC** (hit rate vs false alarm), **Lift** (hit rate vs fraction selected), **Precision–Recall**.",
"tags": [
"SLIDE"
]
},
{
"id": "p3-21",
"n": "4.21",
"level": 3,
"q": "Why can accuracy/error rate be misleading? When to use BER/F1/PR curve instead of ROC?",
"a": "Imbalanced data: with 99% negatives, always predicting negative gives 99% accuracy. BER balances the two classes. The **PR curve is more sensitive than ROC** when the positive class is rare because precision depends on the absolute number of false positives (fp), whereas FPR is \"diluted\" by the large neg. Example: detecting boards/objects in images: negatives are almost unlimited → use precision/recall/AP, not FPR.",
"tags": []
},
{
"id": "p3-22",
"n": "4.22",
"level": 4,
"q": "What probability does the AUC of the ROC represent?",
"a": "AUC = the probability that a randomly chosen positive sample has a higher score than a randomly chosen negative sample (Mann–Whitney statistic). AUC = 0.5 is random guessing.",
"tags": []
},
{
"id": "p3-23",
"n": "4.23",
"level": 4,
"q": "Why does SVM work well with HOG while k-NN on pixels does poorly (5.0%)?",
"a": "k-NN on pixels uses Euclidean distance, which is very sensitive to small shifts/rotations (shifting a stroke by 1 pixel makes the distance large); *curse of dimensionality*. HOG gives small positional invariance, and SVM maximizes the margin in the feature space, generalizing well.",
"tags": []
},
{
"id": "p3-24",
"n": "4.24",
"level": 4,
"q": "Why didn't LeNet-5 (1998) dominate immediately, instead of waiting for AlexNet (2012)?",
"a": "Lack of large data (ImageNet), lack of GPUs, sigmoid/tanh causing vanishing gradients, lack of techniques (ReLU, dropout, data augmentation, BatchNorm). AlexNet combined all of them.",
"tags": []
},
{
"id": "p3-25",
"n": "4.25",
"level": 4,
"q": "If we increase the number of network parameters, how does the risk change? (double descent, the modern reality)",
"a": "Classical theory: U-shaped curve. Empirically, over-parameterized networks still generalize well thanks to the implicit regularization of SGD and augmentation → \"double descent\". Worth mentioning to show deeper understanding, but stress that the slides are based on the Vapnik framework.",
"tags": []
},
{
"id": "p3-26",
"n": "4.26",
"level": 2,
"q": "Exercise: how would you do the MNIST/USPS task with k-NN, SVM, CNN and how would you evaluate it?",
"a": "Slide: Labwork.\n\nNormalize the data; compare raw pixels vs HOG; choose hyperparameters by CV (k, C, γ); report error rate and confusion matrix; **error analysis**: inspect the misclassified samples (4↔9, 3↔5↔8) to tell whether the errors come from the data or the model.",
"tags": [
"SLIDE"
]
}
]
});
})();
