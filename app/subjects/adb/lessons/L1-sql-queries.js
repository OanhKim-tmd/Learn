window.LESSONS.push({
  id: 'sql-queries',
  num: '1',
  deck: '1',
  slideCount: 48,
  title: 'Relational Databases & Advanced Queries',
  emoji: '🔎',
  color: 'mint',
  minutes: 60,
  summary: 'Review keys and joins, then level up with grouping, subqueries, CTEs, window functions and full-text search on the classicmodels database.',
  objectives: [
    'After this lesson you can explain primary, foreign and unique keys and read the classicmodels schema.',
    'After this lesson you can write SELECT queries knowing their logical evaluation order (FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT).',
    'After this lesson you can choose the right join (inner, left, self, cross) and the anti-join pattern.',
    'After this lesson you can group and aggregate with HAVING, and know how aggregates treat NULL.',
    'After this lesson you can use subqueries (scalar, derived, correlated), NOT EXISTS vs NOT IN, CTEs and recursive CTEs.',
    'After this lesson you can use window functions (ranking, LAG, running totals) and understand full-text search.'
  ],

  sections: [
    { title: 'Relational model and keys', emoji: '🔑', slides: [6, 7, 8, 9],
      body: `<p>A relational database stores data in <span class="term">relations</span> (tables). A table is <b>rows x columns</b>: each row is one thing (a customer), each column is one fact about it (the city). Tables are linked by <span class="term">keys</span> and queried with <b>SQL</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> a library. The book table has a unique "book number" on each book (primary key). The loan table says "book number 42 was borrowed by member 7": those numbers are <i>foreign keys</i> pointing to the book and member tables. No loan without a real book!</div>
<table class="tbl"><tr><th>Key</th><th>Meaning</th></tr>
<tr><td><span class="term">Primary key (PK)</span></td><td>identifies each row; at most one per table; never NULL; may use several columns, e.g. (orderNumber, productCode) in orderdetails</td></tr>
<tr><td><span class="term">Foreign key (FK)</span></td><td>points to a key in another table, e.g. orders.customerNumber references customers.customerNumber</td></tr>
<tr><td><span class="term">Unique (candidate) key</span></td><td>other columns that are also unique (declared UNIQUE)</td></tr></table>
<p><span class="term">Referential integrity</span> = the foreign key rule: you cannot have an order without a customer.</p>
<p><b>classicmodels</b> (8 tables): customers, products (scale-model cars), productlines (categories), orders, orderdetails (line items of each order), payments, employees (who reports to whom), offices. Arrows in the diagram: FK to referenced PK. Setup: <code>mysql -u root -p &lt; mysqlsampledatabase.sql</code>.</p>
<div class="tip">💡 The mini version in the code lab has the same table names and key columns, with about 200 rows.</div>` },

    { title: 'SQL: say what, not how', emoji: '🗣️', slides: [10, 11],
      body: `<p>SQL (say "S-Q-L" or "sequel") is <b>declarative</b>: you describe <i>what</i> result you want and the DBMS decides <i>how</i> to compute it. It is a standard (SQL:1986 up to SQL:2023) with dialects (MySQL, PostgreSQL, SQL Server, Oracle...).</p>
<table class="tbl"><tr><th>DDL</th><th>DML</th><th>DQL</th><th>DCL / TCL</th></tr>
<tr><td>CREATE, ALTER, DROP</td><td>INSERT, UPDATE, DELETE</td><td>SELECT</td><td>GRANT, COMMIT, ROLLBACK</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> at a restaurant you say "a bowl of pho, no onions". You never tell the cook how to chop.</div>
<h4>Written order is not evaluation order</h4>
<pre><code>SELECT select_list
FROM table_1
JOIN table_2 ON ...
WHERE row_filter
GROUP BY grouping_columns
HAVING group_filter
ORDER BY sort_columns
LIMIT n OFFSET m;</code></pre>
<p>Logical evaluation: <b>1 FROM / JOIN, 2 WHERE, 3 GROUP BY, 4 HAVING, 5 SELECT (and window functions), 6 DISTINCT, 7 ORDER BY, 8 LIMIT / OFFSET</b>.</p>
<div class="warn">⚠️ A SELECT alias is <b>not</b> usable in WHERE (SELECT runs later) but is usable in ORDER BY. (MySQL also lets you use an alias in GROUP BY / HAVING; standard SQL does not.)</div>
<div class="eli5"><b>🧸 ELI5:</b> you write a sentence starting with "I want the names", but the waiter first goes to the kitchen (FROM), picks the right plates (WHERE), groups them (GROUP BY), and only at the end writes the names (SELECT).</div>` },

    { title: 'Sorting and filtering', emoji: '🧹', slides: [12, 13, 14],
      body: `<p><b>ORDER BY</b> sorts: by several columns, or by an expression through its alias. Default is ASC; you choose per column.</p>
<pre><code>SELECT orderNumber, orderLineNumber,
       quantityOrdered * priceEach AS subtotal
FROM orderdetails
ORDER BY subtotal DESC;

ORDER BY country, creditLimit DESC   -- country ASC, then credit DESC</code></pre>
<p><b>WHERE</b> filters rows before grouping:</p>
<table class="tbl"><tr><th>Operator</th><th>Example</th></tr>
<tr><td>AND / OR</td><td>WHERE jobTitle = 'Sales Rep' AND officeCode = 1</td></tr>
<tr><td>IN</td><td>WHERE officeCode IN (1, 2, 3)</td></tr>
<tr><td>LIKE</td><td>WHERE lastName LIKE '%son' (% = any string, _ = one character)</td></tr>
<tr><td>IS NULL</td><td>WHERE reportsTo IS NULL</td></tr>
<tr><td>BETWEEN</td><td>WHERE creditLimit BETWEEN 50000 AND 100000 (both ends included)</td></tr>
<tr><td>NOT</td><td>WHERE country NOT IN ('USA', 'France')</td></tr></table>
<div class="warn">⚠️ <b>Never write = NULL.</b> NULL means "unknown", so <code>x = NULL</code> is never true. Use <code>IS NULL</code> / <code>IS NOT NULL</code>.</div>
<div class="eli5"><b>🧸 ELI5:</b> "Is the unknown number equal to the other unknown number?" Nobody knows, so the answer is "unknown", not "yes".</div>
<p><b>Practical Work 2:</b> France customers (highest credit first); Motorcycles with buyPrice 50 to 100; orders not shipped yet (shippedDate IS NULL).</p>` },

    { title: 'Joins', emoji: '🤝', slides: [16, 17, 18, 19, 20],
      body: `<p>A <span class="term">join</span> glues rows of two tables together where a condition holds (usually FK = PK).</p>
<table class="tbl"><tr><th>Join</th><th>Returns</th></tr>
<tr><td>INNER JOIN</td><td>only matching pairs</td></tr>
<tr><td>LEFT JOIN</td><td>every left row; right side NULL if no match</td></tr>
<tr><td>RIGHT JOIN</td><td>every right row</td></tr>
<tr><td>LEFT JOIN ... WHERE B.key IS NULL</td><td>left rows with <b>no</b> match (anti-join)</td></tr>
<tr><td>FULL OUTER</td><td>MySQL has none: <code>LEFT ... UNION RIGHT ...</code></td></tr>
<tr><td>CROSS JOIN</td><td>all pairs, no condition</td></tr>
<tr><td>SELF JOIN</td><td>a table with itself</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> a school dance. INNER = only kids who found a partner. LEFT = every girl comes in, even if her partner column stays empty. Anti-join = the girls with no partner.</div>
<div class="example"><b>INNER vs LEFT (lecturer's toy example)</b> Product(Gizmo/gadget, Camera/Photo, OneClick/Photo), Purchase(Gizmo-Wiz, Camera-Ritz, Camera-Wiz). INNER gives 3 rows; LEFT also gives <code>OneClick, Photo, NULL</code> because OneClick was never bought.</div>
<h4>Self join (hierarchy)</h4>
<pre><code>SELECT CONCAT(m.lastName, ', ', m.firstName) AS manager,
       CONCAT(e.lastName, ', ', e.firstName) AS directReport
FROM employees e
INNER JOIN employees m ON m.employeeNumber = e.reportsTo
ORDER BY manager;</code></pre>
<p>Aliases <code>e</code> and <code>m</code> are mandatory (same table twice). <code>reportsTo</code> holds the manager's employeeNumber. Use LEFT JOIN to keep the top boss, who reports to nobody.</p>
<h4>CROSS JOIN and chains</h4>
<pre><code>-- every (product line, year): a report grid
SELECT pl.productLine, y.yr
FROM productlines pl
CROSS JOIN (SELECT DISTINCT YEAR(orderDate) AS yr FROM orders) y;

-- chain: follow the foreign keys
SELECT o.orderNumber, c.customerName, p.productName,
       d.quantityOrdered * d.priceEach AS lineTotal
FROM orders o
JOIN customers c ON c.customerNumber = o.customerNumber
JOIN orderdetails d ON d.orderNumber = o.orderNumber
JOIN products p ON p.productCode = d.productCode;</code></pre>
<div class="warn">⚠️ Differences: SQLite has no <code>YEAR()</code> (use <code>substr(orderDate,1,4)</code> or <code>strftime('%Y', orderDate)</code>) and no <code>CONCAT()</code> in older versions (use <code>||</code>).</div>
<p><b>Practical Work 3:</b> customers with no orders (LEFT JOIN ... IS NULL); employee + office city; employee + manager name keeping the top one; lines of order 10100.</p>` },

    { title: 'GROUP BY, aggregates, HAVING, ROLLUP', emoji: '🧮', slides: [22, 23, 24, 25, 26],
      body: `<p><span class="term">GROUP BY</span> turns many rows into one summary row per group. With rows (A,10), (A,20), (B,40), (C,20), (C,50): <code>SELECT Name, SUM(Value) FROM sample_table GROUP BY Name</code> gives A 30, B 40, C 70.</p>
<div class="eli5"><b>🧸 ELI5:</b> put coins in piles by colour (GROUP BY), then count each pile (aggregate).</div>
<div class="warn">⚠️ <b>ONLY_FULL_GROUP_BY</b> (MySQL default since 5.7): every non-aggregated column in SELECT must appear in GROUP BY. (SQLite is lax and silently picks a random row: do not rely on it!)</div>
<h4>Aggregate functions skip NULL</h4>
<table class="tbl"><tr><th>Function</th><th>Returns</th></tr>
<tr><td>COUNT(*)</td><td>number of rows, NULLs included</td></tr>
<tr><td>COUNT(col)</td><td>number of non-NULL values</td></tr>
<tr><td>COUNT(DISTINCT col)</td><td>distinct non-NULL values</td></tr>
<tr><td>SUM / AVG / MAX / MIN</td><td>over non-NULL values</td></tr>
<tr><td>GROUP_CONCAT()</td><td>group's values as one string</td></tr>
<tr><td>STDDEV_POP / STDDEV_SAMP</td><td>population / sample standard deviation</td></tr>
<tr><td>JSON_ARRAYAGG()</td><td>group's values as JSON array (MySQL 5.7.22+)</td></tr></table>
<h4>WHERE vs HAVING</h4>
<p>WHERE filters <b>rows before</b> grouping (no aggregates); HAVING filters <b>groups after</b> grouping (aggregates allowed).</p>
<pre><code>-- Shipped orders with more than 10 order lines
SELECT o.orderNumber, COUNT(*) AS nbLines
FROM orders o
JOIN orderdetails d ON d.orderNumber = o.orderNumber
WHERE o.status = 'Shipped'      -- row filter
GROUP BY o.orderNumber
HAVING COUNT(*) &gt; 10           -- group filter
ORDER BY nbLines DESC;</code></pre>
<div class="tip">💡 Filter early with WHERE: fewer rows to group.</div>
<h4>WITH ROLLUP (MySQL)</h4>
<p><code>GROUP BY productLine, orderYear WITH ROLLUP</code> adds subtotal rows per productLine (orderYear = NULL) and a grand total row (both NULL). <code>GROUPING(col) = 1</code> tells a rolled-up NULL from a real NULL (MySQL 8.0+). Example from the slide: Classic Cars 2003 5571.80, 2004 8124.98, 2005 5971.35, subtotal 19668.13.</p>
<div class="warn">⚠️ SQLite has no ROLLUP: emulate with UNION ALL of several GROUP BY queries.</div>
<h4>Date and time functions (MySQL)</h4>
<p>CURDATE(), NOW(); YEAR, MONTH, DAY; DATEDIFF(d1,d2) days between; DATE_ADD / DATE_SUB with INTERVAL; DATE_FORMAT(d, fmt); DAYNAME, DAYOFWEEK; EXTRACT(unit FROM d); LAST_DAY(d).</p>
<pre><code>SELECT orderNumber, DATEDIFF(shippedDate, requiredDate) AS daysLate
FROM orders WHERE shippedDate &gt; requiredDate;
SELECT DATE_ADD(CURDATE(), INTERVAL 30 DAY) AS due;</code></pre>
<div class="warn">⚠️ SQLite: <code>julianday(a) - julianday(b)</code> for DATEDIFF; <code>date('now','+30 day')</code> for DATE_ADD; <code>strftime('%Y-%m', d)</code> for DATE_FORMAT.</div>` },

    { title: 'Subqueries', emoji: '🪆', slides: [27, 28, 29, 30, 31],
      body: `<p>A <span class="term">subquery</span> is a query inside a query (inside SELECT, INSERT, UPDATE or DELETE). It can sit in WHERE / HAVING, in FROM (derived table) or in SELECT (scalar).</p>
<pre><code>SELECT customerNumber, checkNumber, amount
FROM payments
WHERE amount = (SELECT MAX(amount) FROM payments);</code></pre>
<p>The <b>inner</b> query runs first and feeds the <b>outer</b> query: the customer(s) who made the largest payment.</p>
<div class="eli5"><b>🧸 ELI5:</b> "Find the tallest kid's name": first ask "how tall is the tallest?", then "who is that tall?".</div>
<h4>Derived table: subquery in FROM</h4>
<p>It acts as a virtual table and <b>must have an alias</b>.</p>
<pre><code>SELECT AVG(nbLines) FROM (
  SELECT orderNumber, COUNT(*) AS nbLines
  FROM orderdetails GROUP BY orderNumber) t;</code></pre>
<h4>Correlated subquery</h4>
<p>Uses a column of the outer query, so it is logically re-run <b>for each outer row</b>.</p>
<pre><code>SELECT productName, buyPrice
FROM products p1
WHERE buyPrice &gt; (SELECT AVG(buyPrice) FROM products
                  WHERE productLine = p1.productLine);</code></pre>
<p>Products above the average buy price of their <i>own</i> line.</p>
<h4>No match: prefer NOT EXISTS to NOT IN</h4>
<pre><code>-- both: customers who have not placed any order
WHERE customerNumber NOT IN (SELECT DISTINCT customerNumber FROM orders)
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customerNumber = c.customerNumber)</code></pre>
<div class="warn">⚠️ If the subquery returns a NULL, <code>NOT IN</code> returns <b>no row at all</b> (x NOT IN (1, NULL) is never true). NOT EXISTS has no such trap.</div>
<div class="eli5"><b>🧸 ELI5:</b> "Is 5 different from 1 and from I-don't-know?" Maybe the unknown is 5, so we cannot say yes.</div>
<p><b>Practical Work 4:</b> top 10 customers by total order value; orders with total above 60,000 (HAVING); monthly sales with DATE_FORMAT(orderDate,'%Y-%m'); customers whose creditLimit is above their country's average (correlated).</p>` },

    { title: 'CTEs and recursive CTEs', emoji: '🧩', slides: [32, 33, 34],
      body: `<p>A <span class="term">Common Table Expression</span> (CTE, <code>WITH</code>, MySQL 8.0+) is a named temporary result for <b>one statement</b>. It reads better than nested derived tables and can be referenced several times.</p>
<pre><code>WITH customer_sales AS (
  SELECT o.customerNumber,
         SUM(d.quantityOrdered * d.priceEach) AS sales
  FROM orders o
  JOIN orderdetails d ON d.orderNumber = o.orderNumber
  GROUP BY o.customerNumber
)
SELECT c.customerName, cs.sales
FROM customer_sales cs
JOIN customers c ON c.customerNumber = cs.customerNumber
WHERE cs.sales &gt; (SELECT AVG(sales) FROM customer_sales)
ORDER BY cs.sales DESC;</code></pre>
<p>Clause by clause: the CTE computes sales per customer once; the main query joins names, keeps customers above the <i>average of the CTE</i> (the CTE is used twice), sorts descending.</p>
<div class="eli5"><b>🧸 ELI5:</b> a CTE is a sticky note: "sales per customer = ...". You can point at the sticky note as often as you like instead of rewriting it.</div>
<h4>Recursive CTE: walk a hierarchy</h4>
<p>A self join gives <b>one</b> level; a recursive CTE gives the <b>whole tree</b>.</p>
<pre><code>WITH RECURSIVE org AS (
  -- anchor: the top manager
  SELECT employeeNumber, lastName, reportsTo, 1 AS lvl
  FROM employees WHERE reportsTo IS NULL
  UNION ALL
  -- recursive step: direct reports
  SELECT e.employeeNumber, e.lastName, e.reportsTo, o.lvl + 1
  FROM employees e
  JOIN org o ON e.reportsTo = o.employeeNumber
)
SELECT * FROM org ORDER BY lvl;</code></pre>
<p>Start with the <b>anchor</b> (level 1). Repeatedly apply the <b>recursive step</b> to the rows found last time. <b>Stops when the step returns no row.</b> The slide's tree has 1 node at level 1, 2 at level 2, 3 at level 3.</p>
<div class="eli5"><b>🧸 ELI5:</b> a family tree: start with grandma, then add her children, then their children, until nobody new appears.</div>` },

    { title: 'Window functions', emoji: '🪟', slides: [35, 36, 37, 38],
      body: `<p>A <span class="term">window function</span> computes an aggregate over a window of rows <b>without removing rows</b> (MySQL 8.0+). GROUP BY: n rows to 1 row per group. OVER (PARTITION BY ...): n rows to n rows, each with its group's value.</p>
<div class="formula">function(expr) OVER ( [PARTITION BY cols] [ORDER BY cols] [frame] )</div>
<div class="eli5"><b>🧸 ELI5:</b> after an exam, GROUP BY gives one average per class on a new sheet. A window function writes the class average next to <i>every</i> student's name.</div>
<pre><code>SELECT fiscal_year, sales_employee, sale,
       SUM(sale) OVER (PARTITION BY fiscal_year) AS total_sales
FROM sales;</code></pre>
<p>On the slide: 2016 rows (Alice 150, Bob 100, John 200) all show 450; 2017 rows show 400; 2018 rows show 650. One colour = one partition; every row is kept.</p>
<h4>Ranking and offset functions</h4>
<pre><code>SELECT fiscal_year, sales_employee, sale,
       RANK() OVER w AS rnk,
       ROW_NUMBER() OVER w AS rn,
       LAG(sale) OVER (PARTITION BY sales_employee
                       ORDER BY fiscal_year) AS prev_year_sale
FROM sales
WINDOW w AS (PARTITION BY fiscal_year ORDER BY sale DESC);</code></pre>
<table class="tbl"><tr><th>Function</th><th>Meaning</th></tr>
<tr><td>ROW_NUMBER()</td><td>1, 2, 3 ... inside the partition</td></tr>
<tr><td>RANK() / DENSE_RANK()</td><td>ties: with gaps (1,1,3) / without gaps (1,1,2)</td></tr>
<tr><td>NTILE(n)</td><td>n buckets (quartiles, deciles)</td></tr>
<tr><td>LAG() / LEAD()</td><td>previous / next row's value (year over year)</td></tr>
<tr><td>FIRST_VALUE() / LAST_VALUE()</td><td>first / last value of the frame</td></tr></table>
<h4>Running totals: the frame</h4>
<pre><code>SELECT customerNumber, paymentDate, amount,
       SUM(amount) OVER (
         PARTITION BY customerNumber
         ORDER BY paymentDate
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS running_total
FROM payments;</code></pre>
<p>The <span class="term">frame</span> is the part of the partition used for the current row. <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> gives a 3-row moving average. Customer 100 in the mini DB: 40011.74, then 70469.33, then 102052.07.</p>
<div class="warn">⚠️ Window functions run at the SELECT step, so they cannot be used in WHERE. Wrap in a CTE, then filter (e.g. top 3 per group: <code>WHERE rnk &lt;= 3</code>). SQLite 3.25+ supports all of this.</div>` },

    { title: 'Full-text search', emoji: '📚', slides: [39, 40],
      body: `<p><code>LIKE '%word%'</code> is limited: it scans the whole table (no index can help a leading %), it is hard to combine terms ("car but not classic") and gives no relevance ranking.</p>
<p>A <span class="term">full-text index</span> is an <b>inverted index</b>: word to rows, like the index at the back of a book. Results are ranked by relevance.</p>
<div class="eli5"><b>🧸 ELI5:</b> to find the word "dragon" in a big book you do not read every page: you open the index at the back and jump to the pages listed.</div>
<pre><code>CREATE FULLTEXT INDEX ft_name ON products(productName);

-- natural language mode (default): sorted by relevance
SELECT productName, productLine,
       MATCH(productName) AGAINST('1932 Ford') AS score
FROM products
WHERE MATCH(productName) AGAINST('1932 Ford');

-- boolean mode: + must contain, - must not contain, * prefix
SELECT productName FROM products
WHERE MATCH(productName)
      AGAINST('+Ford -Truck' IN BOOLEAN MODE);</code></pre>
<p>Ignored: stop-words and words shorter than <code>innodb_ft_min_token_size</code> (default 3).</p>
<div class="warn">⚠️ SQLite has no FULLTEXT / MATCH ... AGAINST. The equivalent is <b>FTS5</b>: <code>CREATE VIRTUAL TABLE ft USING fts5(productName);</code> then <code>WHERE ft MATCH 'Car NOT Vintage'</code> (operators AND, OR, NOT, prefix <code>Ca*</code>) and <code>ORDER BY rank</code>.</div>
<p><b>Practical Work 5</b> (CTEs and window functions): segment customers Platinum (&gt; 100K) / Gold (10K-100K) / Silver (&lt; 10K); amount each owes (ordered - paid); remaining credit (creditLimit - owed); top 3 best-selling products per productLine. Hint: sum orderdetails and payments in <b>separate CTEs</b>, otherwise joining them pairs every line with every payment (fan-out) and sums are inflated.</p>` },

    { title: 'Summary of the lecture', emoji: '🏁', slides: [41, 42, 43],
      body: `<ol><li>Tables linked by primary / foreign keys.</li>
<li>SELECT is evaluated in a logical order, not the written one.</li>
<li>Joins: inner, left / right, cross, self.</li>
<li>GROUP BY + aggregates; HAVING filters groups; ROLLUP adds subtotals.</li>
<li>Subqueries and CTEs (including recursive) structure complex queries.</li>
<li>Window functions: per-row analytics, no row removed.</li>
<li>Full-text indexes: relevance-ranked text search.</li></ol>
<div class="eli5"><b>🧸 ELI5:</b> SQL is Lego. Each piece (join, group, subquery, window) is simple; the fun is in stacking them.</div>
<p>Next lecture: views, stored procedures, functions and triggers.</p>` }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'Advanced Databases. Relational Databases & Advanced Queries. HUYNH Vinh Nam, ICTLab, USTH, Hanoi 2026-2027. Lecture 01.', explain: 'Start of lecture 1: a SQL review that climbs to advanced features.' },
    { slides: [2, 3], title: 'Syllabus and labwork (repeated from L00)', says: 'The 7-class syllabus table and the 4-lab table.', visual: 'Two tables identical to the intro lecture: syllabus (classes 1-7) and labs (1-4).', explain: 'Same course overview as lecture 0. This lecture is class 1, feeding Lab 01 (queries on Sakila).' },
    { slides: [4, 5], title: 'Table of contents', says: '1 Relational Model & Basic SQL Queries; 2 Joining Tables; 3 Grouping, Aggregation & Subqueries; 4 Beyond the Basics: CTEs, Window Functions & Full-Text Search.', explain: 'Four parts: basics, joins, grouping and subqueries, then the advanced features.' },
    { slides: [6], title: 'Relational databases: tables linked by keys', says: 'Data in relations (tables). Table = rows x columns. Tables linked by keys. Queried with SQL.',
      visual: 'Bullet list on the left; on the right a small diagram of four tables: orderdetails (orderNumber FK, productCode FK, quantityOrdered, priceEach, orderLineNumber), orders (orderNumber, orderDate, requiredDate, shippedDate, status, comments, customerNumber FK), products (productCode, productName, ..., buyPrice, MSRP), customers (customerNumber, customerName, ..., salesRepEmployeeNumber, creditLimit). Arrows from the FK columns to the referenced primary keys.',
      explain: 'orderdetails sits in the middle: it points to the order it belongs to and to the product ordered. orders points to the customer. Follow the arrows to join tables.' },
    { slides: [7], title: 'Keys: primary, foreign, unique', says: 'Primary key (PK): identifies each row; at most one per table, never NULL; one or several columns: (orderNumber, productCode). Foreign key (FK): points to a key of another table: orders.customerNumber -> customers.customerNumber. Referential integrity: no order without a customer. Unique (candidate) key: other unique columns, UNIQUE.', explain: 'PK = ID card of the row. FK = a reference to someone else ID card. UNIQUE = other columns that cannot repeat (e.g. an email).', tip: 'A composite PK like (orderNumber, productCode) means: the same product can appear only once per order.' },
    { slides: [8], title: 'Sample database: classicmodels', says: 'Source: mysqltutorial.org. Arrows: FK to referenced PK. Tables: productlines, products, orderdetails, orders, customers, payments, employees, offices with all their columns.',
      visual: 'Entity diagram of 8 blue-headed boxes. Left: productlines (productLine, textDescription, htmlDescription, image) above products (productCode, productName, productLine, productScale, productVendor, productDescription, quantityInStock, buyPrice, MSRP). Middle: orderdetails over orders (orderNumber, orderDate, requiredDate, shippedDate, status, comments, customerNumber). Right-middle: customers (customerNumber, customerName, contact names, phone, address columns, salesRepEmployeeNumber, creditLimit) with payments (customerNumber, checkNumber, paymentDate, amount) below. Far right: employees (employeeNumber, lastName, firstName, extension, email, officeCode, reportsTo, jobTitle) and offices (officeCode, city, phone, address, country, territory). Arrows connect FK to PK; employees has a self arrow (reportsTo).',
      explain: 'Memorise the chain customers - orders - orderdetails - products - productlines, plus payments on customers and employees - offices. The employees self-reference (reportsTo) builds the company hierarchy.' },
    { slides: [9], title: 'classicmodels: 8 tables', says: 'customers: customers; products: scale model cars; productlines: product line categories; orders: sales orders placed by customers; orderdetails: line items of each order; payments: payments made by customers; employees: employees, who reports to whom; offices: sales offices. Setup: mysql -u root -p < mysqlsampledatabase.sql',
      visual: 'A two-column table: Table / Content.', explain: 'One-line meaning of each table. The load command is the same pattern as the sakila setup.' },
    { slides: [10], title: 'SQL: say what, not how', says: 'Pronounced S-Q-L or sequel. Declarative: you say what, the DBMS decides how. Standard: SQL:1986 to SQL:2023. Dialects: MySQL, PostgreSQL, SQL Server, Oracle. Families: DDL (CREATE, ALTER, DROP), DML (INSERT, UPDATE, DELETE), DQL (SELECT), DCL/TCL (GRANT, COMMIT, ROLLBACK).',
      visual: 'Four coloured boxes labelled DDL, DML, DQL, DCL/TCL with their commands.', explain: 'DDL defines structure, DML changes data, DQL reads data, DCL/TCL controls access and transactions. The optimizer picks the execution plan; you only describe the result.' },
    { slides: [11], title: 'SELECT: written order is not evaluation order', says: 'Written: SELECT, FROM, JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT n OFFSET m. Logical evaluation: 1 FROM / JOIN, 2 WHERE, 3 GROUP BY, 4 HAVING, 5 SELECT (+ window fn.), 6 DISTINCT, 7 ORDER BY, 8 LIMIT / OFFSET. A SELECT alias: not usable in WHERE, usable in ORDER BY.',
      visual: 'Left: code block with the 8 clauses in written order with line numbers. Right: numbered list of the logical order. A warning note below.', explain: 'This explains many errors: WHERE cannot see aliases or aggregates, because SELECT and GROUP BY have not happened yet. ORDER BY comes after SELECT, so aliases work there.', tip: 'Exam favourite: why does WHERE total > 100 fail when total is an alias?' },
    { slides: [12], title: 'Sorting rows: ORDER BY', says: 'Several columns: ORDER BY contactLastName, contactFirstName. An expression, by its alias: quantityOrdered * priceEach AS subtotal ... ORDER BY subtotal DESC. Default ASC; per column: ORDER BY country, creditLimit DESC.', explain: 'Sort by several keys: ties on the first key are broken by the second. DESC applies only to the column right before it.' },
    { slides: [13], title: 'Filtering rows: WHERE', says: 'AND/OR example on employees (Sales Rep in office 1). IN (1,2,3); LIKE \'%son\' (% any string, _ one char); IS NULL; BETWEEN 50000 AND 100000; NOT IN (\'USA\',\'France\'). Watch out: never = NULL, it is always unknown. Use IS NULL.',
      visual: 'A code block and a table listing operators and examples; a red "Watch out" box.', explain: 'BETWEEN includes both ends. LIKE patterns: % for any length, _ for exactly one character.' },
    { slides: [14], title: 'Practical Work 2: explore classicmodels', says: 'Load the script; USE classicmodels; SHOW TABLES; DESCRIBE orderdetails: which columns form the key? Customers in France, highest creditLimit first. Products of line Motorcycles with buyPrice from 50 to 100. Orders not shipped yet (shippedDate). 15 mins.', explain: 'First hands-on block. Solutions are in the appendix (slide 44). Try the code exercises of this app for the same tasks.' },
    { slides: [15, 16], title: 'Joining tables: join types in MySQL', says: 'Section divider. Join types: INNER JOIN, LEFT JOIN, RIGHT JOIN, LEFT JOIN ... WHERE B.key IS NULL, FULL OUTER (LEFT UNION RIGHT), plus CROSS JOIN (all pairs) and SELF JOIN (a table with itself).',
      visual: 'Venn diagrams with two circles A and B: INNER = overlap shaded; LEFT = whole A shaded; RIGHT = whole B shaded; "LEFT JOIN ... WHERE B.key IS NULL" = A without the overlap shaded; FULL OUTER = both circles fully shaded (labelled LEFT UNION RIGHT).',
      explain: 'Read the shaded area as the rows you get. The anti-join (A minus overlap) finds rows with no partner. MySQL has no FULL OUTER JOIN, so you union a left and a right join.' },
    { slides: [17], title: 'INNER JOIN vs. LEFT JOIN', says: 'Product(name, category): Gizmo gadget, Camera Photo, OneClick Photo. Purchase(prodName, store): Gizmo Wiz, Camera Ritz, Camera Wiz. INNER: matching pairs only. LEFT: every left row. Both queries: SELECT p.name, p.category, u.store FROM Product p [INNER|LEFT] JOIN Purchase u ON p.name = u.prodName;',
      visual: 'Two small input tables on the left, then two result tables. INNER result: Gizmo gadget Wiz; Camera Photo Ritz; Camera Photo Wiz. LEFT result: the same 3 rows plus OneClick Photo NULL.',
      explain: 'OneClick has no purchase, so INNER drops it while LEFT keeps it with NULL in store.' },
    { slides: [18], title: 'SELF JOIN', says: 'A table joined with itself, for hierarchies and row-to-row comparisons. Inner or left join extension. Aliases are mandatory: e, m. reportsTo = the manager\'s employeeNumber. Query lists manager and directReport using CONCAT, INNER JOIN employees m ON m.employeeNumber = e.reportsTo, ORDER BY manager.',
      visual: 'A small employees box (employeeNumber, lastName, firstName, email, officeCode, reportsTo, jobTitle) and the SQL code.', explain: 'Imagine two copies of employees: e is the employee copy, m is the manager copy; match e.reportsTo with m.employeeNumber. INNER JOIN drops the president (reportsTo is NULL).' },
    { slides: [19], title: 'CROSS JOIN and chains of joins', says: 'CROSS JOIN: every row of A with every row of B, no condition. Example: all (product line, year) combinations for a report grid, using a derived table of distinct years. Chains of joins follow the foreign keys: orders - customers - orderdetails - products with lineTotal = quantityOrdered * priceEach.', explain: 'CROSS JOIN gives rows = |A| x |B|. Useful to build a complete grid so that missing combinations can still show as 0. A chain of joins just keeps adding one table per foreign key.' },
    { slides: [20], title: 'Practical Work 3: joins', says: 'Customers with no order; each employee with the city of their office; each employee with their manager\'s name, keeping the one with no manager; lines of order 10100 (productName, quantityOrdered, priceEach). Hint: LEFT JOIN ... IS NULL; employees twice. 15 mins.', explain: 'Four tasks: anti-join, simple join, self LEFT JOIN, chain join. Solutions at slide 45.' },
    { slides: [21, 22], title: 'GROUP BY: one summary row per group', says: 'Rows (A,10),(A,20),(B,40),(C,20),(C,50) with SELECT Name, SUM(Value) FROM sample_table GROUP BY Name give A 30, B 40, C 70. Groups rows by values of columns or expressions; usually with aggregates SUM, AVG, COUNT, MAX, MIN. ONLY_FULL_GROUP_BY (default since MySQL 5.7): every non-aggregated SELECT column must be in GROUP BY.',
      visual: 'An orange input table (Name, Value) with 5 rows, an arrow through a box containing the SQL with a sigma sign, and a green output table with 3 rows (A 30, B 40, C 70). Colour bands show which rows fall in which group.', explain: 'Rows with equal Name form a group, each group is collapsed into one row. Any other column would be ambiguous (which of A\'s two values?), so MySQL refuses it.' },
    { slides: [23], title: 'Aggregate functions skip NULL', says: 'AVG: average of non-NULL values. COUNT(*): number of rows including NULLs. COUNT(col): non-NULL values. COUNT(DISTINCT col): distinct non-NULL values. SUM; MAX/MIN: non-NULL. GROUP_CONCAT(): values as one string. STDDEV_POP / STDDEV_SAMP. JSON_ARRAYAGG(): JSON array (MySQL 5.7.22+).', visual: 'A two-column table: function, what it returns.', explain: 'Only COUNT(*) counts NULL rows. Example: Norway has 2 customers but only 1 sales rep, so COUNT(*) = 2 and COUNT(salesRepEmployeeNumber) = 1.', tip: 'AVG ignores NULLs: avg of (10, NULL, 20) is 15, not 10.' },
    { slides: [24], title: 'WHERE filters rows, HAVING filters groups', says: 'WHERE: rows, before grouping, no aggregates. HAVING: groups, after grouping, aggregates allowed. Example: shipped orders with more than 10 order lines (WHERE status = Shipped, GROUP BY orderNumber, HAVING COUNT(*) > 10, ORDER BY nbLines DESC). Filter early (WHERE): fewer rows to group.', explain: 'Two filters, two moments: WHERE trims the ingredients before cooking; HAVING judges the dishes after.' },
    { slides: [25], title: 'WITH ROLLUP: subtotals and grand total', says: 'Adds subtotal and grand total rows. Rolled-up columns show NULL; GROUPING(col) = 1 on them (MySQL 8.0). GROUP BY productLine, orderYear WITH ROLLUP over a sales table.',
      visual: 'Code on the left; result table on the right: Classic Cars 2003 5571.80, 2004 8124.98, 2005 5971.35, Classic Cars NULL 19668.13; Motorcycles 2003 2440.50, 2004 2598.77, 2005 4004.88, Motorcycles NULL 9044.15; ... NULL NULL grand total.', explain: 'The NULL year row is the sum of the line (5571.80 + 8124.98 + 5971.35 = 19668.13). The last row with two NULLs is the total of everything.' },
    { slides: [26], title: 'Date and time functions', says: 'CURDATE(), NOW(); YEAR, MONTH, DAY; DATEDIFF(d1,d2); DAYNAME, DAYOFWEEK; DATE_ADD, DATE_SUB; EXTRACT(unit FROM d); DATE_FORMAT(d, fmt); LAST_DAY(d). Orders shipped late: DATEDIFF(shippedDate, requiredDate) WHERE shippedDate > requiredDate. Due date in 30 days: DATE_ADD(CURDATE(), INTERVAL 30 DAY).', explain: 'DATEDIFF returns a number of days (positive when d1 is later). Intervals let you add days, months, years.' },
    { slides: [27], title: 'Subqueries: a query inside a query', says: 'Nested in SELECT, INSERT, UPDATE or DELETE. Places: WHERE / HAVING, FROM (derived table), SELECT (scalar). Inner query runs first, feeds the outer query. Example: the customer(s) who made the largest payment: WHERE amount = (SELECT MAX(amount) FROM payments).', visual: 'The code with the inner SELECT highlighted in a box labelled "inner query" and the whole statement labelled "outer query".', explain: 'Here the inner query returns a single number (the max amount), then the outer one finds rows with that amount. Ties give several customers.' },
    { slides: [28], title: 'Derived table: a subquery in FROM', says: 'A SELECT in FROM = a virtual table. It must have an alias. Example: average number of lines per order: SELECT AVG(nbLines) FROM (SELECT orderNumber, COUNT(*) AS nbLines FROM orderdetails GROUP BY orderNumber) t;', explain: 'You cannot write AVG(COUNT(*)) directly, so count lines per order first (inner), then average those counts (outer). The alias t is mandatory in MySQL.' },
    { slides: [29], title: 'Correlated subquery', says: 'Uses a column of the outer query; logically re-evaluated for each outer row. Products above the average buy price of their own line: WHERE buyPrice > (SELECT AVG(buyPrice) FROM products WHERE productLine = p1.productLine).', explain: 'For every product p1, the inner query computes the average of that product\'s own line. Planes are compared with planes, ships with ships.' },
    { slides: [30], title: 'No match: prefer NOT EXISTS to NOT IN', says: 'Both queries find customers who have not placed any order: NOT IN (SELECT DISTINCT customerNumber FROM orders) versus NOT EXISTS (SELECT 1 FROM orders o WHERE o.customerNumber = c.customerNumber). Watch out: a NULL in the subquery makes NOT IN return no row at all.', visual: 'Two code panels side by side and a red warning box.', explain: 'With NOT IN, one NULL in the list makes every comparison "unknown", so the result is empty. NOT EXISTS only asks "is there a matching row?" and is safe.', tip: 'Rule of thumb: for "has no ...", use NOT EXISTS or LEFT JOIN ... IS NULL.' },
    { slides: [31], title: 'Practical Work 4: grouping & subqueries', says: 'Top 10 customers by total order value (quantityOrdered * priceEach); orders whose total value is greater than 60,000; monthly sales with DATE_FORMAT(orderDate, \'%Y-%m\'); customers whose creditLimit is above the average of their country. Hint: orders JOIN orderdetails; HAVING for step 2. 20 mins.', explain: 'Task 1: join + SUM + ORDER BY + LIMIT 10. Task 2: GROUP BY order + HAVING. Task 3: group by a formatted date. Task 4: correlated subquery. Solutions at slide 46.' },
    { slides: [32, 33], title: 'Common Table Expression: WITH', says: 'A named temporary result for one statement (MySQL 8.0+). Easier to read than nested derived tables. Can be referenced several times. Example customer_sales CTE: sum of quantityOrdered * priceEach per customer; then customers whose sales exceed AVG(sales) of the CTE, ordered by sales DESC.', visual: 'A 12-line code block: the WITH part, then the main SELECT joining customer_sales to customers.', explain: 'The CTE is used twice (once in the join, once to compute the average), without repeating the aggregation.' },
    { slides: [34], title: 'Recursive CTE: walking a hierarchy', says: 'Self join: one level. Recursive CTE: the whole tree. Stops when the step returns no row. WITH RECURSIVE org AS (anchor: top manager, reportsTo IS NULL, 1 AS lvl; UNION ALL; recursive step: direct reports with o.lvl + 1) SELECT * FROM org ORDER BY lvl.',
      visual: 'Code on the left; on the right a small tree of circles: 1 at the top, two nodes labelled 2 below it, and three nodes labelled 3 below those. Caption: "lvl of each employee".', explain: 'Anchor gives the president at level 1. Each round finds employees whose reportsTo is an employee already found, with level + 1. Loop ends when nobody new appears.' },
    { slides: [35, 36], title: 'Window functions keep every row', says: 'Aggregate over a window of rows without reducing the number of rows (MySQL 8.0+). GROUP BY: n rows to 1 row per group. OVER (PARTITION BY ...): n rows to n rows, each with its group\'s value. Syntax: function(expr) OVER ([PARTITION BY cols] [ORDER BY cols] [frame]). Example: SUM(sale) OVER (PARTITION BY fiscal_year) AS total_sales.',
      visual: 'Slide 36: code on the left, result table on the right with 9 rows (fiscal_year, employee, sale, total_sales): 2016 Alice 150, Bob 100, John 200 all with total 450; 2017 Alice 100, Bob 150, John 150 total 400; 2018 Alice 200, Bob 200, John 250 total 650. Rows are coloured by year (lilac, orange, blue-green) = partition.',
      explain: 'The totals repeat on each row of the same year, but no row disappears. That is the big difference from GROUP BY.' },
    { slides: [37], title: 'Ranking and offset functions', says: 'SELECT ... RANK() OVER w, ROW_NUMBER() OVER w, LAG(sale) OVER (PARTITION BY sales_employee ORDER BY fiscal_year) AS prev_year_sale FROM sales WINDOW w AS (PARTITION BY fiscal_year ORDER BY sale DESC). ROW_NUMBER 1,2,3; RANK/DENSE_RANK ties with gaps (1,1,3) / without gaps (1,1,2); NTILE(n) buckets; LAG/LEAD previous/next row; FIRST_VALUE/LAST_VALUE of the frame.', explain: 'The named WINDOW w avoids repeating the definition. Ties: two employees with 200 both get rank 1; RANK next gives 3, DENSE_RANK gives 2, ROW_NUMBER never repeats.' },
    { slides: [38], title: 'Running totals: the window frame', says: 'Cumulative payments of each customer over time: SUM(amount) OVER (PARTITION BY customerNumber ORDER BY paymentDate ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total. Frame: the rows of the partition used for the current row. ROWS BETWEEN 2 PRECEDING AND CURRENT ROW gives a 3-row moving average.', explain: 'For each payment, sum all earlier payments of the same customer plus itself. Change the frame to 2 PRECEDING and you get a moving window of 3 rows.' },
    { slides: [39], title: 'Why full-text search?', says: 'LIKE and regular expressions are limited: LIKE \'%word%\' scans the whole table (no index); hard to combine terms (car but not classic); no relevance ranking. Key idea: a full-text index = inverted index (word to rows), results ranked by relevance.', explain: 'An inverted index is the same as the index at the back of a book.' },
    { slides: [40], title: 'Full-text search in MySQL: MATCH ... AGAINST', says: 'First a FULLTEXT index (InnoDB, MyISAM). Then MATCH(columns) AGAINST(expr [modifier]). Natural language mode (default) sorts by relevance: MATCH(productName) AGAINST(\'1932 Ford\') AS score. Boolean mode: + must contain, - must not contain, * prefix: AGAINST(\'+Ford -Truck\' IN BOOLEAN MODE). Ignored: stop-words and words shorter than innodb_ft_min_token_size (default 3).', explain: 'Natural language mode returns a relevance score; boolean mode gives you exact control. Short words like "of" are ignored.' },
    { slides: [41], title: 'Practical Work 5: CTEs & window functions', says: 'Segment customers by order value: Platinum > 100K, Gold 10K-100K, Silver < 10K. Amount each customer owes (ordered - paid). Remaining credit: creditLimit - amount owed. Top 3 best-selling products (quantity) of each productLine. Hint: sum orderdetails and payments in separate CTEs. 20 mins.', explain: 'Use CASE WHEN for segments. Aggregate orders and payments separately before joining to avoid fan-out. Top 3 uses RANK() OVER (PARTITION BY productLine ORDER BY sold DESC).' },
    { slides: [42, 43], title: 'Summary and thank you', says: '1 Tables linked by primary / foreign keys. 2 SELECT: logical order, not the written one. 3 Joins: inner, left/right, cross, self. 4 GROUP BY + aggregates; HAVING filters groups; ROLLUP adds subtotals. 5 Subqueries and CTEs (incl. recursive). 6 Window functions: per-row analytics, no row removed. 7 Full-text indexes. Next lecture: views, stored procedures, functions and triggers. Thank you for listening!', explain: 'Seven take-aways, one per part of the lecture.' },
    { slides: [44], title: 'Appendix: solution to Practical Work 2', says: 'DESCRIBE orderdetails (key PRI: orderNumber, productCode). France customers: SELECT customerName, city, creditLimit FROM customers WHERE country = \'France\' ORDER BY creditLimit DESC. Motorcycles: WHERE productLine = \'Motorcycles\' AND buyPrice BETWEEN 50 AND 100. Not shipped: WHERE shippedDate IS NULL.', explain: 'Simple filters. Note IS NULL for unshipped orders.' },
    { slides: [45], title: 'Appendix: solution to Practical Work 3', says: '1 customers without orders: LEFT JOIN orders ... WHERE o.orderNumber IS NULL. 2 employees and office city: JOIN offices f ON f.officeCode = e.officeCode. 3 employees and manager: LEFT JOIN employees m ON m.employeeNumber = e.reportsTo (LEFT JOIN keeps the top manager). 4 lines of order 10100: orderdetails JOIN products WHERE d.orderNumber = 10100.', explain: 'Test the NULL column of the right table to detect "no match". The self join needs two aliases.' },
    { slides: [46], title: 'Appendix: solution to Practical Work 4', says: '1 top 10 customers: JOIN orders USING (customerNumber) JOIN orderdetails USING (orderNumber), GROUP BY c.customerNumber, ORDER BY total DESC LIMIT 10. 2 orders above 60K: GROUP BY orderNumber HAVING total > 60000. 3 monthly sales: DATE_FORMAT(o.orderDate, \'%Y-%m\') grouped by month. 4 credit limit above country average: correlated subquery with c1.country.', explain: 'USING (col) is a short form of ON when both tables use the same column name. MySQL lets HAVING and GROUP BY use a SELECT alias.' },
    { slides: [47, 48], title: 'Appendix: solution to Practical Work 5', says: 'Segment, amount owed and remaining credit: two CTEs ordered and paid (sum per customer), then LEFT JOIN both to customers, CASE WHEN amt > 100000 THEN Platinum WHEN amt >= 10000 THEN Gold ELSE Silver END, COALESCE(od.amt,0) - COALESCE(pd.amt,0) AS owed, creditLimit - owed. Note: sum first, joining orderdetails with payments pairs every line with every payment (fan-out). Top 3 per line: CTE qty (SUM quantityOrdered per product), CTE ranked with RANK() OVER (PARTITION BY productLine ORDER BY sold DESC), then WHERE rnk <= 3. A window function cannot appear in WHERE: wrap it in a CTE.',
      explain: 'COALESCE turns NULL (no orders / no payments) into 0. Window functions are computed after WHERE, so you rank in one CTE and filter in the next step.', tip: 'Fan-out: joining two one-to-many tables multiplies rows and inflates SUM.' }
  ],

  flashcards: [
    { front: 'Primary key', back: 'Column(s) identifying each row; at most one per table; never NULL.' },
    { front: 'Foreign key', back: 'Column(s) pointing to a key of another table; enforces referential integrity.' },
    { front: 'Logical evaluation order of SELECT', back: 'FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT (window fns), DISTINCT, ORDER BY, LIMIT.' },
    { front: 'Why not WHERE x = NULL?', back: 'Comparison with NULL is unknown, never true. Use IS NULL.' },
    { front: 'INNER vs LEFT JOIN', back: 'INNER keeps matching pairs only; LEFT keeps all left rows, NULLs on the right if no match.' },
    { front: 'Anti-join pattern', back: 'LEFT JOIN b ON ... WHERE b.key IS NULL (rows with no match).' },
    { front: 'FULL OUTER JOIN in MySQL', back: 'Not supported: LEFT JOIN UNION RIGHT JOIN.' },
    { front: 'COUNT(*) vs COUNT(col)', back: 'COUNT(*) counts rows; COUNT(col) counts non-NULL values.' },
    { front: 'WHERE vs HAVING', back: 'WHERE filters rows before grouping (no aggregates); HAVING filters groups after.' },
    { front: 'ONLY_FULL_GROUP_BY', back: 'MySQL mode (default since 5.7): non-aggregated SELECT columns must be in GROUP BY.' },
    { front: 'WITH ROLLUP', back: 'Adds subtotal and grand total rows (rolled-up columns are NULL; GROUPING(col)=1).' },
    { front: 'Correlated subquery', back: 'Subquery that uses outer-query columns; logically re-run for each outer row.' },
    { front: 'NOT IN trap', back: 'If the subquery returns a NULL, NOT IN returns no rows. Prefer NOT EXISTS.' },
    { front: 'Derived table', back: 'Subquery in FROM; must have an alias.' },
    { front: 'CTE', back: 'WITH name AS (...): named temporary result for one statement; MySQL 8.0+.' },
    { front: 'Recursive CTE parts', back: 'Anchor query UNION ALL recursive step; stops when the step returns no row.' },
    { front: 'Window function vs GROUP BY', back: 'Window: n rows to n rows. GROUP BY: n rows to one per group.' },
    { front: 'RANK vs DENSE_RANK vs ROW_NUMBER', back: 'Ties: 1,1,3 / 1,1,2 / 1,2,3.' },
    { front: 'LAG / LEAD', back: 'Value of the previous / next row in the partition order.' },
    { front: 'Full-text index', back: 'Inverted index word to rows; relevance-ranked search; MATCH ... AGAINST.' }
  ],

  mcq: [
    { q: 'What is the correct logical evaluation order?', options: ['SELECT, FROM, WHERE, GROUP BY', 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY', 'FROM, SELECT, WHERE, ORDER BY', 'WHERE, FROM, GROUP BY, SELECT'], answer: 1, why: 'FROM first, then row filter, grouping, group filter, projection, sorting.' },
    { q: 'SELECT COUNT(*), COUNT(salesRepEmployeeNumber) FROM customers WHERE country = \'Norway\'; (Norway has 2 customers, one has NULL rep) returns...', options: ['2, 2', '2, 1', '1, 1', '1, 2'], answer: 1, why: 'COUNT(*) counts rows, COUNT(col) skips NULL.' },
    { q: 'Which clause can use an aggregate such as COUNT(*) as condition?', options: ['WHERE', 'ON', 'HAVING', 'FROM'], answer: 2, why: 'HAVING filters groups after aggregation.' },
    { q: 'You want customers who never ordered. Which is a safe pattern?', options: ['WHERE orderNumber = NULL', 'LEFT JOIN orders ... WHERE o.orderNumber IS NULL', 'INNER JOIN orders', 'WHERE orderNumber != NULL'], answer: 1, why: 'Anti-join; comparisons with = NULL never succeed.' },
    { q: 'SELECT 1 WHERE 5 NOT IN (1, 2, NULL); returns...', options: ['one row', 'no row', 'an error', 'two rows'], answer: 1, why: '5 NOT IN (1,2,NULL) is unknown (not true) because of the NULL.' },
    { q: 'Table A has 4 rows, table B has 5 rows. How many rows does A CROSS JOIN B return?', options: ['9', '20', '5', '1'], answer: 1, why: '4 x 5 = 20 pairs.' },
    { q: 'Why does "SELECT price*qty AS total FROM t WHERE total > 100" fail?', options: ['total is reserved', 'WHERE runs before SELECT, so the alias is unknown', 'price*qty is illegal', 'missing GROUP BY'], answer: 1, why: 'Aliases exist only after the SELECT step; ORDER BY can use them.' },
    { q: 'Values 10, 20, NULL. What is AVG(col)?', options: ['10', '15', '30', 'NULL'], answer: 1, why: 'AVG skips NULL: (10+20)/2 = 15.' },
    { q: 'Scores 90, 90, 80. What are RANK() values?', options: ['1,2,3', '1,1,2', '1,1,3', '1,2,2'], answer: 2, why: 'RANK leaves a gap after ties; DENSE_RANK would give 1,1,2.' },
    { q: 'A derived table (subquery in FROM) in MySQL...', options: ['needs no alias', 'must have an alias', 'cannot contain GROUP BY', 'is the same as a view stored on disk'], answer: 1, why: 'Every derived table must have an alias.' },
    { q: 'What is the difference between a window function and GROUP BY?', options: ['No difference', 'Window functions keep all rows', 'GROUP BY keeps all rows', 'Window functions cannot use SUM'], answer: 1, why: 'OVER(...) adds the aggregate to every row; GROUP BY collapses rows.' },
    { q: 'Where can you NOT use a window function?', options: ['SELECT list', 'ORDER BY', 'WHERE', 'A CTE query'], answer: 2, why: 'WHERE runs before SELECT. Wrap in a CTE/derived table, then filter.' },
    { q: 'The recursive step of a recursive CTE stops when...', options: ['a LIMIT is reached always', 'it returns no new row', 'the anchor returns nothing', 'the CTE is named'], answer: 1, why: 'The loop ends when an iteration produces no rows.' },
    { q: 'Which MySQL feature adds subtotal rows to GROUP BY?', options: ['GROUPING SETS only', 'WITH ROLLUP', 'PARTITION BY', 'HAVING TOTAL'], answer: 1, why: 'WITH ROLLUP adds subtotals and a grand total.' },
    { q: 'In boolean-mode full-text search, \'+Ford -Truck\' means...', options: ['Ford or Truck', 'must contain Ford and must not contain Truck', 'Ford then Truck', 'prefix Ford'], answer: 1, why: '+ required, - excluded.' },
    { q: 'Which statement about a self join is true?', options: ['It needs no alias', 'It uses the same table twice with two aliases', 'It is only a RIGHT JOIN', 'It returns all pairs'], answer: 1, why: 'Aliases e and m distinguish the two roles of employees.' }
  ],

  quiz: [
    { type: 'tf', q: 'A primary key can contain NULL.', answer: false, why: 'Never NULL.' },
    { type: 'tf', q: 'COUNT(*) counts rows even if some columns are NULL.', answer: true, why: 'It counts rows, not values.' },
    { type: 'tf', q: 'HAVING is evaluated before GROUP BY.', answer: false, why: 'HAVING runs after grouping.' },
    { type: 'tf', q: 'A correlated subquery can be run once independently of the outer query.', answer: false, why: 'It refers to outer columns, so it depends on each outer row.' },
    { type: 'tf', q: 'A SELECT alias can be used in ORDER BY.', answer: true, why: 'ORDER BY is evaluated after SELECT.' },
    { type: 'fill', q: 'To test for missing values write WHERE reportsTo ___ NULL.', answers: ['is'], why: 'IS NULL.' },
    { type: 'fill', q: 'A recursive CTE starts with WITH ___ name AS (...).', answers: ['recursive'], why: 'WITH RECURSIVE.' },
    { type: 'fill', q: 'To filter groups we use the ___ clause.', answers: ['having'], why: 'HAVING.' },
    { type: 'fill', q: 'The window clause that splits rows into groups is PARTITION ___.', answers: ['by'], why: 'OVER (PARTITION BY ...).' },
    { type: 'match', q: 'Match function and meaning', pairs: [['ROW_NUMBER()', '1,2,3 within the partition'], ['RANK()', 'ties leave gaps'], ['DENSE_RANK()', 'ties leave no gaps'], ['LAG()', 'previous row value'], ['NTILE(4)', 'quartiles']] },
    { type: 'match', q: 'Match join and result', pairs: [['INNER JOIN', 'matching pairs only'], ['LEFT JOIN', 'all left rows'], ['CROSS JOIN', 'all pairs'], ['SELF JOIN', 'table with itself'], ['LEFT JOIN ... IS NULL', 'rows with no match']] },
    { type: 'order', q: 'Put in logical evaluation order', items: ['FROM / JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'] },
    { type: 'order', q: 'Steps of a recursive CTE', items: ['Run the anchor query', 'Run the recursive step on the last rows', 'Append new rows to the result', 'Stop when no new rows appear'] }
  ],

  code: [
    { id: 'moto-between', title: 'Motorcycles by buy price', level: 'easy', kind: 'fill',
      prompt: `<p>Practical-work style filter. List <code>productName</code> and <code>buyPrice</code> of products in line <b>Motorcycles</b> whose buyPrice is between 30 and 70 (both ends included).</p>`,
      starter: `SELECT productName, buyPrice\nFROM products\nWHERE productLine = ___\n  AND buyPrice ___ 30 AND 70;`,
      solution: `SELECT productName, buyPrice\nFROM products\nWHERE productLine = 'Motorcycles'\n  AND buyPrice BETWEEN 30 AND 70;`,
      tests: `names = sorted(r[0] for r in rows)
assert names == ['Motorcycle 1903', 'Motorcycle 1921', 'Motorcycle 1939'], 'Expected the 3 motorcycles, got %r' % names`,
      hints: ['Text values need quotes: \'Motorcycles\'.', 'BETWEEN 30 AND 70'] },

    { id: 'unshipped-null', title: 'Orders not shipped yet', level: 'easy', kind: 'debug',
      prompt: `<p>This query should list <code>orderNumber</code> of orders with no <code>shippedDate</code>, but it returns nothing. Fix the NULL trap.</p>`,
      starter: `SELECT orderNumber FROM orders WHERE shippedDate = NULL;`,
      solution: `SELECT orderNumber FROM orders WHERE shippedDate IS NULL;`,
      tests: `assert len(rows) == 11, 'There are 11 unshipped orders, got %d' % len(rows)
assert (10101,) in rows, 'order 10101 has no shippedDate'`,
      hints: ['Comparing with = NULL is never true.', 'Use IS NULL.'] },

    { id: 'no-orders', title: 'Customers with no order', level: 'medium', kind: 'implement',
      prompt: `<p>Anti-join. Return <code>customerNumber</code> and <code>customerName</code> of customers who have placed no order, using <code>LEFT JOIN ... IS NULL</code>.</p>`,
      starter: `SELECT c.customerNumber, c.customerName\nFROM customers c\n-- TODO: LEFT JOIN orders and keep the unmatched\n`,
      solution: `SELECT c.customerNumber, c.customerName\nFROM customers c\nLEFT JOIN orders o ON o.customerNumber = c.customerNumber\nWHERE o.orderNumber IS NULL;`,
      tests: `assert rows == [(184, 'Never Orders Ltd')], 'Expected only customer 184, got %r' % (rows,)
assert 'LEFT' in code.upper(), 'Use a LEFT JOIN'`,
      hints: ['LEFT JOIN orders o ON o.customerNumber = c.customerNumber', 'Then WHERE o.orderNumber IS NULL'] },

    { id: 'self-join-manager', title: 'Employee and manager', level: 'medium', kind: 'implement',
      prompt: `<p>Self join. Return <code>lastName</code> of each employee and <code>manager</code> (the manager's lastName). Keep the president, whose manager is NULL, so the result has 9 rows.</p>`,
      starter: `SELECT e.lastName, m.lastName AS manager\nFROM employees e\n-- TODO: join employees again as m\n`,
      solution: `SELECT e.lastName, m.lastName AS manager\nFROM employees e\nLEFT JOIN employees m ON m.employeeNumber = e.reportsTo;`,
      tests: `assert len(rows) == 9, 'Expected 9 rows (LEFT JOIN keeps the president), got %d' % len(rows)
d = dict(rows)
assert d['Murphy'] is None, 'Murphy has no manager'
assert d['Bondur'] == 'Patterson' and d['Jennings'] == 'Bow', 'Wrong managers: %r' % d`,
      hints: ['m.employeeNumber = e.reportsTo', 'INNER JOIN would drop Murphy: use LEFT JOIN.'] },

    { id: 'null-counts', title: 'COUNT(*) vs COUNT(col)', level: 'medium', kind: 'implement',
      prompt: `<p>Per country, return <code>country</code>, <code>nbCustomers</code> (all customers) and <code>nbWithRep</code> (customers having a <code>salesRepEmployeeNumber</code>), ordered by country. Aggregates skip NULL!</p>`,
      starter: `-- TODO\n`,
      solution: `SELECT country, COUNT(*) AS nbCustomers, COUNT(salesRepEmployeeNumber) AS nbWithRep\nFROM customers\nGROUP BY country\nORDER BY country;`,
      tests: `d = {r[0]: (r[1], r[2]) for r in rows}
assert d['Norway'] == (2, 1), 'Norway: 2 customers, 1 with a rep, got %r' % (d.get('Norway'),)
assert d['France'] == (3, 3) and d['USA'] == (3, 3), 'France/USA should be (3,3)'
assert len(rows) == 7, 'Expected 7 countries'`,
      hints: ['COUNT(*) counts rows.', 'COUNT(salesRepEmployeeNumber) skips NULL.'] },

    { id: 'having-orders', title: 'Big orders with HAVING', level: 'medium', kind: 'implement',
      prompt: `<p>Return <code>orderNumber</code> and <code>total</code> (SUM of quantityOrdered * priceEach) for orders whose total is greater than 15000, biggest first.</p>`,
      starter: `SELECT orderNumber, SUM(quantityOrdered * priceEach) AS total\nFROM orderdetails\n-- TODO: group and filter groups\n`,
      solution: `SELECT orderNumber, SUM(quantityOrdered * priceEach) AS total\nFROM orderdetails\nGROUP BY orderNumber\nHAVING SUM(quantityOrdered * priceEach) > 15000\nORDER BY total DESC;`,
      tests: `assert [r[0] for r in rows] == [10104, 10122], 'Expected orders 10104, 10122 in that order, got %r' % [r[0] for r in rows]
assert round(rows[0][1], 2) == 20553.45, 'Total of 10104 should be 20553.45'`,
      hints: ['GROUP BY orderNumber.', 'Aggregates go in HAVING, not WHERE.'] },

    { id: 'not-in-trap', title: 'The NOT IN trap', level: 'hard', kind: 'debug',
      prompt: `<p>We want employees who manage nobody (<code>lastName</code>). The query returns <b>no row</b> because the subquery contains a NULL (the president has reportsTo NULL). Rewrite it with <code>NOT EXISTS</code> so it returns the 5 employees.</p>`,
      starter: `SELECT lastName FROM employees\nWHERE employeeNumber NOT IN (SELECT reportsTo FROM employees);`,
      solution: `SELECT lastName FROM employees e\nWHERE NOT EXISTS (SELECT 1 FROM employees m WHERE m.reportsTo = e.employeeNumber);`,
      tests: `names = sorted(r[0] for r in rows)
assert names == ['Bott', 'Castillo', 'Firrelli', 'Hernandez', 'Jennings'], 'Expected 5 leaf employees, got %r' % names
assert 'NOT EXISTS' in code.upper(), 'Use NOT EXISTS'`,
      hints: ['NOT EXISTS (SELECT 1 FROM employees m WHERE m.reportsTo = e.employeeNumber)', 'Give the outer table an alias e.'] },

    { id: 'cte-above-average', title: 'CTE: customers above average sales', level: 'hard', kind: 'implement',
      prompt: `<p>Use the lecture's <code>customer_sales</code> CTE (SUM(quantityOrdered*priceEach) per customer from orders + orderdetails). Return <code>customerName</code> and <code>sales</code> for customers whose sales are above the average of the CTE, biggest first.</p>`,
      starter: `WITH customer_sales AS (\n  -- TODO: customerNumber and sales\n)\nSELECT c.customerName, cs.sales\nFROM customer_sales cs\nJOIN customers c ON c.customerNumber = cs.customerNumber\n-- TODO: keep above average, sort\n`,
      solution: `WITH customer_sales AS (\n  SELECT o.customerNumber, SUM(d.quantityOrdered * d.priceEach) AS sales\n  FROM orders o JOIN orderdetails d ON d.orderNumber = o.orderNumber\n  GROUP BY o.customerNumber\n)\nSELECT c.customerName, cs.sales\nFROM customer_sales cs\nJOIN customers c ON c.customerNumber = cs.customerNumber\nWHERE cs.sales > (SELECT AVG(sales) FROM customer_sales)\nORDER BY cs.sales DESC;`,
      tests: `assert [r[0] for r in rows] == ['La Rochelle Gifts', 'Signal Gift Stores', 'Scandinavian Gift Ideas', 'Land of Toys Inc.'], 'Wrong customers/order: %r' % [r[0] for r in rows]
assert round(rows[0][1], 2) == 53060.04, 'La Rochelle sales should be 53060.04'`,
      hints: ['Inside the CTE: join orders and orderdetails, GROUP BY customerNumber.', 'WHERE cs.sales > (SELECT AVG(sales) FROM customer_sales)'] },

    { id: 'recursive-org', title: 'Recursive CTE: org chart levels', level: 'hard', kind: 'fill',
      prompt: `<p>Walk the management tree: the president is level 1, direct reports level 2, and so on. Complete the recursive step. Return <code>lastName, lvl</code>.</p>`,
      starter: `WITH RECURSIVE org AS (\n  SELECT employeeNumber, lastName, 1 AS lvl\n  FROM employees WHERE reportsTo IS NULL\n  UNION ALL\n  SELECT e.employeeNumber, e.lastName, ___\n  FROM employees e\n  JOIN org o ON ___\n)\nSELECT lastName, lvl FROM org ORDER BY lvl, lastName;`,
      solution: `WITH RECURSIVE org AS (\n  SELECT employeeNumber, lastName, 1 AS lvl\n  FROM employees WHERE reportsTo IS NULL\n  UNION ALL\n  SELECT e.employeeNumber, e.lastName, o.lvl + 1\n  FROM employees e\n  JOIN org o ON e.reportsTo = o.employeeNumber\n)\nSELECT lastName, lvl FROM org ORDER BY lvl, lastName;`,
      tests: `d = dict(rows)
assert len(rows) == 9, 'All 9 employees should appear, got %d' % len(rows)
assert d['Murphy'] == 1 and d['Patterson'] == 2 and d['Bondur'] == 3 and d['Bott'] == 4 and d['Jennings'] == 4, 'Wrong levels: %r' % d`,
      hints: ['New level = parent level + 1: o.lvl + 1.', 'Join condition: e.reportsTo = o.employeeNumber'] },

    { id: 'top3-window', title: 'Top 3 products per line', level: 'hard', kind: 'implement',
      prompt: `<p>Practical Work 5 task 4. Using a CTE and <code>RANK() OVER (PARTITION BY productLine ORDER BY sold DESC)</code>, return <code>productLine, productName, sold, rnk</code> for the 3 best-selling products (SUM of quantityOrdered) of each product line, ordered by productLine and rank. (A window function cannot be in WHERE: filter in an outer query.)</p>`,
      starter: `WITH qty AS (\n  SELECT p.productLine, p.productName, SUM(d.quantityOrdered) AS sold\n  FROM products p JOIN orderdetails d ON d.productCode = p.productCode\n  GROUP BY p.productCode\n),\nranked AS (\n  -- TODO: add the rank column\n  SELECT * FROM qty\n)\nSELECT productLine, productName, sold, rnk FROM ranked\nWHERE rnk <= 3 ORDER BY productLine, rnk;`,
      solution: `WITH qty AS (\n  SELECT p.productLine, p.productName, SUM(d.quantityOrdered) AS sold\n  FROM products p JOIN orderdetails d ON d.productCode = p.productCode\n  GROUP BY p.productCode\n),\nranked AS (\n  SELECT *, RANK() OVER (PARTITION BY productLine ORDER BY sold DESC) AS rnk FROM qty\n)\nSELECT productLine, productName, sold, rnk FROM ranked\nWHERE rnk <= 3 ORDER BY productLine, rnk;`,
      tests: `assert len(rows) == 18, 'Expected 18 rows (6 lines x 3), got %d' % len(rows)
assert rows[0] == ('Classic Cars', 'Classic Car 1936', 140, 1), 'First row wrong: %r' % (rows[0],)
assert ('Trains', 'Train 1912', 310, 1) in rows, 'Train 1912 sold 310 and is rank 1'`,
      hints: ['RANK() OVER (PARTITION BY productLine ORDER BY sold DESC) AS rnk', 'Put it in the ranked CTE; the filter rnk <= 3 stays in the outer SELECT.'] },

    { id: 'running-total', title: 'Running total of payments', level: 'hard', kind: 'fill',
      prompt: `<p>Cumulative payments of customer 100 over time, with a window frame. Fill in the blanks. Return <code>paymentDate, amount, running_total</code>.</p>`,
      starter: `SELECT paymentDate, amount,\n       SUM(amount) OVER (\n         PARTITION BY ___\n         ORDER BY paymentDate\n         ROWS BETWEEN ___ AND CURRENT ROW\n       ) AS running_total\nFROM payments\nWHERE customerNumber = 100\nORDER BY paymentDate;`,
      solution: `SELECT paymentDate, amount,\n       SUM(amount) OVER (\n         PARTITION BY customerNumber\n         ORDER BY paymentDate\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_total\nFROM payments\nWHERE customerNumber = 100\nORDER BY paymentDate;`,
      tests: `vals = [round(r[2], 2) for r in rows]
assert vals == [40011.74, 70469.33, 102052.07], 'Running totals should be 40011.74, 70469.33, 102052.07, got %r' % vals`,
      hints: ['Partition by the customer.', 'UNBOUNDED PRECEDING = from the first row of the partition.'] },

    { id: 'fts5-search', title: 'Full-text search with FTS5', level: 'medium', kind: 'implement',
      prompt: `<p>MySQL's <code>MATCH ... AGAINST('+Car -Vintage' IN BOOLEAN MODE)</code> is practised with SQLite <b>FTS5</b>. Create <code>CREATE VIRTUAL TABLE ft USING fts5(productName);</code>, fill it with all product names (<code>INSERT INTO ft SELECT productName FROM products;</code>), then select <code>productName</code> from <code>ft</code> that match <code>Car NOT Vintage</code> (contains "Car" but not "Vintage").</p>`,
      starter: `-- TODO: create ft, fill it, then query with MATCH\n`,
      solution: `CREATE VIRTUAL TABLE ft USING fts5(productName);\nINSERT INTO ft SELECT productName FROM products;\nSELECT productName FROM ft WHERE ft MATCH 'Car NOT Vintage' ORDER BY rank;`,
      tests: `names = sorted(r[0] for r in rows)
assert names == ['Classic Car 1900', 'Classic Car 1918', 'Classic Car 1936'], 'Expected the 3 classic cars, got %r' % names
assert 'MATCH' in code.upper(), 'Use MATCH'`,
      hints: ['FTS5 query syntax: Car NOT Vintage.', 'SELECT productName FROM ft WHERE ft MATCH \'Car NOT Vintage\';'] }
  ]
});
