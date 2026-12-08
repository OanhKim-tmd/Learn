(function(){
window.LESSONS.push({
"id": "cv-table",
"num": "7",
"title": "TableSegNet Paper",
"emoji": "📄",
"color": "sky",
"minutes": 48,
"summary": "Table detection and segmentation paper, ablations, results.",
"slideCount": 0,
"objectives": [],
"sections": [],
"code": [],
"oral": [
{
"id": "p7-01",
"n": "8.1",
"level": 1,
"q": "What problem does the paper address?",
"a": "Detecting and segmenting **tables** in document images. This is the first step of table recognition (recognizing the table structure, then extracting the data).",
"tags": []
},
{
"id": "p7-02",
"n": "8.2",
"level": 1,
"q": "What is semantic segmentation?",
"a": "Assigning a class label to every pixel (e.g. table / background).",
"tags": [
"SLIDE"
]
},
{
"id": "p7-03",
"n": "8.3",
"level": 2,
"q": "Which groups of deep segmentation techniques are mentioned in the slide?",
"a": "- **Encoder–decoder**: SegNet (Badrinarayanan 2017) – the decoder uses pooling indices to upsample.\n- **Pyramid Scene Parsing Network (PSPNet)**: **pyramid pooling** aggregates global context at several scales.\n- **Hierarchical Multi-Scale Attention** (Tao, NVIDIA): attention selects the appropriate scale at each pixel.\n- **Mask R-CNN**: detection + segmentation (instance).\n- \"Sliding-window / region proposal\" and \"Fast sliding-window\" implemented with convolution.",
"tags": [
"SLIDE"
]
},
{
"id": "p7-04",
"n": "8.4",
"level": 2,
"q": "What are the two problems (Problem 1 and 2) the paper raises?",
"a": "- **Problem 1**: *Instance segmentation vs object detection* – tables that are close to or touching each other are easily **merged into a single region** by a segmentation model, so each table (instance) must be separable.\n- **Problem 2**: *Transfer learning makes the network too heavy* – SOTA methods use pretrained backbones: **CascadeTabNet (HRNet ~ 45 million parameters)**, DeCNT (ResNet-101…), …; models have ~**29.4 million**–**45 million** parameters. TableSegNet proposes a light network with **8.1 million** parameters, trained from scratch yet still competitive.",
"tags": []
},
{
"id": "p7-05",
"n": "8.5",
"level": 2,
"q": "What is the architecture of TableSegNet?",
"a": "A **fully convolutional** two-branch network:\n- **Detection path**: **6 conv blocks** (encoder) → **detection** output (2 classes: table, background).\n- **Refinement path**: **3 conv blocks** (refining decoder) → **segmentation** output (3 classes: table, table-border, background).\n\nTwo key components: **Label augmentation** and **Wide kernels**.",
"tags": [
"SLIDE"
]
},
{
"id": "p7-06",
"n": "8.6",
"level": 3,
"q": "What is label augmentation and why is it effective?",
"a": "Slide: (table, background) → (table, **table-border**, background).\n\nA new label class, \"table border\", is added around each table. Two nearby tables are **separated by the border class** instead of being fused, so post-processing (connected components on the \"table\" region) splits the tables correctly. This solves Problem 1 (instances) **without** needing a heavy instance-segmentation network such as Mask R-CNN. It also emphasizes the boundary, so table edges are localized more precisely. It is a form of \"turning an instance problem into a semantic problem with an extra boundary class\" (a similar idea appears in U-Net cell segmentation with weight maps).",
"tags": [
"SLIDE"
]
},
{
"id": "p7-07",
"n": "8.7",
"level": 3,
"q": "What are wide kernels? Why use them?",
"a": "Slide: \"Normal 3×3 kernel\" vs \"Wide kernels\".\n\nTables are **long objects, horizontal/vertical, with long straight-line structure** (rows, columns); a 3×3 kernel has a small receptive field and cannot capture long-range context. Using **wide/flat** kernels (e.g. 1×k, k×1, or large ones) extends the receptive field along the length with fewer parameters than stacking many 3×3 layers, so the network sees the global table structure while staying light.",
"tags": [
"SLIDE"
]
},
{
"id": "p7-08",
"n": "8.8",
"level": 3,
"q": "Why two paths (detection path and refinement path)?",
"a": "The detection path (many blocks, strong semantic features) determines *where the table is* (coarsely); the refinement path (few blocks, recombining high-resolution detail) **refines the boundary**. This is like the encoder–decoder / skip-connection idea, coarse-to-fine.",
"tags": []
},
{
"id": "p7-09",
"n": "8.9",
"level": 3,
"q": "What are the metrics and experimental data?",
"a": "Datasets: **ICDAR 2013**, **ICDAR 2019 (cTDaR – table detection & recognition)**; measured by **Recall, Precision, F1** (at several IoU thresholds). Slide example: Recall = **0.8953**, Precision = **0.9437**, F1 = **0.9189** (ICDAR19) → F1 = 2PR/(P+R) = 2·0.9437·0.8953/(1.8390) ≈ 0.9189 ✔. Checking this formula by hand is a way to show you understand F1.",
"tags": [
"SLIDE"
]
},
{
"id": "p7-10",
"n": "8.10",
"level": 3,
"q": "What does the ablation experiment \"with and without key components\" show?",
"a": "Removing label augmentation → worse table separation (F1 drops, tables merge); removing wide kernels → lower accuracy. This proves that **each component** contributes. (Explain ablation study: switch off each component in turn to measure its individual contribution.)",
"tags": []
},
{
"id": "p7-11",
"n": "8.11",
"level": 3,
"q": "What does the error analysis on ICDAR 2013 (slide \"Errors source\") show?",
"a": "There are 4 \"partly detected\" tables (only part of the table found) and 1 wrong detection (\"wrongly detection\") → the model makes very few errors overall; causes are usually borderless tables, ruling lines, complex layouts, and poor scans.",
"tags": [
"SLIDE"
]
},
{
"id": "p7-12",
"n": "8.12",
"level": 4,
"q": "Why does training from scratch still work well when everyone uses transfer learning?",
"a": "The document-image domain (black and white, sharp, geometric structure) is very different from ImageNet (natural images), so the benefit of pretraining is reduced; a huge backbone has surplus capacity. A small network with the right structural design (wide kernel + label augmentation) has a suitable inductive bias. It is also advantageous for speed/deployment.",
"tags": []
},
{
"id": "p7-13",
"n": "8.13",
"level": 4,
"q": "What are the limitations and future directions (\"Future work: Table recognition\")?",
"a": "After detection comes **table structure recognition** (rows, columns, cells, cell merging) and OCR of the content; borderless tables; rotated/distorted tables; running end-to-end.",
"tags": []
},
{
"id": "p7-14",
"n": "8.14",
"level": 4,
"q": "Compare bounding-box detection (Faster R-CNN) with segmentation for tables.",
"a": "A rectangular box does not fit tilted or curved tables closely and gives no structure; segmentation gives a pixel-accurate boundary but needs post-processing to obtain instances; TableSegNet reconciles the two with label augmentation.",
"tags": []
},
{
"id": "p7-15",
"n": "8.15",
"level": 4,
"q": "How would you decide that a table is \"correctly detected\"?",
"a": "IoU with the ground truth ≥ a threshold (ICDAR uses several IoU thresholds, 0.6–0.9, with weighted F1). A partly detected table below the threshold counts as both an FP and an FN.",
"tags": []
},
{
"id": "p7-16",
"n": "",
"level": 3,
"q": "Explain this figure: Semantic vs instance (sheep, grass, road)",
"a": "Shows four tasks: classification+localization (1 box), object detection (several boxes Sheep1/2/3), **semantic segmentation** (pixel labeling, all sheep share one class – the red box on the slide), and instance segmentation (each sheep separated).",
"tags": [
"FIGURE"
]
},
{
"id": "p7-17",
"n": "",
"level": 3,
"q": "Explain this figure: Encoder-Decoder (SegNet), PSPNet, Hierarchical multi-scale attention",
"a": "- **Encoder-Decoder (SegNet)**: conv+BN+ReLU, pooling (storing pooling indices) → upsampling using the indices → softmax.\n- **PSPNet**: pyramid pooling at 4 scales → conv → upsample → concat with the original features.\n- **Hierarchical multi-scale attention**: trunk + seg + attention at scales 1, 2, 3; blended with α and (1−α).",
"tags": [
"FIGURE"
]
},
{
"id": "p7-18",
"n": "",
"level": 3,
"q": "Explain this figure: Detection-Segmentation (Mask R-CNN) and Fast sliding window",
"a": "**Mask R-CNN = Faster R-CNN + FCN**: RoIAlign, a class/box branch and a mask branch. **Fast sliding window** (selective search region proposals).",
"tags": [
"FIGURE"
]
},
{
"id": "p7-19",
"n": "",
"level": 3,
"q": "Explain this figure: ICDAR 2019 table detection results",
"a": "Results table at IoU@0.6/0.7: TableRadar F1 0.9697/0.9599; NLP-PAL 0.9728/0.9616; Lenovo Ocean 0.9097/0.8999; the lecturer's method \"Recall, Precision, F1: 0.8953, 0.9437, **0.9189**\". Red/blue image: predicted mask for the table region, blue border = table.",
"tags": [
"FIGURE"
]
},
{
"id": "p7-20",
"n": "",
"level": 3,
"q": "Explain this figure: Problem 1 – Instance segmentation vs object detection",
"a": "Object detection yields rectangular boxes that overlap each other, whereas for tables that are close/adjacent the masks merge ⇒ a **table-border** class is needed (3 classes: table, table-border, background) to separate adjacent tables (**label augmentation**).",
"tags": [
"FIGURE"
]
},
{
"id": "p7-21",
"n": "",
"level": 3,
"q": "Explain this figure: Problem 2 – Transfer learning is too heavy",
"a": "CascadeTabNet uses HRNetV2p_W32 with **45 million parameters**; DeCNN uses Deformable ResNet-101 with **29.4 million**; TableSegNet has only **8.1 million** and is trained from scratch.",
"tags": [
"FIGURE"
]
},
{
"id": "p7-22",
"n": "",
"level": 3,
"q": "Explain this figure: TableSegNet architecture",
"a": "A **detection path (2 classes, 6 conv blocks)** at low resolution plus a **refinement path (3 conv blocks)** that merges high-resolution features, with a 3-class segmentation output; there is also an **aux output**. A normal block is two 3×3 convs + 2×2 pool, versus a **wide** block: 3 branches (7×3, 3×3, 3×7) concatenated → 1×1 conv → pool.",
"tags": [
"FIGURE"
]
},
{
"id": "p7-23",
"n": "",
"level": 3,
"q": "Explain this figure: Ablation results",
"a": "**Ablation (8,103,717 parameters; F1 0.8744)**: removing the refinement path → 7,595,141 parameters, F1 0.8679; removing the table-border class → 8,103,428, F1 0.8453 (the largest drop, because adjacent tables merge); removing wide conv → 4,143,397, F1 0.8495. ⇒ Every component contributes; the border class and wide kernels matter most. **Metric**: WAvg.F1 = Σᵢ IoUᵢ·F1@IoUᵢ / Σᵢ IoUᵢ, i=1..4 (IoU 0.6–0.9), IoU = intersection area / union area.",
"tags": [
"FIGURE"
]
},
{
"id": "p7-24",
"n": "",
"level": 3,
"q": "Explain this figure: ICDAR 2019 vs others, ICDAR 2013 results and errors",
"a": "TableSegNet (trained on ICDAR19 Extended) WAvg.F1 **0.933**, versus TableRadar 0.940, NLP-PAL 0.927, CascadeTabNet 0.901, Cascade mask R-CNN 0.918. **ICDAR 2013**: 156 tables in total; TableSegNet recall 0.9793, precision 0.9808, F1 0.9800, finds 149 complete tables (versus FineReader 142, OmniPage 141…). **ICDAR 2013 errors**: 1 wrong detection (wrongly), 4 partial detections (partly) – usually tables with a chart/image next to them. **Future work**: table *recognition* (row/column structure → Excel/CSV/Sheets). **Source code**: GitHub DungDuc/TableSegNet (Colab notebook).",
"tags": [
"FIGURE"
]
}
]
});
})();
