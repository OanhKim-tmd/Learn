(function(){
window.LESSONS.push({
"id": "cv-detect",
"num": "4",
"title": "Object Detection and Segmentation",
"emoji": "📦",
"color": "butter",
"minutes": 58,
"summary": "Viola-Jones, R-CNN family, FCOS, YOLO, segmentation, IoU/AP.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p4-01",
"n": "5.1",
"level": 1,
"q": "Distinguish classification, detection, semantic segmentation and instance segmentation.",
"a": "- Classification: image → 1 label.\n- Detection: image → a set of (bounding box, label, score).\n- Semantic segmentation: each pixel → a class (instances are not distinguished).\n- Instance segmentation: each pixel → class + **instance ID** (Mask R-CNN).\n- Panoptic = semantic + instance.",
"tags": []
},
{
"id": "p4-02",
"n": "5.2",
"level": 1,
"q": "How does detection differ from recognition?",
"a": "Recognition answers *what*; detection answers *what and where* (and how many).",
"tags": []
},
{
"id": "p4-03",
"n": "5.3",
"level": 2,
"q": "What is the color-based segmentation pipeline, with skin detection as an example?",
"a": "Convert to HSV/YCbCr → threshold to create a **binary mask** → **region filtering**: morphological operations (opening to remove small noise, closing to fill holes), connected components, filtering by **area, aspect ratio, solidity** → bounding box. Edge detection (Canny) adds boundaries.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-04",
"n": "5.4",
"level": 2,
"q": "What are the limitations of color-based segmentation?",
"a": "Sensitive to lighting; confuses objects of similar color (wood, skin-colored walls); no semantics. Usable in controlled environments (industry).",
"tags": []
},
{
"id": "p4-05",
"n": "5.5",
"level": 2,
"q": "What is sliding window detection?",
"a": "Scan a fixed-size window over every position and **multiple scales** (image pyramid); for each window extract features → classifier f(x)∈{0,1} (1: object present). Drawbacks: **a huge number of windows** → slow, many duplicate predictions → NMS needed.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-06",
"n": "5.6",
"level": 2,
"q": "What are the 4 key ideas of Viola–Jones?",
"a": "(Viola & Jones, IJCV 2004)\n1. **Haar-like features**: difference between the sum of pixels in white regions and black regions.\n2. **Integral image**: computes the sum over a rectangle in O(1).\n3. **AdaBoost**: selects a few best features out of hundreds of thousands and combines weak classifiers into a strong classifier.\n4. **Cascade**: a chain of classifiers from simple → complex, quickly rejecting most background windows.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-07",
"n": "5.7",
"level": 2,
"q": "How is the integral image computed?",
"a": "ii(x,y) = Σ_{x'≤x, y'≤y} i(x',y'). The sum of rectangle D from 4 points: **Sum(D) = ii(4) + ii(1) − ii(2) − ii(3)** (4 = bottom-right corner, 1 = top-left corner, 2/3 = the other two corners). ii is computed in a single pass: ii(x,y)=i(x,y)+ii(x−1,y)+ii(x,y−1)−ii(x−1,y−1). **The cost of each Haar feature does not depend on its size** → fast at every scale.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-08",
"n": "5.8",
"level": 2,
"q": "How many Haar features are in a 24×24 window, and what is the formula on the slide?",
"a": "Slide \"Number of features\" (table). The total is about **117,941** (≈ 1.2·10⁵; not 160,000), with the types per the table: **43,200 / 8,464 / 27,600 / 20,736 / …** (horizontal 2-rect, vertical 2-rect, 3-rect, 4-rect…). The counting formula for a shape with X×Y base cells of size w×h: **XY · (W+1−w(X+1)/2) · (H+1−h(Y+1)/2)**. Meaning: number of positions along x times number of positions along y times number of valid sizes. More than 117k ≫ 576 pixels → over-complete → AdaBoost picks a few good features. The integral image makes each feature O(1) (4 lookups per rectangle).",
"tags": [
"SLIDE"
]
},
{
"id": "p4-09",
"n": "5.9",
"level": 2,
"q": "What are the 3 steps of AdaBoost in Viola–Jones?",
"a": "Slide: \"Boosting Alg. for learning classifiers\".\n\nInitialize weights wᵢ = 1/N (for positive/negative samples). Repeat t = 1…T:\n1. **Normalize the weights** wₜ,ᵢ ← wₜ,ᵢ / Σⱼ wₜ,ⱼ.\n2. **Build/select a weak classifier hⱼ** (each uses exactly 1 feature + threshold + inequality direction) minimizing the **weighted error** εⱼ = Σ wᵢ|hⱼ(xᵢ) − yᵢ|; pick the best one.\n3. **Update weights**: wₜ₊₁,ᵢ = wₜ,ᵢ · βₜ^{1−eᵢ}, with βₜ = εₜ/(1−εₜ), eᵢ=0 if correct, 1 if wrong → correct samples are down-weighted, wrong samples *relatively* up-weighted → the next round focuses on hard samples.\n\n**Strong classifier**: H(x) = 1 if Σ αₜhₜ(x) ≥ ½ Σ αₜ, with αₜ = log(1/βₜ) – weighted voting. (The slide uses wᵢ, eᵢ.)",
"tags": [
"SLIDE"
]
},
{
"id": "p4-10",
"n": "5.10",
"level": 3,
"q": "Why is the cascade efficient? Analyze with the numbers on the slide.",
"a": "Slide \"Detection cascade\". Stage 1 has only **1 feature**: detection ~100%, false positive ~50%. Stage with ~**5 features**: FP 40% (cumulative 20%). Stage with ~**20 features**: FP 10% (cumulative 2%). That is, the product of rates: FPR=Πfᵢ, DR=Πdᵢ. Key idea: >99.9% of windows are background, so half are rejected right at the cheapest stage; later stages only process surviving windows. Each stage prioritizes **not missing objects** (lower the AdaBoost threshold), and later stages are trained with hard negatives that earlier stages misclassified. Example: 10 stages with fᵢ=0.3, dᵢ=0.99 → FPR≈6·10⁻⁶, DR≈0.90.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-11",
"n": "5.11",
"level": 3,
"q": "Why is Viola–Jones good for frontal faces but poor for tilted/occluded faces?",
"a": "Haar features only encode fixed light–dark patterns (eyes darker than cheeks), which hold for frontal faces; changes in pose/lighting break the pattern. Solutions: train multiple cascades per pose, or use CNNs (MTCNN, RetinaFace).",
"tags": []
},
{
"id": "p4-12",
"n": "5.12",
"level": 3,
"q": "What does the OpenCV `detectMultiScale` code on the slide do?",
"a": "Converts to grayscale (Haar works on intensity), builds the pyramid/window scales, runs the cascade, **merges overlapping windows** (minNeighbors) and returns a list of Rects. Parameters: scaleFactor, minNeighbors, minSize.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-13",
"n": "5.13",
"level": 3,
"q": "Non-Maximum Suppression (NMS) vs Weighted Boxes Fusion (WBF).",
"a": "- **NMS**: sort by score; keep the highest box, **remove** the other boxes whose IoU with it exceeds a threshold; repeat. Simple but **discards information** from the other boxes; threshold too low → lose adjacent objects (crowds); too high → duplicates. Variant: Soft-NMS (reduce score instead of removing).\n- **WBF**: does **not remove** but **blends** the boxes (from multiple models/predictions) of the same cluster into one box that is a *confidence-weighted average* → more accurate coordinates, useful for **ensembles** of several detectors.\n\n**IoU** = |A∩B| / |A∪B|.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-14",
"n": "5.14",
"level": 3,
"q": "How is a face classifier trained (slide \"Training a face classifier\")?",
"a": "Slide figures: **5,000 faces** (cropped, aligned to 24×24) and **~300 million non-face sub-windows** drawn from **9,400 images containing no faces**. Note the extremely skewed ratio → hence the need for a cascade + hard negative mining; normalize window brightness/variance; use validation to choose per-stage thresholds.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-15",
"n": "5.15",
"level": 2,
"q": "From sliding window to R-CNN: what is the motivation?",
"a": "Slide: \"General image object detection?\". Sliding window + CNN is expensive. **Region proposals** (Selective Search, ~2000 regions) replace blind scanning.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-16",
"n": "5.16",
"level": 3,
"q": "Describe R-CNN, Fast R-CNN, Faster R-CNN and their differences.",
"a": "| | R-CNN | Fast R-CNN | Faster R-CNN |\n|---|---|---|---|\n| Proposal | Selective Search (outside the network) | Selective Search | **RPN – Region Proposal Network** (inside the network) |\n| CNN | Run CNN **separately for each** region (~2000 times) | Run CNN **once** on the whole image, take the feature map | Shared feature map for RPN and head |\n| Classification | Separate SVM + separate bbox regressor | **RoI pooling** → FC → softmax + bbox regression (multi-task loss) | RoI pooling + same head as Fast |\n| Speed | ~47 s/image | ~2 s/image | ~0.2 s (5 fps), near real-time |\n| Training | multi-stage | single-stage (except proposals) | end-to-end |\n\nKey point: **sharing computation** in each version.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-17",
"n": "5.17",
"level": 3,
"q": "What is an anchor? How does the RPN work?",
"a": "Slide: Anchor-based Detection. At each position on the feature map place k **anchor boxes** (multiple scales & aspect ratios, e.g. 3 scales × 3 ratios = 9). The RPN predicts: (a) objectness (object or not), (b) bbox offsets (tx,ty,tw,th) relative to the anchor. Anchors act as a \"reference\" turning the problem into a small *classification + regression*. Positive/negative anchors are assigned by IoU with ground truth (>0.7 positive, <0.3 negative).",
"tags": [
"SLIDE"
]
},
{
"id": "p4-18",
"n": "5.18",
"level": 3,
"q": "What do RoI Pooling/RoI Align do?",
"a": "They cut a proposal region of arbitrary size on the feature map into a fixed grid (e.g. 7×7) to feed into the FC layers. RoI Align (Mask R-CNN) uses bilinear interpolation and removes rounding → important for **pixel-accurate masks**.",
"tags": []
},
{
"id": "p4-19",
"n": "5.19",
"level": 3,
"q": "What is FCOS? Why is it \"anchor-free\"?",
"a": "Slide: FCOS. **F**ully **C**onvolutional **O**ne-stage detector. It predicts **at every pixel** of the feature map (like segmentation): for each location inside a ground-truth box, regress 4 distances **(l, t, r, b)** from that point to the four box sides, along with a class score and **center-ness** (which lowers the score of locations far from the center). It uses a multi-level **FPN** to handle scale (assign objects to levels by size, resolving overlap).\n\nPros: removes anchor hyperparameters (number, size, ratio), removes anchor IoU computation, simple, fewer parameters. Cons: many \"low-quality\" locations → center-ness needed.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-20",
"n": "5.20",
"level": 3,
"q": "Compare anchor-based and anchor-free.",
"a": "Anchor-based: stable, many priors but many hyperparameters, extreme pos/neg imbalance (needs focal loss/hard negative mining). Anchor-free: compact, general; handles overlapping objects via FPN/smart label assignment. YOLOv8 moved to anchor-free.",
"tags": []
},
{
"id": "p4-21",
"n": "5.21",
"level": 2,
"q": "One-stage vs Two-stage?",
"a": "Two-stage (R-CNN family): propose then refine → more accurate, slower. One-stage (YOLO, SSD, RetinaNet, FCOS): predict directly in one pass → fast, real-time; formerly less accurate, now roughly comparable thanks to focal loss, FPN, and good label assignment.",
"tags": []
},
{
"id": "p4-22",
"n": "5.22",
"level": 3,
"q": "From detection to segmentation (\"From object detection to segmentation\", \"Convolutional encoder-decoder\")?",
"a": "Instead of boxes, predict a **per-pixel mask**. The **encoder** (conv + pooling/stride) compresses the image into a semantic representation; the **decoder** (upsampling/transposed conv) restores resolution; **skip connections** (U-Net) bring spatial detail from encoder to decoder for sharp boundaries. The network is **fully convolutional** (no FC), so it accepts images of any size.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-23",
"n": "5.23",
"level": 3,
"q": "Evaluating detection: IoU, Precision/Recall, AP, mAP.",
"a": "Slide: Performance measure.\n- A prediction is a **TP** if the class matches and IoU ≥ threshold (0.5; COCO: average over 0.5:0.95). Otherwise FP; an undetected GT is FN.\n- Sort predictions by confidence, draw the **Precision–Recall** curve; **AP** = area under the PR curve (interpolated) for one class; **mAP** = mean of AP over classes.\n- For segmentation: **IoU/Jaccard**, **Dice**, pixel accuracy.\n\nWhy not accuracy? Countless \"background\" cases → dominated by negatives (see Q4.21).",
"tags": [
"SLIDE"
]
},
{
"id": "p4-24",
"n": "5.24",
"level": 3,
"q": "YOLOv8 – what is its structure?",
"a": "Slide: YOLOv8 Structure. **Backbone** (CSPDarknet with C2f modules, SPPF) → **Neck** (PAN/FPN mixing multi-level features) → **Head** (decoupled: separate classification and regression branches; **anchor-free**). Loss: BCE for class + CIoU & **DFL** (Distribution Focal Loss) for box; label assignment by the **Task-Aligned Assigner**. A family n/s/m/l/x; supports detection, segmentation, pose, classification.",
"tags": [
"SLIDE"
]
},
{
"id": "p4-25",
"n": "5.25",
"level": 4,
"q": "Why use CIoU/GIoU instead of L1/L2 for box regression?",
"a": "IoU is the real metric but equals 0 when boxes do not overlap (no gradient). GIoU adds the enclosing box term; DIoU adds center distance; CIoU adds aspect ratio → faster, more stable convergence. L1/L2 are not scale-invariant (a 10 px error on a small object ≠ on a large one).",
"tags": []
},
{
"id": "p4-26",
"n": "5.26",
"level": 4,
"q": "Why do detectors do poorly on small objects? How to address it?",
"a": "The feature map is coarse after many strides; a small object covers only a few pixels. Use FPN/PAN (shallow high-resolution levels), increase input resolution, tiling/slicing, augmentation (mosaic).",
"tags": []
},
{
"id": "p4-27",
"n": "5.27",
"level": 4,
"q": "Compare Viola–Jones with CNN detectors in resources, and when to choose Viola–Jones?",
"a": "VJ: CPU, very light, no GPU, slow training (days), a single rigid object class (faces, license plates). CNN: much more accurate, general, but needs GPU/data. VJ remains valuable for embedded/legacy use.",
"tags": []
},
{
"id": "p4-28",
"n": "5.28",
"level": 4,
"q": "How to handle positive/negative imbalance in one-stage detectors?",
"a": "Focal loss (RetinaNet): FL = −α(1−p)^γ log p down-weights easy negatives; hard negative mining (SSD); soft label assignment.",
"tags": []
},
{
"id": "p4-29",
"n": "5.29",
"level": 4,
"q": "Labwork: detecting traffic signs/license plates/logos/text.",
"a": "Slide. Compare \"ML (sliding window, fully CNN, anchor-based, anchor-free)\" and \"non-ML (image analysis, color + shape)\". Be able to state pros and cons, evaluation metrics (mAP, FPS), and error analysis (confusion with look-alike objects, small, blurry, occluded objects).",
"tags": [
"SLIDE"
]
}
]
});
})();
