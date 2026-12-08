(function(){
window.LESSONS.push({
"id": "cv-local",
"num": "2",
"title": "Local Features and Matching",
"emoji": "🔍",
"color": "pink",
"minutes": 36,
"summary": "Harris, SIFT, SURF, ORB, matching, RANSAC, homography.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p2-01",
"n": "3.1",
"level": 1,
"q": "What is a local feature? What is a keypoint?",
"a": "A local region/point in an image that is salient and can be recognized again in another image: **corner, edge, blob, region**. Keypoint = location (and scale, orientation); descriptor = a vector describing the region around the keypoint.",
"tags": []
},
{
"id": "p2-02",
"n": "3.2",
"level": 1,
"q": "What are the three steps of the pipeline and the corresponding algorithms?",
"a": "- Detection: Harris (corner), (DoG of SIFT, FAST...)\n- Description: SIFT, SURF, ORB\n- Matching: Brute-force, FLANN, + outlier filtering with RANSAC.",
"tags": [
"SLIDE"
]
},
{
"id": "p2-03",
"n": "3.3",
"level": 1,
"q": "Why choose corners rather than flat regions or straight edges?",
"a": "Flat region: shifting the window in any direction changes nothing, so it cannot be localized. Edge: shifting along the edge changes nothing, giving the **aperture problem**; it can be localized in only one dimension. Corner: shifting in any direction changes the window strongly, so it is localized accurately in 2D.",
"tags": []
},
{
"id": "p2-04",
"n": "3.4",
"level": 2,
"q": "What are the five criteria of a good keypoint?",
"a": "1. **Repeatability** - can be detected again in another image/condition.\n2. **Effectiveness (distinctiveness)** - unique and information-rich, so it can be matched accurately.\n3. **Invariance** - to geometric transformations (rotation, scale...) and to noise/illumination.\n4. **Efficiency** - fast to compute.\n5. **Fast matching**.\n\nRemember: some criteria **conflict with each other** (e.g. the more invariant, the less distinctive; the more accurate, the slower).",
"tags": [
"SLIDE"
]
},
{
"id": "p2-05",
"n": "3.5",
"level": 2,
"q": "Describe the 5 steps of Harris.",
"a": "1. Convert to grayscale.\n2. Compute gradients Ix, Iy (Sobel).\n3. Compute the **second-moment matrix** (structure tensor) at each pixel, with a Gaussian weighting window w:\n   M = Σ w(x,y) · [[Ix², IxIy],[IxIy, Iy²]]\n4. Corner response function: **R = det(M) − k·trace(M)²**, k ≈ 0.04–0.06 (det = λ1λ2, trace = λ1+λ2).\n5. Threshold R > T and apply **Non-Maximum Suppression** (keep local maxima).",
"tags": [
"SLIDE"
]
},
{
"id": "p2-06",
"n": "3.6",
"level": 2,
"q": "What is the meaning of the eigenvalues of M?",
"a": "λ1 ≈ λ2 ≈ 0: flat region. One large λ, one small λ: edge. Both large: corner (R large and positive). Edge: R < 0. Harris avoids computing eigenvalues directly (square roots are costly) by using det and trace.",
"tags": []
},
{
"id": "p2-07",
"n": "3.7",
"level": 2,
"q": "How is the SIFT descriptor built?",
"a": "Take a 16×16 window around the keypoint (already rotated to the dominant orientation, at the correct scale) → divide into a **4×4 grid of cells** → for each cell compute a gradient-orientation histogram with **8 bins** → 4×4×8 = **128 dimensions**. Then L2-normalize the vector, clip at 0.2, and renormalize to resist illumination changes.",
"tags": [
"SLIDE"
]
},
{
"id": "p2-08",
"n": "3.8",
"level": 2,
"q": "Brute-force vs FLANN?",
"a": "- BF: matches each descriptor against all descriptors of the other image; distance: L2 for SIFT/SURF (float), **Hamming** for ORB/BRIEF (binary). Exact, O(N·M).\n- FLANN: index structures (kd-tree/LSH) for **approximate nearest neighbours**; very fast on large sets, but approximate.",
"tags": [
"SLIDE"
]
},
{
"id": "p2-09",
"n": "3.9",
"level": 3,
"q": "What is Harris invariant to, and what is it not invariant to?",
"a": "- Invariant to **rotation** (the eigenvalues of M do not change under rotation).\n- Partially invariant to **brightness shift** (adding a constant; gradients unchanged) but **not** fully to **brightness scaling** (the threshold is affected).\n- **NOT scale-invariant**: zooming in on a corner makes it look like an edge/flat region within a fixed window. → This is the motivation for SIFT (scale-space).",
"tags": []
},
{
"id": "p2-10",
"n": "3.10",
"level": 3,
"q": "How does SIFT achieve scale and rotation invariance?",
"a": "(Needs to be explained beyond the slide.)\n\n1. Scale-space: the image is Gaussian-blurred at multiple σ, organized in octaves; compute the **Difference of Gaussians (DoG)**, which approximates the Laplacian-of-Gaussian.\n2. Keypoint = local extremum in (x,y,σ) space (compared with 26 neighbours), refined to sub-pixel, rejecting low-contrast points and points lying on edges (using the Hessian matrix, similar to the Harris idea).\n3. Assign a **dominant orientation** from the gradient-orientation histogram around the keypoint (36 bins) → every descriptor is computed relative to this orientation → rotation invariance.\n4. 128-d descriptor as above.\n\nIllumination invariance: gradients (derivatives) cancel brightness shifts, vector normalization cancels scaling.",
"tags": [
"LECTURER"
]
},
{
"id": "p2-11",
"n": "3.11",
"level": 3,
"q": "Compare SIFT, SURF, ORB.",
"a": "| | SIFT | SURF | ORB |\n|---|---|---|---|\n| Detector | DoG | Hessian approximated with box filters + **integral image** | **FAST** + Harris score, pyramid |\n| Descriptor | 128-d float (gradient histogram) | 64-d float (Haar wavelet responses) | **256-bit binary (rBRIEF)**, oriented |\n| Distance | L2 | L2 | **Hamming** (XOR + popcount) |\n| Speed | slow | faster than SIFT | **fastest**, real-time, mobile |\n| License | was patented (expired 2020) | still patented | **free** (OpenCV) |\n| Accuracy / scale invariance | best | close to SIFT | worse (scale via coarse pyramid) |\n\nORB = **O**riented FAST + **R**otated BRIEF: orientation is added via the **intensity centroid** so BRIEF becomes rotation-invariant.",
"tags": [
"SLIDE"
]
},
{
"id": "p2-12",
"n": "3.12",
"level": 3,
"q": "Why is a binary descriptor (ORB) fast to match?",
"a": "Hamming distance is just XOR + bit counting (a single `popcnt` CPU instruction), and memory is 32 bytes versus 512 bytes (128 floats). The trade-off is lower distinctiveness.",
"tags": []
},
{
"id": "p2-13",
"n": "3.13",
"level": 3,
"q": "How do you know whether a match is correct? (Lowe's ratio test, cross-check, RANSAC)",
"a": "(Beyond the slide, but the slide covers RANSAC.)\n\n- **Ratio test**: take the 2 nearest neighbours d1, d2; keep the match if d1/d2 < 0.7–0.8. A correct match has one clearly standout neighbour; repeated structures (windows, tiles) give d1≈d2 → rejected.\n- **Cross-check**: A→B and B→A must agree.\n- **RANSAC**: iterate: randomly pick a small sample (4 pairs for a homography, 8 for F) → estimate the model → count **inliers** under an error threshold → keep the model with the most inliers → re-estimate using all inliers. Because **least squares is sensitive to outliers**, RANSAC tolerates ~50%+ outliers.",
"tags": []
},
{
"id": "p2-14",
"n": "3.14",
"level": 4,
"q": "How many RANSAC iterations are needed?",
"a": "N = log(1−p) / log(1−w^s), where p = desired probability of getting at least one clean sample (0.99), w = inlier ratio, s = minimal sample size. Example: w=0.5, s=4 → N≈72. N grows very fast with more outliers or larger s → this is why the **8-point algorithm costs more than the 4-point one** in RANSAC.",
"tags": []
},
{
"id": "p2-15",
"n": "3.15",
"level": 4,
"q": "Panorama stitching: what are the steps and the geometric model?",
"a": "Detect+describe → match → RANSAC estimates the **homography H (3×3, 8 degrees of freedom)** → warp the images → blend (feather/multi-band) to fix the seam. A homography is valid when the scene is planar **or** the camera only rotates about its optical center (no translation).",
"tags": []
},
{
"id": "p2-16",
"n": "3.16",
"level": 4,
"q": "Link Harris with Lucas–Kanade from the tracking topic.",
"a": "The matrix AᵀA in Lucas–Kanade is exactly the Harris second-moment matrix M. If M is invertible (both eigenvalues large = corner) the flow is solvable; at an edge it is degenerate (aperture problem). Hence the KLT tracker follows exactly the \"good features to track\" (Shi–Tomasi uses min(λ1,λ2)). **This is a great question to score points on.**",
"tags": []
},
{
"id": "p2-17",
"n": "3.17",
"level": 4,
"q": "Why does the SIFT descriptor use orientation histograms instead of raw pixel values?",
"a": "Pixels are sensitive to brightness, small shifts and noise; histograms within a cell give **tolerance to small positional errors** (similar to pooling), and gradients give illumination invariance. This idea is reused later in **HOG** (Part 4) and shares common ground with **pooling** in CNNs.",
"tags": []
},
{
"id": "p2-18",
"n": "3.18",
"level": 4,
"q": "When do local features fail? How does deep learning replace them?",
"a": "Failures: low-texture regions (white walls), repeated patterns, day/night changes, large viewpoint changes. Replacements: SuperPoint, D2-Net, SuperGlue/LoFTR (learned detector, descriptor and matcher).",
"tags": []
}
]
});
})();
