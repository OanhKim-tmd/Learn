# COMPUTER VISION – NGÂN HÀNG CÂU HỎI VẤN ĐÁP (ORAL TEST)

Giảng viên: TS. Nguyễn Đức Dũng (VAST / VIASM).
Cấu trúc: mỗi chương gồm 4 tầng câu hỏi, đi từ cơ bản đến sâu:

- 🟢 **L1 – Nền tảng**: định nghĩa, "cái này là gì". Trả lời không được ấp úng.
- 🟡 **L2 – Cơ chế**: "nó hoạt động thế nào, các bước là gì".
- 🟠 **L3 – Tại sao**: "tại sao thiết kế như vậy, bỏ đi thì sao, so sánh với cái kia".
- 🔴 **L4 – Sâu / ngoài slide**: câu thầy hỏi để phân biệt người nghe giảng với người chỉ đọc slide.

Ký hiệu: **[SLIDE]** = có trên slide; **[THẦY NÓI]** = slide chỉ có hình/gạch đầu dòng, khả năng cao thầy giải thích bằng lời; **⚠️** = chỗ slide có thể viết tắt/sai, nên hiểu đúng bản chất.

Mẹo trả lời oral: (1) nói định nghĩa 1 câu → (2) cơ chế → (3) ví dụ → (4) ưu/nhược. Luôn nối về pipeline chung của môn: **ảnh → đặc trưng (feature) → bộ phân loại/quyết định**.

---

# PHẦN 0. BỨC TRANH TOÀN MÔN (thầy rất hay hỏi câu "tổng hợp")

Môn gồm: Introduction → Image Formation & Color → Local Features & Matching → Image Recognition → Object Detection & Segmentation → Object Tracking → 3D Reconstruction (+ bài báo TableSegNet).

**Sợi chỉ đỏ xuyên suốt:**

| Vấn đề | Cách "cổ điển" (hand-crafted) | Cách "học" (deep) |
|---|---|---|
| Biểu diễn ảnh | Harris, SIFT, HOG, Haar | CNN (LeNet, VGG, ResNet…) |
| Phân loại | SVM, k-NN, AdaBoost | softmax/fully-connected |
| Phát hiện | Sliding window + Viola-Jones | R-CNN → Faster R-CNN, FCOS, YOLO |
| Phân đoạn | Ngưỡng màu, biên, morphology | Encoder–decoder (SegNet, TableSegNet) |
| Tracking | Kalman, Optical flow (Lucas–Kanade) | DeepSORT, FlowNet |
| 3D | Stereo + epipolar geometry | Depth từ video/mạng sâu, pseudo-LiDAR |

**Q0.1 🟢 Computer Vision là gì?**
Lĩnh vực liên ngành giúp máy tính "hiểu mức cao" (high-level understanding) từ ảnh/video số. Nhấn mạnh **high-level**: không chỉ xử lý pixel mà rút ra ngữ nghĩa (vật gì, ở đâu, đang làm gì, cách camera bao xa).

**Q0.2 🟡 Phân biệt Image Processing và Image Analysis (và Computer Vision).** [SLIDE: "Image Processing vs. Analysis"]
- *Image processing*: ảnh → ảnh (khử nhiễu, tăng tương phản, làm nét, đổi không gian màu).
- *Image analysis*: ảnh → số liệu/đặc trưng/mô tả (đo diện tích, đếm, phát hiện biên, trích đặc trưng).
- *Computer vision*: ảnh → hiểu/quyết định (nhận ra khuôn mặt, xe tự lái). Tính chất AI/suy diễn.
Ba cái nằm trên một phổ, không có ranh giới cứng.

**Q0.3 🟠 Ví dụ "Word Lens" trong slide gồm những tác vụ nào? Mỗi tác vụ là bài toán CV gì?** [SLIDE]
Text detection (object detection) → Character recognition (OCR = classification) → Language translation (NLP). Thông điệp: một ứng dụng thực tế là **pipeline** nhiều module, CV chỉ là phần đầu; lỗi ở module trước lan sang module sau (error propagation).

**Q0.4 🔴 Nếu phải thiết kế hệ thống đọc biển báo giao thông, em sẽ chia pipeline thế nào và chọn kỹ thuật nào ở mỗi bước?**
Gợi ý: (1) tiền xử lý/đổi màu sang HSV để lọc đỏ/xanh; (2) detection (Viola-Jones/YOLO/FCOS) hoặc phân đoạn màu + lọc vùng theo diện tích, tỉ lệ cạnh; (3) cắt vùng, chuẩn hóa kích thước; (4) classification (HOG+SVM hoặc CNN); (5) (tuỳ chọn) tracking qua các frame để ổn định kết quả (SORT). Nêu rõ đánh đổi: tốc độ real-time vs độ chính xác, dữ liệu huấn luyện (GTSRB, Zalo AI Challenge).

---

# PHẦN 1. INTRODUCTION (ComVisIntro)

### 🟢 L1
**Q1.1 Kể các ứng dụng của CV trong slide.** Word Lens (dịch chữ trong ảnh), Visual-Semantic Alignment (ảnh ↔ câu mô tả / image captioning), Autonomous Vehicle, ADAS (hỗ trợ lái: cảnh báo lệch làn, nhận biển báo, phanh khẩn cấp), AOI (kiểm tra quang học tự động trong sản xuất), document image analysis.

**Q1.2 Ảnh số là gì về mặt toán học?** Một hàm rời rạc I(x,y) hoặc ma trận H×W (×C kênh) các số nguyên. Slide minh hoạ vector "(213,198,170,174,88,97,…)": với máy tính, ảnh chỉ là một dãy số.

**Q1.3 Digital vs Analog data khác gì?** [SLIDE] Analog: liên tục theo không gian và biên độ. Digital: **lấy mẫu (sampling)** theo không gian + **lượng tử hóa (quantization)** biên độ → số hữu hạn bit. Camera = bộ chuyển đổi analog → digital (ADC).

### 🟡 L2
**Q1.4 Tại sao Computer Vision khó?** [SLIDE "Why Computer Vision is Hard"]
Nhấn mạnh **semantic gap**: con người thấy "con mèo", máy thấy ma trận số. Các biến thiên:
1. Góc nhìn (viewpoint) – cùng vật, ma trận số khác hoàn toàn.
2. Ánh sáng (illumination) – ví dụ "blue" dưới các nguồn sáng khác nhau cho giá trị RGB khác nhau.
3. Che khuất (occlusion), 4. Biến dạng (deformation), 5. Nền rối (clutter), 6. Biến thiên nội lớp (intra-class variation: nhiều loại ghế), 7. Tỉ lệ (scale), 8. Nhiễu/mờ/nén.
Thêm: bài toán **ill-posed** – 3D → 2D mất thông tin độ sâu, nhiều cảnh 3D cho cùng một ảnh.

**Q1.5 "Trillion sensor world" nghĩa là gì và liên quan gì đến CV?** [SLIDE] Số lượng cảm biến (camera, IoT) tăng cực lớn → dữ liệu hình ảnh khổng lồ, không thể người xem hết → cần máy tự hiểu. Cũng là lý do deep learning bùng nổ (data + GPU).

### 🟠 L3
**Q1.6 Taxonomy of topics (slide 16) – nói cách em tổ chức các chủ đề CV.** Có thể trình bày theo trục: *low-level* (lọc, biên, màu, đặc trưng) → *mid-level* (phân đoạn, matching, tracking, hình học nhiều góc nhìn) → *high-level* (nhận dạng, detection, scene understanding).

**Q1.7 Vì sao nói CV là "liên ngành"?** Toán (xác suất, đại số tuyến tính, tối ưu), vật lý (quang học, hình học), sinh học thị giác, ML/AI, kỹ thuật (cảm biến, phần cứng).

### 🔴 L4
**Q1.8 Marr nói thị giác đi theo 3 mức; em thấy CV hiện đại có đi theo thứ tự đó không?** Marr: primal sketch (biên, blob) → 2.5D sketch (độ sâu, hướng bề mặt) → 3D model. Deep learning học đầu-cuối (end-to-end), nhưng phân tích bên trong CNN thấy lớp nông học biên/texture, lớp sâu học bộ phận/đối tượng → giống phân cấp Marr một cách *tự phát sinh*.

**Q1.9 Tại sao ngày càng có xu hướng "feature learning" thay "feature engineering"? Có trường hợp nào feature engineering vẫn hơn?** Có: dữ liệu ít, thiết bị nhúng/năng lượng thấp (bài Suleiman et al. trên slide: so sánh năng lượng HOG vs CNN), cần giải thích được, cần chạy real-time trên CPU (Haar cascade).

---

# PHẦN 2. IMAGE FORMATION & COLOR SPACES (ImgFormationColors)

### 🟢 L1
**Q2.1 Ánh sáng khả kiến có bước sóng bao nhiêu?** Khoảng 380–750 nm (tím → đỏ). Ánh sáng là sóng điện từ; slide "Physics of Light".

**Q2.2 Quá trình tạo ảnh số gồm những bước nào?** Nguồn sáng → phản xạ trên vật thể → hệ quang (thấu kính) → cảm biến (CCD/CMOS) → tín hiệu analog (điện áp) → **ADC** (sampling + quantization) → ma trận pixel.

**Q2.3 RGB là gì?** Không gian màu **cộng (additive)**: Color = R + G + B, mỗi kênh thường 8 bit (0–255), 3 kênh → ~16,7 triệu màu. Dùng cho màn hình, camera.

### 🟡 L2
**Q2.4 Camera màu thu 3 kênh bằng cách nào?** Mỗi photodiode chỉ đo cường độ. Dùng **lưới lọc màu Bayer** (nhiều G hơn R,B, vì mắt người nhạy xanh lá nhất), sau đó **demosaicing** nội suy hai kênh còn thiếu tại mỗi pixel.

**Q2.5 ADC gồm hai thao tác nào, ảnh hưởng gì đến chất lượng?** [SLIDE ADC]
- Sampling (lấy mẫu không gian) → độ phân giải; lấy quá thưa gây **aliasing** (răng cưa, moiré) – định lý Nyquist.
- Quantization (số mức xám, ví dụ 8 bit = 256 mức) → ít mức thì xuất hiện **banding/contouring**.

**Q2.6 Phân biệt RGB – HSV – HSL.** [SLIDE "RGB vs HSV"]
- HSV: Hue (sắc độ, góc 0–360° trên vòng màu), Saturation (độ bão hòa/độ tinh khiết), Value (độ sáng).
- HSL: Lightness thay Value; trong HSL màu thuần có L=0.5, trắng L=1.
- Ưu điểm so với RGB: **tách thông tin màu (H) khỏi độ sáng (V)** → trực quan với con người, và bền hơn với thay đổi ánh sáng.
- OpenCV: H trong [0,179] (chia đôi để vừa uint8), S,V trong [0,255].

### 🟠 L3
**Q2.7 Homework slide: RGB, CMYK, HSV, HSL, YCbCr khác nhau thế nào, tại sao hữu ích?** [SLIDE – bài tập về nhà, rất có thể bị hỏi]
| Không gian | Bản chất | Dùng cho |
|---|---|---|
| RGB | Cộng màu, 3 kênh tương quan mạnh với độ sáng | Hiển thị, camera |
| CMYK | **Trừ (subtractive)**: mực hấp thụ ánh sáng; K (đen) tiết kiệm mực, đen đẹp hơn | In ấn |
| HSV/HSL | Tách màu / bão hòa / sáng, theo cảm nhận người | Phân đoạn theo màu, chỉnh màu |
| YCbCr | Y = luma (độ sáng); Cb, Cr = chênh lệch xanh dương/đỏ so với luma | Nén JPEG/video (mắt kém nhạy chroma → chroma subsampling 4:2:0), **phát hiện da** |
Công thức Y = 0,299R + 0,587G + 0,114B (BT.601).

**Q2.8 Vì sao phát hiện da (skin detection) dùng YCbCr/HSV tốt hơn RGB?** [SLIDE practice] Màu da của các sắc tộc khác nhau chủ yếu khác **độ sáng**, còn chrominance (Cb, Cr hoặc H,S) nằm trong vùng hẹp, gần như cụm. Bỏ Y/V thì ngưỡng đơn giản (vd Cr ∈ [133,173], Cb ∈ [77,127]) vẫn hoạt động dưới nhiều điều kiện sáng. Trong RGB, đổi sáng làm cả 3 kênh đổi cùng nhau nên khó đặt ngưỡng.

**Q2.9 Slide "Blue with same illumination" vs "Blue with different illumination" muốn nói gì?** [SLIDE] Màu pixel đo được = f(màu bề mặt × màu nguồn sáng). Cùng một vật xanh dưới ánh đèn khác → RGB khác. Con người có **color constancy**, máy thì không → phải chuẩn hóa (white balance, Gray-world), dùng không gian màu tách chroma, hoặc kiểm soát sáng (hệ AOI công nghiệp dùng buồng sáng cố định, như slide "Automatic Optical Inspection System").

### 🔴 L4
**Q2.10 Tại sao Hue không ổn định khi S gần 0 hoặc V gần 0?** Màu xám/đen không có hướng sắc xác định: H bị nhiễu mạnh → khi dùng ngưỡng HSV nên đặt thêm điều kiện S, V tối thiểu.

