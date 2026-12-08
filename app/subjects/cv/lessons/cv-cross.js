(function(){
window.LESSONS.push({
"id": "cv-cross",
"num": "8",
"title": "Cross-chapter and Quick-fire",
"emoji": "⚡",
"color": "pink",
"minutes": 62,
"summary": "Synthesis questions and last-minute checklist.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p8-tips",
"n": "",
"level": 1,
"q": "How to answer an oral question (and what the tiers and tags mean)",
"a": "**Instructor:** Dr. Nguyễn Đức Dũng (VAST / VIASM).\n\nEach chapter has 4 tiers of questions, going from basic to deep:\n\n- 🟢 **L1 – Foundations**: definitions, \"what is this\". You must answer without hesitation.\n- 🟡 **L2 – Mechanism**: \"how does it work, what are the steps\".\n- 🟠 **L3 – Why**: \"why is it designed this way, what happens if you remove it, how does it compare to the other one\".\n- 🔴 **L4 – Deep / beyond the slides**: questions the lecturer uses to tell apart people who attended the lectures from people who only read the slides.\n\n**Tags:** **[SLIDE]** = it is on the slide; **[LECTURER]** = the slide only has a figure/bullets, so the lecturer will most likely explain verbally; **⚠️** = the slide may be abbreviated or wrong, so understand the underlying idea correctly.\n\n**Oral answering tip:** (1) one-sentence definition → (2) mechanism → (3) example → (4) pros/cons. Always tie back to the course's common pipeline: **image → features → classifier/decision**.\n\n## Review notes\n\n- **Slides with only a figure, which the lecturer will explain verbally:** Haar features & integral image, Weighted Boxes Fusion, FCOS, YOLOv8 structure, Kalman equations, optical flow assumption, 8-point algorithm, rectification, 3DDFA/UV map. Re-read these sections very carefully.\n- The **\"Q:\" lines right on the slides** (e.g. \"Q: Why 8 points?\", \"Homework: RGB, CMYK, HSV, HSL, YCbCr – What are the differences? Why are they useful?\") will definitely be asked.\n- If you can't remember a formula, **explain the intuition + an example** first, then state the formula: the lecturer grades understanding, not memorization.\n- Concrete numbers on the slides (accuracy, parameter counts): MNIST (12.0 [1-layer NN]/5.0/4.7/1.4/1.1 [LeNet-4]/0.95/0.61/0.23), ILSVRC top-5 (28.2/25.8/16.4/11.7/7.3/6.7/3.57), LeNet C3 1,516 vs 2.4xx, TableSegNet 8.1M, F1 0.9189.",
"tags": []
},
{
"id": "p8-01",
"n": "9.1",
"level": 3,
"q": "The historical upgrade path: Viola–Jones → HOG+SVM → CNN. What stays the same and what changes?",
"a": "What stays the same: the \"extract features → classify\" framework and sliding window/NMS. What changes: features go from *hand-designed* to *learned*; computation is shared (Fast/Faster R-CNN) instead of blind scanning.",
"tags": []
},
{
"id": "p8-02",
"n": "9.2",
"level": 3,
"q": "Harris, SIFT, HOG, Haar, Lucas–Kanade, CNN: what do they have in common?",
"a": "All rely on **local gradients/derivatives** (edges, orientation): Harris (Ix, Iy), SIFT/HOG (histograms of gradient orientation), Haar (derivative approximated by differences of regions), Lucas–Kanade (Iₓ, I_y, I_t), and the first CNN layers learn kernels resembling Gabor/edge filters. Core truth: *the information lies in intensity changes, not in absolute values.*",
"tags": []
},
{
"id": "p8-03",
"n": "9.3",
"level": 3,
"q": "\"Integral image\" and \"convolution\": what do they have in common?",
"a": "Both are local linear filters; the integral image makes **sums/box filters computable in O(1)** → Haar features (VJ), box-filter approximations of Gaussian/Hessian (SURF).",
"tags": []
},
{
"id": "p8-04",
"n": "9.4",
"level": 3,
"q": "Where does the concept of \"NMS\" appear in the course?",
"a": "Harris (keep local maxima of R), detection (remove duplicate boxes), Canny (edge thinning). Same idea: *keep only local maxima to remove repeated responses*.",
"tags": []
},
{
"id": "p8-05",
"n": "9.5",
"level": 4,
"q": "Where does the \"scale\" problem appear and how is it solved?",
"a": "Harris is not scale-invariant → SIFT scale-space (DoG); sliding window → image pyramid / multi-size windows (Haar: enlarge the feature instead of the image, thanks to the integral image); R-CNN → multi-scale anchors; FCOS/YOLO → multi-level FPN/PAN; Lucas–Kanade → pyramid; segmentation → PSPNet pyramid pooling, multi-scale attention. **A through-line answer like this shows you grasp the big picture.**",
"tags": []
},
{
"id": "p8-06",
"n": "9.6",
"level": 3,
"q": "Where do \"association\" and \"matching\" appear?",
"a": "Keypoint matching (BF/FLANN + ratio test + RANSAC), stereo correspondence, tracking data association (Hungarian), anchor-to-GT assignment (IoU). All are **correspondence** problems.",
"tags": []
},
{
"id": "p8-07",
"n": "9.7",
"level": 3,
"q": "Where does overfitting appear and how is it countered?",
"a": "Classification (SRM, regularization, CV), cascade (hard negatives), detection (augmentation), TableSegNet (small network, 8.1M).",
"tags": []
},
{
"id": "p8-08",
"n": "9.8",
"level": 4,
"q": "Metrics: precision/recall/F1/AP/IoU/MOTA: how do they connect?",
"a": "Recognition: confusion matrix → P/R/F1/ROC. Detection: add IoU to decide TP → AP/mAP. Segmentation: IoU/Dice. Tracking: add identity → MOTA/IDF1. Table detection: P/R/F1 at an IoU threshold.",
"tags": []
},
{
"id": "p8-09",
"n": "9.9",
"level": 4,
"q": "If the lecturer gives you a new problem (e.g. counting motorbikes on a Hanoi street), which technique would you choose, why, and what are the risks?",
"a": "Answer framework: data & requirements (real-time? static camera?) → **detector** (YOLO) because objects are small, dense, occluded → **tracker** (ByteTrack/DeepSORT) so each vehicle is counted once when crossing a line → evaluate with mAP + MOTA/IDF1 + counting error → risks: occlusion, night, rain, NMS removing vehicles that are close together (use Soft-NMS/WBF), ID switches causing double counting.",
"tags": []
},
{
"id": "p8-10",
"n": "9.10",
"level": 4,
"q": "What general limitations of CV does the course not fully resolve?",
"a": "Generalization beyond the data distribution (domain shift), costly labeled data, explainability, adversarial attacks, data bias, causal/deep semantic reasoning (the semantic gap remains).",
"tags": []
},
{
"id": "p8-11",
"n": "10.1",
"level": 1,
"q": "1 grayscale 8-bit pixel represents how many levels? An 8-bit/channel RGB image has how many colors?",
"a": "256. 2²⁴ ≈ 16.7 million colors.",
"tags": []
},
{
"id": "p8-12",
"n": "10.2",
"level": 1,
"q": "How many parameters does LeNet-5 have in total?",
"a": "About 60,000.",
"tags": []
},
{
"id": "p8-13",
"n": "10.3",
"level": 1,
"q": "A 3×3 kernel on a 5×5 image, stride 1, no padding: what is the output size?",
"a": "3×3. Formula: (W − K + 2P)/S + 1.",
"tags": []
},
{
"id": "p8-14",
"n": "10.4",
"level": 1,
"q": "How many parameters does a conv layer have?",
"a": "(K·K·C_in + 1)·C_out.",
"tags": []
},
{
"id": "p8-15",
"n": "10.5",
"level": 2,
"q": "Harris: how do det(M) and trace(M) relate to the eigenvalues?",
"a": "det(M) = λ1λ2 and trace(M) = λ1+λ2.",
"tags": []
},
{
"id": "p8-16",
"n": "10.6",
"level": 1,
"q": "How many dimensions does the SIFT descriptor have? How many bits is ORB?",
"a": "SIFT: 128 = 4×4×8. ORB: 256 bits.",
"tags": []
},
{
"id": "p8-17",
"n": "10.7",
"level": 2,
"q": "Why is the ratio test needed?",
"a": "To reject ambiguous matches.",
"tags": []
},
{
"id": "p8-18",
"n": "10.8",
"level": 2,
"q": "How many additions to compute the sum of one rectangle with an integral image?",
"a": "3: 4 lookups, 3 additions/subtractions.",
"tags": []
},
{
"id": "p8-19",
"n": "10.9",
"level": 2,
"q": "Cascade: do early stages prioritize recall or precision?",
"a": "Recall.",
"tags": []
},
{
"id": "p8-20",
"n": "10.10",
"level": 1,
"q": "What does IoU = 0.5 mean?",
"a": "The intersection area is half of the union area.",
"tags": []
},
{
"id": "p8-21",
"n": "10.11",
"level": 2,
"q": "Which boxes does NMS remove?",
"a": "Boxes of the same class whose IoU with a higher-scoring box exceeds the threshold.",
"tags": []
},
{
"id": "p8-22",
"n": "10.12",
"level": 2,
"q": "What does Faster R-CNN improve over Fast R-CNN?",
"a": "The RPN replaces Selective Search.",
"tags": []
},
{
"id": "p8-23",
"n": "10.13",
"level": 2,
"q": "Which 4 numbers does FCOS predict?",
"a": "(l, t, r, b): the distances from the point to the left, top, right, bottom box edges.",
"tags": []
},
{
"id": "p8-24",
"n": "10.14",
"level": 1,
"q": "What are the two steps of the Kalman filter?",
"a": "Predict and update.",
"tags": []
},
{
"id": "p8-25",
"n": "10.15",
"level": 2,
"q": "What problem does the Hungarian algorithm solve?",
"a": "The assignment problem, O(n³).",
"tags": []
},
{
"id": "p8-26",
"n": "10.16",
"level": 2,
"q": "What does DeepSORT add over SORT?",
"a": "Appearance embedding + matching cascade + Mahalanobis gating.",
"tags": []
},
{
"id": "p8-27",
"n": "10.17",
"level": 2,
"q": "What is the optical flow equation? Why can't it be solved at a single point?",
"a": "Iₓu + I_yv + I_t = 0. One point gives 1 equation for 2 unknowns (u, v) → the aperture problem.",
"tags": []
},
{
"id": "p8-28",
"n": "10.18",
"level": 1,
"q": "Z = ?",
"a": "Z = f·b/d (focal length × baseline / disparity).",
"tags": []
},
{
"id": "p8-29",
"n": "10.19",
"level": 2,
"q": "How many degrees of freedom and what rank does F have? Why is it the \"8-point\" algorithm?",
"a": "7 degrees of freedom / rank 2. 8 points because F has 9 elements minus 1 for the scale factor.",
"tags": []
},
{
"id": "p8-30",
"n": "10.20",
"level": 2,
"q": "How many parameters does TableSegNet have? What are its two main components? What are its segmentation classes?",
"a": "8.1M. Two components: label augmentation and wide kernels. Classes: table, table-border, background.",
"tags": []
}
]
});
})();
