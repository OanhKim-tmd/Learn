window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'indexing', items: [
{ id:'i1-why', title:'Why an index is fast', type:'short', marks:3, level:'easy', minutes:4, lang:'text',
  prompt:`<code>employees</code> has no index on <code>jobTitle</code>. (a) What does MySQL do to answer <code>WHERE jobTitle = 'Sales Rep'</code>? (b) What shows this in EXPLAIN? (c) Why does a B+-tree index help even for a table with a billion rows?`,
  answer:`(a) It reads every page of the table (full table scan) and tests each row.
(b) type = ALL, key = NULL (rows = estimate of all rows in the table).
(c) A B+-tree is sorted and very flat (high fan-out), so any key is found in 3-4 page reads, whatever the table size; leaves are linked, so a range is read in one sweep.`,
  explain:`<p>The cost of a scan grows linearly with table size; the cost of a tree lookup grows with the <em>height</em>, which is logarithmic with a large base.</p>`,
  rubric:['1: full table scan, every row read','1: type = ALL and key = NULL','1: flat sorted tree, 3-4 page reads / linked leaves for ranges'],
  pitfalls:['Saying "the index is a copy of the table": it is a separate sorted structure that points to rows.'] },

{ id:'i2-pagecalc', title:'Page reads: scan vs B+-tree', type:'calc', marks:5, level:'medium', minutes:7, lang:'text',
  prompt:`A table has 1,000,000 rows, 100 rows per data page. A secondary B+-tree index on column <code>k</code> has a fan-out of 100 (each internal node has 100 children, each leaf holds 100 keys). <code>k</code> is unique. (a) How many page reads does a full scan need? (b) How many levels does the B+-tree have? (c) How many page reads does <code>WHERE k = 5</code> need through the index (assume the row is in a separate data page)? (d) Give the speed-up factor of (c) over (a).`,
  answer:`(a) 1,000,000 / 100 = 10,000 pages.
(b) Leaves: 1,000,000 / 100 = 10,000 leaf pages.
    Level above: 10,000 / 100 = 100 pages.
    Root: 100 / 100 = 1 page.   -> 3 levels  (height = log100(1,000,000) = 3).
(c) 3 index pages + 1 data page = 4 page reads.
(d) 10,000 / 4 = 2,500 times fewer page reads.`,
  explain:`<p>Height = ceil(log<sub>fanout</sub>(rows)). 100<sup>3</sup> = 10<sup>6</sup> exactly. With a clustered (InnoDB primary) index the row is in the leaf, so the last data page read is not needed (3 reads).</p>`,
  rubric:['1: 10,000 pages for the scan','2: 3 levels with the computation (10,000 leaves, 100, 1)','1: 3 + 1 = 4 page reads','1: speed-up 2,500'],
  pitfalls:['Forgetting the data page read for a secondary index.'] },

{ id:'i3-fanout', title:'Height of a 16 KB page tree', type:'calc', marks:4, level:'hard', minutes:6, lang:'text',
  prompt:`InnoDB pages are 16 KB = 16,384 bytes. An index on a BIGINT key (8 bytes) stores, per entry, the key plus a 6-byte child pointer. Ignore page headers. (a) Approximate fan-out? (b) What is the maximum number of keys addressed by a tree of height 3 (root + 1 internal level + leaves), using the fan-out of (a)? (c) Is a height of 3 enough for 1 billion rows?`,
  answer:`(a) 16,384 / (8 + 6) = 16,384 / 14 ~ 1,170 entries per page.
(b) 1,170^3 ~ 1.6 x 10^9 keys (1,170^2 = 1.37 million leaf-level pointers x 1,170).
(c) Yes: 1.6 billion > 1 billion, so 3 levels (3 page reads + the row) are enough.`,
  explain:`<p>This is why "any row is 3-4 page reads away, even in a billion rows". Real fan-out is a bit lower (headers, ~15/16 fill) but the order of magnitude holds.</p>`,
  rubric:['1: fan-out ~1,170 (16,384/14)','2: fan-out cubed ~1.6 billion','1: conclusion, 3 levels enough'] },

{ id:'i4-explain-read', title:'Reading EXPLAIN output', type:'explain', marks:5, level:'easy', minutes:6, lang:'text',
  prompt:`Two plans were produced on <code>employees</code> for <code>SELECT employeeNumber, lastName, firstName FROM employees WHERE jobTitle = 'Sales Rep';</code>
<pre>
 Plan 1:  table      type  possible_keys           key                     rows
          employees  ALL   NULL                    NULL                    23
 Plan 2:  table      type  possible_keys           key                     rows
          employees  ref   idx_employees_jobtitle  idx_employees_jobtitle  17
</pre>
(a) What changed between plan 1 and plan 2? Which statement was run in between? (b) Explain the meaning of type ALL and ref. (c) Rank the types const, ref, range, ALL from best to worst. (d) Does EXPLAIN execute the query?`,
  answer:`(a) An index on jobTitle was created: CREATE INDEX idx_employees_jobtitle ON employees(jobTitle);
    Now the index is used (key) and the estimated rows drop from 23 to 17.
(b) ALL = full table scan; ref = rows of one index value are read through a non-unique index.
(c) const (best: one row by primary/unique key) > ref > range (an interval of the index) > ALL (worst).
(d) No, EXPLAIN only shows the plan; the query is not run.`,
  explain:`<p>The lecture lists the types as a quality ladder const, ref, range, ALL. Accept that ranking.</p>`,
  rubric:['1: index created, CREATE INDEX statement','1: key now used, rows estimate smaller','1: ALL and ref explained','1: ranking','1: EXPLAIN does not run the query'] },

{ id:'i5-explain-three', title:'Predict type and key on orders', type:'explain', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<code>orders(orderNumber PRIMARY KEY, orderDate, requiredDate, shippedDate, status, comments, customerNumber)</code>. The only indexes are PRIMARY and an index on <code>customerNumber</code> (the foreign key). Give the expected <code>type</code> and <code>key</code> of: (a) <code>WHERE status = 'Shipped'</code>, (b) <code>WHERE orderNumber = 10100</code>, (c) <code>WHERE customerNumber = 103</code>. (d) Which statement lists the existing indexes of the table?`,
  answer:`(a) type = ALL, key = NULL  (no index on status)
(b) type = const, key = PRIMARY (one row by primary key)
(c) type = ref, key = customerNumber (rows of one value of a non-unique index)
(d) SHOW INDEX FROM orders;`,
  explain:`<p>This is Practical Work 10. The foreign key column gets an index automatically in InnoDB.</p>`,
  rubric:['1: (a) ALL / NULL','1: (b) const / PRIMARY','1: (c) ref / customerNumber','1: (d) SHOW INDEX FROM orders'] },

{ id:'i6-create-drop', title:'CREATE, SHOW and DROP an index', type:'write', marks:3, level:'easy', minutes:4, lang:'mysql',
  prompt:`On <code>customers(customerNumber, customerName, ...)</code>: (a) create an index named <code>idx_cust_name</code> on <code>customerName</code>; (b) show all indexes of the table; (c) drop the index again (MySQL syntax).`,
  answer:`CREATE INDEX idx_cust_name ON customers(customerName);
SHOW INDEX FROM customers;
DROP INDEX idx_cust_name ON customers;`,
  explain:`<p>Alternative for (a): <code>ALTER TABLE customers ADD INDEX idx_cust_name (customerName);</code>. Alternative for (c): <code>ALTER TABLE customers DROP INDEX idx_cust_name;</code>. In MySQL DROP INDEX needs the ON table clause.</p>`,
  rubric:['1: CREATE INDEX name ON table(column)','1: SHOW INDEX FROM customers','1: DROP INDEX name ON customers'],
  pitfalls:['DROP INDEX idx_cust_name; without ON customers.'] },

{ id:'i7-create-run', title:'Index for a frequent filter', type:'write', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`Queries on <code>payments(customerNumber, checkNumber, paymentDate, amount)</code> often filter by <code>paymentDate</code>. (a) Write the statement to index <code>paymentDate</code> (name: idx_pay_date). (b) Write the range query for payments made in 2004 that can use this index (bare column, no function).`,
  answer:`CREATE INDEX idx_pay_date ON payments(paymentDate);
SELECT * FROM payments
WHERE paymentDate >= '2004-01-01' AND paymentDate < '2005-01-01';`,
  explain:`<p>Do not write <code>YEAR(paymentDate) = 2004</code>: the function hides the column, so the index cannot be used.</p>`,
  rubric:['1: correct CREATE INDEX','1: range with >= and <','1: no function on the column'],
  run:true },

{ id:'i8-like', title:'LIKE and the index', type:'explain', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`There is an index on <code>customers(customerName)</code>. For each filter say whether the index can be used for a range seek and why: (a) <code>LIKE 'Mini%'</code> (b) <code>LIKE '%Mini%'</code> (c) <code>LIKE '%Mini'</code> (d) <code>LIKE 'Pat%_ck%'</code>.`,
  answer:`(a) Yes: fixed prefix 'Mini', one contiguous range of the index (type = range).
(b) No: leading wildcard, the first characters are unknown (type = ALL).
(c) No: leading wildcard.
(d) Yes: the prefix 'Pat' is fixed; the index finds Pat..., the rest of the pattern is filtered afterwards.`,
  explain:`<p>The index is sorted from left to right. A fixed left end selects a contiguous block; an unknown left end could be anywhere.</p>`,
  rubric:['1: (a) yes, fixed prefix','1: (b) no, leading %','1: (c) no','1: (d) yes, prefix then filter'] },

{ id:'i9-leftmost', title:'Leftmost-prefix rule', type:'explain', marks:6, level:'medium', minutes:7, lang:'text',
  prompt:`<code>Employee(id, lastname, firstname)</code> with <code>PRIMARY KEY(id)</code> and <code>INDEX name (lastname, firstname)</code>. Say for each query whether index <code>name</code> can be used to seek, and why.
<pre>
(1) WHERE lastname = 'Shah'
(2) WHERE lastname = 'Shah' AND firstname = 'Mona'
(3) WHERE firstname = 'Mona'
(4) WHERE lastname = 'Shah' OR firstname = 'Mona'
(5) WHERE firstname = 'Mona' AND lastname = 'Shah'
(6) WHERE lastname LIKE 'S%' AND firstname = 'Mona'
</pre>`,
  answer:`(1) Yes - leading prefix (lastname).
(2) Yes - the full key (lastname, firstname).
(3) No - the leading column lastname is missing ("start in the middle: no").
(4) No - the firstname half has no prefix to seek, so the OR cannot be answered with this index alone.
(5) Yes - the order of the conditions in WHERE does not matter; the optimizer uses (lastname, firstname).
(6) Partly - lastname LIKE 'S%' is a range on the first column, it is used; firstname is then only filtered (columns after a range column are not used for seeking).`,
  explain:`<p>An index on (c1, c2, ...) serves a leading prefix only: (c1), (c1, c2), ... Equalities on a prefix followed by one range is the maximum use.</p>`,
  rubric:['1: (1) yes','1: (2) yes','1: (3) no, no leading column','1: (4) no, OR','1: (5) yes, order irrelevant','1: (6) range on first column, rest filtered'],
  pitfalls:['Thinking that the order of the WHERE conditions must match the index order.'] },

{ id:'i10-design', title:'Design a compound index', type:'design', marks:6, level:'hard', minutes:9, lang:'mysql',
  prompt:`The query below runs thousands of times a day on <code>orders(orderNumber, orderDate, requiredDate, shippedDate, status, comments, customerNumber)</code>.
<pre>SELECT orderNumber, orderDate FROM orders
WHERE customerNumber = 103 AND status = 'Shipped'
ORDER BY orderDate DESC;</pre>
(a) Propose one compound index (give the CREATE INDEX statement) so that the filter and the sort are both served. (b) Justify the column order. (c) Would the index also help <code>WHERE customerNumber = 103</code> alone? <code>WHERE status = 'Shipped'</code> alone?`,
  answer:`(a) CREATE INDEX idx_cust_status_date ON orders(customerNumber, status, orderDate);
(b) The two equality columns come first (customerNumber, status): they select one contiguous block of the index. orderDate comes last: inside that block the entries are already sorted by orderDate, so ORDER BY orderDate needs no filesort (the index is read backwards for DESC). A range/sort column must be last.
(c) customerNumber = 103 alone: yes (leading prefix). status = 'Shipped' alone: no (not a leading column).`,
  explain:`<p>Rule of thumb: equality columns first, then the sort/range column. Accepting (status, customerNumber, orderDate) as well is fine: both are equality columns. Adding the covered columns is not necessary here since orderNumber (the primary key) is stored in every secondary index entry in InnoDB, so (customerNumber, status, orderDate) already covers this query.</p>`,
  rubric:['2: index with the two equality columns first and orderDate last','2: justification (block of equal values already sorted, no filesort)','1: customerNumber alone yes','1: status alone no'],
  pitfalls:['Putting orderDate first: the equality filter can then no longer seek.'] },

{ id:'i11-prac11', title:'Which queries can use idx_cust_date?', type:'explain', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`Index created: <code>CREATE INDEX idx_cust_date ON orders(customerNumber, orderDate);</code> For each query say whether it can use the index and the likely type.
<pre>
1  SELECT * FROM orders WHERE customerNumber = 103;
2  SELECT * FROM orders WHERE orderDate > '2004-01-01';
3  SELECT * FROM orders WHERE customerNumber = 103 AND orderDate > '2004-01-01';
4  SELECT customerNumber, orderDate FROM orders WHERE orderDate > '2004-01-01';
</pre>`,
  answer:`1  Yes - leading prefix, type = ref.
2  No - orderDate is not the leading column, type = ALL.
3  Yes - both columns: equality on customerNumber, then range on orderDate, type = range.
4  The index covers the query (only index columns are selected), so MySQL can scan the whole index: type = index, Extra: Using where; Using index. It is not a seek, but the table is never read.`,
  explain:`<p>Query 4 is the twist: no seek is possible (no leading column) yet the index is the cheapest source because it is narrower than the table.</p>`,
  rubric:['1: 1 yes / ref','1: 2 no / ALL','1: 3 yes / range','1: 4 index scan, covering'] },

{ id:'i12-covering', title:'Covering index and key_len', type:'calc', marks:6, level:'medium', minutes:8, lang:'text',
  prompt:`<code>Employee(id INT NOT NULL, lastname VARCHAR(50) NOT NULL, firstname VARCHAR(50) NOT NULL, PRIMARY KEY(id), INDEX name(lastname, firstname))</code>, charset utf8mb4 (4 bytes per character). A VARCHAR column costs 2 length bytes extra. (a) What key_len does EXPLAIN show when only <code>lastname</code> is used? (b) When both columns are used? (c) What do Extra and type show for <code>EXPLAIN SELECT lastname, firstname FROM Employee WHERE firstname = 'Mona';</code> and why? (d) If lastname were declared NULL, what would the key_len for lastname alone be?`,
  answer:`(a) 50 x 4 + 2 = 202 bytes.
(b) 202 + 202 = 404 bytes.
(c) type = index, Extra = Using where; Using index. The query only needs lastname and firstname, both are stored in the index, so MySQL scans the index and never reads the table (covering index). A seek is impossible because lastname (the leading column) is not in the WHERE.
(d) 1 extra byte for the NULL flag: 203.`,
  explain:`<p>key_len tells how much of the index is used for the seek: 202 means only the first column, 404 both.</p>`,
  rubric:['1: 202','1: 404','2: type index and Using index','1: reason: all needed columns are in the index, table not read','1: 203'] },

{ id:'i13-keylen2', title:'key_len with several types', type:'calc', marks:4, level:'hard', minutes:6, lang:'text',
  prompt:`Index <code>idx(a, b, c)</code> on a table where <code>a INT NOT NULL</code>, <code>b VARCHAR(20) NOT NULL</code> (utf8mb4), <code>c DATE NULL</code> (DATE = 3 bytes). Give the key_len when the query uses: (a) only a, (b) a and b, (c) a, b and c.`,
  answer:`(a) INT = 4  -> key_len = 4
(b) VARCHAR(20) utf8mb4 = 20 x 4 + 2 = 82  -> 4 + 82 = 86
(c) DATE NULL = 3 + 1 = 4  -> 86 + 4 = 90`,
  explain:`<p>Add 2 bytes for a variable-length column and 1 byte for each nullable column.</p>`,
  rubric:['1: 4','1: 86 (82 for b)','2: 90 (4 for nullable DATE)'] },

{ id:'i14-primary', title:'Primary index of orderdetails', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<code>orderdetails</code> has <code>PRIMARY KEY (orderNumber, productCode)</code>. (a) What is the PRIMARY index in InnoDB? (b) For which of <code>WHERE orderNumber = ?</code> and <code>WHERE productCode = ?</code> is it useful? (c) What should be added and why? (d) Does UNIQUE create the index called PRIMARY?`,
  answer:`(a) The clustered index: the rows are stored in primary key order inside the leaves of the tree.
(b) Useful for orderNumber = ? (leading prefix); not for productCode = ?.
(c) An index on productCode, e.g. CREATE INDEX idx_prod ON orderdetails(productCode); needed for searches by product and for the foreign key to products (joins, FK checks).
(d) No, only the primary key creates PRIMARY; UNIQUE makes an ordinary (unique) index.`,
  explain:`<p>InnoDB creates the FK index automatically if none exists; being explicit avoids surprises.</p>`,
  rubric:['1: clustered index, rows in key order','1: prefix rule for the two searches','1: productCode index and reason','1: UNIQUE is not PRIMARY'] },

{ id:'i15-func', title:'Functions on columns', type:'debug', marks:6, level:'medium', minutes:8, lang:'mysql',
  prompt:`There is an index <code>idx_date(orderDate)</code> on <code>orders</code>. The query below ignores it (type = ALL).
<pre>SELECT * FROM orders
WHERE YEAR(orderDate) = 2004 AND MONTH(orderDate) = 3;</pre>
(a) Why? (b) Rewrite it so that idx_date is used. (c) Alternatively, give the statement for a functional index (MySQL 8.0.13+) that makes the original query indexable and state the two rules the query/index must follow.`,
  answer:`(a) The function hides the column: the index stores orderDate values, not YEAR(orderDate), so MySQL cannot seek and scans the table.
(b) SELECT * FROM orders
    WHERE orderDate >= '2004-03-01' AND orderDate < '2004-04-01';
(c) ALTER TABLE orders ADD INDEX idx_y_m ((YEAR(orderDate)), (MONTH(orderDate)));
    Rules: double parentheses (an expression, not a column); the query must use exactly the same expression; only deterministic functions (no NOW(), RAND()).`,
  explain:`<p>The range rewrite is usually the best solution: no extra index to maintain. Common wrong answer for (b): <code>orderDate LIKE '2004-03%'</code>, which converts the date to a string and is not a sargable date comparison.</p>`,
  rubric:['1: function hides the column','2: correct range, no function','2: functional index with double parentheses','1: same expression and deterministic rule'],
  pitfalls:['BETWEEN 2004-03-01 AND 2004-03-31 loses orders with a time part on the 31st for DATETIME columns.'] },

{ id:'i16-desc', title:'Descending index', type:'complete', marks:4, level:'medium', minutes:5, lang:'mysql',
  prompt:`Table <code>t(a INT, b INT)</code>. The query <code>SELECT * FROM t ORDER BY a ASC, b DESC;</code> must be served by an index without a sort. (a) Write the CREATE INDEX statement. (b) Would a plain index on (a, b) serve <code>ORDER BY a DESC, b DESC</code>? (c) Which MySQL version introduced real descending indexes? (d) Why is the mixed order the "real payoff"?`,
  answer:`(a) CREATE INDEX a_asc_b_desc ON t(a ASC, b DESC);
(b) Yes: an ascending index can be read backwards, which gives a DESC, b DESC.
(c) MySQL 8.0 (before, DESC was parsed and ignored).
(d) A single index can be scanned forward or backward only: it can give all-ascending or all-descending order, but never a mix. Only an index declared (a ASC, b DESC) matches the mixed order.`,
  explain:`<p>Reading backwards gives a DESC, b DESC; the mix a ASC, b DESC needs the index itself to store b descending.</p>`,
  rubric:['1: a ASC, b DESC in the index','1: backward scan','1: MySQL 8.0','1: mixed order explanation'] },

{ id:'i17-prefix-unique', title:'Unique and prefix indexes', type:'write', marks:4, level:'medium', minutes:5, lang:'mysql',
  prompt:`(a) Make <code>customers.phone</code> unique with an index named <code>uq_phone</code>. (b) <code>products.productDescription</code> is TEXT; build an index on its first 20 characters only. (c) Why can a prefix index not serve as a covering index? (d) Name one benefit of a prefix index.`,
  answer:`(a) CREATE UNIQUE INDEX uq_phone ON customers(phone);
(b) CREATE INDEX idx_desc20 ON products(productDescription(20));
(c) Only a part of the value is stored, so the full value must still be read from the table.
(d) Smaller index (less space, more keys per page, faster); required for BLOB/TEXT columns.`,
  explain:`<p>For (a) the alternative is <code>ALTER TABLE customers ADD UNIQUE uq_phone (phone);</code>. The index will fail to build if duplicates already exist.</p>`,
  rubric:['1: UNIQUE index','1: prefix length in parentheses','1: not covering','1: smaller index benefit'] },

{ id:'i18-ft-create', title:'Create a FULLTEXT index', type:'write', marks:4, level:'easy', minutes:5, lang:'mysql',
  prompt:`(a) Write the CREATE TABLE for <code>articles(id INT PRIMARY KEY, title VARCHAR(200), body TEXT)</code> with a FULLTEXT index <code>ft_article</code> on title and body (InnoDB). (b) Add a FULLTEXT index on <code>products.productName</code> to an existing table. (c) Which column types are allowed? (d) For a big table, when should the index be added?`,
  answer:`(a) CREATE TABLE articles (
  id INT PRIMARY KEY,
  title VARCHAR(200),
  body TEXT,
  FULLTEXT ft_article (title, body)
) ENGINE = InnoDB;
(b) ALTER TABLE products ADD FULLTEXT(productName);
(c) CHAR, VARCHAR and TEXT only.
(d) Load the data first, then add the index.`,
  explain:`<p>One FULLTEXT index may cover several columns; MATCH must later list exactly these columns.</p>`,
  rubric:['1: FULLTEXT inside CREATE TABLE','1: ALTER TABLE ... ADD FULLTEXT','1: CHAR, VARCHAR, TEXT','1: load first then index'] },

{ id:'i19-ft-natural', title:'Natural-language search with score', type:'write', marks:4, level:'medium', minutes:6, lang:'mysql',
  prompt:`<code>products</code> has <code>FULLTEXT(productLine)</code>. Write a query returning each productName with its relevance score for the search words <em>Classic Vintage</em>, only matching rows, best match first. Then answer: (b) which rows match in this default mode? (c) what does EXPLAIN show as type?`,
  answer:`SELECT productName,
       MATCH(productLine) AGAINST('Classic Vintage') AS score
FROM products
WHERE MATCH(productLine) AGAINST('Classic Vintage')
ORDER BY score DESC;
(b) Rows containing either word; rows with higher relevance come first.
(c) type = fulltext.`,
  explain:`<p>The comma in <code>'Classic,Vintage'</code> is not an operator: it gives the same result. Words shorter than 3 characters are not indexed.</p>`,
  rubric:['1: score column with MATCH ... AGAINST','1: same MATCH in WHERE','1: ORDER BY score DESC','1: either word / type fulltext'] },

{ id:'i20-ft-boolean', title:'Boolean mode operators', type:'trace', marks:6, level:'medium', minutes:8, lang:'text',
  prompt:`FULLTEXT(productName) exists on the sample table:
<pre>
id  productName
1   Peterbilt Truck Pickup
2   Ford Truck
3   Classic Pickup Model
4   Truck Trailer
5   Pickup Trucks Deluxe
</pre>
Give the ids returned by each query (assume a word is a whole token; "Trucks" is a different word from "Truck").
(a) AGAINST('+Truck -Pickup' IN BOOLEAN MODE)
(b) AGAINST('+Truck +Pickup' IN BOOLEAN MODE)
(c) AGAINST('Truck Pickup' IN BOOLEAN MODE)
(d) AGAINST('Truck*' IN BOOLEAN MODE)
(e) AGAINST('"Ford Truck"' IN BOOLEAN MODE)
(f) What is wrong with AGAINST('+Truck - Pickup' IN BOOLEAN MODE)?`,
  answer:`(a) ids 2, 4   (Truck required, Pickup excluded; row 1 has Pickup, row 5 has Trucks not Truck)
(b) id 1         (both words)
(c) ids 1, 2, 3, 4, 5   (either word is enough; row 1 has both words so it is ranked first)
(d) ids 1, 2, 4, 5   (Truck, Trucks: prefix wildcard)
(e) id 2         (exact phrase)
(f) A space after the operator: the operator must be glued to the word: -Pickup.`,
  explain:`<p>(c) No operator: either word is enough, more matches give a higher rank. Row 3 has Pickup, row 5 has Pickup (and Trucks which is not Truck), so all five rows match. The * wildcard works at the end of a word only.</p>`,
  rubric:['1: (a) 2, 4','1: (b) 1','1: (c) all five, row 1 first','1: (d) 1, 2, 4, 5','1: (e) 2','1: (f) space after operator'] },

{ id:'i21-ft-prac12', title:'Practical Work 12 on products', type:'write', marks:8, level:'hard', minutes:12, lang:'mysql',
  prompt:`(a) Add a FULLTEXT index <code>ft_name_desc</code> on <code>products(productName, productDescription)</code>. (b) Find products mentioning <em>classic</em> but not <em>motorcycle</em> (or motorcycles), best match first, showing the score. (c) What do EXPLAIN type and key show? (d) What happens with <code>MATCH(productDescription) AGAINST(...)</code> alone and why? (e) What happens when you search for a two-letter word and why?`,
  answer:`(a) ALTER TABLE products
    ADD FULLTEXT ft_name_desc (productName, productDescription);
(b) SELECT productName,
       MATCH(productName, productDescription)
         AGAINST('+classic -motorcycle*' IN BOOLEAN MODE) AS score
FROM products
WHERE MATCH(productName, productDescription)
        AGAINST('+classic -motorcycle*' IN BOOLEAN MODE)
ORDER BY score DESC;
(c) type = fulltext, key = ft_name_desc.
(d) Error: MATCH must list exactly the columns of one FULLTEXT index; there is none on productDescription alone.
(e) Nothing is found: words shorter than 3 characters are not indexed.`,
  explain:`<p>The * on motorcycle also excludes motorcycles. No space after + or -.</p>`,
  rubric:['1: ALTER TABLE ADD FULLTEXT with both columns','3: boolean query with + and - (and * ) in both SELECT and WHERE','1: ORDER BY score DESC','1: type fulltext, key ft_name_desc','1: (d) error and reason','1: (e) minimum word length 3'] },

{ id:'i22-ft-vs-like', title:'LIKE versus FULLTEXT', type:'short', marks:3, level:'medium', minutes:4, lang:'text',
  prompt:`Give three reasons why <code>LIKE '%wood%'</code> is the wrong tool for text search, and what a FULLTEXT index stores instead of whole values.`,
  answer:`1. The leading % forces a full table scan, always.
2. It matches substrings, not words ("Hollywood" matches).
3. No ranking, no boolean operators or phrases.
A B+-tree index stores whole values in order; a FULLTEXT index stores the individual words and the rows that contain them (an inverted index), with a relevance score per row.`,
  explain:`<p>For Chinese/Japanese/Korean text, where words have no delimiters, the ngram parser indexes overlapping n-character windows (FULLTEXT (body) WITH PARSER ngram).</p>`,
  rubric:['1: full scan because of leading %','1: substring not word, no ranking','1: FULLTEXT = index of words'] },

{ id:'i23-ngram', title:'ngram parser', type:'short', marks:2, level:'hard', minutes:3, lang:'mysql',
  prompt:`(a) Why does the default FULLTEXT parser fail for Chinese text? (b) Write the clause that declares the ngram parser on a column <code>body</code>. (c) List the tokens produced for the string <code>abcde</code> with ngram_token_size = 2.`,
  answer:`(a) It splits on spaces and punctuation; Chinese has no word delimiters.
(b) FULLTEXT (body) WITH PARSER ngram
(c) ab, bc, cd, de`,
  explain:`<p>ngram is available from MySQL 5.7.6.</p>`,
  rubric:['1: no word delimiters / (b) clause','1: tokens ab bc cd de'] }
]});
