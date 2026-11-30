(function(){
const W = (slides, title, says, explain, visual, tip) => { const o = { slides, title, says, explain }; if (visual) o.visual = visual; if (tip) o.tip = tip; return o; };
window.LESSONS.push({
  id: 'indexing',
  num: '3a',
  deck: '3a',
  slideCount: 31,
  title: 'Indexing, EXPLAIN & Full-Text Search',
  emoji: '🔎',
  color: 'sky',
  minutes: 40,
  summary: 'An index is the book index of a database: learn how a B+-tree finds rows in a few page reads, how to read EXPLAIN, and how compound, covering, functional and full-text indexes work.',
  objectives: [
    'After this lesson you can explain the cost of a full table scan versus a B+-tree lookup, with page-read arithmetic.',
    'You can read EXPLAIN (type, possible_keys, key, rows) and rank the type values const, ref, range, ALL.',
    'You can say when LIKE can use an index (fixed prefix) and when it cannot (leading wildcard).',
    'You can design a compound index using the leftmost-prefix rule and recognise a covering index and key_len.',
    'You can describe primary/clustered, descending and functional indexes and why a function on a column hides it from the index.',
    'You can use FULLTEXT with MATCH ... AGAINST in natural-language and boolean mode, and explain the ngram parser.'
  ],
  sections: [
    {
      title: 'Why indexes? The cost of a scan', emoji: '📚', slides: [6],
      body: `<p>Goal of an index: <b>find the rows with a given value quickly</b>. Without one, MySQL reads the <b>whole table</b>, page after page, until it has seen every row. The larger the table, the slower the search.</p>
<div class="eli5"><b>🧸 ELI5:</b> To find the word "lighthouse" in a 500-page book, you could read every page (a <i>full table scan</i>) or open the <b>index at the back</b>, which says "lighthouse: page 312". An index leads straight to the matching rows.</div>
<p>Slide 6 draws a table as six pages (page 0 to page 5); the search reads them all, from the top, even though the hit is on page 3.</p>
<div class="example"><b>Cost model (simple arithmetic).</b> Disk is read in <b>pages</b>. Suppose 1,000,000 rows and 100 rows per page. A full scan reads 1,000,000 / 100 = <b>10,000 pages</b>. A B+-tree with fan-out 100 needs about log<sub>100</sub>(1,000,000) = <b>3 page reads</b> to reach a leaf, plus 1 read for the table row. That is the difference between a few thousand reads and a handful. (You will compute this in the Python lab.)</div>
<div class="tip">💡 Reading pages from disk dominates the cost, so "how many pages touched?" is the right question for every query.</div>`
    },
    {
      title: 'EXPLAIN: ask for the plan', emoji: '🗺️', slides: [7, 8],
      body: `<p><code>EXPLAIN</code> shows the <b>plan</b> MySQL would use, <b>without running the query</b>.</p>
<pre><code>EXPLAIN SELECT employeeNumber, lastName, firstName
FROM   employees
WHERE  jobTitle = 'Sales Rep';</code></pre>
<table class="tbl"><tr><th>table</th><th>type</th><th>possible_keys</th><th>key</th><th>rows</th></tr><tr><td>employees</td><td>ALL</td><td>NULL</td><td>NULL</td><td>23</td></tr></table>
<ul><li><code>type = ALL</code>: full table scan.</li><li><code>key = NULL</code>: no index used.</li><li><code>rows</code>: an <b>estimate</b> of rows to read (23 in the lecturer's classicmodels).</li></ul>
<p>Now add an index and compare:</p>
<pre><code>CREATE INDEX idx_employees_jobtitle ON employees(jobTitle);
EXPLAIN SELECT employeeNumber, lastName, firstName
FROM employees WHERE jobTitle = 'Sales Rep';</code></pre>
<p>The plan becomes <code>type = ref</code>, <code>key = idx_employees_jobtitle</code>, <code>rows = 17</code>. The <code>type</code> column from best to worst:</p>
<table class="tbl"><tr><th>type</th><th>meaning</th></tr><tr><td><code>const</code></td><td>one row by primary key</td></tr><tr><td><code>ref</code></td><td>the rows of one index value</td></tr><tr><td><code>range</code></td><td>an interval of the index</td></tr><tr><td><code>ALL</code></td><td>full table scan</td></tr></table>
<div class="warn">⚠️ Even with an index the optimizer may choose a scan when most rows match (e.g. 17 of 23). Indexes help when the condition is <b>selective</b>.</div>
<p><b>In SQLite</b> the command is <code>EXPLAIN QUERY PLAN</code> and the answer is a sentence: <code>SCAN employees</code> (full scan) or <code>SEARCH employees USING INDEX idx_name (jobTitle=?)</code>. Same idea, different words; the lab uses it.</p>`
    },
    {
      title: 'Inside an index: the B+-tree', emoji: '🌳', slides: [9],
      body: `<p>Why is an index fast? It is a <span class="term">B+-tree</span>: a <b>sorted, very flat tree</b>.</p>
<ul><li>The <b>root</b> holds a few separator keys, e.g. <code>50 | 100</code>: keys below 50 go left, 50 to 99 go to the middle child, 100 and above go right.</li><li>The <b>internal</b> nodes (15|30, 65|80, 120|150) narrow it down further.</li><li>The <b>leaves</b> hold the actual keys in order (10,12 / 18,25 / 32,44 / 55,60 / 70,75 / 90,95 / 130,140) with pointers to the rows.</li><li>Leaves are <b>linked both ways in key order</b>, so a range (<code>BETWEEN</code>, <code>&gt;</code>) is read in one sweep along the leaves.</li></ul>
<div class="example"><b>Look up 75.</b> Root (50|100): 75 is between 50 and 100, go to the middle child. Node 65|80: 75 is between 65 and 80, go to its middle child. Leaf 70,75: found. That is <b>3 page reads</b>.</div>
<div class="eli5"><b>🧸 ELI5:</b> A library with signs: "A-M this way", then "A-C, D-F...", then the shelf. Three signs and you hold the book, even if the library holds a billion books.</div>
<p><b>Why it is fast:</b> real nodes hold hundreds of keys (large fan-out), so the tree is very flat: any row is <b>3 to 4 page reads</b> away, even in a billion rows. Fan-out f and n keys give height about <code>ceil(log<sub>f</sub> n)</code>.</p>
<div class="tip">💡 Because leaves are sorted, a B+-tree serves <b>equality, ranges, ORDER BY and prefix LIKE</b>, but not "contains" searches.</div>`
    },
    {
      title: 'LIKE: where is the wildcard?', emoji: '🃏', slides: [10, 11],
      body: `<pre><code>-- Cannot use the index: the leading characters are unknown
SELECT * FROM tbl WHERE key_col LIKE '%Patrick%';
-- Can use the index: the prefix is fixed
SELECT * FROM tbl WHERE key_col LIKE 'Patrick%';
SELECT * FROM tbl WHERE key_col LIKE 'Pat%_ck%';</code></pre>
<p>The index is sorted left to right. A <b>fixed left end</b> means one contiguous range of the index: all keys from 'Patrick' to just before 'Patricl'. For <code>'Pat%_ck%'</code> the index finds all the 'Pat...' keys and the rest is filtered. A leading <code>%</code> could match anywhere in the sorted list, so the whole index (or table) must be read.</p>
<div class="eli5"><b>🧸 ELI5:</b> In a phone book you can find every "Pat..." quickly. You can't find everyone whose name <i>contains</i> "rick" without reading every line.</div>
<div class="warn">⚠️ <b>SQLite difference:</b> LIKE is case-insensitive by default, so SQLite uses an index for <code>LIKE 'Mini%'</code> only if the index column is declared <code>COLLATE NOCASE</code> (or you use <code>GLOB 'Mini*'</code> with a normal index). The lab shows this.</div>
<p><b>Practical Work 10</b> on classicmodels: EXPLAIN <code>status = 'Shipped'</code> (type ALL: no index on status), <code>orderNumber = 10100</code> (type const, key PRIMARY), <code>customerNumber = 103</code> (type ref: the foreign-key index), then index <code>customers(customerName)</code> and compare <code>LIKE 'Mini%'</code> (range) with <code>LIKE '%Mini%'</code> (ALL).</p>`
    },
    {
      title: 'Compound indexes and the leftmost-prefix rule', emoji: '📖', slides: [13, 14],
      body: `<p>A <span class="term">compound index</span> covers several columns. It works like a <b>phone book</b>: sorted by last name, ties broken by first name.</p>
<pre><code>CREATE TABLE Employee (
   id INT NOT NULL, lastname VARCHAR(50) NOT NULL, firstname VARCHAR(50) NOT NULL,
   PRIMARY KEY (id),
   INDEX name (lastname, firstname));</code></pre>
<p>Entries in index order: (Nguyen, An, 7), (Shah, Mona, 3), (Shah, Ravi, 1), (Smith, Ann, 5).</p>
<pre><code>-- (1) prefix (lastname): YES
SELECT * FROM Employee WHERE lastname = 'Shah';
-- (2) full key (lastname, firstname): YES
SELECT * FROM Employee WHERE lastname = 'Shah' AND firstname = 'Mona';
-- (3) no leading column: NO
SELECT * FROM Employee WHERE firstname = 'Mona';
-- (4) OR: NO, the firstname half has no prefix to seek
SELECT * FROM Employee WHERE lastname = 'Shah' OR firstname = 'Mona';</code></pre>
<div class="formula">An index on (c<sub>1</sub>, c<sub>2</sub>, ...) serves a <b>leading prefix only</b>: (c<sub>1</sub>), (c<sub>1</sub>, c<sub>2</sub>), ... Start in the middle: no.</div>
<div class="eli5"><b>🧸 ELI5:</b> You can look up "Shah" in a phone book, and "Shah, Mona". You cannot look up "everyone called Mona": Monas are scattered across all the surnames.</div>
<div class="warn">⚠️ Column order matters. After the first range condition (<code>c1 &gt; ...</code>) the next columns can no longer narrow the seek. Put equality columns first, the range column last (e.g. <code>(customerNumber, orderDate)</code> for <code>customerNumber = 103 AND orderDate &gt; ...</code>).</div>`
    },
    {
      title: 'Covering index and key_len', emoji: '🧾', slides: [15],
      body: `<pre><code>EXPLAIN SELECT lastname, firstname FROM Employee WHERE firstname = 'Mona';</code></pre>
<p>Query (3) again, but now asking <b>only for columns of the index</b>. The plan: <code>type = index</code>, <code>Extra: Using where; Using index</code>. MySQL <b>scans the index, never the table</b>: the index <span class="term">covers</span> the query because it holds every column needed. This is cheaper than a full table scan because the index is smaller, even though firstname is not a leading column.</p>
<div class="eli5"><b>🧸 ELI5:</b> If the phone book entry already has everything you need (name), you never have to walk to the person's house to ask.</div>
<p><code>key_len</code> tells you <b>how many bytes of the index are used</b>:</p>
<ul><li>(1) lastname only: <b>202</b></li><li>(2) both columns: <b>404</b></li></ul>
<p>Because <code>VARCHAR(50)</code> in utf8mb4 = 50 &times; 4 bytes per character + 2 bytes length = 202. Two columns: 2 &times; 202 = 404. If key_len shows only the first column's size, the rest of your compound index is not being used.</p>
<p><b>SQLite:</b> the plan says <code>SEARCH ... USING COVERING INDEX ...</code> (or <code>SCAN ... USING COVERING INDEX</code>).</p>`
    },
    {
      title: 'Primary, descending and functional indexes', emoji: '🧬', slides: [16, 17, 18, 19],
      body: `<h4>Primary index</h4>
<p><code>PRIMARY KEY</code> makes MySQL create an index named PRIMARY. In <b>InnoDB it is the clustered index</b>: the rows themselves are stored in key order inside it. In classicmodels <code>orderdetails</code> has PRIMARY = (orderNumber, productCode): it serves <code>orderNumber = ?</code> but not <code>productCode = ?</code> (leftmost prefix!), so a separate productCode index is needed (also for the foreign key to products).</p>
<div class="tip">💡 Only the primary key creates PRIMARY; UNIQUE makes an ordinary (unique) index.</div>
<h4>Descending index (MySQL 8.0+)</h4>
<pre><code>CREATE TABLE t (a INT, b INT,
  INDEX a_desc_b_desc (a DESC, b DESC),
  INDEX a_asc_b_desc  (a ASC,  b DESC));
EXPLAIN SELECT * FROM t ORDER BY a DESC, b DESC;  -- a_desc_b_desc
EXPLAIN SELECT * FROM t ORDER BY a ASC,  b DESC;  -- a_asc_b_desc</code></pre>
<p>Keys are physically stored in descending order. An ascending index can also be read <b>backwards</b>, so the real payoff is a <b>mixed order</b> <code>a ASC, b DESC</code> that only a matching index can deliver without a sort.</p>
<h4>Functional index (MySQL 8.0.13+)</h4>
<pre><code>-- A function hides the column: an index on orderDate cannot help
SELECT * FROM orders WHERE YEAR(orderDate) = 2004 AND MONTH(orderDate) = 3;
-- Index the expressions themselves
ALTER TABLE orders ADD INDEX idx_y_m ((YEAR(orderDate)), (MONTH(orderDate)));</code></pre>
<ul><li>Double parentheses: an <b>expression</b>, not a column.</li><li>The query must use <b>exactly the same expression</b>.</li><li>Deterministic functions only: no <code>NOW()</code>, <code>RAND()</code>.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> The phone book is sorted by surname. Asking "surnames with 5 letters" can't use it. Unless you print a second book sorted by name length.</div>
<div class="tip">💡 Often simpler: a <b>range on the bare column</b>: <code>orderDate &gt;= '2004-03-01' AND orderDate &lt; '2004-04-01'</code> uses a plain index on orderDate (the query is then <i>sargable</i>).</div>
<p><b>Practical Work 11:</b> create <code>idx_cust_date</code> on <code>orders(customerNumber, orderDate)</code>. Which queries can use it? <code>customerNumber = 103</code>: yes (leading prefix). <code>orderDate &gt; '2004-01-01'</code>: no (ALL). Both together: yes (equality then range). Then add the functional index <code>idx_y_m</code> and EXPLAIN again. SQLite supports expression indexes too: <code>CREATE INDEX i ON orders(strftime('%Y', orderDate))</code>.</p>`
    },
    {
      title: 'Full-text search: the right tool for text', emoji: '📝', slides: [21, 22],
      body: `<p><code>LIKE '%wood%'</code> does a full table scan, always; it finds substrings (Holly<b>wood</b>), not words; and gives no ranking. A <span class="term">FULLTEXT</span> index is different: an <b>index of words pointing to rows</b>. It finds words separately (Wood, Metal), gives a <b>relevance score</b> per row, and supports boolean operators and phrases.</p>
<div class="eli5"><b>🧸 ELI5:</b> A B+-tree is like a phone book of whole names. A FULLTEXT index is like the index at the back of a textbook: every <i>word</i> and the pages where it appears.</div>
<pre><code>CREATE TABLE articles (
  id INT PRIMARY KEY, title VARCHAR(200), body TEXT,
  FULLTEXT ft_article (title, body)) ENGINE = InnoDB;
ALTER TABLE products ADD FULLTEXT(productLine);</code></pre>
<ul><li>CHAR, VARCHAR, TEXT columns only; one index may cover several columns.</li><li>On a large table: load the data first, then add the index.</li></ul>
<div class="warn">⚠️ B+-tree = whole values in order. FULLTEXT = the words inside. Different question, different index. Also: partitioned tables cannot have FULLTEXT indexes (lecture 3B).</div>`
    },
    {
      title: 'MATCH ... AGAINST: natural-language and boolean mode', emoji: '🔤', slides: [23, 24],
      body: `<h4>Natural-language mode (default)</h4>
<pre><code>SELECT productName,
       MATCH(productLine) AGAINST('Classic Vintage') AS score
FROM   products
WHERE  MATCH(productLine) AGAINST('Classic Vintage')
ORDER BY score DESC;</code></pre>
<p>Rows with <b>either</b> word, best match first. <code>MATCH(...)</code> must list <b>exactly the columns of a FULLTEXT index</b>. Words shorter than 3 characters are not indexed (the minimum token size; InnoDB default 3). EXPLAIN shows <code>type = fulltext</code>. Note: <code>AGAINST('Classic,Vintage')</code> on the original slide: the comma is no operator, same as the version with a space.</p>
<h4>Boolean mode</h4>
<pre><code>ALTER TABLE products ADD FULLTEXT(productName);
SELECT productName, productLine FROM products
WHERE MATCH(productName) AGAINST('+Truck -Pickup' IN BOOLEAN MODE);</code></pre>
<table class="tbl"><tr><th>Operator</th><th>Example</th><th>Meaning</th></tr>
<tr><td>(none)</td><td>mysql tutorial</td><td>either word; higher rank if both</td></tr>
<tr><td>+</td><td>+mysql +tutorial</td><td>both words required</td></tr>
<tr><td>-</td><td>+mysql -tutorial</td><td>first required, second excluded</td></tr>
<tr><td>+ / plain</td><td>+mysql tutorial</td><td>mysql required, tutorial boosts</td></tr>
<tr><td>""</td><td>"database index"</td><td>exact phrase</td></tr>
<tr><td>*</td><td>index*</td><td>prefix wildcard (trailing only)</td></tr></table>
<div class="warn">⚠️ No space after an operator: <code>-Pickup</code>, never <code>- Pickup</code>.</div>
<p><b>SQLite equivalent:</b> FTS5. <code>CREATE VIRTUAL TABLE ft USING fts5(productName, productLine)</code>, then <code>WHERE ft MATCH 'car* NOT vintage'</code>; operators are AND, OR, NOT, "phrase" and prefix <code>*</code>; <code>ORDER BY rank</code> gives relevance.</p>`
    },
    {
      title: 'The ngram parser and the summary', emoji: '🀄', slides: [25, 26, 27],
      body: `<p>The default full-text parser splits on spaces and punctuation. That <b>fails for Chinese, Japanese, Korean</b> (no spaces between words). The <span class="term">ngram parser</span> (MySQL 5.7.6+) cuts text into overlapping windows of n characters. With <code>ngram_token_size = 2</code> the string <code>abcde</code> gives <code>ab, bc, cd, de</code>.</p>
<pre><code>FULLTEXT (body) WITH PARSER ngram</code></pre>
<p><b>Practical Work 12:</b> add <code>FULLTEXT ft_name_desc (productName, productDescription)</code>; find products mentioning <i>classic</i> but not <i>motorcycle</i>, best first (<code>'+classic -motorcycle*' IN BOOLEAN MODE</code>); EXPLAIN gives type fulltext; <code>MATCH(productDescription)</code> alone is an error (no index on exactly that column); a two-letter word finds nothing (shorter than 3 characters); <code>motorcycle*</code> also excludes "motorcycles".</p>
<h4>Summary of the lecture</h4>
<ol><li>No index: full table scan; B+-tree index: a few page reads.</li><li>EXPLAIN: read type, key, rows.</li><li>LIKE: fixed prefix can use the index, leading % cannot.</li><li>Compound index: leftmost-prefix rule; covering index, key_len.</li><li>PRIMARY = clustered index; descending and functional indexes (MySQL 8.0).</li><li>FULLTEXT: MATCH...AGAINST, natural-language and boolean mode, ngram for CJK.</li></ol>`
    }
  ],
  walkthrough: [
    W([1], 'Title slide', 'Advanced Databases. Indexing. HUYNH Vinh Nam, ICTLab, USTH. Lecture 03A.', 'Cover slide. Topic: how the server finds rows fast.'),
    W([2, 3], 'Syllabus and labwork', 'Course syllabus table (class 3: Indexing (03A) & Partitioning (03B): EXPLAIN, compound and functional indexes, full-text search, partitioning types and management) and the labwork table (Lab 2: Indexing and Partitioning, L03: reading execution plans, designing compound indexes, HASH and RANGE partitioning).', 'Shows where this lecture sits. Lab 2 practises exactly this lecture and the next.', 'Two tables: syllabus (class, module, time, type, topics) and labwork (lab, module, practises, time, tasks).'),
    W([4], 'Table of contents', '1 Indexes and EXPLAIN. 2 Index Types: Compound, Primary, Descending, Functional. 3 Full-Text Search.', 'Three parts: basics and EXPLAIN, index types, full-text.'),
    W([5], 'Section: Indexes and EXPLAIN', 'Indexes and EXPLAIN', 'Part 1 starts.'),
    W([6], 'Motivation', 'Goal: find the rows with a given value quickly. No index: MySQL reads the whole table. The larger the table, the slower the search. An index leads straight to the matching rows.', 'A scan reads page after page until the end. Doubling the table doubles the cost. An index jumps to the right place.', 'On the right: a vertical stack of six boxes page 0 to page 5; a long red arrow labelled "read all" runs down the side and page 3 is highlighted red with "hit". It shows that the scan passes every page even though only one page has the answer.'),
    W([7], 'EXPLAIN: ask for the plan', 'EXPLAIN SELECT employeeNumber, lastName, firstName FROM employees WHERE jobTitle = Sales Rep. Result: table employees, type ALL, possible_keys NULL, key NULL, rows 23. Shows the plan without running the query; type = ALL full scan; key = NULL no index; rows an estimate.', 'No index on jobTitle, so MySQL reads all 23 employees. ALL + NULL key is the warning sign.', 'A one-row plan table with columns table, type, possible_keys, key, rows and values employees, ALL, NULL, NULL, 23.'),
    W([8], 'Add an index, compare the plan', 'CREATE INDEX idx_employees_jobtitle ON employees(jobTitle); EXPLAIN the same query: type ref, key idx_employees_jobtitle, rows 17. type from best to worst: const (one row by primary key), ref (rows of one index value), range (an interval of the index), ALL (full table scan).', 'Now the index is used (ref). rows drops from 23 to 17 because only Sales Rep rows are read. The ranking const > ref > range > ALL is a favourite exam question.', 'A plan table (employees, ref, idx_employees_jobtitle, idx_employees_jobtitle, 17) and below it a small table of the four type values.'),
    W([9], 'Why an index is fast: the B+-tree', 'Root 50|100; internal nodes 15|30, 65|80, 120|150; leaves 10,12 / 18,25 / 32,44 / 55,60 / 70,75 / 90,95 / 130,140. Leaves linked both ways, in key order: a range is read in one sweep. Why it is fast: a sorted, very flat tree: any row is 3-4 page reads away, even in a billion rows.', 'Follow any key from root to leaf: always 3 levels here. The sideways links let a range scan walk along the leaves without going back to the top.', 'A three-level tree drawn with boxes: top box "50 | 100"; middle row "15 | 30", "65 | 80", "120 | 150"; bottom row seven leaf boxes. A long orange double arrow under the leaves is labelled "leaves linked both ways, in key order".', 'Height is about log base fan-out of n.'),
    W([10], 'LIKE: where is the wildcard?', "LIKE '%Patrick%' cannot use the index (leading characters unknown); LIKE 'Patrick%' and 'Pat%_ck%' can (prefix fixed). The index is sorted left to right; fixed left end: one contiguous range; 'Pat%_ck%': the index finds Pat..., the rest is filtered. Rule: a leading wildcard cannot use the index.", 'Think of a sorted list: you can binary-search a prefix, you cannot binary-search a middle.', null, 'LIKE with leading % = full scan.'),
    W([11], 'Practical Work 10: read an execution plan', "EXPLAIN SELECT * FROM orders WHERE status = Shipped; ... orderNumber = 10100; ... customerNumber = 103. SHOW INDEX FROM orders. Explain the three type values. Index customers(customerName); EXPLAIN LIKE 'Mini%' and LIKE '%Mini%'. 15 mins.", 'Expected: status ALL (no index), orderNumber const (PRIMARY), customerNumber ref (foreign-key index), Mini% range, %Mini% ALL. The SQLite lab reproduces this with EXPLAIN QUERY PLAN.'),
    W([12], 'Section: Index types', 'Index Types: Compound, Primary, Descending, Functional', 'Part 2 starts.'),
    W([13], 'A compound index is a phone book', 'CREATE TABLE Employee (id, lastname, firstname, PRIMARY KEY (id), INDEX name (lastname, firstname)). One index, two columns. Sorted by lastname, ties broken by firstname. Table of entries: Nguyen An 7; Shah Mona 3; Shah Ravi 1; Smith Ann 5.', 'The index entries are sorted by lastname first. The two Shah rows are ordered by firstname. Each entry also stores the id.', 'A small table with columns lastname, firstname, id and four rows in index order (Nguyen/An/7, Shah/Mona/3, Shah/Ravi/1, Smith/Ann/5), captioned "the entries of name, in index order".'),
    W([14], 'The leftmost-prefix rule', 'Four queries: (1) lastname = Shah: YES; (2) lastname = Shah AND firstname = Mona: YES; (3) firstname = Mona: NO; (4) lastname = Shah OR firstname = Mona: NO. Rule: an index on (c1, c2, ...) serves a leading prefix only. Start in the middle: no.', 'Queries 1 and 2 start at the left of the key. Query 3 has no leading column. Query 4 with OR needs a full look for Mona, so the index cannot do it alone.', null, 'Always ask: does my WHERE start with the first indexed column?'),
    W([15], 'Covering index and key_len', 'EXPLAIN SELECT lastname, firstname FROM Employee WHERE firstname = Mona: type = index, Extra: Using where; Using index. MySQL scans the index, never the table. The index covers the query. key_len: (1) lastname only 202; (2) both columns 404. VARCHAR(50) in utf8mb4: 50 x 4 + 2 bytes.', 'When every column asked for is in the index, MySQL never touches the table. key_len shows how much of the index is used: 202 bytes means only lastname, 404 means both.', null, '202 = 50*4+2; add 1 more byte per nullable column.'),
    W([16], 'Primary index', 'PRIMARY KEY: MySQL creates an index named PRIMARY. InnoDB: the clustered index, rows stored in key order. Why does orderdetails need a productCode index? PRIMARY = (orderNumber, productCode): serves orderNumber = ? yes, productCode = ? no. The foreign key to products needs it too. Wording: only the primary key creates PRIMARY; UNIQUE makes an ordinary index.', 'The primary key (orderNumber, productCode) is sorted by orderNumber first, so leftmost-prefix applies. To find all order lines of a product (or enforce the FK) a second index on productCode is needed.'),
    W([17], 'Descending index', 'CREATE TABLE t (a INT, b INT, INDEX a_desc_b_desc (a DESC, b DESC), INDEX a_asc_b_desc (a ASC, b DESC)); EXPLAIN ORDER BY a DESC, b DESC uses a_desc_b_desc; ORDER BY a ASC, b DESC uses a_asc_b_desc. Keys stored in descending order (MySQL 8.0+). An ascending index can also be read backwards. Real payoff: a mixed order.', 'Reading an ascending index backwards gives DESC for free for a single direction. A mix of ASC and DESC needs an index declared that way.'),
    W([18], 'Functional index (MySQL 8.0.13+)', 'A function hides the column: SELECT * FROM orders WHERE YEAR(orderDate) = 2004 AND MONTH(orderDate) = 3. ALTER TABLE orders ADD INDEX idx_y_m ((YEAR(orderDate)), (MONTH(orderDate))). Double parentheses: an expression, not a column. The query must use the same expression. Deterministic functions only: no NOW(), RAND(). Often simpler: a range on the bare column.', 'The index contains order dates, not years, so YEAR(orderDate) cannot be searched. A functional index stores the computed values. Or avoid the function and write a date range.'),
    W([19], 'Practical Work 11: compound and functional indexes', 'Create idx_cust_date on orders(customerNumber, orderDate). Predict, then check with EXPLAIN: (1) customerNumber = 103; (2) orderDate > 2004-01-01; (3) customerNumber = 103 AND orderDate > 2004-01-01. List orders of March 2004 with YEAR() and MONTH(); EXPLAIN; add idx_y_m; EXPLAIN again. 20 mins.', 'Answers are on slide 30: (1) yes, (2) no, (3) yes. The YEAR/MONTH query is ALL before and uses idx_y_m after.'),
    W([20], 'Section: Full-text search', 'Full-Text Search', 'Part 3 starts.'),
    W([21], 'LIKE is the wrong tool for text', "LIKE '%wood%': full table scan, always; substring, not word: Hollywood; no ranking. A FULLTEXT index: index of words to rows; words found separately: Wood, Metal; a relevance score per row; boolean operators, phrases. B+-tree: whole values, in order. FULLTEXT: the words inside.", 'Two columns compare LIKE with FULLTEXT: LIKE is slow, matches inside words and cannot rank; FULLTEXT is fast, word-based and ranked.'),
    W([22], 'Creating a FULLTEXT index', 'CREATE TABLE articles (id INT PRIMARY KEY, title VARCHAR(200), body TEXT, FULLTEXT ft_article (title, body)) ENGINE = InnoDB; or later ALTER TABLE products ADD FULLTEXT(productLine). CHAR, VARCHAR, TEXT columns only; one index may cover several columns; large table: load the data first, then add the index.', 'Two ways to create it. Building the index after a bulk load is faster than maintaining it row by row.'),
    W([23], 'Natural-language search', "SELECT productName, MATCH(productLine) AGAINST('Classic Vintage') AS score FROM products WHERE MATCH(productLine) AGAINST('Classic Vintage') ORDER BY score DESC. Default mode: rows with either word, best match first. MATCH lists exactly the columns of a FULLTEXT index. Words shorter than 3 characters are not indexed. EXPLAIN: type = fulltext. Original slide AGAINST('Classic,Vintage'): the comma is no operator.", 'MATCH computes the score; the same expression in WHERE keeps only rows with a score above zero. ORDER BY score DESC puts the best first.'),
    W([24], 'Boolean mode', "ALTER TABLE products ADD FULLTEXT(productName); SELECT productName, productLine FROM products WHERE MATCH(productName) AGAINST('+Truck -Pickup' IN BOOLEAN MODE). Operator table: (none) either word; + both required; - excluded; + / plain required plus boost; double quotes exact phrase; * prefix wildcard (trailing only). No space after an operator.", '+ means must have, - means must not have, plain words only raise the rank, quotes keep words together, a trailing star means "starts with".', 'A 3-column table (Operator, Example, Meaning) with six rows as listed above.'),
    W([25], 'The ngram parser', 'Default parser: split on spaces and punctuation. Fails for Chinese, Japanese, Korean: no word delimiters. ngram parser (MySQL 5.7.6+): overlapping n-character windows. ngram_token_size=2: from abcde gives ab bc cd de. Declare on the index: FULLTEXT (body) WITH PARSER ngram.', 'Without spaces there are no words to index, so slide the window over the text, two characters at a time.', 'A row of four small boxes ab, bc, cd, de produced from the string abcde with ngram_token_size=2.'),
    W([26], 'Practical Work 12: full-text search on products', 'Add FULLTEXT ft_name_desc (productName, productDescription). Find products mentioning classic but not motorcycle, best match first. EXPLAIN: type = fulltext? Try MATCH(productDescription) alone: what happens and why? Search for a two-letter word: what happens and why? 15 mins.', 'Solutions are on slide 31: MATCH on a column set without an index is an error; two-letter words are never indexed.'),
    W([27], 'Summary', '1 No index: full table scan; B+-tree index: a few page reads. 2 EXPLAIN: read type, key, rows. 3 LIKE: fixed prefix can use the index, leading % cannot. 4 Compound index: leftmost-prefix rule; covering index, key_len. 5 PRIMARY = clustered index; descending and functional indexes (MySQL 8.0). 6 FULLTEXT: MATCH...AGAINST, natural-language and boolean mode, ngram for CJK. Next: Lecture 03B Partitioning.', 'Six take-aways; they are also the chapters of this lesson.'),
    W([28], 'Thank you', 'Thank you for listening!', 'End slide.'),
    W([29], 'Solution to Practical Work 10', "EXPLAIN status = Shipped: type ALL, key NULL, no index on status. orderNumber = 10100: type const, key PRIMARY. customerNumber = 103: type ref, key customerNumber. SHOW INDEX FROM orders: PRIMARY, customerNumber. CREATE INDEX idx_cust_name ON customers(customerName); LIKE 'Mini%': fixed prefix, range; LIKE '%Mini%': leading %, ALL.", 'The three types in action: ALL, const, ref, then range vs ALL for LIKE.'),
    W([30], 'Solution to Practical Work 11', 'CREATE INDEX idx_cust_date ON orders(customerNumber, orderDate). Table: customerNumber = 103: yes, leading prefix; orderDate > 2004-01-01: no, not a leading column, ALL; customerNumber = 103 AND orderDate > ...: yes, both columns, range. YEAR/MONTH query: before type = ALL, the function hides orderDate; after ADD INDEX idx_y_m: key = idx_y_m, the expressions match exactly.', 'The compound index serves its leading prefix. Query 2 skips the first column so it cannot seek. The functional index works only because the query repeats the same expressions.', 'A small table with the three WHERE variants and yes/no answers.'),
    W([31], 'Solution to Practical Work 12', "ALTER TABLE products ADD FULLTEXT ft_name_desc (productName, productDescription); SELECT productName, MATCH(...) AGAINST('+classic -motorcycle*' IN BOOLEAN MODE) AS score FROM products WHERE MATCH(...) AGAINST(...) ORDER BY score DESC. EXPLAIN: type = fulltext, key = ft_name_desc. MATCH(productDescription): error, no index on exactly that column. A two-letter word is shorter than 3 characters: never indexed, nothing found. motorcycle* also excludes motorcycles.", 'Boolean mode does classic-but-not-motorcycle. MATCH needs the exact column list of one FULLTEXT index.')
  ],
  flashcards: [
    { front: 'Full table scan', back: 'Reading every page of the table; cost grows with table size. EXPLAIN type = ALL.' },
    { front: 'EXPLAIN', back: 'Shows the execution plan (type, possible_keys, key, rows) without running the query.' },
    { front: 'EXPLAIN type values, best to worst', back: 'const (one row by PK) > ref (rows of one index value) > range (interval) > ALL (full scan).' },
    { front: 'Why is a B+-tree fast?', back: 'Sorted and very flat: any row is 3-4 page reads away even in a billion rows; leaves are linked for range sweeps.' },
    { front: 'Tree height formula', back: 'About ceil(log base fanout of n): fanout 1000, n = 10^9 gives 3.' },
    { front: 'LIKE and indexes', back: "'abc%' can use the index (fixed prefix); '%abc' cannot (leading wildcard)." },
    { front: 'Leftmost-prefix rule', back: 'An index on (c1, c2, ...) serves (c1), (c1, c2), ... A query without c1 cannot seek.' },
    { front: 'Covering index', back: 'The index holds every column the query needs, so the table is never read (Extra: Using index).' },
    { front: 'key_len', back: 'Bytes of the index actually used. VARCHAR(50) utf8mb4 = 50*4+2 = 202; two columns = 404.' },
    { front: 'Primary index in InnoDB', back: 'The clustered index: rows are stored in primary key order. Only PRIMARY KEY creates it.' },
    { front: 'Why index orderdetails.productCode?', back: 'PRIMARY is (orderNumber, productCode); productCode alone is not a leading prefix, and the foreign key needs it.' },
    { front: 'Descending index', back: 'MySQL 8.0+: keys stored in DESC order; payoff is mixed order like a ASC, b DESC.' },
    { front: 'Functional index', back: 'MySQL 8.0.13+: index on an expression, ((YEAR(orderDate))); query must use the same expression; deterministic functions only.' },
    { front: 'Sargable alternative to YEAR(d)=2004', back: "A range on the bare column: d >= '2004-01-01' AND d < '2005-01-01'." },
    { front: 'FULLTEXT vs B+-tree', back: 'FULLTEXT indexes the words inside a text; B+-tree indexes whole values in order.' },
    { front: 'Boolean mode operators', back: '+ required, - excluded, "phrase", trailing *, no operator = optional (raises rank).' },
    { front: 'Why can a two-letter word not be found?', back: 'Words shorter than 3 characters (min token size) are not indexed.' },
    { front: 'MATCH(...) column list', back: 'Must be exactly the columns of one FULLTEXT index, otherwise error.' },
    { front: 'ngram parser', back: 'Overlapping n-char windows (abcde -> ab bc cd de) for languages without spaces: WITH PARSER ngram.' },
    { front: 'SQLite equivalents', back: 'EXPLAIN QUERY PLAN (SCAN / SEARCH ... USING INDEX), expression indexes, FTS5 virtual tables with MATCH.' }
  ],
  mcq: [
    { q: 'EXPLAIN shows type = ALL and key = NULL. What does it mean?', options: ['One row is read by primary key', 'A full table scan without index', 'The index covers the query', 'A fulltext index is used'], answer: 1, why: 'ALL with no key = full table scan.' },
    { q: 'Order the EXPLAIN types from best to worst.', options: ['ALL, range, ref, const', 'const, ref, range, ALL', 'ref, const, ALL, range', 'range, ref, const, ALL'], answer: 1, why: 'const (1 row) > ref > range > ALL.' },
    { q: 'A table has 2,000,000 rows, 200 rows per page. How many pages does a full scan read?', options: ['2,000', '10,000', '200,000', '400'], answer: 1, why: '2,000,000 / 200 = 10,000 pages.' },
    { q: 'A B+-tree has fan-out 100 and 1,000,000 keys. Roughly how many levels?', options: ['2', '3', '6', '10,000'], answer: 1, why: '100^3 = 1,000,000 so 3 levels.' },
    { q: 'Which LIKE can use a B+-tree index on name?', options: ["name LIKE '%son'", "name LIKE '%son%'", "name LIKE 'Ben%'", "name LIKE '_en%'"], answer: 2, why: 'Only a fixed prefix gives a contiguous range. A leading _ or % does not.' },
    { q: 'Index on (lastname, firstname). Which WHERE can NOT use it for seeking?', options: ["lastname = 'Shah'", "lastname = 'Shah' AND firstname = 'Mona'", "firstname = 'Mona'", "lastname = 'Shah' AND firstname > 'M'"], answer: 2, why: 'firstname alone is not a leading prefix.' },
    { q: 'Index (a, b, c). Query WHERE a = 1 AND c = 3. How much of the index does the seek use?', options: ['a and c', 'only a (c is filtered)', 'only c', 'nothing'], answer: 1, why: 'b is skipped, so the seek stops after a.' },
    { q: 'Index (customerNumber, orderDate). Best query for it?', options: ['WHERE orderDate > X', 'WHERE customerNumber = 103 AND orderDate > X', 'WHERE YEAR(orderDate) = 2004', 'WHERE customerNumber + 0 = 103'], answer: 1, why: 'Equality on the first column and a range on the second uses both columns.' },
    { q: 'Why does WHERE YEAR(orderDate) = 2004 ignore a plain index on orderDate?', options: ['YEAR is slow', 'The index stores dates, not years; the function hides the column', 'orderDate is a TEXT column', 'MySQL has no date index'], answer: 1, why: 'The B+-tree is sorted by the stored value, not by YEAR(value).' },
    { q: 'Which rewrite is index-friendly?', options: ["YEAR(orderDate) = 2004", "orderDate LIKE '%2004%'", "orderDate >= '2004-01-01' AND orderDate < '2005-01-01'", "MONTH(orderDate) = 3"], answer: 2, why: 'A range on the bare column is a contiguous index range.' },
    { q: 'VARCHAR(50) in utf8mb4: key_len for an index on that column (NOT NULL) is', options: ['50', '52', '200', '202'], answer: 3, why: '50*4 bytes + 2 bytes of length = 202.' },
    { q: 'EXPLAIN shows Extra: Using index. This means', options: ['MySQL uses an index to seek, then reads the table', 'The query is answered from the index alone (covering)', 'A temporary table was created', 'The index is being rebuilt'], answer: 1, why: 'Using index = covering index.' },
    { q: 'Which statement about InnoDB primary keys is true?', options: ['UNIQUE also creates the PRIMARY index', 'The PRIMARY index is the clustered index storing the rows', 'There can be two clustered indexes', 'PRIMARY is never usable for range queries'], answer: 1, why: 'The rows live in the primary key B+-tree.' },
    { q: "MATCH(productName) AGAINST('+Truck -Pickup' IN BOOLEAN MODE) returns", options: ['rows containing Truck or Pickup', 'rows containing Truck and not Pickup', 'rows containing the phrase Truck Pickup', 'rows with neither word'], answer: 1, why: '+ required, - excluded.' },
    { q: "FULLTEXT search for the word 'is'. Result?", options: ['All rows with the word is', 'Nothing: words shorter than 3 characters are not indexed', 'An error', 'The same as LIKE'], answer: 1, why: 'Minimum token size is 3 by default.' },
    { q: 'Table has FULLTEXT ft(title, body). Which is valid?', options: ["MATCH(title) AGAINST('x')", "MATCH(title, body) AGAINST('x')", "MATCH(body, title, id) AGAINST('x')", "MATCH(title) AND MATCH(body)"], answer: 1, why: 'MATCH must list exactly the columns of a FULLTEXT index (in boolean mode on InnoDB, a subset error remains).' },
    { q: 'Why is the ngram parser needed for Chinese text?', options: ['Chinese has too many letters', 'There are no spaces between words to split on', 'Chinese is stored in utf8mb4', 'To sort faster'], answer: 1, why: 'Without delimiters we index overlapping n-character windows.' },
    { q: 'Which function can be used in a MySQL functional index?', options: ['NOW()', 'RAND()', 'YEAR(orderDate)', 'UUID()'], answer: 2, why: 'Only deterministic functions.' },
    { q: 'Index a_asc_b_desc (a ASC, b DESC). Which ORDER BY needs no sort?', options: ['a ASC, b DESC', 'a DESC, b DESC', 'b DESC, a ASC', 'b ASC'], answer: 0, why: 'It matches exactly (the index read backwards would give a DESC, b ASC).' }
  ],
  quiz: [
    { type: 'tf', q: 'A leading wildcard in LIKE (%abc) can use a B+-tree index.', answer: false, why: 'The left end must be fixed.' },
    { type: 'tf', q: 'An index on (a, b) can speed up WHERE b = 5 by seeking.', answer: false, why: 'b is not the leading column. (It may still be scanned if it covers the query.)' },
    { type: 'tf', q: 'EXPLAIN runs the query and shows its real timings.', answer: false, why: 'Plain EXPLAIN shows the plan without running the query (rows is an estimate).' },
    { type: 'tf', q: 'In InnoDB, the primary key index is the clustered index.', answer: true, why: 'Rows are stored in primary key order.' },
    { type: 'tf', q: 'A B+-tree needs about 3-4 page reads even for a billion rows.', answer: true, why: 'The tree is very flat because of the large fan-out.' },
    { type: 'tf', q: 'MATCH ... AGAINST works without any FULLTEXT index.', answer: false, why: 'A FULLTEXT index on exactly those columns is required (InnoDB).' },
    { type: 'fill', q: 'An index on (c1, c2) can be used for queries on c1, but not for c2 alone: this is the ___ rule.', answers: ['leftmost-prefix', 'leftmost prefix', 'leftmost'], why: 'Leftmost-prefix rule.' },
    { type: 'fill', q: 'When an index holds all the columns the query needs, it is called a ___ index.', answers: ['covering'], why: 'Covering index: Extra shows Using index.' },
    { type: 'fill', q: 'With ngram_token_size = 2 the string abcde produces the tokens ab, bc, cd and ___.', answers: ['de'], why: 'Overlapping windows of 2 characters.' },
    { type: 'fill', q: 'In boolean mode the operator ___ excludes a word.', answers: ['-', 'minus'], why: '-word excludes rows with the word.' },
    { type: 'match', q: 'Match each EXPLAIN type with its meaning', pairs: [['const', 'one row by primary key'], ['ref', 'rows of one index value'], ['range', 'an interval of the index'], ['ALL', 'full table scan']] },
    { type: 'match', q: 'Match the boolean-mode operator with its meaning', pairs: [['+', 'word required'], ['-', 'word excluded'], ['"..."', 'exact phrase'], ['*', 'trailing prefix wildcard']] },
    { type: 'order', q: 'Put the steps of a B+-tree lookup of key 75 (root 50|100, internal 65|80) in order', items: ['Read the root (50|100)', 'Go to the middle child (65|80)', 'Go to its middle child, the leaf 70,75', 'Find 75 in the leaf'] },
    { type: 'order', q: 'Order the EXPLAIN types from best to worst', items: ['const', 'ref', 'range', 'ALL'] }
  ],
  code: [
    {
      id: 'idx-status', title: 'Make a scan become a search', level: 'easy', kind: 'fill',
      prompt: `<p>Practical Work 10 asked for <code>EXPLAIN ... WHERE status = 'Shipped'</code>: <code>type = ALL</code>, no index on <code>status</code>. In SQLite the same plan reads <code>SCAN orders</code>. Create the index so SQLite says <code>SEARCH orders USING INDEX ...</code> instead. (SQLite: <code>EXPLAIN QUERY PLAN</code> replaces MySQL <code>EXPLAIN</code>.)</p>`,
      starter: `CREATE INDEX idx_orders_status ON orders(___);   -- TODO: which column?`,
      solution: `CREATE INDEX idx_orders_status ON orders(status);`,
      tests: `plan = ' | '.join(r[3] for r in db.execute("EXPLAIN QUERY PLAN SELECT * FROM orders WHERE status = 'Shipped'"))
assert 'USING INDEX' in plan, 'the plan should use an index, got: ' + plan`,
      hints: ['The WHERE clause filters on status.', 'CREATE INDEX idx_orders_status ON orders(status);']
    },
    {
      id: 'read-plan', title: 'Read a plan: const?', level: 'easy', kind: 'predict',
      prompt: `<p>Practical Work 10, second query: looking up one order by its primary key (<code>orderNumber = 10100</code>) is the best case, MySQL <code>type = const, key = PRIMARY</code>. In SQLite you would see <code>SEARCH orders USING INTEGER PRIMARY KEY (rowid=?)</code>.</p><p>The query below asks for the plan of a <b>non-indexed</b> filter. Change it so that the plan shows the primary key search.</p>`,
      starter: `EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE status = 'Shipped';`,
      solution: `EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE orderNumber = 10100;`,
      tests: `plan = ' | '.join(r[-1] for r in rows)
assert 'PRIMARY KEY' in plan, 'the plan should be a PRIMARY KEY search, got: ' + plan`,
      hints: ['Filter on the primary key column of orders.', 'WHERE orderNumber = 10100']
    },
    {
      id: 'like-prefix', title: 'LIKE prefix and the index', level: 'medium', kind: 'debug',
      prompt: `<p>Practical Work 10 (last part): index <code>customers(customerName)</code> and compare <code>LIKE 'Mini%'</code> (range) with <code>LIKE '%Mini%'</code> (ALL). <b>SQLite twist:</b> LIKE ignores case, so a normal (case-sensitive) index cannot be used for it. The index below does nothing for <code>LIKE 'Mini%'</code>. Fix the index definition (hint: <code>COLLATE NOCASE</code>). The leading-wildcard query will still scan, as it should.</p>`,
      starter: `CREATE INDEX idx_cust_name ON customers(customerName);`,
      solution: `CREATE INDEX idx_cust_name ON customers(customerName COLLATE NOCASE);`,
      tests: `def plan(sql): return ' | '.join(r[3] for r in db.execute('EXPLAIN QUERY PLAN ' + sql))
p1 = plan("SELECT * FROM customers WHERE customerName LIKE 'Mini%'")
assert 'USING INDEX' in p1, "LIKE 'Mini%' should use the index, got: " + p1
p2 = plan("SELECT * FROM customers WHERE customerName LIKE '%Mini%'")
assert 'SCAN' in p2 and 'SEARCH' not in p2, "LIKE '%Mini%' (leading wildcard) must scan, got: " + p2`,
      hints: ['SQLite LIKE is case-insensitive; the index must use the same collation.', 'customerName COLLATE NOCASE inside the index column list.']
    },
    {
      id: 'compound-index', title: 'Compound and covering index', level: 'medium', kind: 'implement',
      prompt: `<p>Practical Work 11: create <code>idx_cust_date</code> on <code>orders(customerNumber, orderDate)</code> (customerNumber first!). Then:</p><ul><li><code>WHERE customerNumber = 103 AND orderDate &gt; '2004-01-01'</code> must <b>seek on both columns</b>;</li><li><code>SELECT customerNumber, orderDate FROM orders WHERE customerNumber = 103</code> becomes a <b>covering</b> index read (MySQL: Extra = Using index).</li></ul>`,
      starter: `-- TODO: CREATE INDEX idx_cust_date ON orders(...)`,
      solution: `CREATE INDEX idx_cust_date ON orders(customerNumber, orderDate);`,
      tests: `def plan(sql): return ' | '.join(r[3] for r in db.execute('EXPLAIN QUERY PLAN ' + sql))
p = plan("SELECT * FROM orders WHERE customerNumber = 103 AND orderDate > '2004-01-01'")
assert 'customerNumber=? AND orderDate>?' in p, 'expected a seek on both columns, got: ' + p
p = plan("SELECT customerNumber, orderDate FROM orders WHERE customerNumber = 103")
assert 'COVERING INDEX' in p, 'expected a covering index, got: ' + p`,
      hints: ['Equality column first, then the range column.', 'CREATE INDEX idx_cust_date ON orders(customerNumber, orderDate);']
    },
    {
      id: 'leftmost', title: 'Choose the column order', level: 'medium', kind: 'debug',
      prompt: `<p>Two frequent queries on <code>customers</code>: <code>WHERE country = 'USA'</code> and <code>WHERE country = 'USA' AND city = 'NYC'</code>. The index below has its columns in the wrong order, so the first query cannot seek (leftmost-prefix rule). Fix the column order so <b>both</b> queries use the index.</p>`,
      starter: `CREATE INDEX idx_geo ON customers(city, country);`,
      solution: `CREATE INDEX idx_geo ON customers(country, city);`,
      tests: `def plan(sql): return ' | '.join(r[3] for r in db.execute('EXPLAIN QUERY PLAN ' + sql))
p1 = plan("SELECT * FROM customers WHERE country = 'USA'")
assert 'SEARCH' in p1 and 'country=?' in p1, 'country alone should seek in the index, got: ' + p1
p2 = plan("SELECT * FROM customers WHERE country = 'USA' AND city = 'NYC'")
assert 'country=? AND city=?' in p2, 'both columns should be used, got: ' + p2`,
      hints: ['The leading column of the index must be the one in every query.', 'country first, then city.']
    },
    {
      id: 'functional-index', title: 'Functional (expression) index', level: 'hard', kind: 'debug',
      prompt: `<p>MySQL: <code>ADD INDEX idx_y_m ((YEAR(orderDate)), (MONTH(orderDate)))</code>. SQLite has expression indexes too; the equivalent of YEAR/MONTH is <code>strftime('%Y', orderDate)</code> and <code>strftime('%m', orderDate)</code>. The index below uses a <b>different expression</b> than the query, so it is ignored (the query must use exactly the same expression). Fix the index so that the query is an index search. The last statement runs the query and should return the 4 orders of March 2004.</p>`,
      starter: `CREATE INDEX idx_y_m ON orders(strftime('%Y-%m', orderDate));

SELECT orderNumber FROM orders
WHERE strftime('%Y', orderDate) = '2004' AND strftime('%m', orderDate) = '03';`,
      solution: `CREATE INDEX idx_y_m ON orders(strftime('%Y', orderDate), strftime('%m', orderDate));

SELECT orderNumber FROM orders
WHERE strftime('%Y', orderDate) = '2004' AND strftime('%m', orderDate) = '03';`,
      tests: `assert len(rows) == 4, 'March 2004 has 4 orders, got %d' % len(rows)
p = ' | '.join(r[3] for r in db.execute("EXPLAIN QUERY PLAN SELECT orderNumber FROM orders WHERE strftime('%Y', orderDate) = '2004' AND strftime('%m', orderDate) = '03'"))
assert 'SEARCH' in p and 'USING' in p and 'INDEX' in p, 'the query should be an index search, got: ' + p`,
      hints: ['Index exactly the two expressions used in the WHERE clause.', "ON orders(strftime('%Y', orderDate), strftime('%m', orderDate))"]
    },
    {
      id: 'sargable', title: 'Rewrite as a range on the bare column', level: 'hard', kind: 'implement',
      prompt: `<p>The slide's tip: instead of a functional index, write a <b>range on the bare column</b>. Create a plain index on <code>orders(orderDate)</code>, then write the query that returns the <code>orderNumber</code>s of March 2004 using <code>orderDate &gt;= '2004-03-01' AND orderDate &lt; '2004-04-01'</code> (no strftime/YEAR function). Put it as the <b>last statement</b>. Do not write semicolons inside comments.</p>`,
      starter: `-- TODO 1: CREATE INDEX idx_orderdate ON orders(...);

-- TODO 2: SELECT orderNumber FROM orders WHERE ... range on orderDate ...;`,
      solution: `CREATE INDEX idx_orderdate ON orders(orderDate);

SELECT orderNumber FROM orders
WHERE orderDate >= '2004-03-01' AND orderDate < '2004-04-01';`,
      tests: `assert len(rows) == 4, 'March 2004 has 4 orders, got %d' % len(rows)
assert 'strftime' not in code.lower() and 'year(' not in code.lower(), 'do not use a function on the column'
stmts = [s.strip() for s in code.split(';') if s.strip() and not all(l.strip().startswith('--') or not l.strip() for l in s.splitlines())]
last = stmts[-1]
p = ' | '.join(r[3] for r in db.execute('EXPLAIN QUERY PLAN ' + last))
assert 'SEARCH' in p and 'orderDate>? AND orderDate<?' in p, 'the last query should be a range search on orderDate, got: ' + p`,
      hints: ['A range with >= and < on the bare column can walk the B+-tree leaves.', "WHERE orderDate >= '2004-03-01' AND orderDate < '2004-04-01'"]
    },
    {
      id: 'fts5-search', title: 'Boolean full-text search (FTS5)', level: 'medium', kind: 'implement',
      prompt: `<p>MySQL boolean mode: <code>MATCH(productName, productLine) AGAINST('+car* -vintage' IN BOOLEAN MODE)</code>. SQLite uses FTS5: build a virtual table and use <code>MATCH</code> with <code>AND / OR / NOT</code> and a trailing <code>*</code>.</p><ol><li><code>CREATE VIRTUAL TABLE products_ft USING fts5(productName, productLine);</code></li><li>Fill it from <code>products</code>.</li><li>Return the <code>productName</code>s that match <b>car*</b> but NOT <b>vintage</b> (the 3 Classic Car models).</li></ol>`,
      starter: `-- TODO 1: CREATE VIRTUAL TABLE products_ft USING fts5(productName, productLine);

-- TODO 2: INSERT INTO products_ft SELECT productName, productLine FROM products;

-- TODO 3: SELECT productName FROM products_ft WHERE products_ft MATCH '...';`,
      solution: `CREATE VIRTUAL TABLE products_ft USING fts5(productName, productLine);
INSERT INTO products_ft SELECT productName, productLine FROM products;
SELECT productName FROM products_ft WHERE products_ft MATCH 'car* NOT vintage';`,
      tests: `got = sorted(r[0] for r in rows)
assert got == ['Classic Car 1900','Classic Car 1918','Classic Car 1936'], 'expected the 3 Classic Car models, got %r' % (got,)`,
      hints: ["FTS5 query syntax: car* NOT vintage (NOT is uppercase).", "WHERE products_ft MATCH 'car* NOT vintage'"]
    },
    {
      id: 'py-btree-height', title: 'B+-tree height and scan cost (Python)', level: 'medium', kind: 'implement', lang: 'python',
      prompt: `<p>Slide 9 says any row is 3-4 page reads away "even in a billion rows". Check it. Write two functions:</p><ul><li><code>btree_levels(n, fanout)</code>: the smallest number of levels h such that <code>fanout ** h &gt;= n</code> (use a loop, no floats).</li><li><code>scan_pages(n_rows, rows_per_page)</code>: pages a full table scan reads (round up).</li></ul>`,
      starter: `def btree_levels(n, fanout):
    # TODO: smallest h with fanout ** h >= n
    pass

def scan_pages(n_rows, rows_per_page):
    # TODO: ceil(n_rows / rows_per_page) without using floats
    pass`,
      solution: `def btree_levels(n, fanout):
    h, cap = 0, 1
    while cap < n:
        cap *= fanout
        h += 1
    return h

def scan_pages(n_rows, rows_per_page):
    return -(-n_rows // rows_per_page)`,
      tests: `assert btree_levels(1000000, 100) == 3, '100**3 = 1,000,000 so 3 levels, got %r' % btree_levels(1000000, 100)
assert btree_levels(10**9, 1000) == 3, 'a billion rows with fan-out 1000: 3 levels'
assert btree_levels(10**9, 500) == 4, 'a billion rows with fan-out 500: 4 levels'
assert btree_levels(1, 100) == 0
assert scan_pages(1000000, 100) == 10000, 'expected 10000 pages'
assert scan_pages(1001, 100) == 11, 'round up: 1001 rows need 11 pages'`,
      hints: ['Start with capacity 1 and multiply it by the fan-out until it reaches n, counting the steps.', 'Ceiling division: -(-a // b)']
    },
    {
      id: 'py-ngram', title: 'The ngram parser (Python)', level: 'easy', kind: 'implement', lang: 'python',
      prompt: `<p>The ngram full-text parser cuts a string into overlapping windows. Write <code>ngrams(s, n)</code> returning the list of all substrings of length <code>n</code>, in order. Example: <code>ngrams('abcde', 2) == ['ab', 'bc', 'cd', 'de']</code>. A string shorter than n gives an empty list.</p>`,
      starter: `def ngrams(s, n):
    # TODO
    return []`,
      solution: `def ngrams(s, n):
    return [s[i:i+n] for i in range(len(s) - n + 1)]`,
      tests: `assert ngrams('abcde', 2) == ['ab','bc','cd','de'], "ngrams('abcde', 2) should be ['ab','bc','cd','de'] but got %r" % ngrams('abcde', 2)
assert ngrams('abcde', 3) == ['abc','bcd','cde']
assert ngrams('ab', 3) == []
assert len(ngrams('x' * 10, 2)) == 9`,
      hints: ['Window i is s[i:i+n].', 'There are len(s) - n + 1 windows.']
    }
  ]
});

})();