**Q2.11 Vì sao JPEG đổi sang YCbCr trước khi nén?** Giảm tương quan giữa các kênh (decorrelation) và khai thác việc mắt nhạy độ sáng hơn màu: giữ Y đầy đủ, lấy mẫu giảm Cb,Cr → giảm dung lượng gần như không thấy suy giảm.

**Q2.12 Em phân đoạn một quả cà chua đỏ trên băng chuyền. Vì sao đỏ trong HSV là khó?** Hue đỏ nằm ở hai đầu vòng màu (≈0° và ≈360°; trong OpenCV là [0,10] ∪ [170,179]) → cần hai mặt nạ rồi OR.

**Q2.13 Gamma/độ phi tuyến: giá trị pixel có tỉ lệ tuyến tính với cường độ ánh sáng không?** Thường không (sRGB có gamma ≈ 2,2) → tính trung bình/làm mờ trong không gian gamma sai về mặt vật lý. Câu này kiểm tra độ sâu về image formation.

---

# PHẦN 3. LOCAL FEATURES & OBJECT MATCHING (LocalFeatsObjectMatching)

Ứng dụng trong slide: **motion tracking, image alignment & stitching (panorama), object matching/recognition.** Pipeline: **Detection → Description → Matching.**

### 🟢 L1
**Q3.1 Local feature là gì? Keypoint là gì?** Vùng/điểm cục bộ trong ảnh nổi bật và có thể nhận lại ở ảnh khác: **corner, edge, blob, region**. Keypoint = vị trí (và scale, hướng) ; descriptor = vector mô tả vùng quanh keypoint.

**Q3.2 Ba bước của pipeline và thuật toán tương ứng?** [SLIDE]
- Detection: Harris (corner), (DoG của SIFT, FAST…)
- Description: SIFT, SURF, ORB
- Matching: Brute-force, FLANN, + lọc outlier bằng RANSAC.

**Q3.3 Vì sao chọn corner mà không chọn vùng phẳng hay biên thẳng?** Vùng phẳng: dịch cửa sổ theo mọi hướng không đổi → không định vị được. Biên: dịch dọc biên không đổi → **aperture problem**, chỉ định vị được một chiều. Góc: dịch theo mọi hướng đều đổi mạnh → định vị chính xác 2 chiều.

### 🟡 L2
**Q3.4 Năm tiêu chí một keypoint tốt?** [SLIDE] 
1. **Repeatability** – phát hiện lại được ở ảnh/điều kiện khác. 
2. **Effectiveness (distinctiveness)** – duy nhất, giàu thông tin để match chính xác. 
3. **Invariance** – với biến đổi hình học (xoay, scale…) và nhiễu/ánh sáng. 
4. **Efficiency** – tính nhanh. 5. **Fast matching**.
Nhớ: một số tiêu chí **mâu thuẫn nhau** (ví dụ càng bất biến càng giảm khả năng phân biệt; càng chính xác thì càng chậm).

**Q3.5 Trình bày 5 bước Harris.** [SLIDE]
1. Chuyển ảnh xám. 
2. Tính gradient Ix, Iy (Sobel). 
3. Tính **ma trận moment bậc hai** (structure tensor) tại mỗi pixel, có cửa sổ trọng số Gaussian w: 
 M = Σ w(x,y) · [[Ix², IxIy],[IxIy, Iy²]] 
4. Hàm đáp ứng góc: **R = det(M) − k·trace(M)²**, k ≈ 0,04–0,06 (det = λ1λ2, trace = λ1+λ2). 
5. Ngưỡng R > T và **Non-Maximum Suppression** (giữ cực đại cục bộ).

**Q3.6 Ý nghĩa eigenvalue của M?** λ1 ≈ λ2 ≈ 0: vùng phẳng. Một λ lớn, một λ nhỏ: biên. Cả hai lớn: góc (R lớn dương). Biên: R < 0. Harris tránh tính eigenvalue trực tiếp (tốn căn) bằng det và trace.

**Q3.7 SIFT descriptor được xây dựng như thế nào?** [SLIDE]
Lấy cửa sổ 16×16 quanh keypoint (đã xoay theo hướng chính, đã chọn đúng scale) → chia lưới **4×4 cell** → mỗi cell tính histogram hướng gradient **8 bin** → 4×4×8 = **128 chiều**. Sau đó chuẩn hóa vector (L2), cắt ngưỡng 0,2 rồi chuẩn hóa lại để chống thay đổi sáng.

**Q3.8 Brute-force vs FLANN?** [SLIDE]
- BF: so khớp mỗi descriptor với tất cả descriptor ảnh kia; khoảng cách: L2 cho SIFT/SURF (float), **Hamming** cho ORB/BRIEF (nhị phân). Chính xác, O(N·M).
- FLANN: cấu trúc chỉ mục (kd-tree/LSH) cho **láng giềng gần đúng**, rất nhanh với tập lớn, nhưng xấp xỉ.

### 🟠 L3
**Q3.9 Harris có bất biến với những gì, không bất biến với gì?**
- Bất biến **xoay** (eigenvalue của M không đổi khi xoay). 
- Bất biến một phần với **dịch độ sáng** (cộng hằng số; gradient không đổi) nhưng **không** hoàn toàn với **nhân tỉ lệ độ sáng** (ngưỡng bị ảnh hưởng). 
- **KHÔNG bất biến scale**: phóng to một góc → trong cửa sổ cố định nó trở thành biên/phẳng. → Đó là động lực của SIFT (scale-space).

**Q3.10 SIFT đạt bất biến scale và rotation như thế nào?** (cần nói ngoài slide)
1. Scale-space: ảnh làm mờ Gaussian ở nhiều σ, theo octave; tính **Difference of Gaussians (DoG)** xấp xỉ Laplacian-of-Gaussian. 
2. Keypoint = cực trị cục bộ trong không gian (x,y,σ) (so 26 láng giềng), nội suy sub-pixel, loại điểm tương phản thấp và điểm nằm trên biên (dùng ma trận Hessian, tương tự ý tưởng Harris). 
3. Gán **hướng chính** từ histogram hướng gradient quanh keypoint (36 bin) → mọi descriptor tính tương đối với hướng này → bất biến xoay. 
4. Descriptor 128 chiều như trên.
Bất biến sáng: gradient (đạo hàm) triệt tiêu dịch sáng, chuẩn hóa vector triệt tiêu tỉ lệ.

**Q3.11 So sánh SIFT, SURF, ORB.** [SLIDE]
| | SIFT | SURF | ORB |
|---|---|---|---|
| Detector | DoG | Hessian xấp xỉ bằng box filter + **integral image** | **FAST** + Harris score, pyramid |
| Descriptor | 128-d float (histogram gradient) | 64-d float (Haar wavelet response) | **256-bit nhị phân (rBRIEF)** có định hướng |
| Distance | L2 | L2 | **Hamming** (XOR + popcount) |
| Tốc độ | chậm | nhanh hơn SIFT | **nhanh nhất**, real-time, mobile |
| Bản quyền | từng có patent (hết hạn 2020) | còn patent | **tự do** (OpenCV) |
| Độ chính xác/bất biến scale | tốt nhất | gần SIFT | kém hơn (scale qua pyramid thô) |
ORB = **O**riented FAST + **R**otated BRIEF: thêm hướng bằng **intensity centroid** để BRIEF bất biến xoay.

**Q3.12 Vì sao descriptor nhị phân (ORB) match nhanh?** Khoảng cách Hamming chỉ là XOR + đếm bit (1 lệnh CPU popcnt), bộ nhớ 32 byte so với 512 byte (128 float). Đổi lại, kém phân biệt hơn.

