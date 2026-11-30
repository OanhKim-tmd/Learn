window.LESSONS.push({
  id: 'rag',
  num: '10a',
  deck: '10a',
  slideCount: 20,
  title: 'QA, Information Retrieval and RAG',
  emoji: '🔎',
  color: 'sky',
  minutes: 40,
  summary: 'How computers answer questions: find the right pages first (search), then let a language model write the answer from them.',
  objectives: [
    'Explain what question answering is and why LLMs alone hallucinate, are stale and cannot see private data',
    'Compute TF-IDF vectors and rank documents with cosine similarity, and explain the inverted index',
    'Measure retrieval with precision, recall and MAP, and QA with Exact Match, token F1 and MRR',
    'Explain dense retrieval: bi-encoder vs joint encoder, BM25 first pass and ColBERT',
    'Describe the RAG pipeline (retriever + reader) and build a RAG prompt'
  ],

  sections: [
    {
      title: 'Question answering: asking a computer a question', emoji: '❓', slides: [2, 3],
      body: `
<p>Humans have always wanted to simply <i>ask</i> a computer and get an answer, not a list of homework to read. That is <span class="term">Question Answering (QA)</span>: a system that fulfills a person's <b>information need</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine a librarian. You say "Where is the Louvre Museum?" and instead of pointing at 50 books, she says "Paris, France." That is QA.</div>
<p>A tiny history: early QA used databases and simple parsing; <b>IBM Watson</b> beat the human champions on the TV quiz <i>Jeopardy!</i> in 2011; today QA is mostly done with <b>large language models (LLMs)</b>. QA is also tightly linked to search engines, because to answer you often must first <i>find</i> information.</p>
<h4>Factoid questions</h4>
<p>The lecture focuses on <span class="term">factoid questions</span>: questions with a short, factual answer, e.g. "Where is the Louvre Museum?" (answer: Paris). Modern systems can simply <i>prompt</i> an LLM, because LLMs store many facts inside their parameters. But not every question is suited to plain prompting, as the next section shows.</p>
<div class="tip">💡 Factoid = a fact you could write on a sticky note: a name, a place, a date, a number.</div>`
    },
    {
      title: 'Why LLMs alone are not enough', emoji: '🤥', slides: [4],
      body: `
<p>An LLM is like a very well-read friend who never checks sources. Three big problems:</p>
<ul>
<li><b>Hallucination</b>: the model writes an answer that <i>sounds</i> reasonable but is false. It is fluent, so it fools us.</li>
<li><b>Poor calibration</b>: its confidence does not match its correctness. It says "1791" in the same sure voice whether it is right or wrong.</li>
<li><b>Private data</b>: proprietary documents (your company wiki, your emails) were never in the training data, so prompts cannot reach them.</li>
<li><b>Static knowledge</b>: a trained model is frozen in time. It fails on recent events.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> A friend who read a huge library last year, then closed the book forever. He cannot know yesterday's news, has not read your diary, and when unsure he still guesses with a smile.</div>
<p>The cure the lecture proposes: <b>Retrieval-Augmented Generation (RAG)</b>. First look up real documents, then answer from them.</p>`
    },
    {
      title: 'Information Retrieval (IR) basics', emoji: '📚', slides: [5],
      body: `
<p><span class="term">Information Retrieval</span> is the science behind search: given a text request, return the most useful documents.</p>
<ul>
<li><span class="term">Query</span>: the user's information need written as text ("sweet love").</li>
<li><span class="term">Document</span>: one unit of retrievable text that we indexed (a web page, a paragraph, a news article).</li>
<li><span class="term">Collection</span>: the set of all indexed documents.</li>
</ul>
<p>High-level architecture: documents are processed offline and indexed; at query time a <b>ranking system</b> scores every candidate and returns them best-first. Classic IR uses the <b>vector space model</b>: turn query and documents into vectors and score similarity.</p>
<div class="eli5"><b>🧸 ELI5:</b> The collection is a giant toy box. The query is "find me something red and round". The ranker lines the toys up so the best match is first.</div>
<div class="tip">💡 "Document" does not have to mean a whole file. In RAG we usually cut files into small passages and treat each passage as a document.</div>`
    },
    {
      title: 'TF-IDF: which words matter?', emoji: '⚖️', slides: [6],
      body: `
<p>Raw word counts are a poor signal: "the" appears everywhere but says nothing. <span class="term">TF-IDF</span> fixes this by multiplying two ideas:</p>
<ul>
<li><span class="term">TF</span> (term frequency): how often the word appears in <i>this</i> document. More = more about it.</li>
<li><span class="term">IDF</span> (inverse document frequency): shrinks the weight of words that appear in <i>many</i> documents.</li>
</ul>
<div class="formula">TF-IDF(t, d) = TF(t, d) × IDF(t)</div>
<p>The lecture's example (from Jurafsky and Martin, Fig. 14.2) uses the log-scaled versions:</p>
<div class="formula">TF(t,d) = 1 + log<sub>10</sub>(count(t,d)) if count &gt; 0, else 0<br>IDF(t) = log<sub>10</sub>(N / df<sub>t</sub>)</div>
<p>where N is the number of documents and df<sub>t</sub> is the number of documents containing t.</p>
<div class="eli5"><b>🧸 ELI5:</b> If every kid in class says "hello", "hello" tells you nothing about who is speaking. If only one kid says "dinosaur", that word is a great clue. Rare words are clues; common words are noise.</div>
<div class="example"><b>Example</b> N = 4 documents. "sweet" appears in 3 of them: IDF = log10(4/3) = 0.125. "love" in 2: log10(4/2) = 0.301. "how" in 1: log10(4/1) = 0.602. Rarer word, bigger weight. In a document where "sweet" occurs twice, TF = 1 + log10(2) = 1.301.</div>
<div class="warn">⚠️ Taking the log of the count means 10 occurrences is not 10 times as important as 1. It is only 1 + log10(10) = 2 times.</div>`
    },
    {
      title: 'Cosine similarity and ranking', emoji: '📐', slides: [7, 8], widget: 'cosine',
      body: `
<p>Now each document and the query become <b>vectors</b> with one dimension per vocabulary word, filled with TF-IDF weights. We compare them by the angle between them:</p>
<div class="formula">cos(q, d) = (q · d) / (|q| |d|)</div>
<p>The dot product multiplies matching coordinates and sums; dividing by the lengths removes the effect of document size. Higher cosine = better match (1 = same direction, 0 = nothing in common).</p>
<div class="eli5"><b>🧸 ELI5:</b> Two arrows from the same spot. If they point the same way they are "about the same thing". The length does not matter, only the direction, so a long essay and a short note on the same topic still match.</div>
<h4>The lecture's worked example (slide 8)</h4>
<p>Query: "sweet love". Query weights: sweet = 0.125 (tf 1 × idf 0.125), love = 0.301. Length |q| = √(0.125² + 0.301²) = 0.326. Normalized: sweet 0.383, love 0.924.</p>
<table class="tbl">
<tr><th>Doc 1 word</th><th>count</th><th>tf</th><th>tf-idf</th><th>normalized</th><th>× query</th></tr>
<tr><td>sweet</td><td>2</td><td>1.301</td><td>0.163</td><td>0.357</td><td>0.137</td></tr>
<tr><td>nurse</td><td>1</td><td>1.000</td><td>0.301</td><td>0.661</td><td>0</td></tr>
<tr><td>love</td><td>1</td><td>1.000</td><td>0.301</td><td>0.661</td><td>0.610</td></tr>
</table>
<p>|d1| = 0.456. Cosine = 0.137 + 0.610 = <b>0.747</b>. Document 2 contains "sweet" once and "sorrow" once, no "love": its only overlap is sweet, 0.203 × 0.383 = 0.0779. So Document 1 ranks first (0.747 vs 0.0779).</p>
<div class="tip">💡 Words the query lacks (nurse, sorrow) contribute 0 to the dot product, but they still lengthen the document vector, which is why unrelated extra content lowers the score.</div>
<p>Try the cosine widget below: drag two vectors and watch how the angle, not the length, drives the score.</p>`
    },
    {
      title: 'Inverted index: finding docs fast', emoji: '🗂️', slides: [9],
      body: `
<p>Scoring every document for every query is far too slow on the web. An <span class="term">inverted index</span> flips the data around: instead of "document → words", store "word → documents".</p>
<ul>
<li><b>Dictionary</b>: the sorted list of terms, with metadata (e.g. document frequency, pointer to the postings).</li>
<li><b>Postings list</b>: for each term, the list of IDs of documents that contain it, often with term frequencies and positions.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> It is the index at the back of a textbook. You do not read the book to find "volcano"; you look up "volcano" and it says "pages 12, 87". Same trick.</div>
<div class="example"><b>Example</b> Docs: 1 = "sweet love", 2 = "sweet sorrow", 3 = "love hurts".<br>
sweet → [1, 2]; love → [1, 3]; sorrow → [2]; hurts → [3].<br>
Query "sweet AND love": intersect [1,2] and [1,3] = [1].</div>
<p>Alternatives mentioned: <b>bigram indexing</b> (index pairs of words/characters) and <b>hashing</b>.</p>`
    },
    {
      title: 'Evaluating IR: precision, recall, MAP', emoji: '🎯', slides: [10], widget: 'prf1',
      body: `
<div class="formula">Precision = relevant retrieved / retrieved<br>Recall = relevant retrieved / total relevant</div>
<p><b>Precision</b>: of what I handed you, how much was useful? <b>Recall</b>: of everything useful that exists, how much did I find?</p>
<div class="eli5"><b>🧸 ELI5:</b> You fish with a net. Precision: what share of your catch is fish (not boots). Recall: what share of all the fish in the lake you caught.</div>
<div class="example"><b>Example</b> 10 documents returned, 4 relevant; 8 relevant docs exist in total. Precision = 4/10 = 0.4, recall = 4/8 = 0.5.</div>
<p>Search results are a <i>ranked list</i>, so we also ask about the top k (precision@k, recall@k). <span class="term">Mean Average Precision (MAP)</span> evaluates the whole ranking: for one query, compute precision at the rank of each relevant document and average these (Average Precision); then average over all queries (Mean).</p>
<div class="example"><b>Example</b> Ranking: R N R N N (R = relevant). Precision at rank 1 = 1/1, at rank 3 = 2/3. AP = (1 + 0.667)/2 = 0.833. If the relevant ones were at the bottom (N N N R R): precisions 1/4 and 2/5, AP = 0.325. MAP rewards putting relevant docs <b>early</b>.</div>
<p>Play with the widget below: change true/false positives and negatives and watch precision and recall move in opposite directions.</p>`
    },
    {
      title: 'Dense vectors and vocabulary mismatch', emoji: '🧬', slides: [11],
      body: `
<p>TF-IDF vectors are <b>sparse</b> (mostly zeros) and need exact word matches. The query "car" will not match a document saying "automobile". This is the <span class="term">vocabulary mismatch</span> problem.</p>
<p><span class="term">Dense embeddings</span> are short vectors (say 768 numbers) where meaning is spread across all numbers; synonyms land close together. BERT-style encoders produce them, and the query and document can be encoded to compute a relevance score.</p>
<div class="eli5"><b>🧸 ELI5:</b> Sparse = a checklist of exact words: "car? tick". Dense = a map: "car" and "automobile" are drawn right next to each other, so closeness means similar meaning.</div>
<div class="tip">💡 Dense is not always better: for rare names or exact codes, sparse keyword match can win. That is why systems often combine both.</div>`
    },
    {
      title: 'Bi-encoder vs joint encoder; BM25 and ColBERT', emoji: '⚙️', slides: [12, 13],
      body: `
<div class="cols">
<div><h4>Joint encoding (cross-encoder)</h4><p>Feed "query + document" <i>together</i> into BERT, which outputs a relevance score. Very accurate because words of both can attend to each other, but you must rerun the model for every query-document pair: too expensive for millions of docs.</p></div>
<div><h4>Bi-encoding</h4><p>Two separate encoders: one for the query, one for documents. Document embeddings are <b>precomputed and stored</b>. At query time encode only the query, then compare with dot product or cosine. Fast, a little less accurate.</p></div>
</div>
<div class="eli5"><b>🧸 ELI5:</b> Bi-encoder: every book already has a tag on its spine; you compare your tag with spine tags. Joint: you sit and read each book next to your question. Better, but slow.</div>
<h4>Intermediate approaches</h4>
<ul>
<li><b>BM25 first pass</b>: use a cheap sparse method (BM25, a TF-IDF-like scoring function) to shortlist, say, the top 100 documents; then rerank only those with an expensive joint encoder.</li>
<li><span class="term">ColBERT</span>: encode <b>each token</b> separately into a vector. Score by token-level similarity (each query token finds its best-matching document token, then sum). Document token vectors can still be precomputed, so it sits between bi- and joint encoding in cost and accuracy.</li>
</ul>
<div class="tip">💡 Pattern to remember: cheap and wide first, expensive and narrow last.</div>`
    },
    {
      title: 'RAG: Retrieval-Augmented Generation', emoji: '🧠', slides: [14, 15, 16],
      body: `
<p>RAG combines search and an LLM. Two components:</p>
<ul>
<li><span class="term">Retriever</span>: fetches relevant passages/documents from indexed docs.</li>
<li><span class="term">Reader / Generator</span>: an LLM that writes the answer using those passages.</li>
</ul>
<p>Workflow: <b>Query → Retrieve → Generate answer</b>. In the lecture's figure: "When was the premiere of <i>The Magic Flute</i>?" goes to the retriever over indexed docs, relevant docs go to the reader, and the answer is 1791.</p>
<div class="eli5"><b>🧸 ELI5:</b> An open-book exam. The retriever runs to the library and brings back the right pages; the reader reads them and writes the answer. Better than answering from memory.</div>
<h4>Prompt engineering in RAG</h4>
<p>The prompt places the retrieved passages first (as context), then the question after them. The model then generates the answer token by token:</p>
<div class="example">retrieved passage 1<br>retrieved passage 2<br>...<br>retrieved passage n<br>Based on these texts, answer this question: Q: Who wrote the book "The Origin of Species"? A:</div>
<h4>Advantages</h4>
<ul>
<li>Reduces hallucination by <b>grounding</b> answers in real text.</li>
<li>Combines private and public data.</li>
<li>Handles dynamic or proprietary datasets: just update the index, no retraining.</li>
</ul>
<div class="warn">⚠️ RAG helps but does not guarantee truth: if the retriever brings the wrong passage, the reader may still answer wrongly. Retrieval quality caps answer quality.</div>`
    },
    {
      title: 'Evaluating QA: EM, token F1, MRR', emoji: '📏', slides: [17],
      body: `
<ul>
<li><span class="term">Exact Match (EM)</span>: percentage of questions whose predicted answer equals the gold answer exactly (usually after lowercasing and removing punctuation/articles).</li>
<li><span class="term">Token F1</span>: partial credit by word overlap between prediction and gold answer.</li>
<li><span class="term">Mean Reciprocal Rank (MRR)</span>: for systems that return a ranked list of answers, score = 1 / rank of the first correct answer, averaged over questions.</li>
</ul>
<div class="formula">F1 = 2·P·R / (P + R), with P = overlap / #predicted tokens, R = overlap / #gold tokens<br>MRR = (1/|Q|) Σ 1 / rank<sub>i</sub></div>
<div class="example"><b>Example</b> Gold: "the Eiffel Tower". Predicted: "Eiffel Tower". EM = 0 (not identical) but tokens: overlap 2, P = 2/2 = 1, R = 2/3, F1 = 0.8. For MRR: first correct answer at ranks 1, 3 and 2 across three questions gives (1 + 1/3 + 1/2)/3 = 0.611.</div>
<div class="eli5"><b>🧸 ELI5:</b> EM is a strict teacher: perfect or zero. F1 gives partial marks. MRR asks "how quickly did the right answer show up in the list?"</div>`
    },
    {
      title: 'A short history of QA', emoji: '🕰️', slides: [18, 19, 20],
      body: `
<ul>
<li><b>1960s</b>: early systems over <b>structured databases</b>, e.g. BASEBALL (questions about baseball games) and LUNAR (questions about moon rocks).</li>
<li>Later: <b>parsing + keyword matching</b>.</li>
<li><b>1990s</b>: web-driven IR systems rise.</li>
<li><b>2011</b>: IBM Watson wins Jeopardy!.</li>
<li><b>Mid-2010s</b>: <b>neural reading comprehension</b>; dense retrieval + span-based readers (the reader points at the answer span in the passage) become standard.</li>
<li><b>Today</b>: end-to-end architectures like RAG dominate.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> From a robot that only read neat spreadsheets, to a robot that finds pages with keywords, to a robot that understands meaning and writes an answer in its own words.</div>
<h4>Summary</h4>
<ul><li>QA fulfills information needs.</li><li>IR retrieves ranked documents for queries.</li><li>Dense vectors fix vocabulary mismatch.</li><li>RAG joins retrieval with generative models.</li></ul>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide',
      says: 'Question Answering, Information Retrieval and Retrieval-Augmented-Generation. Pham Quang Nhat Minh.',
      explain: 'Title slide. Today: how to answer questions by first searching, then generating.' },
    { slides: [2], title: 'Introduction to Question Answering (QA)',
      says: 'Humans ask computers for answers. QA systems fulfill information needs. Early QA: databases, simple parsing. IBM Watson: Jeopardy! champion (2011). Modern QA uses large language models. QA closely linked with search engines.',
      explain: 'QA means giving a direct answer instead of a list of pages. Early systems were simple, Watson showed machines could win a quiz show, and today LLMs do the job. Because answers need sources, QA and search go hand in hand.' },
    { slides: [3], title: 'Types of Questions in QA',
      says: 'Factoid questions: short factual answers. Example: "Where is Louvre Museum?" Modern systems use large language models: prompting LLMs for fact-based generation; LLMs encode facts in their parameters; not all questions suited for prompting.',
      explain: 'Factoid = a short fact (Paris). LLMs memorized many facts in their weights, so you can just prompt them. But the memory is imperfect, which sets up the problems on the next slide.',
      tip: 'Factoid questions have short answers; do not confuse with long, opinion or reasoning questions.' },
    { slides: [4], title: 'Challenges with Large Language Models',
      says: 'LLMs can hallucinate incorrect answers. Hallucinations sound reasonable but false. LLMs lack calibration for answer confidence. Proprietary data inaccessible via LLM prompts. Static models fail with recent information. RAG addresses issues.',
      explain: 'Four problems: wrong-but-fluent answers, confidence that does not match accuracy, no access to private data, and frozen knowledge. RAG (retrieve real documents first) is the proposed fix.',
      tip: 'Calibration = confidence matches correctness. A well-calibrated model that says 70% should be right 70% of the time.' },
    { slides: [5], title: 'Information Retrieval (IR) Basics',
      says: 'IR retrieves documents based on queries. Query: user information need expressed textually. Document: unit of indexed retrievable text. Collection: set of all indexed documents. High-level architecture includes ranking system. Uses vector space models for similarity scoring.',
      explain: 'Three vocabulary words: query (what you type), document (one retrievable chunk), collection (all of them). A ranker scores documents with vectors and sorts them best first.' },
    { slides: [6], title: 'Term Weighting in IR',
      says: 'Raw word counts not used directly. TF-IDF applied. TF measures word frequency in document. IDF reduces weight of common words. Formula: TF-IDF = TF x IDF.',
      explain: 'Common words like "the" should not dominate. TF says how much a document talks about a word, IDF says how special the word is across the collection. Multiply them. Example: idf = log10(4/2) = 0.301 for a word in 2 of 4 docs.' },
    { slides: [7], title: 'TF-IDF and Cosine Similarity',
      says: 'Documents/queries represented as vectors. Cosine similarity measures vector alignment: cos(q,d) = q.d / (|q||d|). Higher cosine = better document match. Example: ranking documents by cosine score.',
      explain: 'Each text becomes a TF-IDF vector. Cosine measures the angle: same direction = score near 1. Sort documents by this score to get the ranking.' },
    { slides: [8], title: 'Worked example: TF-IDF cosine',
      says: 'Figure 14.2: computation of tf-idf cosine score between the query and nano-documents 1 (0.747) and 2 (0.0779).',
      visual: 'Three tables on a light blue background. The top table is the Query with columns word, cnt, tf, df, idf, tf-idf, normalized: sweet (cnt 1, df 3, idf 0.125, tf-idf 0.125, normalized 0.383), love (cnt 1, df 2, idf 0.301, tf-idf 0.301, normalized 0.924); nurse, how, sorrow, is have count 0. Below it |q| = sqrt(0.125^2 + 0.301^2) = .326. Bottom left is Document 1: sweet cnt 2, tf 1.301, tf-idf 0.163, normalized 0.357, times q 0.137; nurse 1, 1.000, 0.301, 0.661, 0; love 1, 1.000, 0.301, 0.661, 0.610. |d1| = .456, cosine = sum of last column = 0.747. Bottom right is Document 2: sweet 1, 1.000, 0.125, 0.203, 0.0779; sorrow 1, 1.000, 0.602, 0.979, 0. |d2| = .615, cosine = 0.0779.',
      explain: 'Step by step: (1) query tf-idf = tf x idf, (2) divide by the length 0.326 so the query vector has length 1, (3) do the same for each document, (4) multiply matching words and add up. Doc 1 shares both "sweet" and "love" with the query so it scores 0.747. Doc 2 shares only "sweet" and has a rare, heavy word "sorrow" that adds length but no match, so it scores 0.0779. Doc 1 wins by a lot.',
      tip: 'Normalizing both vectors first means the sum of the products IS the cosine.' },
    { slides: [9], title: 'Inverted Index in IR',
      says: 'Efficiently finds documents containing query terms. Dictionary stores terms and metadata. Postings list maps terms to document IDs. Includes term frequencies and positions. Alternatives include bigram indexing, hashing.',
      explain: 'Like a book index: look up a word, get the list of documents. The dictionary holds the terms, each pointing to a postings list (doc IDs, optionally counts and positions). A multi-word AND query intersects the lists. The slide itself has no figure.' },
    { slides: [10], title: 'Evaluating IR Systems',
      says: 'Metrics: Precision and Recall. Precision = Relevant / Retrieved documents. Recall = Relevant / Total relevant documents. Metrics adapted to ranked retrieval systems. Mean Average Precision (MAP) evaluates ranking quality.',
      explain: 'Precision = how clean the results are; recall = how complete. Ranked lists are scored with MAP, which rewards relevant documents appearing early. Example: 4 relevant in 10 returned, 8 exist: P = 0.4, R = 0.5.',
      tip: 'Retrieving everything gives recall 1 but terrible precision. You need both.' },
    { slides: [11], title: 'Dense Vector Representations',
      says: 'Sparse vectors limited by vocabulary mismatch. Dense embeddings handle synonyms effectively. BERT encoders create dense vector representations. Query and document jointly encoded for relevance scoring.',
      explain: 'Sparse TF-IDF needs the same words; dense BERT vectors capture meaning so "car" is near "automobile". The slide notes that BERT can encode query and document together to score relevance, which the next slide compares with encoding them separately.' },
    { slides: [12], title: 'Bi-Encoding vs. Joint Encoding',
      says: 'Joint Encoding: query + document encoded together; accurate but computationally expensive. Bi-Encoding: separate encoders for query/document; precomputed document embeddings stored.',
      explain: 'Joint (cross-encoder) reads both at once: best accuracy, but one model run per pair. Bi-encoder embeds documents once in advance, so search is a fast vector comparison. The slide is text only.',
      tip: 'Bi-encoder = fast retrieval; cross-encoder = accurate reranking.' },
    { slides: [13], title: 'Intermediate Approaches to Dense Retrieval',
      says: 'BM25 first pass: ranks documents using sparse methods. ColBERT approach: encodes tokens individually into vectors; scores based on token-level similarity.',
      explain: 'Compromises: let cheap BM25 shortlist candidates and rerank them with an expensive model; or use ColBERT, which keeps one vector per token and matches query tokens to their best document tokens (late interaction).' },
    { slides: [14], title: 'Retrieval-Augmented Generation (RAG)',
      says: 'Two components: Retriever fetches relevant passages/documents; Reader generates answers from retrieved text. Example workflow: Query, Retrieve, Generate Answer.',
      visual: 'A flow diagram. On the left the question "Q: When was the premiere of The Magic Flute?" enters a box labelled Retriever that contains a stack of indexed documents ("Indexed Docs"). An arrow labelled query also goes straight over the top to the right box. From the Retriever, an arrow labelled docs carries a few "Relevant Docs" to the Reader/Generator box, which contains an LLM block fed by a "prompt" arrow. The output arrow reads "A: 1791".',
      explain: 'The retriever narrows millions of documents to a few relevant ones. The reader (an LLM) gets the question plus those documents in a prompt and writes the answer, 1791 here. The question goes to both parts: to search and to the final prompt.' },
    { slides: [15], title: 'Advantages of RAG',
      says: 'Reduces hallucination by grounding answers. Combines private/public data effectively. Handles dynamic or proprietary datasets.',
      explain: 'Grounding means the answer is based on text you can point to. You can add private documents, and updating knowledge is just re-indexing, not retraining a giant model.' },
    { slides: [16], title: 'Prompt Engineering in RAG',
      says: 'Retrieved passage(s) as input context. Question appended after passages. Model generates answer token-by-token.',
      visual: 'A blue-titled box "Schematic of a RAG Prompt" showing monospace text: retrieved passage 1, retrieved passage 2, ..., retrieved passage n, then the instruction "Based on these texts, answer this question: Q: Who wrote the book The Origin of Species? A:".',
      explain: 'The prompt is just text: passages first, then an instruction and the question, ending in "A:" so the LLM continues by writing the answer, one token at a time.' },
    { slides: [17], title: 'Evaluation Metrics for QA Systems',
      says: 'Exact Match (% matching gold answer exactly). Token F1 score (partial overlap measure). Mean Reciprocal Rank (MRR for ranked answers).',
      explain: 'EM: strict yes/no. F1: word-overlap partial credit. MRR: average of 1/rank of the first correct answer. Example: correct at rank 1, 3, 2 gives (1 + 0.333 + 0.5)/3 = 0.611.' },
    { slides: [18], title: 'Historical Evolution of QA Systems',
      says: 'Early systems used structured databases (1960s). Parsing + keyword matching approaches emerged later. Rise of web-driven IR systems in the 1990s. Examples: BASEBALL, LUNAR systems.',
      explain: 'QA began with natural language front-ends to databases (BASEBALL for baseball stats, LUNAR for moon-rock data), then keyword and parsing methods, then the web era.' },
    { slides: [19], title: 'Modern Neural QA Systems',
      says: 'Neural reading comprehension introduced in mid-2010s. Dense retrieval + span-based readers became standard. End-to-end architectures like RAG dominate today.',
      explain: 'Neural readers find the answer span in a passage; dense retrieval finds the passage; today RAG puts retrieval and a generative LLM together end to end.' },
    { slides: [20], title: 'Summary of Key Concepts',
      says: 'QA fulfills user information needs effectively. IR retrieves ranked documents based on queries. Dense vectors address vocabulary mismatch. RAG integrates retrieval with generative models.',
      explain: 'Remember the chain: question, search (IR) with sparse or dense vectors, then generate the answer from what was found (RAG).' }
  ],

  flashcards: [
    { front: 'Factoid question', back: 'A question with a short factual answer, e.g. "Where is the Louvre?"' },
    { front: 'Hallucination', back: 'A fluent, plausible-sounding answer that is false.' },
    { front: 'Calibration', back: 'Whether a model confidence matches how often it is correct. LLMs are poorly calibrated.' },
    { front: 'Query / document / collection', back: 'Information need as text / one retrievable unit / all indexed documents.' },
    { front: 'TF', back: 'Term frequency: how often a term appears in a document (often 1 + log10 count).' },
    { front: 'IDF', back: 'log10(N / df): rare words get high weight, common words low.' },
    { front: 'Cosine similarity', back: 'q.d / (|q||d|): angle between vectors; higher = better match.' },
    { front: 'Inverted index', back: 'Dictionary of terms + postings lists of document IDs (maybe frequencies and positions).' },
    { front: 'Precision vs recall', back: 'Relevant retrieved / retrieved vs relevant retrieved / all relevant.' },
    { front: 'MAP', back: 'Mean over queries of Average Precision, which averages precision at each relevant rank.' },
    { front: 'Vocabulary mismatch', back: 'Query and document use different words for the same meaning; sparse vectors miss it, dense ones help.' },
    { front: 'Bi-encoder vs joint encoder', back: 'Separate encoders with precomputed doc vectors (fast) vs query+doc together (accurate but slow).' },
    { front: 'BM25 first pass', back: 'Cheap sparse ranking to shortlist candidates before an expensive reranker.' },
    { front: 'ColBERT', back: 'Encodes each token into its own vector; scores by token-level similarity.' },
    { front: 'RAG', back: 'Retriever fetches passages, reader (LLM) generates the answer from them.' },
    { front: 'Exact Match, token F1, MRR', back: 'Strict equality %, word-overlap F1, average of 1/rank of first correct answer.' }
  ],

  mcq: [
    { q: 'Which is an example of a factoid question?', options: ['Write a poem about spring', 'Where is the Louvre Museum?', 'Should I learn Python?', 'Summarize this book'], answer: 1, why: 'Factoid questions have short factual answers such as "Paris".' },
    { q: 'An LLM answers confidently, but the answer is invented. This is called:', options: ['Calibration', 'Hallucination', 'Tokenization', 'Grounding'], answer: 1, why: 'Hallucinations sound reasonable but are false.' },
    { q: 'Why can a plain LLM not answer questions about your company private wiki?', options: ['Wikis are too long for any computer', 'Proprietary data was not in its training data and is not reachable via prompts', 'LLMs only answer factoid questions', 'Private data has no words'], answer: 1, why: 'Private data is inaccessible unless retrieved and placed in the prompt (RAG).' },
    { q: 'Which word gets the HIGHEST IDF in a collection of 100 documents?', options: ['A word in 90 documents', 'A word in 50 documents', 'A word in 10 documents', 'A word in 70 documents'], answer: 2, why: 'IDF = log(N/df) grows as df shrinks, so the rarest word (df = 10) gets the highest weight.' },
    { q: 'N = 4 documents, a word appears in 2. IDF with log10 is about:', options: ['0.125', '0.301', '0.602', '2'], answer: 1, why: 'log10(4/2) = log10(2) = 0.301.' },
    { q: 'A word occurs twice in a document. TF = 1 + log10(count) =', options: ['1.000', '1.301', '2.000', '0.301'], answer: 1, why: '1 + log10(2) = 1.301.' },
    { q: 'Vectors q = (1, 0) and d = (1, 1). Cosine similarity is about:', options: ['0.5', '0.707', '1', '1.414'], answer: 1, why: 'q.d = 1, |q| = 1, |d| = sqrt(2). 1/1.414 = 0.707.' },
    { q: 'In the lecture example, which document ranks first for the query and what is its cosine?', options: ['Doc 2, 0.0779', 'Doc 1, 0.747', 'Doc 1, 0.456', 'Doc 2, 0.615'], answer: 1, why: 'Doc 1 shares "sweet" and "love": 0.137 + 0.610 = 0.747. 0.456 and 0.615 are the vector lengths.' },
    { q: 'What does a postings list contain?', options: ['IDs of documents that contain a given term', 'A list of all vocabulary words', 'The embeddings of every query', 'The final answer'], answer: 0, why: 'The dictionary lists terms; each term points to its postings list of document IDs.' },
    { q: '10 documents are retrieved, 4 are relevant, and 8 relevant documents exist. Precision and recall?', options: ['0.4 and 0.5', '0.5 and 0.4', '0.4 and 0.4', '0.8 and 0.4'], answer: 0, why: 'Precision = 4/10 = 0.4; recall = 4/8 = 0.5.' },
    { q: 'Which statement about bi-encoders is true?', options: ['They read the query and document together', 'Document embeddings can be precomputed and stored', 'They are more accurate than cross-encoders and slower', 'They cannot handle synonyms'], answer: 1, why: 'Bi-encoders embed separately, so document vectors are computed once in advance; this is why they are fast.' },
    { q: 'Why use a BM25 first pass?', options: ['To train BERT', 'To cheaply shortlist candidates before expensive reranking', 'To remove hallucinations', 'To replace the LLM'], answer: 1, why: 'Sparse ranking narrows millions to ~100 documents so a joint encoder only scores those.' },
    { q: 'ColBERT scores a query and a document by:', options: ['One vector per whole document only', 'Token-level similarity between per-token vectors', 'Counting shared words only', 'Asking an LLM'], answer: 1, why: 'ColBERT encodes tokens individually and compares token vectors.' },
    { q: 'In a RAG prompt, the usual ordering is:', options: ['Question, then passages', 'Passages, then the question', 'Only the question', 'Only the passages'], answer: 1, why: 'Retrieved passages come first as context, then the question is appended.' },
    { q: 'Gold answer "the Eiffel Tower", prediction "Eiffel Tower". Which is true?', options: ['EM = 1, F1 = 1', 'EM = 0, F1 = 0.8', 'EM = 0, F1 = 0', 'EM = 1, F1 = 0.8'], answer: 1, why: 'Not identical so EM 0. Overlap 2: P = 1, R = 2/3, F1 = 0.8.' },
    { q: 'First correct answers appear at ranks 1, 2 and 4. MRR =', options: ['0.583', '0.5', '0.25', '2.33'], answer: 0, why: '(1 + 0.5 + 0.25)/3 = 0.583.' },
    { q: 'RAG mainly reduces hallucination because it:', options: ['Makes the model bigger', 'Grounds the answer in retrieved text', 'Removes the prompt', 'Trains for longer'], answer: 1, why: 'Grounding the generation in real retrieved passages limits invention.' }
  ],

  quiz: [
    { type: 'tf', q: 'Dense embeddings can match "car" with "automobile" while sparse TF-IDF cannot.', answer: true, why: 'Dense vectors place synonyms close together; sparse needs the exact word.' },
    { type: 'tf', q: 'A joint encoder (cross-encoder) lets you precompute all document embeddings.', answer: false, why: 'It encodes query and document together, so nothing can be precomputed. That is the bi-encoder.' },
    { type: 'tf', q: 'A longer document always gets a higher cosine score.', answer: false, why: 'Cosine divides by lengths, so size alone does not help.' },
    { type: 'tf', q: 'Recall is relevant retrieved divided by all relevant documents.', answer: true, why: 'Yes: how much of the useful stuff you found.' },
    { type: 'tf', q: 'RAG requires retraining the LLM whenever the documents change.', answer: false, why: 'You just update the index; the LLM stays unchanged.' },
    { type: 'fill', q: 'IDF uses N divided by the ___ frequency of a term.', answers: ['document'], why: 'df = number of documents containing the term.' },
    { type: 'fill', q: 'An inverted index maps each term in the dictionary to a ___ list of document IDs.', answers: ['postings', 'posting'], why: 'Dictionary plus postings lists.' },
    { type: 'fill', q: 'A fluent but false LLM answer is called a ___.', answers: ['hallucination'], why: 'Hallucination.' },
    { type: 'fill', q: 'MRR averages the ___ of the rank of the first correct answer.', answers: ['reciprocal', 'inverse'], why: 'Reciprocal rank = 1/rank.' },
    { type: 'match', q: 'Match each term with its meaning', pairs: [['Query', 'The information need as text'], ['Document', 'A unit of indexed retrievable text'], ['Collection', 'The set of all indexed documents'], ['Postings list', 'Doc IDs containing a term'], ['Retriever', 'Fetches relevant passages in RAG']] },
    { type: 'match', q: 'Match each metric with what it measures', pairs: [['Precision', 'Share of retrieved docs that are relevant'], ['Recall', 'Share of relevant docs that were retrieved'], ['MAP', 'Ranking quality over queries'], ['Exact Match', 'Prediction identical to gold'], ['Token F1', 'Word overlap partial credit']] },
    { type: 'order', q: 'Put the RAG steps in order', items: ['User asks a question', 'Retriever finds relevant passages', 'Passages and question are put in a prompt', 'LLM generates the answer token by token'] },
    { type: 'order', q: 'Order the TF-IDF cosine ranking steps', items: ['Count words in each document', 'Compute TF and IDF weights', 'Build TF-IDF vectors for query and docs', 'Compute cosine of query with each doc', 'Sort documents by score'] }
  ],

  code: [
    { id: 'rag-tf', title: 'Term frequency with log', level: 'easy', kind: 'fill',
      prompt: `<p>The lecture uses TF = 1 + log10(count) when count &gt; 0, otherwise 0. Fill in the blanks. Example: <code>tf(2)</code> = 1.301.</p>`,
      starter: `import math
def tf(count):
    if count == 0:
        return ___
    return 1 + math.___(count)
`,
      solution: `import math
def tf(count):
    if count == 0:
        return 0
    return 1 + math.log10(count)
`,
      tests: `assert tf(0) == 0, 'tf(0) should be 0'
assert abs(tf(1) - 1.0) < 1e-9, 'tf(1) should be 1.0 but got %r' % tf(1)
assert abs(tf(2) - 1.30103) < 1e-4, 'tf(2) should be 1.301 but got %r' % tf(2)
assert abs(tf(10) - 2.0) < 1e-9, 'tf(10) should be 2'`,
      hints: ['The blanks are 0 and a base-10 log function.', 'math.log10(count)'] },
    { id: 'rag-idf', title: 'Inverse document frequency', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>idf(N, df)</code> = log10(N / df). In the lecture N = 4: a word in 3 docs has idf 0.125, in 2 docs 0.301, in 1 doc 0.602.</p>`,
      starter: `import math
def idf(N, df):
    # TODO
    return 0
`,
      solution: `import math
def idf(N, df):
    return math.log10(N / df)
`,
      tests: `assert abs(idf(4, 3) - 0.12494) < 1e-3, 'idf(4,3) should be 0.125 but got %r' % idf(4,3)
assert abs(idf(4, 2) - 0.30103) < 1e-4, 'idf(4,2) should be 0.301'
assert abs(idf(4, 1) - 0.60206) < 1e-4, 'idf(4,1) should be 0.602'`,
      hints: ['Divide first, then take log10.', 'return math.log10(N / df)'] },
    { id: 'rag-tfidf-vec', title: 'Build a TF-IDF vector', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>tfidf_vector(tokens, vocab, df, N)</code> returning a list with one TF-IDF value per word of <code>vocab</code> (in that order), using TF = 1 + log10(count) (0 if absent) and IDF = log10(N/df[word]).</p>
<p>Example: tokens <code>["sweet","sweet","nurse","love"]</code>, vocab <code>["sweet","nurse","love"]</code>, df <code>{"sweet":3,"nurse":2,"love":2}</code>, N=4 gives about [0.163, 0.301, 0.301] like Document 1 on slide 8.</p>`,
      starter: `import math
def tfidf_vector(tokens, vocab, df, N):
    vec = []
    for w in vocab:
        c = tokens.count(w)
        # TODO: compute tf and idf, append tf*idf
    return vec
`,
      solution: `import math
def tfidf_vector(tokens, vocab, df, N):
    vec = []
    for w in vocab:
        c = tokens.count(w)
        tf = 1 + math.log10(c) if c > 0 else 0
        idf = math.log10(N / df[w])
        vec.append(tf * idf)
    return vec
`,
      tests: `v = tfidf_vector(["sweet","sweet","nurse","love"], ["sweet","nurse","love"], {"sweet":3,"nurse":2,"love":2}, 4)
assert len(v) == 3, 'vector should have 3 entries, got %r' % v
assert abs(v[0] - 0.1626) < 1e-3, 'sweet should be about 0.163 but got %r' % v[0]
assert abs(v[1] - 0.30103) < 1e-3, 'nurse should be about 0.301 but got %r' % v[1]
w = tfidf_vector(["love"], ["sweet","nurse","love"], {"sweet":3,"nurse":2,"love":2}, 4)
assert w[0] == 0, 'absent word should have weight 0'`,
      hints: ['tf is 0 when the count is 0, else 1 + log10(count).', 'vec.append(tf * idf)'] },
    { id: 'rag-cosine-rank', title: 'Cosine ranking', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>cosine(a, b)</code> for two lists of numbers (return 0 if either vector is all zeros) and <code>rank(query, docs)</code> returning document indices sorted from highest to lowest cosine.</p>`,
      starter: `import math
def cosine(a, b):
    # TODO
    return 0

def rank(query, docs):
    # TODO: indices sorted by cosine, best first
    return []
`,
      solution: `import math
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0
    return dot / (na * nb)

def rank(query, docs):
    scores = [cosine(query, d) for d in docs]
    return sorted(range(len(docs)), key=lambda i: -scores[i])
`,
      tests: `assert abs(cosine([1,0],[1,1]) - 0.70710678) < 1e-6, 'cosine([1,0],[1,1]) should be 0.707 but got %r' % cosine([1,0],[1,1])
assert cosine([0,0],[1,1]) == 0, 'zero vector gives 0'
assert abs(cosine([2,0],[5,0]) - 1) < 1e-9, 'same direction gives 1'
q = [0.125, 0.301, 0, 0]
d1 = [0.163, 0.301, 0.301, 0]
d2 = [0.125, 0, 0, 0.602]
assert rank(q, [d2, d1]) == [1, 0], 'doc index 1 should rank first, got %r' % rank(q, [d2, d1])`,
      hints: ['dot = sum of products; divide by the two lengths.', 'sorted(range(len(docs)), key=lambda i: -scores[i])'] },
    { id: 'rag-inverted-index', title: 'Inverted index and AND query', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>build_index(docs)</code> (docs = list of strings; document IDs are 1, 2, 3...) returning a dict word -&gt; sorted list of doc IDs, and <code>and_query(index, words)</code> returning the sorted IDs that contain ALL words.</p>
<p>Example: docs <code>["sweet love","sweet sorrow","love hurts"]</code> gives <code>index["sweet"] == [1,2]</code>; <code>and_query(index, ["sweet","love"]) == [1]</code>.</p>`,
      starter: `def build_index(docs):
    index = {}
    # TODO: for each doc id and each word, add the id to the postings list
    return index

def and_query(index, words):
    # TODO: intersect postings lists
    return []
`,
      solution: `def build_index(docs):
    index = {}
    for i, doc in enumerate(docs, start=1):
        for w in doc.split():
            index.setdefault(w, set()).add(i)
    return {w: sorted(s) for w, s in index.items()}

def and_query(index, words):
    result = None
    for w in words:
        ids = set(index.get(w, []))
        result = ids if result is None else result & ids
    return sorted(result) if result else []
`,
      tests: `idx = build_index(["sweet love","sweet sorrow","love hurts"])
assert idx["sweet"] == [1,2], 'sweet should map to [1,2] but got %r' % idx.get("sweet")
assert idx["love"] == [1,3], 'love should map to [1,3]'
assert and_query(idx, ["sweet","love"]) == [1], 'sweet AND love should be [1] but got %r' % and_query(idx, ["sweet","love"])
assert and_query(idx, ["sweet","missing"]) == [], 'unknown word gives []'`,
      hints: ['Use a set per word to avoid duplicates, then sort.', 'Intersect with the & operator.'] },
    { id: 'rag-prec-recall', title: 'Precision and recall at k', level: 'easy', kind: 'implement',
      prompt: `<p>Given a ranked list of doc IDs <code>ranked</code>, a set <code>relevant</code> and a cutoff <code>k</code>, write <code>precision_at_k</code> and <code>recall_at_k</code>. Example: ranked [1,2,3,4], relevant {1,3,9}, k=4: precision 2/4 = 0.5, recall 2/3.</p>`,
      starter: `def precision_at_k(ranked, relevant, k):
    # TODO
    return 0

def recall_at_k(ranked, relevant, k):
    # TODO
    return 0
`,
      solution: `def precision_at_k(ranked, relevant, k):
    hits = sum(1 for d in ranked[:k] if d in relevant)
    return hits / k

def recall_at_k(ranked, relevant, k):
    hits = sum(1 for d in ranked[:k] if d in relevant)
    return hits / len(relevant)
`,
      tests: `assert abs(precision_at_k([1,2,3,4], {1,3,9}, 4) - 0.5) < 1e-9, 'precision@4 should be 0.5'
assert abs(recall_at_k([1,2,3,4], {1,3,9}, 4) - 2/3) < 1e-9, 'recall@4 should be 0.667'
assert abs(precision_at_k([1,2,3,4], {1,3,9}, 1) - 1.0) < 1e-9, 'precision@1 should be 1.0'
assert abs(recall_at_k([1,2,3,4], {1,3,9}, 1) - 1/3) < 1e-9, 'recall@1 should be 0.333'`,
      hints: ['Count how many of the first k are in the relevant set.', 'Precision divides by k, recall by len(relevant).'] },
    { id: 'rag-mrr', title: 'Mean Reciprocal Rank', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>mrr(results, gold)</code>. <code>results</code> is a list (one per question) of ranked answer lists, <code>gold</code> a list of correct answers. For each question the score is 1/rank of the first correct answer (ranks start at 1; 0 if absent). Return the mean.</p>
<p>Example: first correct at ranks 1, 3, 2 gives (1 + 1/3 + 1/2)/3 = 0.611.</p>`,
      starter: `def mrr(results, gold):
    total = 0
    # TODO
    return total
`,
      solution: `def mrr(results, gold):
    total = 0
    for answers, g in zip(results, gold):
        for rank, a in enumerate(answers, start=1):
            if a == g:
                total += 1 / rank
                break
    return total / len(gold)
`,
      tests: `r = [["a","b","c"], ["x","y","z"], ["p","q","r"]]
g = ["a", "z", "q"]
assert abs(mrr(r, g) - (1 + 1/3 + 1/2) / 3) < 1e-9, 'MRR should be 0.611 but got %r' % mrr(r, g)
assert mrr([["a"]], ["b"]) == 0, 'no correct answer gives 0'`,
      hints: ['enumerate(answers, start=1) gives the rank.', 'Break after the first hit, and divide by the number of questions.'] },
    { id: 'rag-em-f1', title: 'Exact Match and token F1', level: 'hard', kind: 'implement',
      prompt: `<p>Write <code>exact_match(pred, gold)</code> (1 or 0 after lowercasing and stripping spaces) and <code>token_f1(pred, gold)</code> using lowercase words split on spaces. Overlap = number of shared tokens counted with multiplicity (use <code>collections.Counter</code> intersection). Example: pred "Eiffel Tower", gold "the Eiffel Tower": EM 0, F1 0.8. Return 0 if the overlap is 0.</p>`,
      starter: `from collections import Counter

def exact_match(pred, gold):
    # TODO
    return 0

def token_f1(pred, gold):
    # TODO
    return 0
`,
      solution: `from collections import Counter

def exact_match(pred, gold):
    return int(pred.lower().strip() == gold.lower().strip())

def token_f1(pred, gold):
    p = pred.lower().split()
    g = gold.lower().split()
    overlap = sum((Counter(p) & Counter(g)).values())
    if overlap == 0:
        return 0
    prec = overlap / len(p)
    rec = overlap / len(g)
    return 2 * prec * rec / (prec + rec)
`,
      tests: `assert exact_match("Paris", " paris ") == 1, 'case and spaces should be ignored'
assert exact_match("Eiffel Tower", "the Eiffel Tower") == 0, 'not identical so 0'
assert abs(token_f1("Eiffel Tower", "the Eiffel Tower") - 0.8) < 1e-9, 'F1 should be 0.8 but got %r' % token_f1("Eiffel Tower", "the Eiffel Tower")
assert token_f1("cat", "dog") == 0, 'no overlap gives 0'
assert abs(token_f1("new york city", "new york city") - 1) < 1e-9, 'identical gives 1'`,
      hints: ['Counter(a) & Counter(b) keeps the minimum count of each shared word.', 'F1 = 2PR/(P+R) with P = overlap/len(pred), R = overlap/len(gold).'] },
    { id: 'rag-prompt', title: 'Build a RAG prompt', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>build_prompt(passages, question)</code>: put each passage on its own line (in order), then a final line <code>Based on these texts, answer this question: Q: &lt;question&gt; A:</code>. Lines are joined with a newline character.</p>`,
      starter: `def build_prompt(passages, question):
    # TODO
    return ""
`,
      solution: `def build_prompt(passages, question):
    last = "Based on these texts, answer this question: Q: " + question + " A:"
    return "\\n".join(list(passages) + [last])
`,
      tests: `p = build_prompt(["Darwin wrote it in 1859.", "It is about evolution."], "Who wrote The Origin of Species?")
lines = p.split("\\n")
assert lines[0] == "Darwin wrote it in 1859.", 'passage 1 must be first line, got %r' % lines[0]
assert lines[1] == "It is about evolution.", 'passage 2 must be second line'
assert lines[-1] == "Based on these texts, answer this question: Q: Who wrote The Origin of Species? A:", 'last line wrong: %r' % lines[-1]
assert len(lines) == 3, 'expected 3 lines'`,
      hints: ['Passages come first, the question last.', 'Join a list of lines with "\\n".'] }
  ]
});
