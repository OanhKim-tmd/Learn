(function(){
const W = (slides, title, says, explain, visual, tip) => { const o = { slides, title, says, explain }; if (visual) o.visual = visual; if (tip) o.tip = tip; return o; };
window.LESSONS.push({
  id: 'partitioning',
  num: '3b',
  deck: '3b',
  slideCount: 22,
  title: 'Partitioning',
  emoji: '🧩',
  color: 'lavender',
  minutes: 35,
  summary: 'Split one big table into several physical pieces that the application still sees as one: RANGE, LIST, HASH and KEY partitioning, pruning with EXPLAIN, managing partitions and the limits to remember.',
  objectives: [
    'After this lesson you can explain what partitioning is and name its four advantages (pruning, placement, reorganisation, fast removal).',
    'You can write CREATE TABLE ... PARTITION BY RANGE / LIST / HASH / KEY in MySQL syntax.',
    'You can say which partition a row goes to, and what happens to a value that fits nowhere (MAXVALUE, LIST rejection).',
    'You can predict partition pruning and read the partitions column of EXPLAIN.',
    'You can use ALTER TABLE ADD / DROP / REORGANIZE / COALESCE PARTITION and inspect partitions with information_schema.PARTITIONS.',
    'You can state the limitations: no foreign keys, no FULLTEXT, partitioning columns in every unique key.'
  ],
  sections: [
    {
      title: 'What partitioning is', emoji: '🗂️', slides: [6, 7],
      body: `<p><span class="term">Partitioning</span> means one <b>logical</b> table that MySQL stores as several <b>physical</b> pieces. The application still writes plain SQL against one table name; a <span class="term">partitioning function</span> decides which piece stores each row.</p>
<div class="eli5"><b>🧸 ELI5:</b> A library has one catalogue, but the books sit on different floors: 2003 books on floor 1, 2004 on floor 2, and so on. Readers ask the same librarian; the librarian walks only to the right floor. If you ask for "books of 2004", nobody climbs to the other floors.</div>
<p>Slide 6 draws the table <code>orders</code> as one box for the app, split into <code>p2003</code> (rows of 2003), <code>p2004</code>, <code>p2005</code> and <code>pmax</code> (everything later), stored separately on disk.</p>
<p><b>Four advantages</b> (slide 7):</p>
<ol>
<li><b>Faster queries</b>: if the WHERE clause matches only some partitions, only those are read. This is <span class="term">pruning</span>.</li>
<li><b>Placement</b>: partitions can live on different disks (<code>DATA DIRECTORY</code>).</li>
<li><b>Reorganisation</b>: split or merge partitions to suit the frequent queries.</li>
<li><b>Fast removal</b>: <code>DROP PARTITION</code> instead of a huge <code>DELETE</code>.</li>
</ol>
<div class="tip">💡 Main prize: pruning and fast removal of old data.</div>`
    },
    {
      title: 'The four partitioning types', emoji: '🧭', slides: [9],
      body: `<table class="tbl"><tr><th>Type</th><th>Rule</th><th>Typical use</th></tr>
<tr><td>RANGE</td><td>intervals of values</td><td>dates: one partition per year</td></tr>
<tr><td>LIST</td><td>explicit sets of discrete values</td><td>region codes, store ids</td></tr>
<tr><td>HASH</td><td>your integer expression mod N</td><td>even spread</td></tr>
<tr><td>KEY</td><td>like HASH, hash function supplied by MySQL</td><td>even spread, almost any column type</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> RANGE and LIST: <i>you</i> label the shelves ("A to F", "G to M"). HASH and KEY: a machine deals books onto shelves like cards, so every shelf gets about the same number.</div>
<div class="tip">💡 Key idea: RANGE, LIST: you decide where rows go. HASH, KEY: the server spreads them evenly.</div>`
    },
    {
      title: 'RANGE partitioning', emoji: '📏', slides: [10],
      body: `<pre><code>CREATE TABLE members (
  firstname VARCHAR(25) NOT NULL, lastname VARCHAR(25) NOT NULL,
  username  VARCHAR(16) NOT NULL, email    VARCHAR(35),
  joined    DATE        NOT NULL
)
PARTITION BY RANGE ( YEAR(joined) ) (
  PARTITION p0 VALUES LESS THAN (1960),
  PARTITION p1 VALUES LESS THAN (1970),
  PARTITION p2 VALUES LESS THAN (1980),
  PARTITION p3 VALUES LESS THAN (1990),
  PARTITION p4 VALUES LESS THAN MAXVALUE
);</code></pre>
<ul><li>Intervals are <b>half-open</b>: <code>p1</code> holds 1960 &le; year &lt; 1970. Each bound is an exclusive upper limit; the lower limit is the previous bound.</li>
<li>End with <code>MAXVALUE</code>: it catches every later year. Without it, inserting year 2005 would fail.</li></ul>
<div class="example"><b>Routing.</b> joined = 1972-05-01: YEAR = 1972; not &lt; 1960, 1970; &lt; 1980 yes, so partition <b>p2</b>. A member of 1960 goes to <b>p1</b> (not p0), since 1960 &lt; 1960 is false. A member of 2001 goes to <b>p4</b>.</div>
<div class="eli5"><b>🧸 ELI5:</b> Decades of birthdays: "before 1960", "60s", "70s", "80s" and "everyone newer" as the last bucket.</div>`
    },
    {
      title: 'LIST partitioning', emoji: '📋', slides: [11],
      body: `<pre><code>CREATE TABLE employees (
  id INT NOT NULL, fname VARCHAR(30), lname VARCHAR(30),
  hired     DATE NOT NULL DEFAULT '1970-01-01',
  separated DATE NOT NULL DEFAULT '9999-12-31',
  job_code INT, store_id INT
)
PARTITION BY LIST (store_id) (
  PARTITION pNorth   VALUES IN (3,5,6,9,17),
  PARTITION pEast    VALUES IN (1,2,10,11,19,20),
  PARTITION pWest    VALUES IN (4,12,13,14,18),
  PARTITION pCentral VALUES IN (7,8,15,16)
);</code></pre>
<p>Each partition owns an <b>explicit set</b> of values (here store ids). Store 5 goes to pNorth, store 11 to pEast.</p>
<div class="warn">⚠️ LIST has <b>no MAXVALUE</b>. A value that is in no list is rejected: inserting store 21 fails with an error. (Also, a value cannot appear in two lists.)</div>
<div class="eli5"><b>🧸 ELI5:</b> A guest list per party room. A guest whose name is on no list is turned away at the door.</div>`
    },
    {
      title: 'HASH and KEY partitioning', emoji: '🎲', slides: [12],
      body: `<pre><code>-- KEY: the server hashes the column(s) for you
CREATE TABLE members ( ... , joined DATE NOT NULL )
PARTITION BY KEY (joined) PARTITIONS 6;
-- HASH: you supply an expression that returns an integer
CREATE TABLE t1 (id INT, joined DATE)
PARTITION BY HASH ( YEAR(joined) ) PARTITIONS 6;</code></pre>
<ul><li><code>PARTITIONS 6</code> gives the number of partitions; there are <b>no bounds to write</b>.</li>
<li>HASH: the expression must return an <b>integer</b>; the row goes to partition <code>expr MOD N</code>.</li>
<li>KEY: MySQL's own hash function; works on almost any column type.</li>
<li><code>HASH(joined)</code> on a DATE is rejected (not an integer); <code>KEY(joined)</code> is valid.</li></ul>
<div class="example"><b>HASH routing.</b> HASH(YEAR(joined)) with 6 partitions: 1972 MOD 6 = 4, so p4; 1973 MOD 6 = 5, so p5; 1974 MOD 6 = 0, so p0. Consecutive years spread evenly.</div>
<div class="eli5"><b>🧸 ELI5:</b> Dealing cards to 6 players: nobody picks, everybody gets about the same pile.</div>`
    },
    {
      title: 'Partition pruning and EXPLAIN', emoji: '✂️', slides: [13],
      body: `<pre><code>EXPLAIN SELECT * FROM members
WHERE joined &gt;= '1972-01-01' AND joined &lt; '1974-01-01';
-- partitions: p2                  &lt;-- one partition read

EXPLAIN SELECT * FROM members WHERE username = 'nam';
-- partitions: p0,p1,p2,p3,p4      &lt;-- no pruning</code></pre>
<ul><li><span class="term">Pruning</span>: skip the partitions that cannot match.</li>
<li>The <code>partitions</code> column of EXPLAIN lists the partitions actually read.</li>
<li>Filter on the <b>bare column</b>: <code>YEAR(joined) = 1972</code> reads all partitions in the slide's setup.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> "Books from 1972-73" tells the librarian the floor. "Books by an author called Nam" gives no hint about the floor, so every floor is searched.</div>
<div class="tip">💡 Test any design: EXPLAIN your frequent queries. All partitions every time? Then the partition key is wrong for your workload.</div>
<div class="warn">⚠️ A good partition key is a column your WHERE clauses filter on. Partitioning orders by year helps date queries but not "orders of customer 103".</div>`
    },
    {
      title: 'Managing partitions with ALTER TABLE', emoji: '🛠️', slides: [15],
      body: `<pre><code>-- tr: RANGE (YEAR(purchased)): p0 &lt; 1990, p1 &lt; 1995, p2 &lt; 2000
ALTER TABLE tr DROP PARTITION p2;           -- its rows go with it
ALTER TABLE tr ADD PARTITION (PARTITION p3 VALUES LESS THAN (2000));
ALTER TABLE tr REORGANIZE PARTITION p3 INTO (
  PARTITION p3a VALUES LESS THAN (1998),
  PARTITION p3b VALUES LESS THAN (2000));
-- re-partition a table; HASH / KEY: fewer partitions
ALTER TABLE trb3 PARTITION BY KEY(id) PARTITIONS 2;
ALTER TABLE t1 COALESCE PARTITION 2;        -- t1: 6 -> 4 partitions</code></pre>
<ul>
<li><b>DROP PARTITION</b>: removes the partition <b>and its rows</b> instantly (a metadata operation, unlike a huge DELETE).</li>
<li><b>ADD PARTITION</b>: for RANGE the new bound must be higher than the existing ones (and not after a MAXVALUE partition).</li>
<li><b>REORGANIZE PARTITION</b>: split one partition into two (p3 into p3a, p3b) or merge several into one; same covered values.</li>
<li><b>PARTITION BY ...</b> on an existing table: re-partitions it.</li>
<li><b>COALESCE PARTITION n</b>: for HASH/KEY only, removes n partitions (6 &rarr; 4 with n = 2).</li></ul>
<div class="warn">⚠️ REORGANIZE and PARTITION BY <b>copy the rows</b>: slow on big tables. Also, the original slide wrote ALTER TABLE ADD PARTITION (...) without table name: it does not parse; the table name is required.</div>
<div class="eli5"><b>🧸 ELI5:</b> DROP = throw away a whole floor of old books. REORGANIZE = move walls to split a floor in two (all books must be carried). COALESCE = merge shelves of a dealt-out collection.</div>`
    },
    {
      title: 'Partition information and Workbench', emoji: '🔍', slides: [16, 17],
      body: `<pre><code>SHOW CREATE TABLE members\\G        -- the PARTITION BY clause
SHOW TABLE STATUS LIKE 'members'\\G -- Create_options: partitioned
SELECT partition_name, partition_method,
       partition_description, table_rows
FROM   information_schema.PARTITIONS
WHERE  table_schema = 'classicmodels'
  AND  table_name   = 'members';</code></pre>
<ul><li><code>information_schema.PARTITIONS</code> has <b>one row per partition</b>.</li>
<li><code>table_rows</code> is an <b>estimate</b>: run <code>ANALYZE TABLE</code> first.</li>
<li>Plus the <code>partitions</code> column of EXPLAIN.</li></ul>
<p><b>MySQL Workbench</b> (slide 17): in the Table editor, the <i>Partitioning</i> tab has <i>Enable Partitioning</i>, <i>Partition By</i> (RANGE with expression <code>year(orderDate)</code>), and a grid of partitions with <i>Values</i> and optional <i>Data Directory</i> (part0 = 2004, part1 = 2005, part2 = 2006, part3 = 2007). It offers the same options as the SQL.</p>
<div class="warn">⚠️ In Workbench, Values is the <b>exclusive upper bound</b>: 2004 means <code>VALUES LESS THAN (2004)</code>. Read the generated DDL.</div>`
    },
    {
      title: 'Limitations', emoji: '🚧', slides: [18],
      body: `<ul><li><b>No foreign keys</b>, in either direction (a partitioned table cannot have one, and cannot be referenced by one).</li>
<li><b>No FULLTEXT</b> indexes.</li>
<li><b>Partitioning columns must be in every unique key</b>, primary key included.</li></ul>
<pre><code>-- REJECTED, error 1503: joined is not in the primary key
CREATE TABLE m1 (id INT PRIMARY KEY, joined DATE NOT NULL)
PARTITION BY RANGE ( YEAR(joined) ) ( ... );
-- ACCEPTED: the primary key contains joined
CREATE TABLE m2 (id INT NOT NULL, joined DATE NOT NULL,
                 PRIMARY KEY (id, joined))
PARTITION BY RANGE ( YEAR(joined) ) ( ... );</code></pre>
<div class="eli5"><b>🧸 ELI5:</b> Each floor checks "is this ID unique?" only on its own floor. To be sure it is unique in the whole building, the floor number must be part of the ID.</div>
<div class="tip">💡 Consequence: the pair (id, joined) is unique, but id alone is no longer guaranteed unique by the database.</div>`
    },
    {
      title: 'Practical Work 13: partition a copy of orders', emoji: '🧪', slides: [19, 22],
      body: `<p>The lab: partition a copy of <code>orders</code>.</p>
<pre><code>CREATE TABLE orders_p LIKE orders;
ALTER TABLE orders_p
  DROP PRIMARY KEY, ADD PRIMARY KEY (orderNumber, orderDate);
ALTER TABLE orders_p PARTITION BY RANGE ( YEAR(orderDate) ) (
  PARTITION p2003 VALUES LESS THAN (2004),
  PARTITION p2004 VALUES LESS THAN (2005),
  PARTITION p2005 VALUES LESS THAN (2006),
  PARTITION pmax  VALUES LESS THAN MAXVALUE);
INSERT INTO orders_p SELECT * FROM orders;
ANALYZE TABLE orders_p;
SELECT partition_name, table_rows FROM information_schema.PARTITIONS
WHERE table_schema = 'classicmodels' AND table_name = 'orders_p';
EXPLAIN SELECT * FROM orders_p             -- partitions: p2004
WHERE orderDate &gt;= '2004-03-01' AND orderDate &lt; '2004-04-01';
EXPLAIN SELECT * FROM orders_p WHERE customerNumber = 103; -- all four
ALTER TABLE orders_p DROP PARTITION p2003; -- then count again</code></pre>
<ul><li>Why change the primary key first? Because partitioning column <code>orderDate</code> must be in every unique key.</li>
<li><code>LIKE</code> copies indexes but <b>not foreign keys</b> (which would be forbidden anyway).</li>
<li>March 2004 touches only p2004; customer 103 cannot be pruned, so all four partitions are read.</li>
<li>After DROP PARTITION p2003 the 2003 orders are gone (in the seed: 5 of 30 rows).</li></ul>`
    },
    {
      title: 'Summary', emoji: '🎯', slides: [20],
      body: `<ol><li>Partitioning: one table, stored as separate parts.</li><li>RANGE, LIST: you place the rows; HASH, KEY: even spread.</li><li>Pruning: check the <code>partitions</code> column of EXPLAIN.</li><li>ALTER TABLE: ADD, DROP, REORGANIZE, COALESCE PARTITION.</li><li>SHOW CREATE TABLE, information_schema.PARTITIONS.</li><li>No foreign keys, no FULLTEXT; partitioning columns in every unique key.</li></ol>
<div class="eli5"><b>🧸 ELI5:</b> One catalogue, many floors; know which floor to visit and you save a lot of walking.</div>`
    }
  ],
  walkthrough: [
    W([1], 'Title: Partitioning', 'Advanced Databases, Partitioning. HUYNH Vinh Nam, ICTLab, University of Science and Technology of Hanoi. Hanoi, 2026-2027. Lecture 03B.', 'Title slide. This is the second half of class 3, after Indexing (03A). Both are about making big tables fast.'),
    W([2, 3], 'Course syllabus and labwork', 'Syllabus: class 3 = Indexing (03A) and Partitioning (03B): EXPLAIN, compound and functional indexes, full-text search, partitioning types and management. Labwork: Lab 2 Indexing and Partitioning (L03): reading execution plans, designing compound indexes, HASH and RANGE partitioning.', 'Course roadmap repeated in every lecture. The bit that matters here: Lab 2 includes HASH and RANGE partitioning, which you will practise in Practical Work 13.', 'Two tables: the syllabus lists 7 classes (Relational DB, Views/Procedures/Triggers, Indexing and Partitioning, Transactions and Replication, Complex types, NoSQL, Big Data); the labwork table lists 4 labs with tasks.'),
    W([4, 5], 'Table of contents and section 1 divider', 'Table of Contents: 1 What Partitioning Is, 2 Partitioning Types, 3 Managing Partitions and Limitations. Section: What Partitioning Is.', 'Agenda: what it is, four types, then management and limits. Slide 5 is a section divider.'),
    W([6], 'One logical table, many physical pieces', 'One table name orders (logical); partitions p2003 - rows of 2003, p2004 - rows of 2004, p2005 - rows of 2005, pmax - everything later; stored separately on disk. The idea: the application sees one table, plain SQL. A partitioning function decides which part stores each row.', 'The app writes SELECT/INSERT on <code>orders</code> as always. MySQL runs the partitioning function (here: year of the order date) to choose the physical piece. Nothing in your SQL changes.', 'On the left the box APP with an arrow to a box labelled orders (logical, one table name). On the right four stacked boxes p2003, p2004, p2005, pmax, labelled "stored separately on disk". It shows one name in front, several pieces behind.'),
    W([7], 'Advantages', '1 Faster queries: when WHERE matches only some partitions, only those are read (pruning). 2 Placement: partitions on different disks (DATA DIRECTORY). 3 Reorganisation: split or merge partitions to suit frequent queries. 4 Fast removal: DROP PARTITION instead of a huge DELETE. Main prize: pruning and fast removal of old data.', 'Pruning = skip floors you do not need. Placement = put hot partitions on a fast disk. Reorganisation = change boundaries later. Fast removal = dropping a partition deletes a whole file instead of row-by-row DELETE with logging.', null, 'Exam favourite: name the four advantages; "main prize" = pruning and fast removal.'),
    W([8, 9], 'Section 2 and the four partitioning types', 'Partitioning Types. RANGE: intervals of values (dates: one partition per year). LIST: explicit sets of discrete values (region codes, store ids). HASH: your integer expression mod N (even spread). KEY: like HASH, hash function supplied by MySQL (even spread, almost any column type). Key idea: RANGE, LIST: you decide where rows go. HASH, KEY: the server spreads them evenly.', 'Two families. You-choose: RANGE (continuous intervals, ideal for dates), LIST (hand-picked values like store ids). Server-chooses: HASH (your integer expression, then MOD N) and KEY (MySQL hashes the column for you, so it works on strings and dates too).', 'A four-row table with columns Type, Rule, Typical use.'),
    W([10], 'RANGE partitioning', 'CREATE TABLE members (firstname, lastname, username, email, joined DATE NOT NULL) PARTITION BY RANGE (YEAR(joined)) (p0 VALUES LESS THAN (1960), p1 < 1970, p2 < 1980, p3 < 1990, p4 VALUES LESS THAN MAXVALUE). Half-open intervals: p1 = 1960 <= year < 1970. End with MAXVALUE: catches every later year.', 'The partition expression is YEAR(joined). Each partition lists its exclusive upper bound; MySQL checks partitions in order and takes the first that fits. MAXVALUE is "infinity", the safety net.', 'A code listing of a CREATE TABLE with five PARTITION lines for decades and two bullet notes.', 'p1 holds 1960 itself, not 1970. LESS THAN is strict.'),
    W([11], 'LIST partitioning', 'CREATE TABLE employees (id, fname, lname, hired, separated, job_code, store_id) PARTITION BY LIST (store_id) (pNorth VALUES IN (3,5,6,9,17), pEast VALUES IN (1,2,10,11,19,20), pWest VALUES IN (4,12,13,14,18), pCentral VALUES IN (7,8,15,16)). LIST has no MAXVALUE: a value in no list is rejected: inserting store 21 fails.', 'Each region owns specific store ids. Great when business categories matter (all rows of one region are together). The price: every possible value must be listed, or the INSERT errors.', 'Code listing with four named partitions (North, East, West, Central) and a red note about store 21.', 'No MAXVALUE for LIST. Unlisted value = error, not "other" bucket.'),
    W([12], 'HASH and KEY partitioning', 'KEY: the server hashes the column(s) for you: PARTITION BY KEY (joined) PARTITIONS 6. HASH: you supply an expression that returns an integer: PARTITION BY HASH (YEAR(joined)) PARTITIONS 6. PARTITIONS 6: the number of partitions, no bounds to write. HASH: integer expression; KEY: almost any column type. HASH(joined) on a DATE: rejected; KEY(joined): valid.', 'With HASH/KEY you only say how many partitions. HASH computes expression MOD N: YEAR 1972 MOD 6 = 4. KEY lets MySQL do the hashing, so a DATE column is fine.', 'Code with two CREATE TABLE statements, one with KEY and one with HASH, plus three bullet notes.', 'HASH needs an integer expression; a bare DATE is rejected, a DATE inside KEY is valid.'),
    W([13], 'Partition pruning: check it with EXPLAIN', 'EXPLAIN SELECT * FROM members WHERE joined >= 1972-01-01 AND joined < 1974-01-01; partitions: p2. EXPLAIN SELECT * FROM members WHERE username = nam; partitions: p0,p1,p2,p3,p4 (no pruning). Pruning: skip the partitions that cannot match. Filter on the bare column: YEAR(joined) = 1972 reads all partitions. Test any design: EXPLAIN your frequent queries. All partitions every time? Wrong key.', 'The date range 1972-1973 lies inside p2 (1970-1979), so only one partition is read. Filtering on username tells MySQL nothing about the year, so all five are read. Apply the partition key directly in the WHERE clause as a bare column comparison.', 'Two code boxes with EXPLAIN and the resulting partitions list: p2 versus p0..p4.', 'Wrapping the column in a function (YEAR(joined) = 1972) defeats pruning on this slide: keep the bare column.'),
    W([14, 15], 'Section 3 and managing partitions with ALTER TABLE', 'Managing Partitions and Limitations. ALTER TABLE tr DROP PARTITION p2 (its rows go with it); ALTER TABLE tr ADD PARTITION (PARTITION p3 VALUES LESS THAN (2000)); ALTER TABLE tr REORGANIZE PARTITION p3 INTO (p3a < 1998, p3b < 2000); ALTER TABLE trb3 PARTITION BY KEY(id) PARTITIONS 2; ALTER TABLE t1 COALESCE PARTITION 2 (6 -> 4 partitions). REORGANIZE and PARTITION BY copy the rows: slow on big tables. Correction to the original slide: ALTER TABLE ADD PARTITION (...) with no table name does not parse.', 'Start state: p0 < 1990, p1 < 1995, p2 < 2000. DROP p2 deletes its rows. ADD p3 (< 2000) adds a new top partition. REORGANIZE splits p3 into p3a (to 1998) and p3b (to 2000). COALESCE reduces HASH/KEY partitions: 6 minus 2 = 4.', 'A code block of six ALTER TABLE statements with comments, and a red correction note.', 'DROP is cheap, REORGANIZE and re-partitioning copy rows. COALESCE only for HASH/KEY.'),
    W([16], 'Partition information', 'SHOW CREATE TABLE members\\G (the PARTITION BY clause). SHOW TABLE STATUS LIKE members (Create_options: partitioned). SELECT partition_name, partition_method, partition_description, table_rows FROM information_schema.PARTITIONS WHERE table_schema = classicmodels AND table_name = members. One row per partition; table_rows is an estimate: ANALYZE TABLE first; plus the partitions column of EXPLAIN.', 'Three ways to see how a table is partitioned: the DDL, the table status and the information_schema catalogue. The catalogue gives rows per partition but only as an estimate unless you refresh statistics with ANALYZE TABLE.'),
    W([17], 'Partitioning in MySQL Workbench', 'Enable Partitioning. Partition By: RANGE year(orderDate). Partitions: part0 2004 data_partition0; part1 2005 data_partition1; part2 2006 data_partition2; part3 2007 data_partition3. Table editor, Partitioning tab: the same options as the SQL. Read the generated DDL. Values = exclusive upper bound: 2004 means VALUES LESS THAN (2004).', 'The graphical way: tick Enable Partitioning, pick RANGE and the expression, then fill a grid. Part0 with value 2004 means years before 2004.', 'A screenshot of the Table editor Partitioning tab: a checkbox, a Partition By dropdown with RANGE and expression year(orderDate), and a grid with columns Partition, Values, Data Directory listing four rows part0..part3.', 'Workbench value 2004 = LESS THAN (2004), not "2004 included".'),
    W([18], 'Limitations', 'No foreign keys, in either direction. No FULLTEXT indexes. Partitioning columns in every unique key, primary key included. REJECTED, error 1503: CREATE TABLE m1 (id INT PRIMARY KEY, joined DATE NOT NULL) PARTITION BY RANGE (YEAR(joined)). ACCEPTED: PRIMARY KEY (id, joined).', 'The unique-key rule exists because each partition enforces uniqueness only locally. If the key contained no partitioning column, two equal ids could end up in different partitions undetected. Fix: add the partition column to the primary key.', 'Two code listings: a rejected one with PRIMARY KEY on id only and an accepted one with a composite key (id, joined).', 'Error 1503 = a unique key lacks the partitioning column.'),
    W([19], 'Practical Work 13', 'Practical Work 13: Partition a Copy of orders. CREATE TABLE orders_p LIKE orders; primary key (orderNumber, orderDate), then partition by RANGE (YEAR(orderDate)): p2003, p2004, p2005, pmax. Copy the rows of orders; count rows per partition. EXPLAIN: orders of March 2004? Orders of customer 103? Drop p2003; count the rows again. 20 mins. Hint: CREATE TABLE ... LIKE copies the indexes, not the foreign keys.', 'A guided lab bringing everything together; the solution is in the appendix (slide 22).'),
    W([20], 'Summary', 'Partitioning: one table, stored as separate parts. RANGE, LIST: you place the rows; HASH, KEY: even spread. Pruning: check the partitions column of EXPLAIN. ALTER TABLE: ADD, DROP, REORGANIZE, COALESCE PARTITION. SHOW CREATE TABLE, information_schema.PARTITIONS. No foreign keys, no FULLTEXT; partitioning columns in every unique key. Next lecture: L04 Transactions and Replication.', 'Your revision checklist: six lines. Optional reading: Lecture 03 Going Further.'),
    W([21, 22], 'Thank you and solution to Practical Work 13', 'Thank you for listening! Appendix: Solution to Practical Work 13: CREATE TABLE orders_p LIKE orders; ALTER TABLE orders_p DROP PRIMARY KEY, ADD PRIMARY KEY (orderNumber, orderDate); ALTER TABLE orders_p PARTITION BY RANGE (YEAR(orderDate)) (p2003 < 2004, p2004 < 2005, p2005 < 2006, pmax LESS THAN MAXVALUE); INSERT INTO orders_p SELECT * FROM orders; ANALYZE TABLE orders_p; SELECT partition_name, table_rows FROM information_schema.PARTITIONS ...; EXPLAIN (March 2004) partitions: p2004; EXPLAIN customerNumber = 103: all four; ALTER TABLE orders_p DROP PARTITION p2003.', 'Order of steps matters: copy structure, fix the primary key so it contains orderDate, re-partition, load data, refresh stats, inspect, test pruning, drop old data. March 2004 is pruned to p2004; customer 103 is not on the partition key so all four partitions are scanned.', 'Slide 22 is a single code listing of 16 lines.')
  ],
  flashcards: [
    { front: 'Partitioning', back: 'One logical table stored as several physical pieces; a partitioning function decides where each row goes.' },
    { front: 'Four advantages of partitioning', back: 'Pruning (faster queries), placement on different disks, reorganisation, fast removal with DROP PARTITION.' },
    { front: 'Partition pruning', back: 'Skipping partitions that cannot match the WHERE clause; visible in the partitions column of EXPLAIN.' },
    { front: 'RANGE partitioning', back: 'Rows go to the partition whose half-open interval contains the value (VALUES LESS THAN ...); end with MAXVALUE.' },
    { front: 'LIST partitioning', back: 'Each partition has an explicit set of values (VALUES IN (...)); no MAXVALUE; unlisted values are rejected.' },
    { front: 'HASH partitioning', back: 'Integer expression MOD N chooses the partition; you give PARTITIONS N.' },
    { front: 'KEY partitioning', back: 'Like HASH but MySQL supplies the hash function; works on almost any column type.' },
    { front: 'MAXVALUE', back: 'Upper bound larger than any value; catch-all last RANGE partition. Not available for LIST.' },
    { front: 'Which statement removes a partition and its rows?', back: 'ALTER TABLE t DROP PARTITION p;' },
    { front: 'REORGANIZE PARTITION', back: 'Splits or merges partitions covering the same values; copies the rows, so slow on big tables.' },
    { front: 'COALESCE PARTITION n', back: 'HASH/KEY only: reduces the number of partitions by n (6 to 4 with n = 2).' },
    { front: 'Where to see partitions?', back: 'SHOW CREATE TABLE, SHOW TABLE STATUS, information_schema.PARTITIONS (table_rows is an estimate; ANALYZE TABLE first), EXPLAIN partitions column.' },
    { front: 'Limitations of partitioning', back: 'No foreign keys, no FULLTEXT; the partitioning columns must be in every unique key, primary key included (else error 1503).' }
  ],
  mcq: [
    { q: 'What does the application see for a partitioned table?', options: ['One table per partition', 'One logical table with a single name', 'A view over several databases', 'A temporary table'], answer: 1, why: 'Partitioning is transparent: one table name, plain SQL.' },
    { q: 'Which is NOT an advantage listed in the lecture?', options: ['Pruning', 'Placement on different disks', 'Fast removal with DROP PARTITION', 'Enforcing foreign keys across partitions'], answer: 3, why: 'Partitioned tables cannot have foreign keys at all.' },
    { q: 'With PARTITION BY RANGE(YEAR(joined)) and p1 VALUES LESS THAN (1970), p0 VALUES LESS THAN (1960), where does a member who joined in 1960 go?', options: ['p0', 'p1', 'p2', 'Error'], answer: 1, why: '1960 < 1960 is false, so p0 is skipped; 1960 < 1970 so p1.' },
    { q: 'What does inserting store_id = 21 do in the LIST example (lists up to 20)?', options: ['Goes to pCentral', 'Goes to a default partition', 'Is rejected with an error', 'Creates a new partition'], answer: 2, why: 'LIST has no MAXVALUE: an unlisted value fails.' },
    { q: 'Which partitioning accepts PARTITION BY ... (joined) with joined a DATE directly?', options: ['HASH(joined)', 'KEY(joined)', 'Neither', 'Both'], answer: 1, why: 'HASH needs an integer expression, KEY accepts almost any type.' },
    { q: 'HASH(YEAR(joined)) PARTITIONS 6: which partition receives a row of 1975?', options: ['p1', 'p3', 'p5', 'p0'], answer: 1, why: '1975 = 6 x 329 + 1, so 1975 mod 6 = 1: partition p1.' },
    { q: 'EXPLAIN shows "partitions: p0,p1,p2,p3,p4" for WHERE username = \'nam\'. What does it mean?', options: ['Pruning worked', 'No pruning: the filter is not on the partition column', 'The table is corrupt', 'Five rows matched'], answer: 1, why: 'All partitions are read because username says nothing about the year.' },
    { q: 'Which statement is correct syntax in MySQL?', options: ['ALTER TABLE ADD PARTITION (PARTITION p3 VALUES LESS THAN (2000));', 'ALTER TABLE tr ADD PARTITION (PARTITION p3 VALUES LESS THAN (2000));', 'ADD PARTITION tr p3 LESS THAN 2000;', 'ALTER PARTITION tr ADD p3;'], answer: 1, why: 'The table name is required; the original slide had a typo.' },
    { q: 'A HASH table has 6 partitions. After ALTER TABLE t1 COALESCE PARTITION 2, how many remain?', options: ['2', '3', '4', '8'], answer: 2, why: 'COALESCE removes n partitions: 6 - 2 = 4.' },
    { q: 'Why is CREATE TABLE m1 (id INT PRIMARY KEY, joined DATE) PARTITION BY RANGE(YEAR(joined)) rejected?', options: ['DATE cannot be partitioned', 'The primary key does not contain the partitioning column', 'YEAR is not allowed', 'No MAXVALUE partition'], answer: 1, why: 'Error 1503: every unique key must include the partitioning columns.' },
    { q: 'Which operation is the cheapest for removing all 2003 orders from a table RANGE-partitioned by year?', options: ['DELETE FROM orders WHERE YEAR(orderDate)=2003', 'ALTER TABLE orders DROP PARTITION p2003', 'TRUNCATE the whole table', 'REORGANIZE PARTITION'], answer: 1, why: 'DROP PARTITION discards the piece at once; DELETE removes rows one by one.' },
    { q: 'Orders are partitioned by RANGE(YEAR(orderDate)). Which query will be pruned to one partition?', options: ['WHERE customerNumber = 103', 'WHERE orderDate >= \'2004-03-01\' AND orderDate < \'2004-04-01\'', 'WHERE status = \'Shipped\'', 'WHERE orderNumber = 10100'], answer: 1, why: 'Only the date filter is on the partition column, and March 2004 lies in p2004.' },
    { q: 'In Workbench the Values cell of part0 shows 2004. Equivalent SQL?', options: ['VALUES LESS THAN (2004)', 'VALUES IN (2004)', 'VALUES LESS THAN (2005)', 'HASH(2004)'], answer: 0, why: 'Values is the exclusive upper bound.' },
    { q: 'Which column of information_schema.PARTITIONS is only an estimate?', options: ['partition_name', 'partition_method', 'table_rows', 'partition_description'], answer: 2, why: 'Run ANALYZE TABLE to refresh it.' }
  ],
  quiz: [
    { type: 'tf', q: 'A partitioned table can have foreign keys as long as they point to a small table.', answer: false, why: 'No foreign keys in either direction.' },
    { type: 'tf', q: 'RANGE partitions use half-open intervals: p1 VALUES LESS THAN (1970) with p0 < 1960 holds 1960 <= year < 1970.', answer: true, why: 'Lower bound is the previous partition bound, inclusive.' },
    { type: 'tf', q: 'LIST partitioning supports MAXVALUE.', answer: false, why: 'Only RANGE does.' },
    { type: 'tf', q: 'REORGANIZE PARTITION is instant because it only changes metadata.', answer: false, why: 'It copies the rows.' },
    { type: 'tf', q: 'FULLTEXT indexes are not allowed on partitioned tables.', answer: true, why: 'Listed under limitations.' },
    { type: 'fill', q: 'To skip partitions that cannot match a WHERE clause is called partition ___.', answers: ['pruning'], why: 'Pruning, shown in the EXPLAIN partitions column.' },
    { type: 'fill', q: 'The catch-all last RANGE partition uses VALUES LESS THAN ___.', answers: ['maxvalue'], why: 'MAXVALUE.' },
    { type: 'fill', q: 'ALTER TABLE t1 ___ PARTITION 2 reduces a HASH table from 6 to 4 partitions.', answers: ['coalesce'], why: 'COALESCE.' },
    { type: 'match', q: 'Match each type with its rule', pairs: [['RANGE', 'intervals of values'], ['LIST', 'explicit sets of discrete values'], ['HASH', 'integer expression mod N'], ['KEY', 'hash function supplied by MySQL']] },
    { type: 'match', q: 'Match each ALTER TABLE clause with its effect', pairs: [['DROP PARTITION', 'removes the partition and its rows'], ['ADD PARTITION', 'adds a new RANGE/LIST partition'], ['REORGANIZE PARTITION', 'splits or merges, copying rows'], ['COALESCE PARTITION', 'fewer HASH/KEY partitions']] },
    { type: 'order', q: 'Put the Practical Work 13 steps in order', items: ['CREATE TABLE orders_p LIKE orders', 'Change the primary key to (orderNumber, orderDate)', 'ALTER TABLE ... PARTITION BY RANGE (YEAR(orderDate))', 'INSERT INTO orders_p SELECT * FROM orders', 'EXPLAIN the March 2004 query', 'DROP PARTITION p2003'] }
  ],
  code: [
    {
      id: 'part-count-year', title: 'Rows per year partition', level: 'easy', kind: 'fill',
      prompt: `<p>SQLite has no partitions. First emulate <code>information_schema.PARTITIONS.table_rows</code>: how many orders would each year partition (p2003, p2004, p2005) hold? Return two columns: the year (as text) and the count, one row per year. (<code>strftime('%Y', orderDate)</code> plays the role of <code>YEAR(orderDate)</code>.)</p>`,
      starter: `SELECT strftime('%Y', orderDate) AS yr, COUNT(*) AS n
FROM orders
-- TODO: one group per year
;`,
      solution: `SELECT strftime('%Y', orderDate) AS yr, COUNT(*) AS n
FROM orders
GROUP BY yr;`,
      tests: `assert sorted(rows) == [('2003', 5), ('2004', 13), ('2005', 12)], 'expected one row per year with counts 5/13/12, got %r' % (rows,)`,
      hints: ['GROUP BY the same expression you select.', 'GROUP BY yr']
    },
    {
      id: 'part-prune-sql', title: 'Prune by hand: March 2004', level: 'easy', kind: 'implement',
      prompt: `<p>Practical Work 13: orders of March 2004. Write the query with a <b>bare-column range</b> (the form that allows pruning): <code>orderDate &gt;= '2004-03-01' AND orderDate &lt; '2004-04-01'</code>, returning <code>orderNumber</code> only.</p>`,
      starter: `SELECT orderNumber FROM orders
-- TODO: bare-column half-open date range
;`,
      solution: `SELECT orderNumber FROM orders
WHERE orderDate >= '2004-03-01' AND orderDate < '2004-04-01';`,
      tests: `exp = sorted(r[0] for r in db.execute("SELECT orderNumber FROM orders WHERE orderDate LIKE '2004-03%'"))
assert len(exp) == 4
assert sorted(r[0] for r in rows) == exp, 'expected the 4 orders of March 2004, got %r' % (rows,)
assert 'strftime' not in code.lower() and 'year(' not in code.lower(), 'keep the bare column, do not wrap it in a function'`,
      hints: ['Two conditions on orderDate joined by AND.', "WHERE orderDate >= '2004-03-01' AND orderDate < '2004-04-01'"]
    },
    {
      id: 'part-union-view', title: 'Emulate RANGE partitions with tables + a view', level: 'medium', kind: 'implement',
      prompt: `<p>Emulate the lab on SQLite: create three tables <code>orders_p2003</code>, <code>orders_p2004</code>, <code>orders_p2005</code> (each filled with that year's orders using <code>CREATE TABLE ... AS SELECT ...</code>) and a view <code>orders_all</code> that is the UNION ALL of the three, so the "application" sees one logical table. Finish with <code>SELECT COUNT(*) FROM orders_all</code>.</p>`,
      starter: `CREATE TABLE orders_p2003 AS SELECT * FROM orders WHERE orderDate < '2004-01-01';
-- TODO: orders_p2004 (year 2004) and orders_p2005 (year 2005 only)
-- TODO: CREATE VIEW orders_all AS ... UNION ALL ...
SELECT COUNT(*) FROM orders_all;`,
      solution: `CREATE TABLE orders_p2003 AS SELECT * FROM orders WHERE orderDate < '2004-01-01';
CREATE TABLE orders_p2004 AS SELECT * FROM orders WHERE orderDate >= '2004-01-01' AND orderDate < '2005-01-01';
CREATE TABLE orders_p2005 AS SELECT * FROM orders WHERE orderDate >= '2005-01-01' AND orderDate < '2006-01-01';
CREATE VIEW orders_all AS
  SELECT * FROM orders_p2003 UNION ALL
  SELECT * FROM orders_p2004 UNION ALL
  SELECT * FROM orders_p2005;
SELECT COUNT(*) FROM orders_all;`,
      tests: `assert rows == [(30,)], 'the view should hold all 30 orders, got %r' % (rows,)
c = {t: db.execute('SELECT COUNT(*) FROM ' + t).fetchone()[0] for t in ('orders_p2003','orders_p2004','orders_p2005')}
assert c == {'orders_p2003': 5, 'orders_p2004': 13, 'orders_p2005': 12}, 'partition sizes wrong: %r' % c`,
      hints: ['Copy the pattern of the first table with a lower and an upper bound.', 'CREATE VIEW orders_all AS SELECT * FROM orders_p2003 UNION ALL SELECT * FROM orders_p2004 UNION ALL SELECT * FROM orders_p2005;']
    },
    {
      id: 'part-drop', title: 'Fast removal: DROP PARTITION p2003', level: 'medium', kind: 'implement',
      prompt: `<p>On SQLite emulate <code>ALTER TABLE orders_p DROP PARTITION p2003</code>. The setup already created <code>orders_p2003</code>, <code>orders_p2004</code>, <code>orders_p2005</code> and the view <code>orders_all</code>. Drop the 2003 piece (the view must then be recreated without it) and finish with <code>SELECT COUNT(*) FROM orders_all</code> (should be 25).</p>`,
      setup: `CREATE TABLE orders_p2003 AS SELECT * FROM orders WHERE orderDate < '2004-01-01';
CREATE TABLE orders_p2004 AS SELECT * FROM orders WHERE orderDate >= '2004-01-01' AND orderDate < '2005-01-01';
CREATE TABLE orders_p2005 AS SELECT * FROM orders WHERE orderDate >= '2005-01-01';
CREATE VIEW orders_all AS SELECT * FROM orders_p2003 UNION ALL SELECT * FROM orders_p2004 UNION ALL SELECT * FROM orders_p2005;`,
      starter: `-- TODO: drop the view, drop table orders_p2003, recreate the view over 2004 and 2005 only
SELECT COUNT(*) FROM orders_all;`,
      solution: `DROP VIEW orders_all;
DROP TABLE orders_p2003;
CREATE VIEW orders_all AS SELECT * FROM orders_p2004 UNION ALL SELECT * FROM orders_p2005;
SELECT COUNT(*) FROM orders_all;`,
      tests: `assert rows == [(25,)], 'expected 25 rows after dropping p2003, got %r' % (rows,)
names = [r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")]
assert 'orders_p2003' not in names, 'orders_p2003 should be dropped'`,
      hints: ['A view that mentions a dropped table cannot be used: recreate it.', 'DROP VIEW orders_all; DROP TABLE orders_p2003; CREATE VIEW ...']
    },
    {
      id: 'part-range-route', title: 'RANGE routing function', level: 'easy', kind: 'implement', lang: 'python',
      prompt: `<p>Emulate <code>PARTITION BY RANGE (YEAR(joined))</code> with p0 &lt; 1960, p1 &lt; 1970, p2 &lt; 1980, p3 &lt; 1990, p4 &lt; MAXVALUE. Write <code>range_partition(year)</code> returning the partition name, e.g. 1972 gives <code>'p2'</code>. Remember: bounds are exclusive.</p>`,
      starter: `BOUNDS = [('p0', 1960), ('p1', 1970), ('p2', 1980), ('p3', 1990)]
def range_partition(year):
    # TODO: first partition whose bound is greater than year; else the MAXVALUE partition
    pass`,
      solution: `BOUNDS = [('p0', 1960), ('p1', 1970), ('p2', 1980), ('p3', 1990)]
def range_partition(year):
    for name, bound in BOUNDS:
        if year < bound:
            return name
    return 'p4'`,
      tests: `assert range_partition(1972) == 'p2', '1972 should be p2'
assert range_partition(1960) == 'p1', '1960 is NOT below 1960, so p1'
assert range_partition(1959) == 'p0'
assert range_partition(1989) == 'p3'
assert range_partition(2024) == 'p4', 'MAXVALUE partition catches later years'`,
      hints: ['Loop over BOUNDS in order.', 'if year < bound: return name; after the loop return p4']
    },
    {
      id: 'part-list-route', title: 'LIST routing and rejection', level: 'medium', kind: 'implement', lang: 'python',
      prompt: `<p>Emulate the LIST example: pNorth (3,5,6,9,17), pEast (1,2,10,11,19,20), pWest (4,12,13,14,18), pCentral (7,8,15,16). Write <code>list_partition(store_id)</code>. A store id in no list must raise <code>ValueError</code> (MySQL rejects the INSERT).</p>`,
      starter: `PARTS = {'pNorth': (3,5,6,9,17), 'pEast': (1,2,10,11,19,20),
         'pWest': (4,12,13,14,18), 'pCentral': (7,8,15,16)}
def list_partition(store_id):
    # TODO
    pass`,
      solution: `PARTS = {'pNorth': (3,5,6,9,17), 'pEast': (1,2,10,11,19,20),
         'pWest': (4,12,13,14,18), 'pCentral': (7,8,15,16)}
def list_partition(store_id):
    for name, vals in PARTS.items():
        if store_id in vals:
            return name
    raise ValueError('no partition for value %r' % store_id)`,
      tests: `assert list_partition(5) == 'pNorth'
assert list_partition(11) == 'pEast'
assert list_partition(16) == 'pCentral'
try:
    list_partition(21)
    raise AssertionError('store 21 must be rejected')
except ValueError:
    pass`,
      hints: ['Check membership with "in".', 'raise ValueError(...) after the loop']
    },
    {
      id: 'part-hash', title: 'HASH routing: even spread', level: 'medium', kind: 'predict', lang: 'python',
      prompt: `<p>With <code>PARTITION BY HASH (YEAR(joined)) PARTITIONS 6</code>, a row goes to partition <code>YEAR MOD 6</code>. Set <code>answer</code> to a dict {partition number: row count} for members who joined in the years <code>[1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979, 1980, 1981]</code> (one member per year). Only partitions that receive rows appear in the dict.</p>`,
      starter: `years = [1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979, 1980, 1981]
answer = {}   # TODO: compute from year % 6`,
      solution: `years = [1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979, 1980, 1981]
answer = {}
for y in years:
    answer[y % 6] = answer.get(y % 6, 0) + 1`,
      tests: `assert answer == {2: 2, 3: 2, 4: 2, 5: 2, 0: 2, 1: 2}, 'twelve consecutive years spread evenly, 2 per partition, got %r' % (answer,)`,
      hints: ['1970 % 6 is 2.', 'Count with a dict: answer[p] = answer.get(p, 0) + 1']
    },
    {
      id: 'part-prune-fn', title: 'Compute the pruned partitions', level: 'hard', kind: 'implement', lang: 'python',
      prompt: `<p>Implement what the optimizer does for pruning. Partitions are RANGE by year: p0 &lt; 1960, p1 &lt; 1970, p2 &lt; 1980, p3 &lt; 1990, p4 &lt; MAXVALUE. Write <code>pruned(lo, hi)</code> that returns the list of partition names that can hold a year in the half-open interval <code>lo &lt;= year &lt; hi</code> (integers). Example: <code>pruned(1972, 1974) == ['p2']</code>, <code>pruned(1965, 1985) == ['p1','p2','p3']</code>. Use <code>None</code> for no filter (all partitions).</p>`,
      starter: `BOUNDS = [('p0', 1960), ('p1', 1970), ('p2', 1980), ('p3', 1990), ('p4', float('inf'))]
def pruned(lo, hi):
    # partition i covers [previous bound, its bound)
    # TODO
    pass`,
      solution: `BOUNDS = [('p0', 1960), ('p1', 1970), ('p2', 1980), ('p3', 1990), ('p4', float('inf'))]
def pruned(lo, hi):
    if lo is None or hi is None:
        return [n for n, b in BOUNDS]
    res = []
    prev = float('-inf')
    for name, bound in BOUNDS:
        if prev < hi and lo < bound:
            res.append(name)
        prev = bound
    return res`,
      tests: `assert pruned(1972, 1974) == ['p2'], 'got %r' % (pruned(1972, 1974),)
assert pruned(1965, 1985) == ['p1', 'p2', 'p3']
assert pruned(1960, 1970) == ['p1'], 'half-open: 1970 excluded'
assert pruned(1985, 2030) == ['p3', 'p4']
assert pruned(None, None) == ['p0', 'p1', 'p2', 'p3', 'p4'], 'no filter on the key: no pruning'`,
      hints: ['A partition [prev, bound) overlaps [lo, hi) when prev < hi and lo < bound.', 'Track prev while looping and update it at the end of each iteration.']
    },
    {
      id: 'part-pk-rule', title: 'Debug the unique-key rule', level: 'hard', kind: 'debug', lang: 'python',
      prompt: `<p>MySQL rejects a partitioned table (error 1503) if some unique key (including the primary key) lacks the partitioning column. <code>check_ok(unique_keys, part_col)</code> should return True only if <b>every</b> unique key contains <code>part_col</code>. The version below is buggy. Fix it. Example: <code>check_ok([('id',)], 'joined')</code> is False; <code>check_ok([('id','joined')], 'joined')</code> is True.</p>`,
      starter: `def check_ok(unique_keys, part_col):
    return any(part_col in key for key in unique_keys)`,
      solution: `def check_ok(unique_keys, part_col):
    return all(part_col in key for key in unique_keys)`,
      tests: `assert check_ok([('id',)], 'joined') is False, 'PRIMARY KEY (id) alone must be rejected'
assert check_ok([('id', 'joined')], 'joined') is True
assert check_ok([('id', 'joined'), ('email',)], 'joined') is False, 'EVERY unique key must contain the column'
assert check_ok([], 'joined') is True`,
      hints: ['any vs all.', 'Use all(...)']
    }
  ]
});

})();