**Q3.13 Làm sao biết một cặp match là đúng? (Lowe's ratio test, cross-check, RANSAC)** (ngoài slide, nhưng slide có RANSAC)
- **Ratio test**: lấy 2 láng giềng gần nhất d1,d2; giữ nếu d1/d2 < 0,7–0,8. Match đúng thì có 1 láng giềng nổi hẳn; vùng lặp (cửa sổ, gạch) cho d1≈d2 → loại. 
- **Cross-check**: A→B và B→A phải trùng nhau. 
- **RANSAC**: lặp: chọn ngẫu nhiên tập nhỏ (4 cặp cho homography, 8 cho F) → ước lượng mô hình → đếm **inliers** theo ngưỡng sai số → giữ mô hình nhiều inlier nhất → ước lượng lại với toàn bộ inlier. Vì **least squares nhạy outlier**, RANSAC chịu được đến ~50%+ outlier.

### 🔴 L4
**Q3.14 Số vòng lặp RANSAC cần là bao nhiêu?** N = log(1−p) / log(1−w^s), với p = xác suất mong muốn có ít nhất một mẫu sạch (0,99), w = tỉ lệ inlier, s = kích thước mẫu tối thiểu. Ví dụ w=0,5, s=4 → N≈72. Càng nhiều outlier hoặc s càng lớn thì N tăng rất nhanh → tại sao **8-point > 4-point** về chi phí RANSAC.

**Q3.15 Ghép ảnh panorama: các bước và mô hình hình học?** Detect+describe → match → RANSAC ước lượng **homography H (3×3, 8 bậc tự do)** → warp ảnh → blend (feather/multi-band) chỉnh đường nối. Homography đúng khi: cảnh phẳng **hoặc** camera chỉ quay quanh tâm quang học (không tịnh tiến).

**Q3.16 Hãy nối Harris với Lucas–Kanade ở bài tracking.** Ma trận AᵀA trong Lucas–Kanade chính là ma trận moment bậc hai M của Harris. Nếu M khả nghịch (cả hai eigenvalue lớn = góc) thì flow giải được; ở biên thì suy biến (aperture problem). Vì vậy tracker KLT theo dõi chính các "good features to track" (Shi–Tomasi dùng min(λ1,λ2)). **Câu này rất đẹp để ghi điểm.**

**Q3.17 Tại sao descriptor SIFT dùng histogram hướng mà không dùng trực tiếp giá trị pixel?** Pixel nhạy với sáng, dịch nhẹ, nhiễu; histogram trong cell cho **bất biến sai lệch vị trí nhỏ** (tolerance, tương tự pooling), gradient cho bất biến sáng. Ý tưởng này sau đó tái sử dụng trong **HOG** (Phần 4) và có điểm chung với **pooling** trong CNN.

**Q3.18 Khi nào local feature thất bại? Deep learning thay thế thế nào?** Vùng ít texture (tường trắng), cảnh lặp mẫu, thay đổi ngày/đêm, thay đổi góc nhìn lớn. Thay thế: SuperPoint, D2-Net, SuperGlue/LoFTR (học detector, descriptor, matcher).

---

# PHẦN 4. IMAGE RECOGNITION (ImageRecognition) — CHƯƠNG QUAN TRỌNG NHẤT, NHIỀU LÝ THUYẾT NHẤT

### 🟢 L1
**Q4.1 Bài toán image recognition được phát biểu toán học thế nào?** [SLIDE] f: Rᵈ → Y; x ↦ y = f(x). x là vector đặc trưng (ví dụ ảnh 28×28 → d=784), y là nhãn (ví dụ '5'). Tìm hàm f từ dữ liệu → đó là **học có giám sát**. Nhãn rời rạc → **classification**; liên tục → **regression**.

**Q4.2 Hai khối chính của hệ nhận dạng?** [SLIDE] **Feature extraction** (ảnh → x ∈ Rᵈ) + **Classification** (x → y), ví dụ bộ phân loại tuyến tính y = sign(Σ wᵢxᵢ + b).

**Q4.3 Vì sao ảnh trong slide ("Why image recognition is hard") khó nhận dạng?** Biến thiên tư thế, nét viết, ánh sáng, kích thước, nhiễu, tương tự giữa các lớp (4 vs 9, 1 vs 7).

**Q4.4 Đặc trưng tốt cần có tính chất gì?** [SLIDE] **Informative** (tăng hiệu năng), **Non-redundant** (bỏ đi không giảm hiệu năng), **Explainable** (người hiểu được).

### 🟡 L2
**Q4.5 Feature Engineering vs Feature Learning – nêu khác biệt.** [SLIDE]
- *Engineering*: dùng tri thức chuyên gia thiết kế đặc trưng (HOG, SIFT, Haar). Quy trình: **Creation → Selection → Extraction → Validation**. Trích dẫn Andrew Ng: *"Coming up with features is difficult, time-consuming, requires expert knowledge."*
- *Learning* (LeCun 2010): mạng học đặc trưng tự động từ dữ liệu, **hierarchical, end-to-end**: pixel → biên → bộ phận → đối tượng.

**Q4.6 Ví dụ "Feature extraction" cho: ICR, ảnh màu, sóng radio.** [SLIDE] Mỗi loại dữ liệu (Object) được vectơ hóa thành "Vector": ICR (ký tự → pixel/nét), ảnh màu (histogram màu, pixel), radio (phổ tần số FFT). Ý: đặc trưng phụ thuộc miền ứng dụng (domain-specific).

**Q4.7 LeNet-5 có kiến trúc thế nào?** [SLIDE]
Input 32×32 → **C1**: conv 5×5, 6 feature map 28×28 → **S2**: subsampling/pooling 2×2 → 6@14×14 → **C3**: conv 5×5, **16** feature map 10×10 → **S4**: 16@5×5 → **C5**: conv 5×5 → 120 → **F6**: 84 → **Output**: 10 lớp. Dùng tanh/sigmoid; sau này thay bằng ReLU.

**Q4.8 Phép tích chập (convolution) làm gì? Kernel/filter là gì?** [SLIDE] Trượt một bộ lọc nhỏ (kernel) trên ảnh; tại mỗi vị trí lấy tổng tích từng phần tử → feature map. Kernel dò một mẫu cục bộ. Ví dụ **edge detection kernel** (Sobel): [-1 0 1; -2 0 2; -1 0 1] dò biên dọc. Điểm đặc biệt của CNN: **kernel được học**, không thiết kế tay.
⚠️ Trong thực tế deep learning làm *cross-correlation* (không lật kernel), vì kernel học được nên không khác biệt.

**Q4.9 HOG (Histogram of Oriented Gradients) tính thế nào?** [SLIDE: "Gradient feature [gx,gy]", "Discrete direction: sampling", "concatenation"]
1. Gradient gx, gy mỗi pixel. 
2. **Độ lớn** Mag = √(gx²+gy²) và **hướng** Ang = arctan(gy/gx). ⚠️ *Slide ghi dạng bình phương (gx², gy²) – đó là cách ghi để đối chiếu phép phi tuyến; bản chất đúng là căn bậc hai và arctan của tỉ số.* 
3. **Rời rạc hóa hướng** vào 8 bin (sampling), cộng dồn độ lớn theo bin trong mỗi **cell**. 
4. **Nối (concatenate)** các histogram của các cell → vector. Ví dụ slide: lưới 4×4 cell × 8 hướng = **4×4×8 = 128 chiều**. 
5. (Bản gốc Dalal–Triggs) chuẩn hóa theo **block** chồng lấp.

### 🟠 L3
**Q4.10 Vì sao HOG thường dùng với SVM, và MNIST error là bao nhiêu?** [SLIDE: bảng MNIST] Sai số test trên slide: **1-layer NN 12,0%; …5,0; 4,7; 1,4; LeNet-4 1,1; 0,95; 0,61; 0,23**. Đọc bảng: từ mạng 1 lớp tuyến tính 12% xuống LeNet-4 1,1% → thêm lớp ẩn + conv giảm sai số một bậc. Gradient trong HOG (slide): **gx = I(x+1,y)−I(x−1,y)** (hoặc Sobel 3×3), **gy** tương tự; độ lớn √(gx²+gy²), hướng atan2(gy,gx); chia ô 8×8, histogram 9 bin, chuẩn hóa block 16×16. HOG+SVM: vector chiều cao, ít mẫu, biên lề lớn → SVM phù hợp.
k-NN 5,0% → 2-layer NN 4,7% → SVM (raw pixel) 1,4% → LeNet-5 0,95% → **SVM + HOG 0,61%** → **MCDNN (Multi-Column DNN) 0,23%**.
Điểm đáng nói: **HOG+SVM (0,61) thắng LeNet-5 (0,95)** – tức *feature tốt + classifier đơn giản* có thể thắng mạng nông; nhưng *deep và rộng, nhiều cột (MCDNN)* thắng tất cả. Thông điệp của thầy: không có "free lunch"; bản chất là **đặc trưng**.

**Q4.11 "Handcrafted convolution" ở C3 của LeNet-5 là gì? Tại sao có 1.516 tham số?** [SLIDE: rất đặc trưng của thầy]
C3 không nối đầy đủ 6 map của S2 với 16 map ra; mỗi map ra chỉ nối **một tập con** (bảng kết nối thủ công). Nhờ vậy:
- (1) giảm số tham số: **1.516** thay vì "normal" convolution đầy đủ **5×5×6×16 (+16 bias) = 2.416 (~2.400+)**; 
- (2) **phá đối xứng** để các map học đặc trưng khác nhau (bổ sung nhau). 
Trong slide: m⁽ˡ⁻¹⁾=6, m⁽ˡ⁾=16, K=5×5. Kiểm tra: C1 = (5×5+1)×6 = 156 tham số. CNN hiện đại dùng conv đầy đủ.

**Q4.12 Tại sao cần hàm kích hoạt phi tuyến? Liên hệ HOG vs CNN.** [SLIDE: "Non-linear transform of features", "Nonlinearity: HOG vs CNN"]
Nếu chỉ chồng các lớp tuyến tính (conv/FC) thì **cả mạng vẫn chỉ là một phép tuyến tính** → không tăng năng lực biểu diễn. Phi tuyến trong CNN: **ReLU/tanh/sigmoid**. Phi tuyến trong HOG: **độ lớn gradient (căn bậc hai của tổng bình phương), arctan cho hướng, chuẩn hóa block** – tức HOG cũng là một mạng "nông có phép phi tuyến thiết kế tay" (bài Suleiman: *"Towards closing the energy gap between HOG and CNN features"*).

**Q4.13 "Deep" vs "Shallow", "Domain specific feature" vs "Designed architecture" trong slide?** HOG = đặc trưng *thiết kế theo miền* (shallow: 1–2 tầng xử lý cố định). CNN = *kiến trúc được thiết kế*, đặc trưng sinh từ học (deep). Cùng cấu trúc tổng quát: conv/gradient → phi tuyến → pooling/histogram → classifier.

**Q4.14 Số lớp (depth) quan hệ thế nào với hiệu năng?** [SLIDE "#Layers vs Performance" – biểu đồ cột ILSVRC top-5 error] Đọc đúng số trên hình: 2010: 28,2 → 2011: 25,8 → **AlexNet 2012: 16,4 (8 lớp)** → 2013: 11,7 → **VGG 2014: 7,3 (19 lớp)** → **GoogLeNet 2014: 6,7 (22 lớp)** → **ResNet 2015: 3,57 (152 lớp)** – vượt mức con người (~5,1). Xu hướng: sâu hơn → sai số giảm. Nhưng cắm thẳng thêm lớp thì khó huấn luyện (vanishing gradient, *degradation*: lưới 56 lớp tệ hơn 20 lớp ngay cả trên train) → ResNet dùng skip connection y=F(x)+x. ⚠️ Thầy hay chỉ vào cột và hỏi: "vì sao 2012 là bước nhảy lớn nhất?" → ReLU, GPU, dropout, dữ liệu ImageNet lớn, data augmentation.

**Q4.15 Hình "Convolution, Reception" – Inception module của GoogLeNet là gì?** [SLIDE hình] ⚠️ Đây KHÔNG phải receptive field mà là khối **Inception**: cùng một đầu vào đi qua song song nhánh 1×1, 3×3, 5×5 conv và 3×3 max-pool, rồi **concatenate** theo chiều kênh → mạng tự chọn tỉ lệ scale. Vấn đề: 5×5 trên nhiều kênh rất tốn → chèn **1×1 conv giảm chiều (bottleneck)** trước 3×3/5×5, giảm mạnh tính toán/tham số. GoogLeNet 22 lớp mà ít tham số hơn AlexNet (~5M vs 60M). Câu phụ: receptive field – hai lớp 3×3 → 5×5, ba lớp → 7×7; VGG dùng chồng 3×3 (ít tham số + nhiều phi tuyến hơn 7×7).

**Q4.16 Vì sao CNN tốt hơn fully-connected trên ảnh?** (1) **Chia sẻ trọng số** → ít tham số (kernel 5×5 dùng cho cả ảnh). (2) **Kết nối cục bộ** → phù hợp tính cục bộ của ảnh. (3) **Tính bất biến/tương đương tịnh tiến** (translation equivariance). Ví dụ: ảnh 224×224×3 nối FC với 1000 neuron = ~150 triệu tham số; conv 3×3 chỉ 27 trọng số/filter.

### Học máy (nền lý thuyết trong slide)
**Q4.17 🟡 Machine learning là gì?** [SLIDE: "What is ML?"] Thuật toán học nhận **training data** → sinh ra **trained machine**; nhận **query** → trả **answer**. (Isabelle Guyon.)

**Q4.18 🟠 Learning problem theo Vapnik: viết rủi ro (risk).** [SLIDE]
- **Expected risk** R(f) = ∫ L(y, f(x)) dP(x,y) – cái *ta mong muốn* tối thiểu hóa nhưng **không tính được** vì không biết phân phối P. 
- **Empirical risk** R_emp(f) = (1/n) Σ L(yᵢ, f(xᵢ)) – cái *ta có thể tính* trên tập huấn luyện. 
- Slide ba câu "What we have / what we can compute / what we expected": có dữ liệu mẫu → tính được R_emp → mong muốn R thật (generalization).
- **Loss function**: classification (0–1 loss), regression (bình phương), density estimation (−log p).

**Q4.19 🟠 Model selection và Structural Risk Minimization (SRM)?** [SLIDE]
Mô hình quá đơn giản → underfit (bias cao); quá phức tạp → **overfit** (variance cao: R_emp thấp nhưng R lớn). SRM của Vapnik: chọn mô hình tối thiểu **R_emp + penalty(độ phức tạp, ví dụ VC-dimension)** → đó là lý do **regularization**, và là nền tảng lý thuyết của **SVM** (cực đại hóa margin = kiểm soát complexity). Thực hành: **train/validation/test**, **k-fold cross-validation**.

**Q4.20 🟡 Giải thích ma trận nhầm lẫn và các thước đo.** [SLIDE: "Performance metric" – chắc chắn bị hỏi]
Ma trận: tn, fp, fn, tp; neg = tn+fp; pos = fn+tp; m tổng.
- **Error rate** = (fn+fp)/m. 
- **Hit rate = Recall = Sensitivity = TPR = tp/pos** = 1 − lỗi loại II = **test power**. 
- **False alarm rate = FPR = fp/neg = lỗi loại I = 1 − specificity**. 
- **Precision = tp/(fp+tp)** = tp/sel. 
- **F-measure** = 2·P·R/(P+R) (trung bình điều hòa). 
- **BER** (Balanced Error Rate) = (fn/pos + fp/neg)/2 = 1 − (sensitivity+specificity)/2. 
- Đường cong khi đổi ngưỡng θ trong sign(f(x)+θ): **ROC** (hit rate vs false alarm), **Lift** (hit rate vs fraction selected), **Precision–Recall**.

**Q4.21 🟠 Tại sao accuracy/error rate có thể đánh lừa? Khi nào dùng BER/F1/PR curve thay ROC?** Dữ liệu mất cân bằng: 99% âm → luôn đoán âm có accuracy 99%. BER cân bằng hai lớp. **PR curve nhạy hơn ROC** khi lớp dương hiếm vì precision phụ thuộc số âm giả (fp) tuyệt đối còn FPR bị "pha loãng" bởi neg lớn. Ví dụ phát hiện bảng/đối tượng trong ảnh: negatives gần như vô hạn → dùng precision/recall/AP chứ không dùng FPR.

### 🔴 L4
**Q4.22 AUC của ROC có nghĩa xác suất gì?** AUC = xác suất một mẫu dương ngẫu nhiên có điểm cao hơn một mẫu âm ngẫu nhiên (thống kê Mann–Whitney). AUC=0,5 là đoán mò.

**Q4.23 Vì sao SVM dùng tốt với HOG mà k-NN trên pixel thì kém (5,0%)?** k-NN trên pixel dùng khoảng cách Euclid, rất nhạy dịch/xoay nhỏ (một nét dịch 1 pixel khiến khoảng cách lớn); *curse of dimensionality*. HOG cho bất biến vị trí nhỏ + SVM tối đa hóa margin trong không gian đặc trưng, tổng quát tốt.

**Q4.24 Tại sao LeNet-5 (1998) không thống trị ngay mà phải đợi AlexNet (2012)?** Thiếu dữ liệu lớn (ImageNet), thiếu GPU, sigmoid/tanh gây vanishing gradient, thiếu kỹ thuật (ReLU, dropout, data augmentation, BatchNorm). AlexNet kết hợp tất cả.

**Q4.25 Nếu tăng số tham số mạng thì risk thay đổi thế nào? (double descent, sự thật hiện đại)** Lý thuyết cổ điển: U-shaped. Thực nghiệm mạng quá tham số hóa vẫn tổng quát tốt nhờ regularization ẩn của SGD, augmentation → "double descent". Có thể nhắc để thể hiện hiểu sâu, nhưng nhấn rằng slide dựa trên khung Vapnik.

**Q4.26 Bài tập: em sẽ làm bài MNIST/USPS với k-NN, SVM, CNN thế nào và đánh giá ra sao?** [SLIDE Labwork] Chuẩn hóa dữ liệu; so sánh raw pixel vs HOG; chọn siêu tham số bằng CV (k, C, γ); báo cáo error rate, confusion matrix; **error analysis**: xem các mẫu bị nhầm (4↔9, 3↔5↔8) để biết lỗi do dữ liệu hay mô hình.

---

# PHẦN 5. OBJECT DETECTION & SEGMENTATION (ObjectDetection)

### 🟢 L1
**Q5.1 Phân biệt classification, detection, semantic segmentation, instance segmentation.**
- Classification: ảnh → 1 nhãn. 
- Detection: ảnh → tập (bounding box, nhãn, score). 
- Semantic segmentation: mỗi pixel → một lớp (không phân biệt các instance). 
- Instance segmentation: mỗi pixel → lớp + **ID instance** (Mask R-CNN). 
- Panoptic = semantic + instance.

**Q5.2 Detection khác recognition ở đâu?** Recognition trả lời *cái gì*; detection trả lời *cái gì và ở đâu* (và có bao nhiêu).

### 🟡 L2 — Phân đoạn "cổ điển"
**Q5.3 Pipeline phân đoạn theo màu (color-based) với ví dụ skin detection?** [SLIDE]
Đổi sang HSV/YCbCr → ngưỡng (threshold) tạo **mặt nạ nhị phân** → **lọc vùng (region filtering)**: phép toán hình thái (opening để bỏ nhiễu nhỏ, closing lấp lỗ), connected components, lọc theo **diện tích, tỉ lệ cạnh, độ đặc (solidity)** → bounding box. Edge detection (Canny) bổ sung ranh giới.

**Q5.4 Hạn chế của phân đoạn theo màu?** Nhạy ánh sáng; nhầm các vật có màu giống (gỗ, tường màu da); không có ngữ nghĩa. Dùng được khi môi trường kiểm soát (công nghiệp).

### 🟡 L2 — Sliding window & Viola–Jones
**Q5.5 Sliding window detection là gì?** [SLIDE] Quét cửa sổ kích thước cố định lên mọi vị trí và **nhiều scale** (image pyramid); mỗi cửa sổ trích đặc trưng → classifier f(x)∈{0,1} (1: có đối tượng). Nhược điểm: **số cửa sổ khổng lồ** → chậm, nhiều dự đoán trùng → cần NMS.

**Q5.6 Viola–Jones gồm 4 ý tưởng chính nào?** [SLIDE] (Viola & Jones, IJCV 2004)
1. **Haar-like features**: hiệu giữa tổng pixel vùng trắng và vùng đen. 
2. **Integral image**: tính tổng vùng chữ nhật trong O(1). 
3. **AdaBoost**: chọn ít đặc trưng tốt nhất trong hàng trăm nghìn và kết hợp weak classifiers thành strong classifier. 
4. **Cascade**: chuỗi các classifier từ đơn giản → phức tạp, loại nhanh phần lớn cửa sổ nền.

**Q5.7 Integral image tính thế nào?** [SLIDE] ii(x,y) = Σ_{x'≤x, y'≤y} i(x',y'). Tổng hình chữ nhật D qua 4 điểm: **Sum(D) = ii(4) + ii(1) − ii(2) − ii(3)** (4 = góc dưới phải, 1 = góc trên trái, 2/3 = hai góc còn lại). Tính ii bằng một lượt quét: ii(x,y)=i(x,y)+ii(x−1,y)+ii(x,y−1)−ii(x−1,y−1). **Chi phí mỗi đặc trưng Haar không phụ thuộc kích thước** → tính nhanh ở mọi scale.

**Q5.8 Số lượng đặc trưng Haar trong cửa sổ 24×24 và công thức trong slide?** [SLIDE "Number of features" – bảng] Tổng khoảng **117.941** (≈ 1,2·10⁵; không phải 160.000) với các loại theo bảng: **43.200 / 8.464 / 27.600 / 20.736 / …** (2-rect ngang, 2-rect dọc, 3-rect, 4-rect…). Công thức đếm cho một loại hình có X×Y ô cơ sở kích thước w×h: **XY · (W+1−w(X+1)/2) · (H+1−h(Y+1)/2)**. Ý nghĩa: số vị trí theo x nhân số vị trí theo y nhân số kích thước hợp lệ. Hơn 117k ≫ 576 pixel → over-complete → AdaBoost chọn ít đặc trưng tốt. Integral image làm mỗi đặc trưng tính O(1) (4 phép truy cập mỗi hình chữ nhật).

**Q5.9 AdaBoost trong Viola–Jones 3 bước?** [SLIDE: "Boosting Alg. for learning classifiers"]
Khởi tạo trọng số wᵢ = 1/N (với mẫu dương/âm). Lặp t = 1…T:
1. **Chuẩn hóa trọng số** wₜ,ᵢ ← wₜ,ᵢ / Σⱼ wₜ,ⱼ. 
2. **Xây/chọn weak classifier hⱼ** (mỗi cái dùng đúng 1 đặc trưng + ngưỡng + chiều bất đẳng thức) tối thiểu **lỗi có trọng số** εⱼ = Σ wᵢ|hⱼ(xᵢ) − yᵢ|; chọn cái tốt nhất. 
3. **Cập nhật trọng số**: wₜ₊₁,ᵢ = wₜ,ᵢ · βₜ^{1−eᵢ}, với βₜ = εₜ/(1−εₜ), eᵢ=0 nếu đúng, 1 nếu sai → mẫu đúng bị giảm, mẫu sai *tương đối* tăng → vòng sau tập trung mẫu khó.
**Strong classifier**: H(x) = 1 nếu Σ αₜhₜ(x) ≥ ½ Σ αₜ, với αₜ = log(1/βₜ) – bỏ phiếu có trọng số. (Slide dùng wᵢ, eᵢ.)

### 🟠 L3
**Q5.10 Vì sao cascade hiệu quả? Phân tích bằng số trên slide.** [SLIDE "Detection cascade"] Tầng 1 chỉ **1 đặc trưng**: detection ~100%, false positive ~50%. Tầng ~**5 đặc trưng**: FP 40% (tích lũy 20%). Tầng ~**20 đặc trưng**: FP 10% (tích lũy 2%). Tức tích các tỉ lệ: FPR=Πfᵢ, DR=Πdᵢ. Ý chính: >99,9% cửa sổ là nền nên loại nửa ngay ở tầng rẻ nhất; tầng sau chỉ xử lý cửa sổ còn sống. Mỗi tầng ưu tiên **không bỏ sót** (hạ ngưỡng AdaBoost), tầng sau train bằng hard negatives mà tầng trước nhận sai. Ví dụ: 10 tầng fᵢ=0,3, dᵢ=0,99 → FPR≈6·10⁻⁶, DR≈0,90.

**Q5.11 Vì sao Viola–Jones tốt cho mặt chính diện nhưng kém cho mặt nghiêng/che?** Haar chỉ mã hóa mẫu sáng–tối cố định (mắt tối hơn má) – đúng với mặt chính diện; thay đổi tư thế/ánh sáng làm mẫu sai. Giải pháp: huấn luyện nhiều cascade theo tư thế, hoặc dùng CNN (MTCNN, RetinaFace).

**Q5.12 Code OpenCV `detectMultiScale` trong slide làm gì?** [SLIDE] Chuyển ảnh xám (Haar chạy trên cường độ), tạo pyramid/scale cửa sổ, chạy cascade, **gộp các cửa sổ chồng nhau** (minNeighbors) và trả danh sách Rect. Tham số: scaleFactor, minNeighbors, minSize.

**Q5.13 Non-Maximum Suppression (NMS) vs Weighted Boxes Fusion (WBF).** [SLIDE]
- **NMS**: sắp xếp theo score; giữ box cao nhất, **loại** các box còn lại có IoU > ngưỡng với nó; lặp. Đơn giản nhưng **vứt bỏ thông tin** các box khác; ngưỡng quá thấp → mất đối tượng sát nhau (đám đông); quá cao → trùng lặp. Biến thể: Soft-NMS (giảm score thay vì loại).
- **WBF**: **không loại** mà **trộn** các box (từ nhiều mô hình/nhiều dự đoán) thuộc cùng cụm thành một box là *trung bình có trọng số theo confidence* → toạ độ chính xác hơn, hữu ích khi **ensemble** nhiều detector.
**IoU** = |A∩B| / |A∪B|.

**Q5.14 Huấn luyện bộ phân loại mặt (slide "Training a face classifier")?** Số liệu slide: **5.000 mặt** (cắt, căn chỉnh 24×24) và **~300 triệu sub-window không phải mặt** lấy từ **9.400 ảnh không chứa mặt**. Lưu ý tỉ lệ cực lệch → vì thế cần cascade + hard negative mining; chuẩn hóa độ sáng/phương sai cửa sổ; validation để chọn ngưỡng từng tầng.

### 🟡/🟠 R-CNN family
**Q5.15 Từ sliding window → R-CNN: động lực?** [SLIDE: "General image object detection?"] Sliding window + CNN tốn kém. **Region proposal** (Selective Search ~2000 vùng) thay thế quét mù.

**Q5.16 Mô tả R-CNN, Fast R-CNN, Faster R-CNN và khác biệt.** [SLIDE]
| | R-CNN | Fast R-CNN | Faster R-CNN |
|---|---|---|---|
| Proposal | Selective Search (ngoài mạng) | Selective Search | **RPN – Region Proposal Network** (trong mạng) |
| CNN | Chạy CNN **riêng cho từng** vùng (~2000 lần) | Chạy CNN **1 lần** trên cả ảnh, lấy feature map | Chia sẻ feature map cho RPN và head |
| Phân loại | SVM riêng + bbox regressor riêng | **RoI pooling** → FC → softmax + bbox regression (multi-task loss) | RoI pooling + head giống Fast |
| Tốc độ | ~47 s/ảnh | ~2 s/ảnh | ~0,2 s (5 fps), gần real-time |
| Huấn luyện | nhiều giai đoạn | một giai đoạn (trừ proposals) | end-to-end |
Mấu chốt: **chia sẻ tính toán** ở mỗi phiên bản.

**Q5.17 Anchor là gì? RPN hoạt động thế nào?** [SLIDE: Anchor-based Detection] Tại mỗi vị trí trên feature map đặt k **anchor box** (nhiều tỉ lệ & aspect ratio, vd 3 scale × 3 ratio = 9). RPN dự đoán: (a) objectness (có vật hay không), (b) bbox offsets (tx,ty,tw,th) so với anchor. Anchor làm "tham chiếu" để biến bài toán thành *classification + regression nhỏ*. Anchor dương/âm gán theo IoU với ground truth (>0,7 dương, <0,3 âm).

**Q5.18 RoI Pooling/RoI Align làm gì?** Cắt vùng đề xuất bất kỳ kích thước trên feature map thành lưới cố định (vd 7×7) để đưa vào FC. RoI Align (Mask R-CNN) dùng nội suy song tuyến, bỏ làm tròn → quan trọng cho **mask chính xác từng pixel**.

### 🟠 L3 – Anchor-free
**Q5.19 FCOS là gì? Vì sao "anchor-free"?** [SLIDE: FCOS] **F**ully **C**onvolutional **O**ne-stage detector. Dự đoán **trên từng pixel** của feature map (như phân đoạn): với mỗi vị trí nằm trong ground-truth box, hồi quy 4 khoảng cách **(l, t, r, b)** từ điểm đó đến bốn cạnh box, cùng class score và **center-ness** (làm giảm score của vị trí lệch xa tâm). Dùng **FPN** nhiều mức để xử lý scale (gán đối tượng cho mức theo kích thước, giải quyết chồng lấn).
Ưu: bỏ siêu tham số anchor (số, kích thước, tỉ lệ), bỏ phép tính IoU anchor, đơn giản, ít tham số. Nhược: nhiều vị trí "thấp chất lượng" → cần center-ness.

**Q5.20 So sánh anchor-based và anchor-free.** Anchor-based: ổn định, nhiều tiên nghiệm nhưng nhiều siêu tham số, mất cân bằng pos/neg cực lớn (cần focal loss/hard negative mining). Anchor-free: gọn, tổng quát; xử lý đối tượng chồng lấn dựa FPN/gán nhãn thông minh. YOLOv8 chuyển sang anchor-free.

**Q5.21 One-stage vs Two-stage?** Two-stage (R-CNN family): đề xuất rồi tinh chỉnh → chính xác hơn, chậm. One-stage (YOLO, SSD, RetinaNet, FCOS): dự đoán trực tiếp trong 1 lượt → nhanh, real-time; trước đây kém hơn về độ chính xác, nay xấp xỉ nhờ focal loss, FPN, gán nhãn tốt.

### Segmentation & metrics
**Q5.22 Từ detection đến segmentation: ("From object detection to segmentation", "Convolutional encoder-decoder")?** [SLIDE] Thay vì hộp, dự đoán **mask từng pixel**. **Encoder** (conv+pooling/stride) nén ảnh thành biểu diễn ngữ nghĩa; **Decoder** (upsampling/transposed conv) phục hồi độ phân giải; **skip connection** (U-Net) đưa chi tiết không gian từ encoder sang decoder để biên sắc nét. Mạng **fully convolutional** (không FC) nên nhận ảnh bất kỳ kích thước.

**Q5.23 Đánh giá detection: IoU, Precision/Recall, AP, mAP.** [SLIDE: Performance measure]
- Một dự đoán là **TP** nếu cùng lớp và IoU ≥ ngưỡng (0,5; COCO: trung bình 0,5:0,95). Còn lại FP; GT không được phát hiện là FN. 
- Sắp dự đoán theo confidence, vẽ đường **Precision–Recall**; **AP** = diện tích dưới đường PR (nội suy) cho 1 lớp; **mAP** = trung bình AP các lớp. 
- Với segmentation: **IoU/Jaccard**, **Dice**, pixel accuracy.
Vì sao không dùng accuracy? Vô số "nền" → dominated by negatives (xem Q4.21).

**Q5.24 YOLOv8 – cấu trúc?** [SLIDE: YOLOv8 Structure] **Backbone** (CSPDarknet với module C2f, SPPF) → **Neck** (PAN/FPN trộn đặc trưng đa tầng) → **Head** (decoupled: nhánh phân loại và nhánh hồi quy riêng; **anchor-free**). Loss: BCE cho class + CIoU & **DFL** (Distribution Focal Loss) cho box; gán nhãn **Task-Aligned Assigner**. Một họ n/s/m/l/x; hỗ trợ detection, segmentation, pose, classification.

### 🔴 L4
**Q5.25 Vì sao dùng CIoU/GIoU thay L1/L2 cho box regression?** IoU là thước đo thực tế nhưng bằng 0 khi không chồng lấn (không gradient). GIoU thêm phần hộp bao; DIoU thêm khoảng cách tâm; CIoU thêm tỉ lệ cạnh → hội tụ nhanh, ổn định. L1/L2 không bất biến scale (lỗi 10 px trên vật bé ≠ vật lớn).

**Q5.26 Vì sao detector nhỏ vật thể kém? Giải quyết?** Feature map thô sau nhiều lần stride; vật nhỏ chỉ chiếm vài pixel. Dùng FPN/PAN (mức nông độ phân giải cao), tăng độ phân giải đầu vào, tiling/slicing, augmentation (mosaic).

**Q5.27 So sánh Viola–Jones với CNN detector về tài nguyên và khi nào chọn Viola–Jones?** VJ: CPU, rất nhẹ, không GPU, huấn luyện chậm (ngày), một lớp đối tượng cứng (mặt, biển số). CNN: chính xác hơn nhiều, tổng quát, nhưng cần GPU/dữ liệu. VJ vẫn có giá trị nhúng/legacy.

**Q5.28 Làm sao xử lý mất cân bằng positive/negative ở one-stage detector?** Focal loss (RetinaNet): FL = −α(1−p)^γ log p giảm trọng easy negatives; hard negative mining (SSD); gán nhãn mềm.

**Q5.29 Labwork: phát hiện biển báo/biển số/logo/văn bản.** [SLIDE] So sánh "ML (sliding window, fully CNN, anchor-based, anchor-free)" và "non-ML (image analysis, màu + hình dạng)". Nêu được ưu nhược, chỉ tiêu đánh giá (mAP, FPS), error analysis (nhầm với vật giống, vật nhỏ, mờ, che khuất).

---

# PHẦN 6. OBJECT TRACKING (ObjTracking)

### 🟢 L1
**Q6.1 Định nghĩa tracking?** [SLIDE] Duy trì **danh tính (identity)** và **vị trí** của đối tượng khi nó di chuyển qua video. Nhấn mạnh *identity*: không chỉ biết ở đâu mà là *cùng một người* qua các frame.

**Q6.2 Ứng dụng?** Camera an ninh, đếm đối tượng, ước lượng tốc độ, robot/IoT di động, xe tự hành.

**Q6.3 Detection khác tracking thế nào?** Detection xử lý từng frame độc lập, không có ID. Tracking liên kết detection qua thời gian (data association), có thể bổ sung khi detection thất bại (che khuất, mờ).

### 🟡 L2
**Q6.4 Bốn hướng tiếp cận chính?** [SLIDE: lặp lại nhiều lần – thầy nhấn mạnh]
1. **Detection-based** (tracking-by-detection): *Detection (→ Prediction) → Association*. Thuật toán: **SORT, DeepSORT**. 
2. **Motion-based**: dự đoán chuyển động bằng mô hình toán – **Kalman filter**. 
3. **Optical-flow-based**: ước lượng chuyển động bằng theo dõi pixel/đặc trưng giữa frame – **Lucas–Kanade, Mean-Shift**. 
4. **Hybrid**.

**Q6.5 Trình bày SORT.** [SLIDE: sơ đồ SORT]
Mỗi frame: **detector** cho các box → **Kalman filter** dự đoán vị trí các track hiện có → tính **ma trận chi phí** (1 − IoU giữa box dự đoán và detection) → **thuật toán Hungarian** gán tối ưu → 
- *Matched track/object*: **Update** track bằng Kalman. 
- *Unmatched object (newly detected)*: **tạo track mới**. 
- *Unmatched track*: giữ một số frame (miss) rồi **xóa** (Remove track). 
Nhẹ, ~260 Hz (Bewley 2016), chỉ dùng hình học, không dùng ngoại hình.

**Q6.6 Hungarian algorithm – giải thích theo hình slide?** [SLIDE: bảng chi phí Alice/Bob/Dora, đồ thị hai phía có trọng số, ma trận detection × tracking] Bài toán gán: N người – M việc, mỗi cặp có chi phí; chọn ghép 1–1 sao cho **tổng chi phí nhỏ nhất**. Đồ thị hai phía: một bên là người, bên kia là việc, cạnh mang trọng số = chi phí. **Khi số hàng ≠ số cột** (số việc nhiều hơn người) thì thêm **cột/hàng giả (dummy) với chi phí lớn (slide dùng 90)** để thành ma trận vuông, nghiệm nào ghép với dummy nghĩa là "không gán". Trong tracking: hàng = tracks dự đoán, cột = detections mới; chi phí = 1−IoU (SORT) hoặc khoảng cách vector đặc trưng (DeepSORT). Cặp nào gán với dummy → detection mới thành track mới / track mất detection. Độ phức tạp O(n³) so với O(n!) vét cạn. Tối đa hóa IoU ⇔ tối thiểu hóa −IoU.

**Q6.7 Kalman filter dùng để làm gì trong tracking?** [SLIDE: "Kalman filter: predicting object's position"] Ước lượng trạng thái (vị trí, vận tốc) từ quan sát nhiễu; **Predict → Correct (Update)** lặp mỗi frame.
- **Mô hình chuyển động**: x_t = F x_{t−1} + w. Slide viết p(t)=p(t−1)+v·… (⚠️ đúng là p(t)=p(t−1)+**v·Δt**, v hằng → **constant-velocity model**), F = ma trận chuyển trạng thái. 
- **Predict**: x̂⁻ = F x̂; P⁻ = F P Fᵀ + Q (Q = nhiễu quá trình – "Noise model"). 
- **Update/Motion correction**: K = P⁻Hᵀ(HP⁻Hᵀ + R)⁻¹; x̂ = x̂⁻ + K(z − Hx̂⁻); P = (I − KH)P⁻ (R = nhiễu đo). 
- Trong SORT: trạng thái 7 chiều **[u, v, s, r, u̇, v̇, ṡ]** (tâm, diện tích, tỉ lệ cạnh *không đổi*, và vận tốc của u,v,s).

### 🟠 L3
**Q6.8 Ý nghĩa của hệ số Kalman gain K?** Trọng số tin tưởng giữa **dự đoán** và **quan sát**. Đo lường nhiễu (R) nhỏ → K lớn → tin quan sát. Mô hình tốt/Q nhỏ → K nhỏ → tin dự đoán. Là trung bình có trọng số tối ưu theo bình phương tối thiểu (tối ưu đối với mô hình tuyến tính–Gauss).

**Q6.9 Điều gì xảy ra khi đối tượng bị che khuất? Kalman giúp gì?** Không có detection → **chỉ chạy bước predict** (đoán theo vận tốc), bất định P tăng dần; khi xuất hiện lại gần vị trí dự đoán thì match lại → giữ nguyên ID. Nếu mất quá tuổi giới hạn (max_age) → xóa track.

**Q6.10 Giới hạn của SORT? → DeepSORT khắc phục thế nào?** [SLIDE: Deep-SORT]
SORT chỉ dùng IoU/chuyển động → **ID switch** nhiều khi che khuất lâu, đối tượng giao nhau, camera rung, chuyển động phi tuyến.
**DeepSORT** thêm **đặc trưng ngoại hình (appearance embedding)** từ một CNN re-ID (128-d, học bằng metric learning) và:
- Chi phí kết hợp: khoảng cách **cosine ngoại hình** + **khoảng cách Mahalanobis** từ Kalman (gating); 
- **Matching cascade**: ưu tiên track mới thấy gần đây, rồi mới tới track cũ; 
- Sau đó IoU cho track chưa gán. 
→ Giảm ID switch ~45% (theo bài báo), đổi lại chậm hơn vì cần CNN trích đặc trưng. Slide cũng cho đối chiếu "Sort and Deep-SORT for Mobile Robotics" với các metric gán mới.

**Q6.11 Vì sao trong association dùng IoU hay Euclidean hay cosine?** [SLIDE: "Any similarity/distance function"] IoU: tốt khi các frame liên tiếp, đối tượng chuyển ít. Euclid (tâm): khi box thay đổi lớn/bị cắt. Cosine trên embedding: khi cần bám theo ngoại hình khi bị che/giao nhau. Có thể **kết hợp** (hybrid) bằng tổng có trọng số.

**Q6.12 Tính Mahalanobis để làm gating – ý nghĩa?** d² = (z−Hx̂)ᵀS⁻¹(z−Hx̂) đo khoảng cách có tính đến **bất định** của dự đoán; so với phân phối χ² để loại ghép cặp bất khả thi về mặt thống kê – mạnh hơn khoảng cách Euclid.

### 🟠 Optical flow
**Q6.13 Optical flow là gì? Viết phương trình.** [SLIDE] Trường chuyển động biểu kiến của pixel giữa hai frame.
- **Giả thiết (brightness constancy)**: I(x,y,t) = I(x+dx, y+dy, t+dt). 
- Khai triển **Taylor bậc 1**: I(x+dx,y+dy,t+dt) ≈ I + Iₓdx + I_ydy + I_tdt → Iₓdx + I_ydy + I_tdt = 0. 
- Chia cho dt: **Iₓu + I_yv + I_t = 0**, u=dx/dt, v=dy/dt; Iₓ, I_y, I_t là đạo hàm theo x, y, thời gian.
- **1 phương trình, 2 ẩn (u,v)** → thiếu ràng buộc → **aperture problem** (chỉ biết thành phần dọc theo gradient).

**Q6.14 Lucas–Kanade giải quyết thiếu ràng buộc thế nào?** Thêm giả thiết **flow hằng trong cửa sổ lân cận** (ví dụ 5×5 → 25 phương trình) → hệ A[u v]ᵀ = −b giải bằng **bình phương tối thiểu**: [u v]ᵀ = (AᵀA)⁻¹Aᵀ(−b). AᵀA = [[ΣIₓ², ΣIₓI_y],[ΣIₓI_y, ΣI_y²]] — chính là ma trận Harris (xem Q3.16). Cần **chuyển động nhỏ** → dùng **pyramid** (coarse-to-fine) cho chuyển động lớn.

**Q6.15 Sparse vs Dense optical flow.** [SLIDE]
- **Sparse** (Lucas–Kanade): chỉ tại một số điểm đặc trưng (corner) → nhanh. 
- **Dense** (Horn–Schunck, Farnebäck): mọi pixel → cho cả bản đồ chuyển động, nặng hơn. Có thể minh họa bằng màu: hue = hướng, saturation = độ lớn.
**FlowNet** (Dosovitskiy 2015): CNN học trực tiếp flow từ hai ảnh (encoder–decoder, correlation layer), huấn luyện trên dữ liệu tổng hợp (Flying Chairs). RAFT là SOTA sau này.

**Q6.16 Mean-Shift tracking là gì?** (nhắc trong slide) Tìm cực đại cục bộ của phân phối (thường back-projection của histogram màu): lặp dịch cửa sổ về **trọng tâm** của vùng có xác suất cao đến khi hội tụ. CamShift thích ứng kích thước/hướng.

**Q6.17 Background subtraction?** [SLIDE] Mô hình hóa nền (trung bình/Gauss hỗn hợp **MOG2**, KNN); pixel lệch khỏi mô hình = foreground. Hợp với camera **tĩnh**; sau đó lọc morphology + connected components để lấy blob → đầu vào cho tracker. Hạn chế: bóng, thay đổi sáng, camera di động.

### 🔴 L4
**Q6.18 Vì sao Kalman filter chỉ tối ưu với mô hình tuyến tính–Gauss? Giải pháp khi phi tuyến?** EKF (tuyến tính hóa), UKF (unscented), Particle filter (đối tượng chuyển động phi tuyến, đa mode).

**Q6.19 Làm thế nào ước lượng chất lượng tracking? Các metric?** MOTA (tổng hợp FN, FP, ID switches), MOTP (độ chính xác vị trí), **IDF1** (nhất quán danh tính), HOTA (cân bằng detection & association), số ID switches, Fragmentation.

**Q6.20 Tại sao nói SORT "phụ thuộc rất mạnh vào chất lượng detector"?** Tracking-by-detection: detection sai/thiếu → FP/FN lan thẳng vào track. Kalman chỉ che lấp ngắn hạn. Do vậy "detector tốt hơn" thường cải thiện MOT hơn "tracker phức tạp hơn" (kết quả đã nổi tiếng).

**Q6.21 So sánh detection-based tracking với optical-flow-based tracking.** Detection-based: nhận danh tính bền, hợp đa đối tượng, nhưng cần detector chạy mỗi frame. Flow-based: không cần biết loại đối tượng, rất nhanh, nhưng **drift** (sai số tích lũy), thất bại khi che khuất/thay đổi sáng. Hybrid: detector chạy mỗi k frame, flow/Kalman nội suy giữa chúng.

**Q6.22 Một người đi vào bị che khuất sau cột rồi ra lại với ID mới. Giải thích nguyên nhân và đề xuất?** Track bị xóa vì quá max_age hoặc IoU không khớp do Kalman dự đoán sai (vận tốc không đổi giả thiết không đúng). Cách: tăng max_age, thêm re-ID appearance (DeepSORT), dùng mô hình chuyển động tốt hơn, global association (offline), BoT-SORT/ByteTrack (dùng cả detection điểm thấp).

---

# PHẦN 7. 3D RECONSTRUCTION (3DReconstruction)

### 🟢 L1
**Q7.1 Các cách thu nhận 3D trong slide?** 3D scanning (laser/structured light – Revopoint), **photogrammetry** (từ nhiều ảnh 2D), **CT (Computerized Tomography)** (tái tạo thể tích từ chiếu tia X nhiều góc), **video → depth** (camera di chuyển, học độ sâu), **stereo vision** (hai camera), Kinect/LiDAR.

**Q7.2 Vì sao cần ít nhất 2 ảnh để khôi phục độ sâu?** Một ảnh = chiếu 3D → 2D nên mất độ sâu (mọi điểm trên cùng tia qua tâm camera cho cùng ảnh). Hai góc nhìn cho hai tia → **giao điểm (triangulation)** = vị trí 3D. (Con người có hai mắt.)

### 🟡 L2
**Q7.3 Mô hình pinhole camera?** [SLIDE] Điểm 3D (X,Y,Z) chiếu lên mặt phẳng ảnh: **x = f·X/Z, y = f·Y/Z** (f: tiêu cự). Dạng ma trận: λ[x y 1]ᵀ = K[R|t][X Y Z 1]ᵀ, **K** = ma trận nội tại (f, điểm chính, độ méo), **[R|t]** = ngoại tại (tư thế camera). Camera calibration (OpenCV) ước lượng K và hệ số méo.

**Q7.4 Công thức độ sâu trong stereo?** [SLIDE: Z = Dist(b, f, x₁, x)] Với hai camera song song cách nhau **baseline b**, tiêu cự f, hai ảnh của cùng điểm có tọa độ x_L, x_R, **disparity d = x_L − x_R**:
 **Z = f·b / d**
(tam giác đồng dạng). Disparity lớn ↔ vật gần; disparity → 0 ↔ vô cực.

**Q7.5 Pipeline stereo đầy đủ trên slide?** [SLIDE: "Stereo rectification for depth maps"]
1. **Keypoints detection** (SIFT…). 2. **Keypoints matching**. 3. **Image rectification** (dùng thuật toán 8 điểm để tìm F). 4. **Disparity map** → 5. Depth map / 3D point cloud (Z=fb/d).

**Q7.6 Epipolar geometry: nêu các khái niệm.** Hai camera, điểm 3D X. **Baseline** nối hai tâm. **Epipole** = ảnh của tâm camera này trong camera kia. **Epipolar plane** qua X và hai tâm; **epipolar line** = giao mặt phẳng này với mặt phẳng ảnh. **Ràng buộc epipolar**: điểm tương ứng của x ở ảnh trái phải nằm trên epipolar line trong ảnh phải → **tìm kiếm 2D rút xuống 1D**.

**Q7.7 Ma trận cơ bản F và phương trình?** **x'ᵀ F x = 0** với x, x' là toạ độ thuần nhất của một cặp điểm tương ứng; F 3×3, **hạng 2** (det F = 0), mã hóa toàn bộ hình học epipolar (kể cả nội tại). Đường epipolar: l' = F x. **Essential matrix** E = K'ᵀ F K (khi biết calibration) = [t]ₓR.

### 🟠 L3
**Q7.8 Thuật toán 8 điểm (8-point algorithm) – Input/Output và "Q: Why 8 points?"** [SLIDE: câu hỏi mở trong slide → chắc chắn bị hỏi]
- **Input**: M ≥ 8 cặp điểm tương ứng. **Output**: ma trận F.
- **Vì sao 8**: F có 9 phần tử, nhưng phương trình **x'ᵀFx = 0 thuần nhất** nên chỉ xác định **đến một hệ số tỉ lệ** → 8 ẩn độc lập → mỗi cặp điểm cho **1 phương trình tuyến tính** → cần **8 cặp** để giải. (Nếu dùng thêm ràng buộc det F=0, F chỉ có **7 bậc tự do** → "7-point algorithm" với tối đa 3 nghiệm.) 
- Cách giải: mỗi cặp cho hàng [x'x, x'y, x', y'x, y'y, y', x, y, 1]·f = 0 → xếp thành ma trận A (M×9) → f = **vector singular nhỏ nhất của A** (SVD, cực tiểu ‖Af‖ với ‖f‖=1) → **ép hạng 2** bằng SVD của F (đặt singular value nhỏ nhất = 0). 
- **Normalized 8-point (Hartley)**: tịnh tiến/co dãn toạ độ (tâm 0, khoảng cách TB √2) trước khi giải → ổn định số học nhiều. 
- Thực tế dùng **RANSAC + 8 điểm** để loại outlier matching.

**Q7.9 Image rectification làm gì và vì sao quan trọng?** [SLIDE: 4 slide về rectification] Biến đổi (warp) hai ảnh bằng homography sao cho **epipolar lines trở thành các đường ngang song song cùng hàng** → các điểm tương ứng nằm **cùng hàng pixel**, tìm kiếm tương ứng chỉ dọc 1 hàng (và disparity chỉ theo x). Tương đương mô phỏng cấu hình stereo chuẩn (hai camera song song). Epipole đi ra vô cực.

**Q7.10 Disparity map là gì? Cách tính?** [SLIDE] Ảnh mà mỗi pixel chứa disparity d. Tính bằng **block matching** (so khớp cửa sổ dọc epipolar line theo SAD/SSD/NCC), SGM (semi-global matching), hoặc mạng học sâu. Depth = fb/d. Hiển thị màu (gần = sáng/nóng).

**Q7.11 Độ chính xác độ sâu phụ thuộc gì?** Từ Z=fb/d → ∂Z/∂d = −Z²/(fb): **sai số độ sâu tỉ lệ Z²**. Vật càng xa càng kém chính xác. Muốn tốt hơn: tăng baseline b, tăng f, tăng độ phân giải. 
**Đánh đổi baseline**: b lớn → chính xác nhưng vùng chung hẹp, khó match hơn, nhiều occlusion; b nhỏ → dễ match nhưng độ sâu nhiễu.

**Q7.12 Những khó khăn của stereo matching ("correspondence problem")?** Vùng ít kết cấu (tường trắng), mẫu lặp, **occlusion** (điểm thấy ở camera này mà không thấy ở camera kia), bề mặt bóng/phản chiếu (thay đổi theo góc nhìn), thay đổi sáng giữa hai camera, đứt gãy độ sâu.

### 🟠 Monocular & 3D detection & faces
**Q7.13 "From Video to Depth" – ước lượng độ sâu bằng một camera di động?** [SLIDE: Google "Moving Camera, Moving People"] Khi camera đang chuyển động (và ta biết chuyển động), các frame liên tiếp đóng vai trò như stereo (**structure from motion / multi-view stereo**). Với người di chuyển (vi phạm giả thiết cảnh tĩnh) → mạng học sâu dùng **prior ngữ nghĩa** (kích thước, hình dạng người) để dự đoán độ sâu. Nhấn: **monocular depth là ill-posed** → phải dựa prior học được.

**Q7.14 2D vs 3D object detection?** [SLIDE] 2D: hộp (x,y,w,h). 3D: hộp **(x,y,z,w,h,l,θ)** trong không gian thế giới – cần cho xe tự hành (khoảng cách, hướng). Đầu vào: stereo/**pseudo-LiDAR** (chuyển depth map → point cloud rồi dùng detector point cloud), LiDAR, Kinect (RGB-D).

**Q7.15 Facial landmark & 3D face reconstruction (3DDFA)?** [SLIDE] Phát hiện điểm mốc (mắt, mũi, miệng) rồi khớp **mô hình khuôn mặt 3D có tham số (3DMM)**: hình dạng + biểu cảm + tư thế; mạng CNN hồi quy tham số từ ảnh 2D → lưới 3D (**3DDFA: face alignment in full pose range**) → căn chỉnh mặt kể cả nghiêng lớn. **UV map completion**: bóc texture mặt lên mặt phẳng UV; phần bị che do nghiêng được **hoàn thiện (inpainting)** để nhận dạng mặt bất biến tư thế (pose-invariant face recognition).

### 🔴 L4
**Q7.16 Vì sao có F (fundamental) và E (essential)? Khi nào dùng cái nào?** F: không cần biết nội tại camera (uncalibrated), 7 bậc tự do. E: đã calibrate, 5 bậc tự do; tách được R,t (đến tỉ lệ) bằng SVD → tái dựng 3D (đến hệ số tỉ lệ). **Scale ambiguity**: từ ảnh thuần không biết kích thước thật nếu không biết baseline/kích thước tham chiếu.

**Q7.17 Triangulation thực tế: tia không cắt nhau do nhiễu – xử lý?** Tìm điểm tối thiểu **reprojection error** (nonlinear, Levenberg–Marquardt) hoặc DLT tuyến tính (SVD); sau cùng **bundle adjustment** tối ưu đồng thời mọi camera và điểm 3D.

**Q7.18 Photogrammetry vs LiDAR vs Stereo vs ToF/Structured light? Ưu nhược.**
- Photogrammetry: rẻ, texture tốt, cần nhiều ảnh/tính toán, tỉ lệ không chắc, kém trên vùng trơn. 
- LiDAR: chính xác, xa, độc lập ánh sáng; đắt, thưa. 
- Stereo: thụ động, nhanh; độ sâu lỗi ∝ Z². 
- Structured light/ToF (Kinect, Revopoint): chủ động, dày, tốt trong nhà; hỏng ngoài nắng/xa/bề mặt đen/bóng. 
- CT: nhìn xuyên (nội thể tích), phát xạ, y khoa/công nghiệp.

**Q7.19 Làm thế nào để thực hiện tái tạo 3D từ một tập ảnh không biết trước camera? (SfM)** Detect/match feature (SIFT) → ước lượng E/F với RANSAC → khởi tạo từ 2 view → **triangulate** → thêm view bằng **PnP** → **bundle adjustment** → (dense) multi-view stereo → mesh. Nối ngược về Phần 3 (local feature) cho thấy tính xâu chuỗi của môn học.

**Q7.20 Em có nhận xét gì về "Q: Why 8 points?" nếu ảnh chứa các điểm cùng nằm trên một mặt phẳng?** Cấu hình **suy biến**: khi cảnh phẳng (hoặc camera chỉ quay) F không xác định duy nhất (ma trận A bị thiếu hạng); nên dùng **homography** thay F. Cũng cần các điểm **phân bố khắp ảnh**.

---

# PHẦN 8. BÀI BÁO TableSegNet (TableSegNet)

Tác giả: Nguyễn Đức Dũng (DSLab, VIASM) – "TableSegNet: a Fully Convolutional Network for Table Detection and Segmentation in Document Images". **Đây là nghiên cứu của chính thầy → xác suất hỏi cao và sẽ hỏi sâu "tại sao".**

### 🟢 L1
**Q8.1 Bài toán của bài báo?** Phát hiện và phân đoạn **bảng** trong ảnh tài liệu (document images), là bước đầu của table recognition (nhận dạng cấu trúc bảng → trích xuất dữ liệu).

**Q8.2 Semantic segmentation là gì?** [SLIDE] Gán nhãn lớp cho từng pixel (vd: bảng/nền).

### 🟡 L2
**Q8.3 Các nhóm kỹ thuật deep segmentation được nhắc trong slide?** 
- **Encoder–decoder**: SegNet (Badrinarayanan 2017) – decoder dùng pooling indices để upsample. 
- **Pyramid Scene Parsing Network (PSPNet)**: **pyramid pooling** gộp ngữ cảnh toàn cục ở nhiều scale. 
- **Hierarchical Multi-Scale Attention** (Tao, NVIDIA): attention chọn scale phù hợp tại mỗi pixel. 
- **Mask R-CNN**: detection + segmentation (instance). 
- "Sliding-window / region proposal" và "Fast sliding-window" bằng conv.

**Q8.4 Hai vấn đề (Problem 1 & 2) bài báo nêu ra?** 
- **Problem 1**: *Instance segmentation vs object detection* – các bảng gần nhau/sát cạnh dễ bị mô hình phân đoạn **dính thành một vùng**, nên cần tách được từng bảng (instance). 
- **Problem 2**: *Transfer learning làm mạng quá nặng* – các phương pháp SOTA dùng backbone tiền huấn luyện: **CascadeTabNet (HRNet ~ 45 triệu tham số)**, DeCNT (ResNet-101…), …; mô hình ~**29,4 triệu**–**45 triệu** tham số; TableSegNet đề xuất mạng nhẹ **8,1 triệu** tham số, huấn luyện từ đầu mà vẫn cạnh tranh.

**Q8.5 Kiến trúc TableSegNet?** [SLIDE]
Mạng **fully convolutional** hai nhánh:
- **Detection path**: **6 khối conv** (encoder) → đầu ra **detection (2 lớp: table, background)**. 
- **Refinement path**: **3 khối conv** (decoder tinh chỉnh) → đầu ra **segmentation (3 lớp: table, table-border, background)**. 
Hai thành phần then chốt (Key components): **Label augmentation** và **Wide kernels**.

### 🟠 L3
**Q8.6 Label augmentation là gì và vì sao hiệu quả?** [SLIDE: (table, background) → (table, **table-border**, background)] Thêm một lớp nhãn mới "viền bảng" bao quanh mỗi bảng. Hai bảng gần nhau bị **ngăn cách bằng lớp border** thay vì dính liền → post-processing (connected components trên vùng "table") tách đúng từng bảng → giải quyết Problem 1 (instance) mà **không cần** mạng instance segmentation nặng như Mask R-CNN. Ngoài ra nhấn mạnh biên → định vị biên bảng chính xác hơn. Đây là một dạng "chuyển bài toán instance thành semantic có thêm lớp biên" (ý tưởng tương tự trong phân đoạn tế bào U-Net với weight map).

**Q8.7 Wide kernels (kernel rộng) là gì? Vì sao dùng?** [SLIDE: "Normal 3×3 kernel" vs "Wide kernels"] Bảng là đối tượng **dài, nằm ngang/dọc, có cấu trúc đường thẳng dài** (dòng, cột); kernel 3×3 có receptive field nhỏ, không nắm được ngữ cảnh dài. Dùng kernel **rộng/dẹt** (ví dụ 1×k, k×1, hoặc lớn) để mở rộng receptive field theo chiều dài với ít tham số hơn ghép nhiều tầng 3×3 → thấy toàn cục cấu trúc bảng mà mạng vẫn nhẹ.

**Q8.8 Vì sao hai đường (detection path và refinement path)?** Đường detection (nhiều khối, đặc trưng ngữ nghĩa mạnh) xác định *đâu là bảng* (thô); đường refinement (ít khối, kết hợp lại chi tiết độ phân giải cao) **tinh chỉnh biên** → giống ý tưởng encoder–decoder/skip-connection, coarse-to-fine.

**Q8.9 Metrics và dữ liệu thực nghiệm?** [SLIDE] Datasets: **ICDAR 2013**, **ICDAR 2019 (cTDaR – table detection & recognition)**, đo **Recall, Precision, F1** (ở mức IoU các ngưỡng). Ví dụ slide: Recall = **0,8953**, Precision = **0,9437**, F1 = **0,9189** (ICDAR19) → F1 = 2PR/(P+R) = 2·0,9437·0,8953/(1,8390) ≈ 0,9189 ✔. Kiểm tra bằng tay công thức này là cách thể hiện hiểu F1.

**Q8.10 Thí nghiệm ablation: "with and without key components" cho thấy gì?** Bỏ label augmentation → tách bảng kém (F1 giảm, merge); bỏ wide kernels → giảm độ chính xác. Chứng minh **từng thành phần** đóng góp. (Giải thích ablation study: tắt từng thành phần để đo đóng góp riêng.)

**Q8.11 Phân tích lỗi trên ICDAR 2013 (slide "Errors source")?** Có 4 bảng "partly detected" (chỉ phát hiện một phần) và 1 phát hiện sai ("wrongly detection") → mô hình nhìn chung rất ít lỗi; nguyên nhân thường bảng không viền, đường dòng, layout phức tạp, ảnh quét kém.

### 🔴 L4
**Q8.12 Tại sao huấn luyện từ đầu (from scratch) mà vẫn tốt, khi mọi người dùng transfer learning?** Miền ảnh tài liệu (trắng đen, nét, cấu trúc hình học) rất khác ImageNet (ảnh tự nhiên) → lợi ích của pretrained giảm; backbone khổng lồ thừa khả năng. Mạng nhỏ + thiết kế đúng cấu trúc (wide kernel + label augmentation) → inductive bias phù hợp. Cũng có lợi về tốc độ/triển khai.

**Q8.13 Hạn chế và hướng phát triển ("Future work: Table recognition")?** Sau detection là **nhận dạng cấu trúc bảng** (hàng, cột, ô, hợp nhất ô), OCR nội dung; bảng không viền; bảng xoay/biến dạng; chạy end-to-end. 

**Q8.14 So sánh detection bằng bounding box (Faster R-CNN) và bằng segmentation cho bảng?** Hộp chữ nhật không bám sát bảng nghiêng/cong và không cho cấu trúc; segmentation cho biên chính xác theo pixel nhưng cần hậu xử lý để lấy instance; TableSegNet dung hòa bằng label augmentation.

**Q8.15 Em sẽ đánh giá thế nào là một bảng "phát hiện đúng"?** IoU với ground truth ≥ ngưỡng (ICDAR dùng nhiều ngưỡng IoU 0,6–0,9 với weighted F1). Một phần phát hiện (partly detected) dưới ngưỡng thì tính vừa FP vừa FN.

---

# PHẦN 9. CÂU HỎI TỔNG HỢP / LIÊN CHƯƠNG (thầy hay "xoáy" để kiểm tra hiểu thật)

**Q9.1 Thứ tự "nâng cấp" lịch sử: Viola–Jones → HOG+SVM → CNN. Cái gì không đổi, cái gì đổi?**
Không đổi: khung "trích đặc trưng → phân loại" và sliding window/NMS. Đổi: đặc trưng từ *thiết kế tay* sang *học*; tính toán được chia sẻ (Fast/Faster R-CNN) thay vì quét mù.

**Q9.2 Harris, SIFT, HOG, Haar, Lucas–Kanade, CNN – điểm chung?** Tất cả dựa trên **gradient/đạo hàm cục bộ** (biên, hướng): Harris (Ix,Iy), SIFT/HOG (histogram hướng gradient), Haar (xấp xỉ đạo hàm bằng hiệu vùng), Lucas–Kanade (Iₓ,I_y,I_t), CNN lớp đầu học kernel giống Gabor/biên. Chân lý: *thông tin nằm ở thay đổi cường độ, không ở giá trị tuyệt đối.*

**Q9.3 "Integral image" và "convolution" – tương đồng?** Cả hai là bộ lọc tuyến tính cục bộ; integral image giúp **tính tổng/box filter ở O(1)** → Haar (VJ), box filter xấp xỉ Gaussian/Hessian (SURF).

**Q9.4 Cùng khái niệm "NMS" xuất hiện ở đâu trong môn?** Harris (giữ cực đại cục bộ của R), detection (loại box trùng), Canny (làm mảnh biên). Cùng ý tưởng: *chỉ giữ cực đại cục bộ để loại phản hồi lặp*.

**Q9.5 Vấn đề "scale" xuất hiện ở đâu và được giải thế nào?** Harris không scale-invariant → SIFT scale-space (DoG); sliding window → image pyramid / cửa sổ nhiều kích thước (Haar: tăng kích thước feature thay vì ảnh nhờ integral image); R-CNN → anchor nhiều scale; FCOS/YOLO → FPN/PAN đa mức; Lucas–Kanade → pyramid; segmentation → PSPNet pyramid pooling, multi-scale attention. **Câu trả lời xuyên suốt cho thấy bạn nắm bức tranh.**

**Q9.6 "Association" và "matching" – xuất hiện ở đâu?** Keypoint matching (BF/FLANN + ratio + RANSAC), stereo correspondence, tracking data association (Hungarian), anchor-to-GT assignment (IoU). Cùng là bài toán **tương ứng**.

**Q9.7 Overfitting xuất hiện ở đâu và cách chống?** Classification (SRM, regularization, CV), cascade (hard negatives), detection (augmentation), TableSegNet (mạng nhỏ, 8,1M).

**Q9.8 Đo lường: precision/recall/F1/AP/IoU/MOTA – nối với nhau thế nào?** Recognition: confusion matrix → P/R/F1/ROC. Detection: thêm IoU để quyết định TP → AP/mAP. Segmentation: IoU/Dice. Tracking: thêm yếu tố danh tính → MOTA/IDF1. Table detection: P/R/F1 theo IoU.

**Q9.9 Nếu thầy cho em một bài toán mới (ví dụ đếm xe máy trên đường Hà Nội), em chọn kỹ thuật nào, vì sao, và rủi ro?** Khung trả lời: dữ liệu & yêu cầu (real-time? camera tĩnh?) → **detector** (YOLO) vì vật nhỏ, dày đặc, che khuất → **tracker** (ByteTrack/DeepSORT) để đếm mỗi xe một lần khi qua vạch → đánh giá mAP + MOTA/IDF1 + sai số đếm → rủi ro: che khuất, ban đêm, mưa, NMS làm mất xe sát nhau (dùng Soft-NMS/WBF), ID switch gây đếm trùng.

**Q9.10 Hạn chế chung của CV mà môn học chưa giải quyết hết?** Tổng quát hóa ngoài phân phối dữ liệu (domain shift), dữ liệu gán nhãn tốn kém, giải thích được, tấn công đối nghịch (adversarial), thiên vị dữ liệu, suy luận nhân quả/ngữ nghĩa sâu (semantic gap vẫn còn).

---

# PHẦN 10. DANH SÁCH "CÂU HỎI BẤT NGỜ" – ĐỌC NHANH TRƯỚC KHI VÀO PHÒNG

1. 1 pixel ảnh xám 8-bit biểu diễn mấy mức? (256) Ảnh RGB 8-bit/kênh có bao nhiêu màu? (2²⁴ ≈ 16,7 triệu)
2. LeNet-5 có bao nhiêu tham số tổng? (~60.000)
3. Kernel 3×3 trên ảnh 5×5, stride 1, không padding → đầu ra? (3×3). Công thức: (W − K + 2P)/S + 1.
4. Số tham số lớp conv: (K·K·C_in + 1)·C_out.
5. Harris: det(M) và trace(M) liên hệ eigenvalue thế nào? (λ1λ2 và λ1+λ2)
6. SIFT descriptor bao nhiêu chiều? (128 = 4×4×8) ORB dài bao nhiêu bit? (256)
7. Tại sao cần ratio test? (match mơ hồ)
8. Integral image cần bao nhiêu phép cộng để tính tổng 1 hình chữ nhật? (3: 4 phép tra, 3 phép cộng/trừ)
9. Cascade: tầng sớm ưu tiên recall hay precision? (recall)
10. IoU = 0,5 nghĩa là gì? (vùng giao bằng một nửa hợp)
11. NMS loại box nào? (cùng lớp, IoU lớn hơn ngưỡng với box có score cao hơn)
12. Faster R-CNN cải tiến gì so Fast R-CNN? (RPN thay Selective Search)
13. FCOS dự đoán 4 con số gì? (l,t,r,b)
14. Kalman có hai bước nào? (predict, update)
15. Hungarian giải bài toán gì? (assignment, O(n³))
16. DeepSORT thêm gì so SORT? (appearance embedding + cascade + Mahalanobis gating)
17. Phương trình optical flow? (Iₓu + I_yv + I_t = 0) Vì sao không giải được một điểm? (1 pt, 2 ẩn → aperture)
18. Z = ? (f·b/d)
19. F có mấy bậc tự do/hạng? (7 / hạng 2) Vì sao thuật toán là "8 điểm"? (9 phần tử − 1 hệ số tỉ lệ)
20. TableSegNet bao nhiêu tham số? (8,1M) Hai thành phần chính? (label augmentation, wide kernels) Lớp phân đoạn? (table, table-border, background)

---

## PHỤ LỤC – CÂU HỎI THEO TỪNG HÌNH (thầy hay "giảng hình")
*(Soạn lại sau khi xem từng trang ảnh slide. Mỗi mục: hình thấy gì → thầy sẽ hỏi gì.)*

### A. Intro & Image Formation
- **Hình "Why CV is Hard" (PLAYA CERRADA / BEACH CLOSED; ô pixel (213,198,170,**174,88,97**,…); HSV 236/83/123; sân MU)**: máy chỉ thấy ma trận số; một vùng chữ đỏ chỉ là pixel R=174,G=88,B=97. Thầy hỏi: "người đọc bảng hiệu dễ, máy khó ở đâu?" → khoảng cách ngữ nghĩa (semantic gap), ánh sáng, biến dạng, nền phức tạp; ở sân MU, zoom ra thì thành chữ, zoom vào chỉ thấy đốm → phụ thuộc scale/ngữ cảnh.
- **WORD LENS: Text detection → Character recognition → Language translation**: 3 tác vụ nối tiếp (detect vùng chữ, OCR từng ký tự, dịch). Hỏi: mỗi bước dùng kĩ thuật gì, lỗi lan truyền thế nào?
- **Image Processing vs Image Analysis (ảnh điều tra dân số 1940)**: processing: ảnh → ảnh (làm sạch, tăng tương phản). Analysis: ảnh → mô tả/bảng thuộc tính (loại form, góc nghiêng, header bảng…).
- **Taxonomy of topics (sơ đồ 2D "what?" → 3D "where?")**: image formation → image processing/deep learning → recognition, feature detection&matching → image alignment → motion → structure from motion/SLAM → depth → 3D reconstruction → image-based rendering. Hỏi: môn này nằm ở đâu, 5 phần học trong sơ đồ.
- **Why CV? (environment – percepts – sensors – agent – actions – effectors)**: vòng lặp tác nhân của Russell & Norvig; CV là khối "?" biến percepts thành hiểu biết để hành động. **Visual-semantic alignments**: sinh mô tả câu cho vùng ảnh. **Autonomous vehicle / ADAS**: các cảm biến (long-range radar, lidar, camera, short/medium radar, ultrasonic) và chức năng (phanh khẩn cấp, cảnh báo làn, điểm mù, nhận biển báo…). **Trillion sensor world**: camera chỉ là 1 trong nhiều loại cảm biến.
- **Physics of light / Visible spectrum / Prism**: ánh sáng khả kiến ~400–700 nm (tím→đỏ); tần số cao ↔ bước sóng ngắn ↔ năng lượng photon cao (E=hν). Lăng kính tán sắc trắng thành 7 màu. Hỏi: vì sao hồng ngoại/tử ngoại không thấy?
- **Hình Image Formation (light source, surface, pháp tuyến n̂, optics, sensor plane, image plane)**: ánh sáng từ nguồn → phản xạ bề mặt (nhiều tia, phụ thuộc n̂) → thấu kính → cảm biến. Độ sáng pixel phụ thuộc: nguồn sáng, hình học bề mặt, phản xạ (albedo), góc nhìn, đáp ứng cảm biến.
- **Digital Imaging / colour filter array (Bayer)**: lens → bộ lọc màu (G nhiều gấp đôi R,B vì mắt nhạy với xanh lá) → cảm biến → ADC → demosaic. **Sơ đồ Digital Camera**: Scene radiance → Optics → Aperture → Shutter → Sensor (CCD/CMOS) → Gain (ISO) → ADC → **RAW**; sau đó ISP: Demosaic → Denoise & sharpen → White balance → Gamma/curve → Compress → **JPEG**. Hỏi: tăng ISO thì sao? (khuếch đại cả nhiễu), RAW khác JPEG? (RAW chưa qua ISP, 12–14 bit).
- **ADC (sóng sin và các cột)**: lấy mẫu theo thời gian/không gian + lượng tử hóa biên độ; tần số lấy mẫu thấp → aliasing; ít mức → banding. Digital vs Analog.
- **RGB vs HSV (khối lập phương & hình nón + công thức)**: V=max(R,G,B); S=(V−min)/V; H theo nhánh max (60·(G−B)/(V−min) nếu V=R; 120+… nếu V=G; 240+… nếu V=B; +360 nếu H<0). Khối RGB: đỉnh (0,0,0) đen, (1,1,1) trắng, đường chéo xám; các góc R,G,B,C,M,Y. Nón HSV: H = góc, S = bán kính, V = chiều cao. Hỏi: vì sao HSV tách màu tốt hơn?
- **Colors and Illumination (khối Rubik trong/ngoài nhà; histogram 2D RGB vs HSV)**: cùng ô "xanh dương": cùng ánh sáng → cụm nhỏ gọn; khác ánh sáng → RGB kéo dài thành dải chéo (R,G,B cùng đổi theo độ sáng), còn HSV chủ yếu **kéo dài theo trục V, H gần như cố định** → H bất biến tương đối với chiếu sáng ⇒ phân đoạn màu bằng H dễ hơn. **Practice**: BGR [40 158 16] ↔ HSV [65 229 158] ↔ YCrCb [102 67 93] ↔ LAB [145 71 177] cho ô xanh lá (OpenCV H∈[0,179] nên 65≈130°). Hỏi: đọc ngưỡng cv2.inRange cho màu xanh lá?
- **Homework: RGB, CMYK, HSV, HSL, YCbCr**: khác nhau & dùng để làm gì (RGB hiển thị cộng màu; CMYK in ấn trừ màu; HSV/HSL trực giác, phân đoạn; YCbCr tách luma/chroma → nén JPEG, **phát hiện da** vì Cb,Cr cụm ổn định). **Automatic Optical Inspection**: kiểm tra bo mạch bằng camera trong công nghiệp.

### B. 3D Reconstruction
- **3D scanning (đầu tượng trên bàn xoay; quét chó bằng điện thoại)**: scanner chủ động (structured light) vs quét bằng nhiều ảnh. **Photogrammetry**: nhiều ảnh từ nhiều góc → ước lượng vị trí camera + điểm 3D. **Computerized Tomography**: nguồn X-ray quay + đầu dò → các lát cắt (không phải hình dạng bề mặt mà là cấu trúc bên trong).
- **From Video to Depth (DORN, Chen et al. monocular; DeMoN stereo; Ours)**: ước lượng độ sâu 1 ảnh (monocular) ra bản đồ mờ, stereo/đa khung cho biên rõ hơn; bài báo "Moving camera, moving people" dùng cả chuyển động để ước lượng sâu khi người cũng chuyển động.
- **Pinhole model (P=(Xw,Yw,Zw), điểm chính (cx,cy), fx, fy, trục quang)**: s[u v 1]ᵀ = K[Xc Yc Zc]ᵀ với K=[[fx,0,cx],[0,fy,cy],[0,0,1]]; s=Zc. Hỏi: ý nghĩa cx,cy (giao điểm trục quang và ảnh), vì sao có hai tiêu cự (pixel không vuông)? **Distortion (ô bàn cờ: no / barrel / pincushion)**: barrel (radial âm) – đường thẳng phình ra ngoài; pincushion – co vào; mô hình hệ số k₁,k₂,k₃ và tangential; hiệu chỉnh bằng bàn cờ (OpenCV calibration).
- **Stereo Vision 2D (hình tam giác đồng dạng, O₁,O₂, b, f, x₁,x₂, P, Z)**: tam giác đồng dạng → x₁/f = X/Z và x₂/f = (X−b)/Z ⇒ **Z = f·b/(x₁−x₂) = f·b/d**. Câu "Z=Dist(b,f,x₁,x₂), Z=?" trên slide chính là yêu cầu tự suy ra công thức này. Hỏi: d lớn → gần hay xa? baseline b tăng thì sao (độ chính xác xa tốt hơn nhưng khó khớp hơn)?
- **Binocular stereo (Epipolar line, left/right image, hệ trục XA,YA,ZA/XB,YB,ZB, (uL,vL),(uR,vR))**: điểm ở ảnh trái nằm trên đường epipolar ở ảnh phải → tìm kiếm 2D rút thành 1D.
- **Rectification (H=H₂H₁, original vs rectified, ví dụ XL=300, XR=250, d=XL−XR=50)**: biến hai ảnh sao cho các đường epipolar thành **ngang, cùng hàng** → so khớp chỉ trên cùng hàng. Hình đường cao tốc: d=300−250=50 px. Công thức: x̂ᵀEx̂′=0, x̂=K⁻¹x ⇒ xᵀFx′=0 với **F=K⁻ᵀ E K′⁻¹** (Faugeras & Luong 1992). F: 3×3, hạng 2, 7 bậc tự do; E dùng toạ độ chuẩn hóa (cần biết K).
- **8-point algorithm (xₘ′ᵀF xₘ=0; vector f1…f9)**: mỗi cặp điểm cho 1 phương trình tuyến tính trong 9 ẩn, F xác định sai khác tỉ lệ → 8 ẩn → **cần 8 điểm** (câu "Q: Why 8 points?"). Thực tế: giải bằng SVD, ép hạng 2, chuẩn hóa toạ độ (Hartley), dùng RANSAC loại điểm sai. Hình hai bìa đĩa/sách Ramones: các đường màu nối điểm khớp SIFT – các đường gần song song ngang sau rectification.
- **Disparity map (Left+Right → SAD ∑|I₁(i,j)−I₂(x+i,y+j)| → Disparity map)**: block matching với cửa sổ W; sai số tuyệt đối trung bình thấp nhất ⇒ d. Bản đồ màu: màu nóng (đỏ/cam) = d lớn = gần; xanh = xa. Hỏi: lỗi ở vùng không có texture/che khuất.
- **Pipeline slide "Stereo rectification for depth maps"**: keypoint detection (SIFT) → keypoint matching → rectification (8 điểm) → disparity map (→ Z=fb/d). **2D vs 3D object detection (Pseudo-LiDAR)**: từ depth map suy ra điểm 3D, rồi detect hộp 3D → ô tô tự lái cần 3D. **Rectified video frames (ảnh anaglyph đỏ/xanh)**: hai khung chồng màu; sau rectification chênh lệch chỉ theo ngang.
- **3D Reconstruction từ ảnh vệ tinh (input images → volumetric model)**; **Facial landmark & 3D reconstruction (lưới xanh lá, mặt xanh dương)**; **3DDFA full pose**: mô hình hình dạng mặt 3D (3DMM) hồi quy từ 1 ảnh, xử lý góc nghiêng lớn. **UV map completion**: ảnh gốc → 3DDFA → 3D mesh + UV map bị che (self-occluded) → **Attention ResCUNet-GAN** bù phần thiếu → tổng hợp mặt ở mọi tư thế, phục vụ nhận dạng bất biến tư thế.

### C. TableSegNet – hình & số liệu
- **Semantic vs instance (cừu, cỏ, đường)**: classification+localization (1 hộp), object detection (nhiều hộp Sheep1/2/3), **semantic seg** (gán nhãn pixel, cừu chung 1 lớp – ô đỏ trên slide), instance seg (tách từng cừu).
- **Encoder-Decoder (SegNet)**: conv+BN+ReLU, pooling (lưu pooling indices) → upsampling bằng indices → softmax. **PSPNet**: pyramid pooling 4 tỉ lệ → conv → upsample → concat với feature gốc. **Hierarchical multi-scale attention**: trunk + seg + attention ở scale 1,2,3; trộn α và (1−α).
- **Detection-Segmentation (Mask R-CNN = Faster R-CNN + FCN)**: RoIAlign, nhánh class/box và nhánh mask. **Fast sliding window (selective search region proposals)**.
- **ICDAR 2019 table detection**: bảng kết quả IoU@0.6/0.7: TableRadar F1 0,9697/0,9599; NLP-PAL 0,9728/0,9616; Lenovo Ocean 0,9097/0,8999; của thầy "Recall, Precision, F1: 0,8953, 0,9437, **0,9189**". Hình đỏ/xanh: mask dự đoán cho vùng bảng, viền xanh = bảng.
- **Problem 1: Instance seg vs object detection**: Object detection cho hộp chữ nhật chồng lấn lên nhau, còn bảng gần nhau/liền kề → mask gộp lại ⇒ cần lớp **table-border** (3 lớp: table, table-border, background) để tách bảng liền kề (**label augmentation**).
- **Problem 2: Transfer learning quá nặng**: CascadeTabNet dùng HRNetV2p_W32 **45 triệu tham số**; DeCNN dùng Deformable ResNet-101 **29,4 triệu**; TableSegNet chỉ **8,1 triệu** và train từ đầu.
- **Kiến trúc TableSegNet**: đường **detection (2 lớp, 6 conv blocks)** ở độ phân giải thấp + đường **refinement (3 conv blocks)** ghép feature độ phân giải cao, đầu ra segmentation 3 lớp; có **aux output**. Block thường 3×3 conv ×2 + 2×2 pool vs block **wide**: 3 nhánh 3×3, 3×7… (7×3, 3×3, 3×7) concat → 1×1 conv → pool.
- **Ablation (8,103,717 tham số; F1 0,8744)**: bỏ refinement path → 7,595,141 tham số, F1 0,8679; bỏ table-border class → 8,103,428, F1 0,8453 (tụt nhiều nhất, vì bảng liền kề dính nhau); bỏ wide conv → 4,143,397, F1 0,8495. ⇒ mỗi thành phần đều đóng góp; border class và wide kernel quan trọng nhất. **Độ đo**: WAvg.F1 = Σᵢ IoUᵢ·F1@IoUᵢ / Σᵢ IoUᵢ, i=1..4 (IoU 0,6–0,9), IoU = diện tích giao/hợp.
- **ICDAR 2019 vs others**: TableSegNet (train ICDAR19 Extended) WAvg.F1 **0,933**, so với TableRadar 0,940, NLP-PAL 0,927, CascadeTabNet 0,901, Cascade mask R-CNN 0,918. **ICDAR 2013**: tổng 156 bảng; TableSegNet recall 0,9793, precision 0,9808, F1 0,9800, tìm đủ 149 bảng hoàn chỉnh (so FineReader 142, OmniPage 141…). **Lỗi ICDAR 2013**: 1 detect sai (wrongly), 4 detect một phần (partly) – thường bảng có biểu đồ/ảnh bên cạnh. **Future work**: table *recognition* (cấu trúc hàng/cột → Excel/CSV/Sheets). **Source code**: GitHub DungDuc/TableSegNet (Colab notebook).

---

## GHI CHÚ ÔN TẬP
- **Slide chỉ có hình, thầy sẽ nói bằng lời**: Haar features & integral image, Weighted Boxes Fusion, FCOS, YOLOv8 structure, Kalman equations, optical flow assumption, 8-point algorithm, rectification, 3DDFA/UV map. Đọc lại các mục đó thật kĩ.
- Các câu **"Q:" ngay trên slide** (ví dụ "Q: Why 8 points?", "Homework: RGB, CMYK, HSV, HSL, YCbCr – What are the differences? Why are they useful?") là chắc chắn được hỏi.
- Nếu không nhớ công thức, hãy **giải thích trực giác + ví dụ** trước, rồi mới nêu công thức: thầy chấm hiểu, không chấm thuộc.
- Số liệu cụ thể (độ chính xác, số tham số) trong slide: MNIST (12,0 [1-layer NN]/5,0/4,7/1,4/1,1 [LeNet-4]/0,95/0,61/0,23), ILSVRC top-5 (28,2/25,8/16,4/11,7/7,3/6,7/3,57), LeNet C3 1.516 vs 2.4xx, TableSegNet 8,1M, F1 0,9189.
