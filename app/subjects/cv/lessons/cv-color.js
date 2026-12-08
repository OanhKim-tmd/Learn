(function(){
window.LESSONS.push({
"id": "cv-color",
"num": "1",
"title": "Image Formation and Color Spaces",
"emoji": "🌈",
"color": "sky",
"minutes": 50,
"summary": "Light, cameras, ADC, RGB/HSV/YCbCr and illumination.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p1-01",
"n": "2.1",
"level": 1,
"q": "What is the wavelength range of visible light?",
"a": "Roughly 380–750 nm (violet → red). Light is an electromagnetic wave; see the slide \"Physics of Light\".",
"tags": [
"SLIDE"
]
},
{
"id": "p1-02",
"n": "2.2",
"level": 1,
"q": "What steps make up the digital image formation process?",
"a": "Light source → reflection off the object → optics (lens) → sensor (CCD/CMOS) → analog signal (voltage) → **ADC** (sampling + quantization) → pixel matrix.",
"tags": []
},
{
"id": "p1-03",
"n": "2.3",
"level": 1,
"q": "What is RGB?",
"a": "An **additive** colour space: Color = R + G + B. Each channel is usually 8 bits (0–255), so 3 channels give ~16.7 million colours. Used for displays and cameras.",
"tags": []
},
{
"id": "p1-04",
"n": "2.4",
"level": 2,
"q": "How does a colour camera capture 3 channels?",
"a": "Each photodiode only measures intensity. A **Bayer colour filter array** is used (more G than R and B, because the human eye is most sensitive to green), then **demosaicing** interpolates the two missing channels at each pixel.",
"tags": []
},
{
"id": "p1-05",
"n": "2.5",
"level": 2,
"q": "What two operations does the ADC consist of, and how do they affect image quality?",
"a": "Slide: ADC.\n\n- Sampling (spatial sampling) → determines resolution; sampling too sparsely causes **aliasing** (jagged edges, moiré) – Nyquist theorem.\n- Quantization (number of grey levels, e.g. 8 bits = 256 levels) → too few levels produce **banding/contouring**.",
"tags": [
"SLIDE"
]
},
{
"id": "p1-06",
"n": "2.6",
"level": 2,
"q": "Distinguish between RGB, HSV and HSL.",
"a": "Slide: \"RGB vs HSV\".\n\n- HSV: Hue (hue angle, 0–360° on the colour wheel), Saturation (saturation/purity), Value (brightness).\n- HSL: Lightness replaces Value; in HSL a pure colour has L=0.5, white has L=1.\n- Advantage over RGB: **separates colour information (H) from brightness (V)** → intuitive for humans, and more robust to lighting changes.\n- OpenCV: H in [0,179] (halved to fit uint8), S,V in [0,255].",
"tags": [
"SLIDE"
]
},
{
"id": "p1-07",
"n": "2.7",
"level": 3,
"q": "Homework slide: how do RGB, CMYK, HSV, HSL and YCbCr differ, and why are they useful?",
"a": "Slide – homework, very likely to be asked.\n\n| Colour space | Nature | Used for |\n|---|---|---|\n| RGB | Additive colour, 3 channels strongly correlated with brightness | Display, cameras |\n| CMYK | **Subtractive**: ink absorbs light; K (black) saves ink and gives a better black | Printing |\n| HSV/HSL | Separates hue / saturation / brightness, following human perception | Colour-based segmentation, colour adjustment |\n| YCbCr | Y = luma (brightness); Cb, Cr = blue/red difference from luma | JPEG/video compression (eye is less sensitive to chroma → 4:2:0 chroma subsampling), **skin detection** |\n\nFormula: Y = 0.299R + 0.587G + 0.114B (BT.601).",
"tags": [
"SLIDE"
]
},
{
"id": "p1-08",
"n": "2.8",
"level": 3,
"q": "Why is skin detection better with YCbCr/HSV than with RGB?",
"a": "Slide: practice. Skin colours of different ethnic groups differ mainly in **brightness**, while the chrominance (Cb, Cr or H, S) lies in a narrow region, almost a cluster. If Y/V is dropped, simple thresholds (e.g. Cr ∈ [133,173], Cb ∈ [77,127]) still work under many lighting conditions. In RGB, a lighting change shifts all 3 channels together, making thresholds hard to set.",
"tags": [
"SLIDE"
]
},
{
"id": "p1-09",
"n": "2.9",
"level": 3,
"q": "What do the slides \"Blue with same illumination\" and \"Blue with different illumination\" want to say?",
"a": "Measured pixel colour = f(surface colour × illuminant colour). The same blue object under a different light gives different RGB values. Humans have **color constancy**, machines do not → we must normalize (white balance, Gray-world), use colour spaces that separate chroma, or control the lighting (industrial AOI systems use a fixed lighting chamber, as in the slide \"Automatic Optical Inspection System\").",
"tags": [
"SLIDE"
]
},
{
"id": "p1-10",
"n": "2.10",
"level": 4,
"q": "Why is Hue unstable when S is near 0 or V is near 0?",
"a": "Grey/black has no well-defined hue direction: H becomes very noisy → when thresholding in HSV, also add minimum S and V conditions.",
"tags": []
},
{
"id": "p1-11",
"n": "2.11",
"level": 4,
"q": "Why does JPEG convert to YCbCr before compression?",
"a": "It reduces correlation between channels (decorrelation) and exploits the fact that the eye is more sensitive to brightness than to colour: keep Y at full resolution and subsample Cb, Cr → smaller file size with almost no visible degradation.",
"tags": []
},
{
"id": "p1-12",
"n": "2.12",
"level": 4,
"q": "You are segmenting a red tomato on a conveyor belt. Why is red hard in HSV?",
"a": "Red hue lies at both ends of the colour wheel (≈0° and ≈360°; in OpenCV [0,10] ∪ [170,179]) → you need two masks and then OR them.",
"tags": []
},
{
"id": "p1-13",
"n": "2.13",
"level": 4,
"q": "Gamma / non-linearity: are pixel values linearly proportional to light intensity?",
"a": "Usually not (sRGB has gamma ≈ 2.2) → averaging/blurring in gamma space is physically wrong. This question tests depth of understanding of image formation.",
"tags": []
},
{
"id": "p1-14",
"n": "",
"level": 3,
"q": "Explain this figure: \"Why CV is Hard\" (PLAYA CERRADA / BEACH CLOSED)",
"a": "The figure shows pixel cells (213,198,170, **174,88,97**, …), HSV 236/83/123, and the MU stadium. The machine only sees a matrix of numbers; a region of red text is just pixels with R=174, G=88, B=97. The lecturer asks: \"reading the sign is easy for a human, where is it hard for a machine?\" → semantic gap, lighting, deformation, cluttered background; at the MU stadium, zoomed out it becomes text, zoomed in it is only blobs → dependence on scale/context.",
"tags": [
"FIGURE"
]
},
{
"id": "p1-15",
"n": "",
"level": 3,
"q": "Explain this figure: WORD LENS: Text detection → Character recognition → Language translation",
"a": "Three sequential tasks (detect text regions, OCR each character, translate). The lecturer asks: which technique is used in each step, and how do errors propagate?",
"tags": [
"FIGURE"
]
},
{
"id": "p1-16",
"n": "",
"level": 3,
"q": "Explain this figure: Image Processing vs Image Analysis (1940 census image)",
"a": "Processing: image → image (cleaning, contrast enhancement). Analysis: image → description/attribute table (form type, skew angle, table headers, etc.).",
"tags": [
"FIGURE"
]
},
{
"id": "p1-17",
"n": "",
"level": 3,
"q": "Explain this figure: Taxonomy of topics (2D \"what?\" → 3D \"where?\" diagram)",
"a": "image formation → image processing/deep learning → recognition, feature detection & matching → image alignment → motion → structure from motion/SLAM → depth → 3D reconstruction → image-based rendering. The lecturer asks: where does this course sit, and which are the 5 parts studied in the diagram?",
"tags": [
"FIGURE"
]
},
{
"id": "p1-18",
"n": "",
"level": 3,
"q": "Explain this figure: Why CV? (environment – percepts – sensors – agent – actions – effectors)",
"a": "The agent loop of Russell & Norvig; CV is the \"?\" block that turns percepts into understanding in order to act.\n\n- **Visual-semantic alignments**: generating sentence descriptions for image regions.\n- **Autonomous vehicle / ADAS**: the sensors (long-range radar, lidar, camera, short/medium radar, ultrasonic) and functions (emergency braking, lane warning, blind spot, traffic sign recognition, etc.).\n- **Trillion sensor world**: the camera is only one of many kinds of sensors.",
"tags": [
"FIGURE"
]
},
{
"id": "p1-19",
"n": "",
"level": 3,
"q": "Explain this figure: Physics of light / Visible spectrum / Prism",
"a": "Visible light is ~400–700 nm (violet → red); high frequency ↔ short wavelength ↔ high photon energy (E=hν). A prism disperses white light into 7 colours. The lecturer asks: why can't we see infrared/ultraviolet?",
"tags": [
"FIGURE"
]
},
{
"id": "p1-20",
"n": "",
"level": 3,
"q": "Explain this figure: Image Formation (light source, surface, normal n̂, optics, sensor plane, image plane)",
"a": "Light from the source → reflection off the surface (many rays, dependent on n̂) → lens → sensor. Pixel brightness depends on: the light source, surface geometry, reflectance (albedo), viewing angle, and sensor response.",
"tags": [
"FIGURE"
]
},
{
"id": "p1-21",
"n": "",
"level": 3,
"q": "Explain this figure: Digital Imaging / colour filter array (Bayer) and the Digital Camera diagram",
"a": "Lens → colour filter (twice as many G as R,B because the eye is sensitive to green) → sensor → ADC → demosaic.\n\n**Digital Camera diagram**: Scene radiance → Optics → Aperture → Shutter → Sensor (CCD/CMOS) → Gain (ISO) → ADC → **RAW**; then the ISP: Demosaic → Denoise & sharpen → White balance → Gamma/curve → Compress → **JPEG**.\n\nThe lecturer asks: what happens when ISO is increased? (noise is amplified along with the signal). How does RAW differ from JPEG? (RAW has not gone through the ISP, 12–14 bit).",
"tags": [
"FIGURE"
]
},
{
"id": "p1-22",
"n": "",
"level": 3,
"q": "Explain this figure: ADC (sine wave and bars)",
"a": "Sampling in time/space + amplitude quantization; a low sampling frequency → aliasing; too few levels → banding. Digital vs Analog.",
"tags": [
"FIGURE"
]
},
{
"id": "p1-23",
"n": "",
"level": 3,
"q": "Explain this figure: RGB vs HSV (cube and cone + formulas)",
"a": "V=max(R,G,B); S=(V−min)/V; H by the branch of the max (60·(G−B)/(V−min) if V=R; 120+… if V=G; 240+… if V=B; +360 if H<0).\n\nRGB cube: vertex (0,0,0) is black, (1,1,1) is white, the diagonal is grey; the corners are R,G,B,C,M,Y. HSV cone: H = angle, S = radius, V = height.\n\nThe lecturer asks: why does HSV separate colour better?",
"tags": [
"FIGURE"
]
},
{
"id": "p1-24",
"n": "",
"level": 3,
"q": "Explain this figure: Colors and Illumination (Rubik's cube indoors/outdoors; 2D RGB vs HSV histograms)",
"a": "For the same \"blue\" cell: under the same lighting → a compact cluster; under different lighting → in RGB it stretches into a diagonal band (R,G,B all change with brightness), while in HSV it mostly **stretches along the V axis, with H almost fixed** → H is relatively invariant to illumination ⇒ colour segmentation by H is easier.\n\n**Practice**: BGR [40 158 16] ↔ HSV [65 229 158] ↔ YCrCb [102 67 93] ↔ LAB [145 71 177] for the green cell (OpenCV H∈[0,179] so 65≈130°). The lecturer asks: read off the cv2.inRange thresholds for green.",
"tags": [
"FIGURE"
]
},
{
"id": "p1-25",
"n": "",
"level": 3,
"q": "Explain this figure: Homework: RGB, CMYK, HSV, HSL, YCbCr (and Automatic Optical Inspection)",
"a": "How they differ and what they are used for: RGB is additive colour for display; CMYK is subtractive colour for printing; HSV/HSL are intuitive and used for segmentation; YCbCr separates luma/chroma → JPEG compression, and **skin detection** because Cb,Cr form stable clusters.\n\n**Automatic Optical Inspection**: inspecting circuit boards with cameras in industry.",
"tags": [
"FIGURE"
]
}
]
});
})();
