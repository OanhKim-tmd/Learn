(function(){
window.LESSONS.push({
"id": "cv-intro",
"num": "0",
"title": "Big Picture and Introduction",
"emoji": "🧭",
"color": "mint",
"minutes": 28,
"summary": "Whole-course picture, what computer vision is, why it is hard, applications.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p0-00",
"n": "",
"level": 2,
"q": "Big picture: classical vs learned approach per problem",
"a": "The red thread running through the whole course:\n\n| Problem | \"Classical\" (hand-crafted) approach | \"Learned\" (deep) approach |\n|---|---|---|\n| Image representation | Harris, SIFT, HOG, Haar | CNN (LeNet, VGG, ResNet...) |\n| Classification | SVM, k-NN, AdaBoost | softmax / fully-connected |\n| Detection | Sliding window + Viola-Jones | R-CNN → Faster R-CNN, FCOS, YOLO |\n| Segmentation | Color thresholding, edges, morphology | Encoder–decoder (SegNet, TableSegNet) |\n| Tracking | Kalman, Optical flow (Lucas–Kanade) | DeepSORT, FlowNet |\n| 3D | Stereo + epipolar geometry | Depth from video / deep networks, pseudo-LiDAR |\n\nThe course covers: Introduction → Image Formation & Color → Local Features & Matching → Image Recognition → Object Detection & Segmentation → Object Tracking → 3D Reconstruction (+ the TableSegNet paper). The lecturer very often asks \"synthesis\" questions.",
"tags": [
"LECTURER"
]
},
{
"id": "p0-01",
"n": "0.1",
"level": 1,
"q": "What is Computer Vision?",
"a": "An interdisciplinary field that enables computers to achieve \"high-level understanding\" from digital images/video. The emphasis is on **high-level**: it is not just pixel processing but extracting semantics (what the object is, where it is, what it is doing, how far from the camera).",
"tags": []
},
{
"id": "p0-02",
"n": "0.2",
"level": 2,
"q": "Distinguish Image Processing, Image Analysis (and Computer Vision).",
"a": "Slide: \"Image Processing vs. Analysis\".\n\n- *Image processing*: image → image (denoising, contrast enhancement, sharpening, color-space conversion).\n- *Image analysis*: image → measurements/features/descriptions (measuring area, counting, edge detection, feature extraction).\n- *Computer vision*: image → understanding/decision (recognizing faces, self-driving cars). It has an AI/inference nature.\n\nThe three lie on a spectrum with no hard boundary.",
"tags": [
"SLIDE"
]
},
{
"id": "p0-03",
"n": "0.3",
"level": 3,
"q": "What tasks does the \"Word Lens\" example in the slide involve? What CV problem is each task?",
"a": "Text detection (object detection) → Character recognition (OCR = classification) → Language translation (NLP). The message: a real application is a **pipeline** of several modules, CV is only the first part; errors in an earlier module propagate to later ones (error propagation).",
"tags": [
"SLIDE"
]
},
{
"id": "p0-04",
"n": "0.4",
"level": 4,
"q": "If you had to design a traffic-sign reading system, how would you split the pipeline and which technique would you choose at each step?",
"a": "Hints:\n\n1. Preprocessing / convert to HSV to filter red/blue.\n2. Detection (Viola-Jones/YOLO/FCOS) or color segmentation + filtering regions by area and aspect ratio.\n3. Crop the region, normalize its size.\n4. Classification (HOG+SVM or CNN).\n5. (Optional) tracking across frames to stabilize results (SORT).\n\nState the trade-offs clearly: real-time speed vs accuracy, and training data (GTSRB, Zalo AI Challenge).",
"tags": []
},
{
"id": "p0-05",
"n": "1.1",
"level": 1,
"q": "List the CV applications in the slide.",
"a": "Word Lens (translating text in images), Visual-Semantic Alignment (image ↔ description sentence / image captioning), Autonomous Vehicle, ADAS (driver assistance: lane-departure warning, traffic-sign recognition, emergency braking), AOI (automated optical inspection in manufacturing), document image analysis.",
"tags": []
},
{
"id": "p0-06",
"n": "1.2",
"level": 1,
"q": "What is a digital image mathematically?",
"a": "A discrete function I(x,y) or an H×W (×C channels) matrix of integers. The slide illustrates the vector \"(213,198,170,174,88,97,...)\": to a computer, an image is just a sequence of numbers.",
"tags": []
},
{
"id": "p0-07",
"n": "1.3",
"level": 1,
"q": "How do digital and analog data differ?",
"a": "Analog: continuous in space and amplitude. Digital: **sampling** in space + **quantization** of amplitude → finite numbers with a finite number of bits. A camera is an analog → digital converter (ADC).",
"tags": [
"SLIDE"
]
},
{
"id": "p0-08",
"n": "1.4",
"level": 2,
"q": "Why is Computer Vision hard?",
"a": "Slide: \"Why Computer Vision is Hard\".\n\nEmphasize the **semantic gap**: humans see \"a cat\", the machine sees a matrix of numbers. Sources of variation:\n\n1. Viewpoint – same object, completely different matrix of numbers.\n2. Illumination – e.g. \"blue\" under different light sources gives different RGB values.\n3. Occlusion, 4. Deformation, 5. Background clutter, 6. Intra-class variation (many kinds of chairs), 7. Scale, 8. Noise/blur/compression.\n\nAlso: the problem is **ill-posed** – 3D → 2D loses depth information, many 3D scenes yield the same image.",
"tags": [
"SLIDE"
]
},
{
"id": "p0-09",
"n": "1.5",
"level": 2,
"q": "What does \"trillion sensor world\" mean and how does it relate to CV?",
"a": "Slide: the number of sensors (cameras, IoT) grows enormously → huge amounts of visual data that people cannot possibly watch → machines must understand it themselves. It is also a reason for the deep learning boom (data + GPU).",
"tags": [
"SLIDE"
]
},
{
"id": "p0-10",
"n": "1.6",
"level": 3,
"q": "Taxonomy of topics (slide 16) – explain how you organize CV topics.",
"a": "You can present it along an axis: *low-level* (filtering, edges, color, features) → *mid-level* (segmentation, matching, tracking, multi-view geometry) → *high-level* (recognition, detection, scene understanding).",
"tags": [
"SLIDE"
]
},
{
"id": "p0-11",
"n": "1.7",
"level": 3,
"q": "Why is CV called \"interdisciplinary\"?",
"a": "Mathematics (probability, linear algebra, optimization), physics (optics, geometry), visual biology, ML/AI, engineering (sensors, hardware).",
"tags": []
},
{
"id": "p0-12",
"n": "1.8",
"level": 4,
"q": "Marr said vision proceeds in 3 levels; does modern CV follow that order?",
"a": "Marr: primal sketch (edges, blobs) → 2.5D sketch (depth, surface orientation) → 3D model. Deep learning learns end-to-end, but analyzing the inside of a CNN shows shallow layers learn edges/texture and deep layers learn parts/objects → resembling Marr's hierarchy in an *emergent* way.",
"tags": []
},
{
"id": "p0-13",
"n": "1.9",
"level": 4,
"q": "Why is there a growing trend of \"feature learning\" over \"feature engineering\"? Are there cases where feature engineering is still better?",
"a": "Yes: little data, embedded/low-power devices (the Suleiman et al. paper on the slide compares HOG vs CNN energy), need for explainability, need to run real-time on CPU (Haar cascade).",
"tags": [
"SLIDE"
]
}
]
});
})();
