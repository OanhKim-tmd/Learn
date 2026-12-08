(function(){
window.LESSONS.push({
"id": "cv-3d",
"num": "6",
"title": "3D Reconstruction",
"emoji": "🧊",
"color": "mint",
"minutes": 66,
"summary": "Pinhole, stereo, epipolar geometry, disparity, 3DDFA.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p6-01",
"n": "7.1",
"level": 1,
"q": "Which ways of acquiring 3D data appear in the slides?",
"a": "3D scanning (laser/structured light – Revopoint), **photogrammetry** (from many 2D images), **CT (Computerized Tomography)** (volume reconstruction from X-ray projections at many angles), **video → depth** (moving camera, learned depth), **stereo vision** (two cameras), Kinect/LiDAR.",
"tags": []
},
{
"id": "p6-02",
"n": "7.2",
"level": 1,
"q": "Why do we need at least 2 images to recover depth?",
"a": "One image = a 3D → 2D projection, so depth is lost (every point on the same ray through the camera centre gives the same image point). Two viewpoints give two rays, and their **intersection (triangulation)** = the 3D position. (Humans have two eyes.)",
"tags": []
},
{
"id": "p6-03",
"n": "7.3",
"level": 2,
"q": "What is the pinhole camera model?",
"a": "A 3D point (X,Y,Z) projects onto the image plane as **x = f·X/Z, y = f·Y/Z** (f: focal length). In matrix form: λ[x y 1]ᵀ = K[R|t][X Y Z 1]ᵀ, where **K** = intrinsic matrix (f, principal point, distortion) and **[R|t]** = extrinsics (camera pose). Camera calibration (OpenCV) estimates K and the distortion coefficients.",
"tags": [
"SLIDE"
]
},
{
"id": "p6-04",
"n": "7.4",
"level": 2,
"q": "What is the depth formula in stereo?",
"a": "Slide: Z = Dist(b, f, x₁, x). For two parallel cameras separated by **baseline b**, with focal length f, the two images of the same point have coordinates x_L, x_R, and **disparity d = x_L − x_R**:\n\n**Z = f·b / d**\n\n(similar triangles). Large disparity ↔ near object; disparity → 0 ↔ infinity.",
"tags": [
"SLIDE"
]
},
{
"id": "p6-05",
"n": "7.5",
"level": 2,
"q": "What is the full stereo pipeline on the slide?",
"a": "The slide is titled \"Stereo rectification for depth maps\".\n\n1. **Keypoints detection** (SIFT…).\n2. **Keypoints matching**.\n3. **Image rectification** (use the 8-point algorithm to find F).\n4. **Disparity map** →\n5. Depth map / 3D point cloud (Z=fb/d).",
"tags": [
"SLIDE"
]
},
{
"id": "p6-06",
"n": "7.6",
"level": 2,
"q": "Epipolar geometry: state the concepts.",
"a": "Two cameras, 3D point X. The **baseline** joins the two centres. The **epipole** = the image of one camera's centre in the other camera. The **epipolar plane** passes through X and the two centres; the **epipolar line** = the intersection of this plane with the image plane. **Epipolar constraint**: the point corresponding to x in the left image lies on the epipolar line in the right image → **the 2D search reduces to 1D**.",
"tags": []
},
{
"id": "p6-07",
"n": "7.7",
"level": 2,
"q": "What is the fundamental matrix F and its equation?",
"a": "**x'ᵀ F x = 0**, where x, x' are the homogeneous coordinates of a pair of corresponding points; F is 3×3 with **rank 2** (det F = 0) and encodes the whole epipolar geometry (including the intrinsics). Epipolar line: l' = F x. **Essential matrix** E = K'ᵀ F K (when calibration is known) = [t]ₓR.",
"tags": []
},
{
"id": "p6-08",
"n": "7.8",
"level": 3,
"q": "8-point algorithm – Input/Output and \"Q: Why 8 points?\"",
"a": "The open question on the slide, so you will certainly be asked it.\n\n- **Input**: M ≥ 8 pairs of corresponding points. **Output**: the matrix F.\n- **Why 8**: F has 9 entries, but the equation **x'ᵀFx = 0 is homogeneous**, so F is only determined **up to a scale factor** → 8 independent unknowns → each point pair gives **1 linear equation** → **8 pairs** are needed to solve. (If the extra constraint det F=0 is used, F has only **7 degrees of freedom** → the \"7-point algorithm\" with up to 3 solutions.)\n- How to solve: each pair gives the row [x'x, x'y, x', y'x, y'y, y', x, y, 1]·f = 0 → stack them into the matrix A (M×9) → f = **the smallest singular vector of A** (SVD, minimise ‖Af‖ subject to ‖f‖=1) → **enforce rank 2** via the SVD of F (set the smallest singular value to 0).\n- **Normalized 8-point (Hartley)**: translate/scale the coordinates (centroid at 0, mean distance √2) before solving → much better numerical stability.\n- In practice, use **RANSAC + 8-point** to remove matching outliers.",
"tags": [
"SLIDE"
]
},
{
"id": "p6-09",
"n": "7.9",
"level": 3,
"q": "What does image rectification do and why is it important?",
"a": "Slide: 4 slides on rectification. It warps the two images with homographies so that the **epipolar lines become parallel horizontal lines on the same row** → corresponding points lie on **the same pixel row**, the correspondence search runs along a single row only (and disparity is only along x). This is equivalent to simulating the standard stereo configuration (two parallel cameras). The epipoles go to infinity.",
"tags": [
"SLIDE"
]
},
{
"id": "p6-10",
"n": "7.10",
"level": 3,
"q": "What is a disparity map? How is it computed?",
"a": "Slide. An image in which each pixel holds its disparity d. Computed by **block matching** (window matching along the epipolar line using SAD/SSD/NCC), SGM (semi-global matching), or a deep network. Depth = fb/d. Shown in colour (near = bright/warm).",
"tags": [
"SLIDE"
]
},
{
"id": "p6-11",
"n": "7.11",
"level": 3,
"q": "What does depth accuracy depend on?",
"a": "From Z=fb/d → ∂Z/∂d = −Z²/(fb): **the depth error is proportional to Z²**. The farther the object, the less accurate. To improve: increase baseline b, increase f, increase resolution.\n\n**Baseline trade-off**: large b → accurate, but the common field of view is narrow, matching is harder and there is more occlusion; small b → easy matching but noisy depth.",
"tags": []
},
{
"id": "p6-12",
"n": "7.12",
"level": 3,
"q": "What are the difficulties of stereo matching (the \"correspondence problem\")?",
"a": "Textureless regions (white walls), repeated patterns, **occlusion** (a point seen by one camera but not the other), shiny/reflective surfaces (appearance changes with viewpoint), illumination changes between the two cameras, depth discontinuities.",
"tags": []
},
{
"id": "p6-13",
"n": "7.13",
"level": 3,
"q": "\"From Video to Depth\" – estimating depth with one moving camera?",
"a": "Slide: Google \"Moving Camera, Moving People\". When the camera is moving (and the motion is known), consecutive frames act like a stereo pair (**structure from motion / multi-view stereo**). For moving people (which violates the static-scene assumption), a deep network uses **semantic priors** (human size and shape) to predict depth. Stress: **monocular depth is ill-posed** → it must rely on learned priors.",
"tags": [
"SLIDE"
]
},
{
"id": "p6-14",
"n": "7.14",
"level": 3,
"q": "2D vs 3D object detection?",
"a": "Slide. 2D: box (x,y,w,h). 3D: box **(x,y,z,w,h,l,θ)** in world space – needed for self-driving cars (distance, heading). Inputs: stereo/**pseudo-LiDAR** (convert the depth map to a point cloud and then use a point-cloud detector), LiDAR, Kinect (RGB-D).",
"tags": [
"SLIDE"
]
},
{
"id": "p6-15",
"n": "7.15",
"level": 3,
"q": "Facial landmarks & 3D face reconstruction (3DDFA)?",
"a": "Slide. Detect landmarks (eyes, nose, mouth), then fit a **parametric 3D face model (3DMM)**: shape + expression + pose; a CNN regresses the parameters from the 2D image → 3D mesh (**3DDFA: face alignment in full pose range**) → aligns the face even at large tilt angles. **UV map completion**: unwrap the face texture onto the UV plane; the parts occluded by the tilt are **completed (inpainting)** for pose-invariant face recognition.",
"tags": [
"SLIDE"
]
},
{
"id": "p6-16",
"n": "7.16",
"level": 4,
"q": "Why are there both F (fundamental) and E (essential)? When to use which?",
"a": "F: does not require the camera intrinsics (uncalibrated), 7 degrees of freedom. E: calibrated, 5 degrees of freedom; R and t (up to scale) can be separated by SVD → 3D reconstruction (up to a scale factor). **Scale ambiguity**: from images alone the true size cannot be known without the baseline or a reference size.",
"tags": []
},
{
"id": "p6-17",
"n": "7.17",
"level": 4,
"q": "Practical triangulation: rays do not intersect because of noise – how to handle it?",
"a": "Find the point that minimises the **reprojection error** (nonlinear, Levenberg–Marquardt) or use linear DLT (SVD); finally **bundle adjustment** jointly optimises all cameras and 3D points.",
"tags": []
},
{
"id": "p6-18",
"n": "7.18",
"level": 4,
"q": "Photogrammetry vs LiDAR vs Stereo vs ToF/Structured light? Pros and cons.",
"a": "- Photogrammetry: cheap, good texture; needs many images/computation, uncertain scale, poor on plain regions.\n- LiDAR: accurate, long range, independent of lighting; expensive, sparse.\n- Stereo: passive, fast; depth error ∝ Z².\n- Structured light/ToF (Kinect, Revopoint): active, dense, good indoors; fails outdoors in sunlight/at long range/on black or shiny surfaces.\n- CT: sees through (the interior of a volume), emits radiation, medical/industrial.",
"tags": []
},
{
"id": "p6-19",
"n": "7.19",
"level": 4,
"q": "How do you do 3D reconstruction from a set of images with unknown cameras? (SfM)",
"a": "Detect/match features (SIFT) → estimate E/F with RANSAC → initialise from 2 views → **triangulate** → add views with **PnP** → **bundle adjustment** → (dense) multi-view stereo → mesh. Linking back to Part 3 (local features) shows how the course chains together.",
"tags": []
},
{
"id": "p6-20",
"n": "7.20",
"level": 4,
"q": "What is your comment on \"Q: Why 8 points?\" if the image points all lie on a single plane?",
"a": "This is a **degenerate** configuration: when the scene is planar (or the camera only rotates) F is not uniquely determined (matrix A is rank-deficient); use a **homography** instead of F. The points must also be **distributed over the whole image**.",
"tags": []
},
{
"id": "p6-21",
"n": "",
"level": 3,
"q": "Explain this figure: 3D scanning (statue head on a turntable; scanning a dog with a phone), photogrammetry, Computerized Tomography",
"a": "Active scanner (structured light) vs scanning with many images. **Photogrammetry**: many images from many angles → estimate camera positions + 3D points. **Computerized Tomography**: a rotating X-ray source + detector → slices (not the surface shape but the internal structure).",
"tags": [
"FIGURE"
]
},
{
"id": "p6-22",
"n": "",
"level": 3,
"q": "Explain this figure: From Video to Depth (DORN, Chen et al. monocular; DeMoN stereo; Ours)",
"a": "Single-image (monocular) depth estimation gives a blurry map, while stereo/multi-frame gives sharper boundaries; the paper \"Moving camera, moving people\" uses motion as well to estimate depth when people are also moving.",
"tags": [
"FIGURE"
]
},
{
"id": "p6-23",
"n": "",
"level": 3,
"q": "Explain this figure: Pinhole model (P=(Xw,Yw,Zw), principal point (cx,cy), fx, fy, optical axis)",
"a": "s[u v 1]ᵀ = K[Xc Yc Zc]ᵀ with K=[[fx,0,cx],[0,fy,cy],[0,0,1]]; s=Zc. Likely questions: what do cx,cy mean (the intersection of the optical axis with the image), and why are there two focal lengths (non-square pixels)?",
"tags": [
"FIGURE"
]
},
{
"id": "p6-24",
"n": "",
"level": 3,
"q": "Explain this figure: Distortion (checkerboard cells: no / barrel / pincushion)",
"a": "Barrel (negative radial) – straight lines bulge outwards; pincushion – they are pulled inwards; modelled with coefficients k₁,k₂,k₃ and tangential terms; corrected using a checkerboard (OpenCV calibration).",
"tags": [
"FIGURE"
]
},
{
"id": "p6-25",
"n": "",
"level": 3,
"q": "Explain this figure: Stereo Vision 2D (similar triangles, O₁,O₂, b, f, x₁,x₂, P, Z)",
"a": "Similar triangles: x₁/f = X/Z and x₂/f = (X−b)/Z ⇒ **Z = f·b/(x₁−x₂) = f·b/d**. The slide prompt \"Z=Dist(b,f,x₁,x₂), Z=?\" asks you to derive this formula yourself. Likely questions: does large d mean near or far? What happens when baseline b increases (better accuracy at long range but harder matching)?",
"tags": [
"FIGURE"
]
},
{
"id": "p6-26",
"n": "",
"level": 3,
"q": "Explain this figure: Binocular stereo (epipolar line, left/right image, axes XA,YA,ZA/XB,YB,ZB, (uL,vL),(uR,vR))",
"a": "A point in the left image lies on the epipolar line in the right image → the 2D search reduces to 1D.",
"tags": [
"FIGURE"
]
},
{
"id": "p6-27",
"n": "",
"level": 3,
"q": "Explain this figure: Rectification (H=H₂H₁, original vs rectified, example XL=300, XR=250, d=XL−XR=50)",
"a": "Transforms the two images so that the epipolar lines become **horizontal and on the same row** → matching only along the same row. Highway image: d=300−250=50 px. Formula: x̂ᵀEx̂′=0, x̂=K⁻¹x ⇒ xᵀFx′=0 with **F=K⁻ᵀ E K′⁻¹** (Faugeras & Luong 1992). F: 3×3, rank 2, 7 degrees of freedom; E uses normalized coordinates (K must be known).",
"tags": [
"FIGURE"
]
},
{
"id": "p6-28",
"n": "",
"level": 3,
"q": "Explain this figure: 8-point algorithm (xₘ′ᵀF xₘ=0; vector f1…f9)",
"a": "Each point pair gives 1 linear equation in 9 unknowns, and F is determined up to scale → 8 unknowns → **8 points are needed** (the question \"Q: Why 8 points?\"). In practice: solve by SVD, enforce rank 2, normalize coordinates (Hartley), use RANSAC to remove wrong matches. Image of two album/book covers (Ramones): the coloured lines join SIFT matches – the lines are nearly parallel and horizontal after rectification.",
"tags": [
"FIGURE"
]
},
{
"id": "p6-29",
"n": "",
"level": 3,
"q": "Explain this figure: Disparity map (Left+Right → SAD ∑|I₁(i,j)−I₂(x+i,y+j)| → Disparity map)",
"a": "Block matching with window W; the lowest mean absolute error ⇒ d. Colour map: warm colours (red/orange) = large d = near; blue = far. Likely question: errors in textureless/occluded regions.",
"tags": [
"FIGURE"
]
},
{
"id": "p6-30",
"n": "",
"level": 3,
"q": "Explain this figure: Pipeline slide \"Stereo rectification for depth maps\"",
"a": "Keypoint detection (SIFT) → keypoint matching → rectification (8-point) → disparity map (→ Z=fb/d).",
"tags": [
"FIGURE"
]
},
{
"id": "p6-31",
"n": "",
"level": 3,
"q": "Explain this figure: 2D vs 3D object detection (Pseudo-LiDAR) and rectified video frames (red/blue anaglyph)",
"a": "Pseudo-LiDAR: from the depth map derive 3D points, then detect 3D boxes → self-driving cars need 3D. Rectified video frames (red/blue anaglyph image): two frames overlaid in colour; after rectification the difference is only horizontal.",
"tags": [
"FIGURE"
]
},
{
"id": "p6-32",
"n": "",
"level": 3,
"q": "Explain this figure: 3D reconstruction from satellite images; Facial landmark & 3D reconstruction (green mesh, blue face); 3DDFA full pose",
"a": "Satellite: input images → volumetric model. 3DDFA: a 3D face shape model (3DMM) regressed from a single image, handling large tilt angles.",
"tags": [
"FIGURE"
]
},
{
"id": "p6-33",
"n": "",
"level": 3,
"q": "Explain this figure: UV map completion",
"a": "Original image → 3DDFA → 3D mesh + UV map with self-occluded parts → **Attention ResCUNet-GAN** fills in the missing parts → synthesises the face at any pose, serving pose-invariant recognition.",
"tags": [
"FIGURE"
]
}
]
});
})();
