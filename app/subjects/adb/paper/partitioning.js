window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'partitioning', items: [
{ id:'p1-define', title:'What partitioning is and why', type:'short', marks:4, level:'easy', minutes:4, lang:'text',
  prompt:`<p>(a) Define table partitioning in one or two sentences. (b) Give the four advantages listed in the lecture.</p>`,
  answer:`(a) Partitioning stores one logical table as several physical pieces (partitions). The application sees a single table and uses plain SQL; a partitioning function decides which partition stores each row.
(b) 1. Faster queries: only the partitions matching the WHERE clause are read (pruning).
2. Placement: partitions can be put on different disks (DATA DIRECTORY).
3. Reorganisation: partitions can be split or merged to suit frequent queries.
4. Fast removal: DROP PARTITION instead of a huge DELETE.`,
  explain:`<p>The idea is transparent to the application. The "main prize" in the lecture is pruning plus fast removal of old data.</p>`,
  rubric:['1: one logical table, several physical parts','1: partitioning function decides placement, app unchanged','1: pruning and placement','1: reorganisation and fast removal (DROP PARTITION)'] },

{ id:'p2-types', title:'The four partitioning types', type:'short', marks:4, level:'easy', minutes:4, lang:'text',
  prompt:`<p>Name the four partitioning types of MySQL. For each give the rule that places a row and one typical use.</p>`,
  answer:`RANGE: the partition whose interval contains the value; e.g. one partition per year of a date.
LIST: the partition whose explicit set of discrete values contains the value; e.g. region codes, store ids.
HASH: (integer expression) MOD N; even spread of rows.
KEY: like HASH but the hash function is supplied by MySQL, so almost any column type is allowed; even spread.`,
  explain:`<p>RANGE and LIST: you decide where rows go. HASH and KEY: the server spreads rows evenly. HASH requires an expression returning an integer; KEY does not.</p>`,
  rubric:['1: RANGE rule and use','1: LIST rule and use','1: HASH rule (mod N) and use','1: KEY rule (MySQL hash, any type) and use'] },

{ id:'p3-range-ddl', title:'Write a RANGE partitioned table', type:'write', marks:5, level:'easy', minutes:6, lang:'mysql',
  prompt:`<p>Table <code>members(firstname, lastname, username, email, joined DATE NOT NULL)</code>. Write the CREATE TABLE (types of your choice) partitioned by RANGE on the year of <code>joined</code> with partitions p0 (before 1960), p1 (1960s), p2 (1970s), p3 (1980s) and p4 for every later year.</p>`,
  answer:`CREATE TABLE members (
  firstname VARCHAR(25) NOT NULL,
  lastname  VARCHAR(25) NOT NULL,
  username  VARCHAR(16) NOT NULL,
  email     VARCHAR(35),
  joined    DATE NOT NULL
)
PARTITION BY RANGE ( YEAR(joined) ) (
  PARTITION p0 VALUES LESS THAN (1960),
  PARTITION p1 VALUES LESS THAN (1970),
  PARTITION p2 VALUES LESS THAN (1980),
  PARTITION p3 VALUES LESS THAN (1990),
  PARTITION p4 VALUES LESS THAN MAXVALUE
);`,
  explain:`<p>Each bound is an exclusive upper limit; the lower limit is the previous bound, so p1 holds 1960 &lt;= year &lt; 1970. MAXVALUE in the last partition catches all later years; without it an insert for 2005 fails.</p>`,
  rubric:['1: normal CREATE TABLE with the columns','1: PARTITION BY RANGE ( YEAR(joined) )','2: four correct VALUES LESS THAN bounds (1960, 1970, 1980, 1990)','1: last partition uses MAXVALUE'],
  pitfalls:['Writing VALUES IN or LESS THAN 1959 instead of exclusive bounds.','Forgetting MAXVALUE.'] },

{ id:'p4-range-route', title:'Where does the row go (RANGE)?', type:'trace', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`<p>Table <code>members</code> as in the lecture: RANGE (YEAR(joined)), p0 &lt; 1960, p1 &lt; 1970, p2 &lt; 1980, p3 &lt; 1990, p4 VALUES LESS THAN MAXVALUE. In which partition is each row stored?</p><table class="tbl"><tr><th>username</th><th>joined</th></tr><tr><td>ann</td><td>1960-01-01</td></tr><tr><td>bob</td><td>1959-12-31</td></tr><tr><td>cat</td><td>1989-06-15</td></tr><tr><td>dan</td><td>2003-02-02</td></tr></table>`,
  answer:`ann: YEAR = 1960, not < 1960, < 1970  -> p1
bob: YEAR = 1959 < 1960 -> p0
cat: YEAR = 1989 < 1990 -> p3
dan: YEAR = 2003, no bound exceeds it -> p4 (MAXVALUE)`,
  explain:`<p>Intervals are half-open. The boundary year 1960 belongs to the next partition, p1, because the bound is exclusive. The most common slip is putting ann in p0.</p>`,
  rubric:['1: ann p1 (boundary is exclusive)','1: bob p0 and cat p3','1: dan p4 (MAXVALUE)'],
  pitfalls:['Treating LESS THAN as less-or-equal.'] },

{ id:'p5-list', title:'LIST partitioning and a rejected value', type:'write', marks:5, level:'medium', minutes:6, lang:'mysql',
  prompt:`<p>Table <code>employees(id INT NOT NULL, fname, lname, hired DATE, job_code INT, store_id INT)</code>.</p><p>(a) Partition it by LIST on <code>store_id</code>: pNorth for stores 3,5,6,9,17; pEast for 1,2,10,11,19,20; pWest for 4,12,13,14,18; pCentral for 7,8,15,16. (b) What happens when a row with <code>store_id = 21</code> is inserted? Can you add a catch-all partition with MAXVALUE?</p>`,
  answer:`(a) CREATE TABLE employees (
  id INT NOT NULL, fname VARCHAR(30), lname VARCHAR(30),
  hired DATE NOT NULL DEFAULT '1970-01-01',
  job_code INT, store_id INT
)
PARTITION BY LIST (store_id) (
  PARTITION pNorth   VALUES IN (3,5,6,9,17),
  PARTITION pEast    VALUES IN (1,2,10,11,19,20),
  PARTITION pWest    VALUES IN (4,12,13,14,18),
  PARTITION pCentral VALUES IN (7,8,15,16)
);
(b) The INSERT is rejected with an error: 21 is in no list. LIST has no MAXVALUE, so there is no catch-all; the fix is ALTER TABLE ... ADD PARTITION (PARTITION pNew VALUES IN (21)) or including 21 in an existing list (via REORGANIZE).`,
  explain:`<p>LIST maps explicit values to partitions, so every value that can occur must be listed. NULL needs <code>VALUES IN (NULL)</code> if it may occur.</p>`,
  rubric:['1: PARTITION BY LIST (store_id)','2: four partitions with the correct value lists','1: store 21 rejected (no matching partition)','1: no MAXVALUE for LIST; add a partition for 21'],
  pitfalls:['Using VALUES LESS THAN in a LIST definition.','Claiming the row goes to the last partition.'] },

{ id:'p6-hash-key', title:'HASH versus KEY', type:'write', marks:5, level:'medium', minutes:6, lang:'mysql',
  prompt:`<p>Table <code>t1(id INT, joined DATE)</code>. (a) Write the DDL fragment that partitions it by HASH on the year of <code>joined</code> into 6 partitions. (b) Write the one for KEY on <code>joined</code> into 6 partitions. (c) Is <code>PARTITION BY HASH(joined)</code> valid? Why? (d) In which partition does a row of 1975 go with the HASH of (a)?</p>`,
  answer:`(a) PARTITION BY HASH ( YEAR(joined) ) PARTITIONS 6;
(b) PARTITION BY KEY (joined) PARTITIONS 6;
(c) No. HASH requires an expression that returns an integer; a DATE column is not an integer. KEY accepts almost any column type, so KEY(joined) is valid.
(d) 1975 MOD 6 = 1 (1975 = 6 x 329 + 1) -> partition p1.`,
  explain:`<p>HASH and KEY need no bounds, only the number of partitions. HASH places a row at expression MOD N, so consecutive years spread evenly across p0..p5.</p>`,
  rubric:['1: HASH ( YEAR(joined) ) PARTITIONS 6','1: KEY (joined) PARTITIONS 6','1: HASH(joined) invalid, integer needed','2: 1975 mod 6 = 1, partition p1'],
  pitfalls:['Listing VALUES LESS THAN bounds in a HASH definition.'] },

{ id:'p7-pruning', title:'Which partitions are read?', type:'explain', marks:6, level:'medium', minutes:7, lang:'text',
  prompt:`<p><code>members</code> is RANGE (YEAR(joined)) with p0 &lt; 1960, p1 &lt; 1970, p2 &lt; 1980, p3 &lt; 1990, p4 MAXVALUE. For each query say which partitions EXPLAIN shows in the <code>partitions</code> column.</p><p>(a) <code>WHERE joined &gt;= '1972-01-01' AND joined &lt; '1974-01-01'</code><br>(b) <code>WHERE username = 'nam'</code><br>(c) <code>WHERE joined &gt;= '1965-01-01' AND joined &lt; '1985-01-01'</code><br>(d) What is this behaviour called and why does (b) not benefit?</p>`,
  answer:`(a) p2 only (1972 and 1973 lie in 1970-1979).
(b) p0,p1,p2,p3,p4 (all five): no pruning.
(c) p1,p2,p3 (1965-1969 in p1, 1970s in p2, 1980-1984 in p3).
(d) Partition pruning: skipping partitions that cannot match. (b) filters on username, which is not the partition expression, so MySQL cannot tell which partitions can hold a match and reads them all.`,
  explain:`<p>Pruning works only when the WHERE clause constrains the partitioning column. Use the bare column in the filter, as in (a) and (c). If your frequent queries always read all partitions, the partition key is wrong for the workload.</p>`,
  rubric:['1: (a) p2','1: (b) all five partitions','2: (c) p1,p2,p3','2: (d) pruning defined and reason (filter not on partition column)'],
  pitfalls:['Including p0 or p4 in (c).'] },

{ id:'p8-alter', title:'Managing a RANGE table', type:'write', marks:6, level:'medium', minutes:7, lang:'mysql',
  prompt:`<p>Table <code>tr</code> is partitioned by RANGE (YEAR(purchased)) with p0 &lt; 1990, p1 &lt; 1995, p2 &lt; 2000 (no MAXVALUE). Write the statements to: (a) remove p2 together with its rows; (b) add a new partition p3 for years up to 1999 (after (a)); (c) split p3 into p3a (before 1998) and p3b (before 2000) -- note that p3 currently covers up to 2000; (d) say why (c) is slow on a big table.</p>`,
  answer:`(a) ALTER TABLE tr DROP PARTITION p2;
(b) ALTER TABLE tr ADD PARTITION (PARTITION p3 VALUES LESS THAN (2000));
(c) ALTER TABLE tr REORGANIZE PARTITION p3 INTO (
      PARTITION p3a VALUES LESS THAN (1998),
      PARTITION p3b VALUES LESS THAN (2000));
(d) REORGANIZE copies the rows of the old partition into the new ones, so the cost grows with the amount of data.`,
  explain:`<p>DROP PARTITION deletes the rows with the partition. ADD PARTITION needs the table name, and a new RANGE bound must be larger than the existing ones. The new partitions in REORGANIZE must cover the same overall range as the old one: 1995 up to 2000.</p>`,
  rubric:['1: DROP PARTITION p2','2: ADD PARTITION with LESS THAN (2000) and table name','2: REORGANIZE PARTITION p3 INTO with both new partitions','1: rows are copied'],
  pitfalls:['Writing ALTER TABLE ADD PARTITION without the table name.'] },

{ id:'p9-coalesce', title:'Re-partitioning and COALESCE', type:'complete', marks:3, level:'medium', minutes:4, lang:'mysql',
  prompt:`<p>Complete the statements.</p><p>(a) <code>t1</code> is HASH partitioned into 6 partitions. Reduce it to 4: <code>ALTER TABLE t1 ______ PARTITION __;</code><br>(b) Re-partition the existing table <code>trb3</code> by KEY on <code>id</code> into 2 partitions.<br>(c) Can COALESCE be used on a RANGE table?</p>`,
  answer:`(a) ALTER TABLE t1 COALESCE PARTITION 2;
(b) ALTER TABLE trb3 PARTITION BY KEY(id) PARTITIONS 2;
(c) No: COALESCE is for HASH and KEY partitions. For RANGE/LIST use DROP or REORGANIZE (merge).`,
  explain:`<p>COALESCE PARTITION n removes n partitions: 6 - 2 = 4, and the rows are redistributed. PARTITION BY on an existing table rebuilds it and copies all rows.</p>`,
  rubric:['1: COALESCE PARTITION 2','1: PARTITION BY KEY(id) PARTITIONS 2','1: not for RANGE/LIST'] },

{ id:'p10-limits', title:'The unique-key rule', type:'debug', marks:5, level:'medium', minutes:6, lang:'mysql',
  prompt:`<p>MySQL rejects this statement with error 1503.</p><pre>CREATE TABLE m1 (
  id INT PRIMARY KEY,
  joined DATE NOT NULL
)
PARTITION BY RANGE ( YEAR(joined) ) (
  PARTITION p0 VALUES LESS THAN (2000),
  PARTITION p1 VALUES LESS THAN MAXVALUE
);</pre><p>(a) Explain the error. (b) Write a corrected version. (c) What can the database no longer guarantee after your fix?</p>`,
  answer:`(a) Every unique key, including the primary key, must contain the partitioning column. PRIMARY KEY (id) does not contain joined, which is used in YEAR(joined).
(b) CREATE TABLE m1 (
  id INT NOT NULL,
  joined DATE NOT NULL,
  PRIMARY KEY (id, joined)
)
PARTITION BY RANGE ( YEAR(joined) ) (
  PARTITION p0 VALUES LESS THAN (2000),
  PARTITION p1 VALUES LESS THAN MAXVALUE
);
(c) The pair (id, joined) is unique, but id alone is no longer guaranteed unique: two rows with the same id and different dates may coexist.`,
  explain:`<p>Each partition enforces uniqueness only locally. If the key lacked the partitioning column, a duplicate could sit in another partition unnoticed, so MySQL forbids it.</p>`,
  rubric:['2: every unique key must include the partitioning column','2: PRIMARY KEY (id, joined) in fixed DDL','1: id alone not unique any more'] },

{ id:'p11-limits-list', title:'Other limitations', type:'short', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`<p>List three limitations of partitioned tables in MySQL as given in the lecture.</p>`,
  answer:`1. No foreign keys, in either direction (neither defined on the table nor referencing it).
2. No FULLTEXT indexes.
3. The partitioning columns must be part of every unique key, primary key included.`,
  explain:`<p>These are the reasons partitioning suits big log or order tables rather than richly linked master data.</p>`,
  rubric:['1: no foreign keys','1: no FULLTEXT','1: partition column in every unique key'] },

{ id:'p12-info', title:'Inspecting partitions', type:'write', marks:4, level:'medium', minutes:5, lang:'mysql',
  prompt:`<p>(a) Name two statements that show how <code>members</code> is partitioned. (b) Write the query on <code>information_schema</code> that returns, for each partition of <code>members</code> in database <code>classicmodels</code>, its name, method, description and number of rows. (c) Why can the row count be wrong, and what do you run before?</p>`,
  answer:`(a) SHOW CREATE TABLE members;   and   SHOW TABLE STATUS LIKE 'members';  (Create_options shows partitioned); also EXPLAIN (partitions column).
(b) SELECT partition_name, partition_method, partition_description, table_rows
FROM information_schema.PARTITIONS
WHERE table_schema = 'classicmodels'
  AND table_name = 'members';
(c) table_rows is only an estimate. Run ANALYZE TABLE members first to refresh the statistics.`,
  explain:`<p>The PARTITIONS view has one row per partition.</p>`,
  rubric:['1: two statements (SHOW CREATE TABLE, SHOW TABLE STATUS / EXPLAIN)','2: SELECT from information_schema.PARTITIONS with the 4 columns and both filters','1: estimate; ANALYZE TABLE'] },

{ id:'p13-orders-lab', title:'Practical Work 13: partition a copy of orders', type:'design', marks:9, level:'hard', minutes:12, lang:'mysql',
  prompt:`<p>Write the SQL to: (a) create <code>orders_p</code> as a copy of the structure of <code>orders</code>; (b) make its primary key <code>(orderNumber, orderDate)</code> and say why; (c) partition it by RANGE (YEAR(orderDate)) into p2003, p2004, p2005 and pmax; (d) copy the rows of orders into it; (e) show the number of rows per partition; (f) give the two EXPLAIN statements for the orders of March 2004 and for customer 103 and the partitions expected; (g) drop the 2003 data.</p>`,
  answer:`(a) CREATE TABLE orders_p LIKE orders;
(b) ALTER TABLE orders_p DROP PRIMARY KEY, ADD PRIMARY KEY (orderNumber, orderDate);
    -- the partitioning column must be in every unique key
(c) ALTER TABLE orders_p PARTITION BY RANGE ( YEAR(orderDate) ) (
      PARTITION p2003 VALUES LESS THAN (2004),
      PARTITION p2004 VALUES LESS THAN (2005),
      PARTITION p2005 VALUES LESS THAN (2006),
      PARTITION pmax  VALUES LESS THAN MAXVALUE);
(d) INSERT INTO orders_p SELECT * FROM orders;
(e) ANALYZE TABLE orders_p;
    SELECT partition_name, table_rows FROM information_schema.PARTITIONS
    WHERE table_schema = 'classicmodels' AND table_name = 'orders_p';
(f) EXPLAIN SELECT * FROM orders_p
    WHERE orderDate >= '2004-03-01' AND orderDate < '2004-04-01';   -- partitions: p2004
    EXPLAIN SELECT * FROM orders_p WHERE customerNumber = 103;       -- all four partitions
(g) ALTER TABLE orders_p DROP PARTITION p2003;`,
  explain:`<p>CREATE TABLE ... LIKE copies indexes but not foreign keys (which would be forbidden anyway). The primary key is changed first because the original key orderNumber alone would give error 1503. The March 2004 filter is on the bare partitioning column, hence pruned to p2004; customerNumber is not the partition column, so no pruning.</p>`,
  rubric:['1: CREATE TABLE ... LIKE','2: new primary key plus the unique-key reason','2: correct PARTITION BY RANGE with four partitions and MAXVALUE','1: INSERT ... SELECT','1: information_schema.PARTITIONS query (with ANALYZE)','1: EXPLAIN results p2004 vs all','1: DROP PARTITION p2003'],
  pitfalls:['Partitioning before changing the primary key (error 1503).','Forgetting pmax so that rows after 2005 would be rejected.'] },

{ id:'p14-calc', title:'Pruning gain (calculation)', type:'calc', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>A table of 12,000,000 rows is partitioned by RANGE on the year of a date into 6 equal partitions (2020 to 2025). (a) How many rows must a query read at least when its WHERE clause covers only the year 2023, and with how many partitions? (b) The same query on the unpartitioned table without an index reads how many rows? (c) A query covering 2021-2023 (inclusive) reads how many rows and what share of the table is that? (d) How many rows does DELETE FROM t WHERE year &lt; 2022 have to touch, versus what DROP PARTITION touches logically?</p>`,
  answer:`(a) 12,000,000 / 6 = 2,000,000 rows, 1 partition (only the 2023 one).
(b) All 12,000,000 rows (full table scan).
(c) 3 partitions x 2,000,000 = 6,000,000 rows = 50% of the table.
(d) Years 2020 and 2021 = 2 partitions = 4,000,000 rows. DELETE touches and logs each of the 4,000,000 rows; DROP PARTITION p2020, p2021 removes the two pieces at once, without row-by-row work.`,
  explain:`<p>Pruning divides the scan by the fraction of partitions kept: 1/6 for one year. It is a speed-up of 6 on a full scan; an index would still be better on top. The estimate assumes the data is uniformly spread over the years.</p>`,
  rubric:['1: 2,000,000 and 1 partition','1: 12,000,000','1: 6,000,000 = 50%','1: 4,000,000 rows, drop is instant'] },

{ id:'p15-design', title:'Choosing the partitioning scheme', type:'design', marks:6, level:'hard', minutes:8, lang:'text',
  prompt:`<p>For each case choose RANGE, LIST, HASH or KEY and justify in one sentence.</p><p>(a) A log table that is queried by month and from which data older than 2 years is removed every month.<br>(b) A <code>sales</code> table with a column <code>region_code</code> (values 1 to 12 mapping to four sales regions) where each regional manager queries only their region.<br>(c) A <code>sessions</code> table with a VARCHAR(64) <code>session_token</code>, no natural ranges, queried by token, where an even spread is wanted.</p>`,
  answer:`(a) RANGE on the date (e.g. per month): month queries prune to one partition, and old data is removed with DROP PARTITION.
(b) LIST on region_code: each partition holds the codes of one region (VALUES IN (...)), and regional queries prune to a single partition.
(c) KEY on session_token: it is not an integer, so HASH cannot be used directly; KEY supplies the hash function and spreads the rows evenly.
(Note: (c) gives an even spread but no range pruning; queries by exact token prune to a single partition.)`,
  explain:`<p>RANGE and LIST give you control over placement (and make dropping easy); HASH and KEY give an even spread. The choice follows the filter used in frequent queries: test with EXPLAIN.</p>`,
  rubric:['2: (a) RANGE with pruning and DROP PARTITION','2: (b) LIST of codes per region','2: (c) KEY because VARCHAR and even spread'],
  pitfalls:['Choosing HASH for a VARCHAR column (needs an integer expression).'] },

{ id:'p16-convert', title:'Rows per year without partitions', type:'convert', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`<p>The lecture checks rows per partition with <code>information_schema.PARTITIONS</code>. Write a portable SQL query on <code>orders(orderNumber, orderDate, ...)</code> that returns, for each order year, the year and the number of orders (what each p2003, p2004, p2005 partition would hold). Output: 3 rows on the sample database.</p>`,
  answer:`SELECT strftime('%Y', orderDate) AS yr, COUNT(*) AS n
FROM orders
GROUP BY yr;
-- MySQL: SELECT YEAR(orderDate) AS yr, COUNT(*) AS n FROM orders GROUP BY yr;`,
  explain:`<p>This works on SQLite with strftime; MySQL uses YEAR(). It is the same expression as the partitioning function, so it shows how rows would be distributed.</p>`,
  rubric:['1: year expression from orderDate','1: COUNT(*)','1: GROUP BY the year'],
  run:true, expectRows:3 }
] });
