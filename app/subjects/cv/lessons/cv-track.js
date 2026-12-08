(function(){
window.LESSONS.push({
"id": "cv-track",
"num": "5",
"title": "Object Tracking",
"emoji": "🎯",
"color": "rose",
"minutes": 44,
"summary": "Kalman, Hungarian, SORT/DeepSORT, optical flow.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p5-01",
"n": "6.1",
"level": 1,
"q": "Define tracking.",
"a": "Maintain the **identity** and **position** of an object as it moves through a video. Emphasize *identity*: it is not only about knowing where the object is, but that it is the *same person* across frames.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-02",
"n": "6.2",
"level": 1,
"q": "What are the applications?",
"a": "Security cameras, object counting, speed estimation, mobile robots/IoT, self-driving cars.",
"tags": []
},
{
"id": "p5-03",
"n": "6.3",
"level": 1,
"q": "How does detection differ from tracking?",
"a": "Detection processes each frame independently and has no IDs. Tracking links detections over time (data association) and can fill in when detection fails (occlusion, blur).",
"tags": []
},
{
"id": "p5-04",
"n": "6.4",
"level": 2,
"q": "What are the four main approaches?",
"a": "*Slide repeated several times - the lecturer stresses it.*\n\n1. **Detection-based** (tracking-by-detection): *Detection (-> Prediction) -> Association*. Algorithms: **SORT, DeepSORT**.\n2. **Motion-based**: predict motion with a mathematical model - **Kalman filter**.\n3. **Optical-flow-based**: estimate motion by following pixels/features between frames - **Lucas-Kanade, Mean-Shift**.\n4. **Hybrid**.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-05",
"n": "6.5",
"level": 2,
"q": "Describe SORT.",
"a": "*Slide: SORT diagram.*\n\nEach frame: the **detector** outputs boxes -> the **Kalman filter** predicts the positions of existing tracks -> compute the **cost matrix** (1 - IoU between predicted boxes and detections) -> the **Hungarian algorithm** finds the optimal assignment ->\n- *Matched track/object*: **update** the track with the Kalman filter.\n- *Unmatched object (newly detected)*: **create a new track**.\n- *Unmatched track*: keep it for a number of frames (misses), then **remove** it (Remove track).\n\nLightweight, ~260 Hz (Bewley 2016), uses geometry only, no appearance.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-06",
"n": "6.6",
"level": 2,
"q": "Hungarian algorithm - explain following the slide figures.",
"a": "*Slide shows: Alice/Bob/Dora cost table, weighted bipartite graph, detection x tracking matrix.*\n\nAssignment problem: N people - M jobs, each pair has a cost; choose a one-to-one matching that **minimizes the total cost**. Bipartite graph: people on one side, jobs on the other, edge weight = cost. **When the number of rows != number of columns** (more jobs than people), add **dummy rows/columns with a large cost (the slide uses 90)** to make the matrix square; a solution that pairs something with a dummy means \"not assigned\". In tracking: rows = predicted tracks, columns = new detections; cost = 1 - IoU (SORT) or feature-vector distance (DeepSORT). A pair assigned to a dummy means a new detection becomes a new track / a track lost its detection. Complexity O(n³) versus O(n!) for brute force. Maximizing IoU is equivalent to minimizing -IoU.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-07",
"n": "6.7",
"level": 2,
"q": "What is the Kalman filter used for in tracking?",
"a": "*Slide: \"Kalman filter: predicting object's position\".*\n\nEstimates the state (position, velocity) from noisy observations; **Predict -> Correct (Update)** repeated every frame.\n- **Motion model**: x_t = F x_{t-1} + w. The slide writes p(t)=p(t-1)+v·... (⚠️ correct form is p(t)=p(t-1)+**v·Δt**, v constant -> **constant-velocity model**), F = state transition matrix.\n- **Predict**: x̂⁻ = F x̂; P⁻ = F P Fᵀ + Q (Q = process noise - \"Noise model\").\n- **Update/Motion correction**: K = P⁻Hᵀ(HP⁻Hᵀ + R)⁻¹; x̂ = x̂⁻ + K(z - Hx̂⁻); P = (I - KH)P⁻ (R = measurement noise).\n- In SORT: 7-dimensional state **[u, v, s, r, u̇, v̇, ṡ]** (center, area, *constant* aspect ratio, and velocities of u, v, s).",
"tags": [
"SLIDE",
"WARNING"
]
},
{
"id": "p5-08",
"n": "6.8",
"level": 3,
"q": "What is the meaning of the Kalman gain K?",
"a": "The trust weight between the **prediction** and the **observation**. Small measurement noise (R) -> large K -> trust the observation. Good model/small Q -> small K -> trust the prediction. It is the optimal least-squares weighted average (optimal for linear-Gaussian models).",
"tags": []
},
{
"id": "p5-09",
"n": "6.9",
"level": 3,
"q": "What happens when an object is occluded? How does Kalman help?",
"a": "No detection -> **only the predict step runs** (guessing from velocity), and the uncertainty P grows; when the object reappears near the predicted position it is matched again -> the ID is kept. If it is lost beyond the age limit (max_age) -> the track is removed.",
"tags": []
},
{
"id": "p5-10",
"n": "6.10",
"level": 3,
"q": "What are the limits of SORT? How does DeepSORT overcome them?",
"a": "*Slide: Deep-SORT.*\n\nSORT uses only IoU/motion -> many **ID switches** with long occlusion, crossing objects, camera shake, non-linear motion.\n**DeepSORT** adds **appearance features (appearance embedding)** from a re-ID CNN (128-d, learned by metric learning) and:\n- Combined cost: **cosine appearance distance** + **Mahalanobis distance** from the Kalman filter (gating);\n- **Matching cascade**: prioritize recently seen tracks, then older ones;\n- Then IoU for the still-unassigned tracks.\n-> Reduces ID switches by ~45% (per the paper), at the cost of being slower because a CNN extracts features. The slide also contrasts \"Sort and Deep-SORT for Mobile Robotics\" with new assignment metrics.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-11",
"n": "6.11",
"level": 3,
"q": "Why use IoU, Euclidean or cosine in association?",
"a": "*Slide: \"Any similarity/distance function\".*\n\nIoU: good when frames are consecutive and objects move little. Euclidean (centers): when boxes change a lot or are cropped. Cosine on embeddings: when you need to follow appearance under occlusion/crossing. They can be **combined** (hybrid) by a weighted sum.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-12",
"n": "6.12",
"level": 3,
"q": "Mahalanobis distance for gating - what does it mean?",
"a": "d² = (z-Hx̂)ᵀS⁻¹(z-Hx̂) measures distance while accounting for the **uncertainty** of the prediction; it is compared to the χ² distribution to reject statistically impossible pairings - stronger than Euclidean distance.",
"tags": []
},
{
"id": "p5-13",
"n": "6.13",
"level": 3,
"q": "What is optical flow? Write the equation.",
"a": "*Slide.*\n\nThe apparent motion field of pixels between two frames.\n- **Assumption (brightness constancy)**: I(x,y,t) = I(x+dx, y+dy, t+dt).\n- **First-order Taylor** expansion: I(x+dx,y+dy,t+dt) ≈ I + Iₓdx + I_ydy + I_tdt -> Iₓdx + I_ydy + I_tdt = 0.\n- Divide by dt: **Iₓu + I_yv + I_t = 0**, u=dx/dt, v=dy/dt; Iₓ, I_y, I_t are derivatives in x, y and time.\n- **1 equation, 2 unknowns (u,v)** -> under-constrained -> **aperture problem** (only the component along the gradient is known).",
"tags": [
"SLIDE"
]
},
{
"id": "p5-14",
"n": "6.14",
"level": 3,
"q": "How does Lucas-Kanade solve the under-constrained problem?",
"a": "Adds the assumption that **flow is constant within a neighborhood window** (e.g. 5×5 -> 25 equations) -> the system A[u v]ᵀ = -b is solved by **least squares**: [u v]ᵀ = (AᵀA)⁻¹Aᵀ(-b). AᵀA = [[ΣIₓ², ΣIₓI_y],[ΣIₓI_y, ΣI_y²]] - exactly the Harris matrix (see Q3.16). Requires **small motion** -> use a **pyramid** (coarse-to-fine) for large motion.",
"tags": []
},
{
"id": "p5-15",
"n": "6.15",
"level": 3,
"q": "Sparse vs dense optical flow.",
"a": "*Slide.*\n\n- **Sparse** (Lucas-Kanade): only at some feature points (corners) -> fast.\n- **Dense** (Horn-Schunck, Farnebäck): every pixel -> gives a full motion map, heavier. Can be visualized with color: hue = direction, saturation = magnitude.\n\n**FlowNet** (Dosovitskiy 2015): a CNN that learns flow directly from two images (encoder-decoder, correlation layer), trained on synthetic data (Flying Chairs). RAFT is the later SOTA.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-16",
"n": "6.16",
"level": 3,
"q": "What is Mean-Shift tracking?",
"a": "*(Mentioned in the slide.)* Finds a local maximum of a distribution (usually the back-projection of a color histogram): iteratively shifts the window to the **centroid** of the high-probability region until convergence. CamShift adapts size/orientation.",
"tags": []
},
{
"id": "p5-17",
"n": "6.17",
"level": 3,
"q": "Background subtraction?",
"a": "*Slide.*\n\nModel the background (mean / Gaussian mixture **MOG2**, KNN); pixels deviating from the model = foreground. Suited to **static** cameras; then morphology filtering + connected components give blobs -> input to the tracker. Limitations: shadows, lighting changes, moving cameras.",
"tags": [
"SLIDE"
]
},
{
"id": "p5-18",
"n": "6.18",
"level": 4,
"q": "Why is the Kalman filter optimal only for linear-Gaussian models? What to do when non-linear?",
"a": "EKF (linearization), UKF (unscented), Particle filter (non-linear, multi-modal motion).",
"tags": []
},
{
"id": "p5-19",
"n": "6.19",
"level": 4,
"q": "How do you evaluate tracking quality? Which metrics?",
"a": "MOTA (aggregates FN, FP, ID switches), MOTP (localization precision), **IDF1** (identity consistency), HOTA (balances detection & association), number of ID switches, Fragmentation.",
"tags": []
},
{
"id": "p5-20",
"n": "6.20",
"level": 4,
"q": "Why is SORT said to be \"very dependent on detector quality\"?",
"a": "Tracking-by-detection: wrong/missing detections -> FP/FN propagate directly into tracks. Kalman only covers short-term gaps. Hence \"a better detector\" often improves MOT more than \"a more complex tracker\" (a well-known result).",
"tags": []
},
{
"id": "p5-21",
"n": "6.21",
"level": 4,
"q": "Compare detection-based tracking with optical-flow-based tracking.",
"a": "Detection-based: durable identity, suited to multiple objects, but needs a detector running every frame. Flow-based: no need to know the object class, very fast, but **drifts** (accumulated error) and fails with occlusion/lighting change. Hybrid: detector runs every k frames, flow/Kalman interpolates in between.",
"tags": []
},
{
"id": "p5-22",
"n": "6.22",
"level": 4,
"q": "A person walks behind a pillar and comes out with a new ID. Explain the cause and propose fixes.",
"a": "The track was removed because it exceeded max_age, or IoU failed to match because the Kalman prediction was wrong (the constant-velocity assumption does not hold). Fixes: increase max_age, add re-ID appearance (DeepSORT), use a better motion model, global (offline) association, BoT-SORT/ByteTrack (which also use low-score detections).",
"tags": []
}
]
});
})();
