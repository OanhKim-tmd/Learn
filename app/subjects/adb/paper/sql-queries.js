window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'sql-queries', items: [

/* ---------- Basics ---------- */
{ id:'s1-where-like', title:'Filtering with AND, LIKE and IN', type:'write', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`<p>Tables <code>customers(customerNumber, customerName, city, country, salesRepEmployeeNumber, creditLimit)</code>.</p><p>Show the name and city of customers whose country is <code>'USA'</code>, <code>'France'</code> or <code>'Japan'</code> and whose name contains the word <code>'Gift'</code>.</p>`,
  answer:`SELECT customerName, city
FROM customers
WHERE country IN ('USA', 'France', 'Japan')
  AND customerName LIKE '%Gift%';`,
  explain:`<p>IN replaces three ORs. <code>%Gift%</code> means any text before and after. Mixing AND with OR without brackets is a classic mistake: <code>country='USA' OR country='France' AND ...</code> binds AND first.</p>`,
  rubric:['1: IN list (or correctly bracketed ORs)','1: LIKE with % on both sides','1: AND between both conditions, correct columns'],
  pitfalls:['Writing LIKE \'Gift\' without % wildcards.'],
  run:true, expectRows:3 },

{ id:'s2-between-null', title:'BETWEEN, NOT IN and IS NULL', type:'write', marks:4, level:'easy', minutes:5, lang:'sql',
  prompt:`<p>(a) Customers with creditLimit from 50000 to 100000 (both included). (b) Customers not in <code>'USA'</code> or <code>'France'</code>. (c) Customers that have no sales representative (<code>salesRepEmployeeNumber</code> empty). Return all columns.</p>`,
  answer:`-- (a)
SELECT * FROM customers WHERE creditLimit BETWEEN 50000 AND 100000;
-- (b)
SELECT * FROM customers WHERE country NOT IN ('USA', 'France');
-- (c)
SELECT * FROM customers WHERE salesRepEmployeeNumber IS NULL;`,
  explain:`<p>BETWEEN is inclusive on both ends. NULL needs IS NULL: <code>= NULL</code> is never true.</p>`,
  rubric:['1: BETWEEN 50000 AND 100000','1: NOT IN with both countries','2: IS NULL (not = NULL)'],
  run:true },

{ id:'s3-orderby-limit', title:'ORDER BY several columns, LIMIT', type:'write', marks:4, level:'easy', minutes:5, lang:'sql',
  prompt:`<p>(a) List customers sorted by country (A to Z), and inside a country by creditLimit from highest to lowest: show country, customerName, creditLimit. (b) Show only the 3 largest payments (<code>payments(customerNumber, checkNumber, paymentDate, amount)</code>) with customerNumber and amount.</p>`,
  answer:`-- (a)
SELECT country, customerName, creditLimit
FROM customers
ORDER BY country, creditLimit DESC;
-- (b)
SELECT customerNumber, amount
FROM payments
ORDER BY amount DESC
LIMIT 3;`,
  explain:`<p>Default order is ASC; DESC applies only to the column right before it. LIMIT is evaluated last, after ORDER BY, so you get the top 3.</p>`,
  rubric:['1: ORDER BY country first','1: creditLimit DESC (DESC on the right column)','1: ORDER BY amount DESC','1: LIMIT 3'],
  pitfalls:['Writing ORDER BY country, creditLimit DESC and expecting both descending.'],
  run:true },

{ id:'s4-eval-order', title:'Alias in WHERE', type:'debug', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>The query must list order lines worth more than 5000. It fails with "Unknown column 'subtotal'". Explain why, then give two corrected versions.</p><pre>SELECT orderNumber, quantityOrdered * priceEach AS subtotal
FROM orderdetails
WHERE subtotal &gt; 5000
ORDER BY subtotal DESC;</pre>`,
  answer:`-- Why: logical order is FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. WHERE runs before SELECT, so the alias does not exist yet. ORDER BY runs after, so it may use it.

-- Fix 1 (repeat the expression):
SELECT orderNumber, quantityOrdered * priceEach AS subtotal
FROM orderdetails
WHERE quantityOrdered * priceEach > 5000
ORDER BY subtotal DESC;

-- Fix 2 (derived table):
SELECT * FROM (
  SELECT orderNumber, quantityOrdered * priceEach AS subtotal
  FROM orderdetails) t
WHERE subtotal > 5000
ORDER BY subtotal DESC;`,
  explain:`<p>A CTE works as well. The alias in ORDER BY is fine and was not the bug.</p>`,
  rubric:['2: explanation (WHERE before SELECT)','1: fix 1','1: fix 2 with alias on the derived table'],
  run:true },

/* ---------- Joins ---------- */
{ id:'s5-inner-chain', title:'Chain of joins', type:'write', marks:5, level:'medium', minutes:7, lang:'sql',
  prompt:`<p>Schema: <code>orders(orderNumber, orderDate, status, customerNumber)</code>, <code>customers(customerNumber, customerName, ...)</code>, <code>orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)</code>, <code>products(productCode, productName, ...)</code>.</p><p>For every order line show orderNumber, customerName, productName and lineTotal (<code>quantityOrdered * priceEach</code>).</p>`,
  answer:`SELECT o.orderNumber, c.customerName, p.productName,
       d.quantityOrdered * d.priceEach AS lineTotal
FROM orders o
JOIN customers c    ON c.customerNumber = o.customerNumber
JOIN orderdetails d ON d.orderNumber    = o.orderNumber
JOIN products p     ON p.productCode    = d.productCode;`,
  explain:`<p>Follow the foreign keys: orders -> customers, orders -> orderdetails, orderdetails -> products. Three joins for four tables. Qualify columns that exist in several tables (orderNumber).</p>`,
  rubric:['1: orders-customers join condition','1: orders-orderdetails join condition','1: orderdetails-products join condition','1: lineTotal expression','1: qualified/aliased columns, no ambiguity'],
  run:true, expectRows:80 },

{ id:'s6-join-lines', title:'Lines of one order', type:'write', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`<p>Show productName, quantityOrdered and priceEach of the lines of order 10100.</p>`,
  answer:`SELECT p.productName, d.quantityOrdered, d.priceEach
FROM orderdetails d
JOIN products p ON p.productCode = d.productCode
WHERE d.orderNumber = 10100;`,
  explain:`<p>Only orderdetails and products are needed. The filter on the order number goes in WHERE, the link between tables in ON.</p>`,
  rubric:['1: join on productCode','1: WHERE orderNumber = 10100','1: correct columns'],
  run:true, expectRows:3 },

{ id:'s7-antijoin', title:'LEFT JOIN anti-join: customers without orders', type:'write', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Write three different queries returning the customers (number and name) that have never placed an order: (a) LEFT JOIN, (b) NOT EXISTS, (c) NOT IN.</p>`,
  answer:`-- (a)
SELECT c.customerNumber, c.customerName
FROM customers c
LEFT JOIN orders o ON o.customerNumber = c.customerNumber
WHERE o.orderNumber IS NULL;
-- (b)
SELECT c.customerNumber, c.customerName
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o
                  WHERE o.customerNumber = c.customerNumber);
-- (c)
SELECT customerNumber, customerName
FROM customers
WHERE customerNumber NOT IN (SELECT customerNumber FROM orders);`,
  explain:`<p>(a) LEFT JOIN keeps every customer; those without order have NULL in all o columns; test a column that can never be NULL otherwise (the primary key). (c) is safe here because <code>orders.customerNumber</code> is never NULL.</p>`,
  rubric:['2: (a) LEFT JOIN with IS NULL on an orders column','1: (b) correlated NOT EXISTS','1: (c) NOT IN subquery'],
  pitfalls:['Putting the IS NULL test on a customers column.','Using an inner join.'],
  run:true, expectRows:1 },

{ id:'s8-selfjoin', title:'Self join: employee and manager', type:'write', marks:4, level:'medium', minutes:6, lang:'sql',
  prompt:`<p>Table <code>employees(employeeNumber, lastName, firstName, officeCode, reportsTo, jobTitle)</code>, where <code>reportsTo</code> is the employeeNumber of the manager.</p><p>(a) List each employee with their manager's last name. The president (no manager) must appear too. (b) List how many direct reports each manager has (manager last name, number), most first.</p>`,
  answer:`-- (a)
SELECT e.lastName, m.lastName AS manager
FROM employees e
LEFT JOIN employees m ON m.employeeNumber = e.reportsTo;
-- (b)
SELECT m.lastName, COUNT(*) AS reports
FROM employees e
JOIN employees m ON m.employeeNumber = e.reportsTo
GROUP BY m.employeeNumber, m.lastName
ORDER BY reports DESC;`,
  explain:`<p>Aliases are mandatory in a self join. LEFT JOIN keeps the president, whose reportsTo is NULL (manager = NULL). In (b) an inner join is right: managers without reports do not appear.</p>`,
  rubric:['1: two aliases of employees, join m.employeeNumber = e.reportsTo','1: LEFT JOIN so the president remains','1: GROUP BY manager','1: COUNT and ORDER BY DESC'],
  run:true, expectRows:4 },

{ id:'s9-trace-left', title:'Trace: INNER vs LEFT JOIN', type:'trace', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>Tables:</p><table border="1" cellpadding="4"><tr><th colspan="2">Product</th></tr><tr><td>Gizmo</td><td>gadget</td></tr><tr><td>Camera</td><td>Photo</td></tr><tr><td>OneClick</td><td>Photo</td></tr></table> <table border="1" cellpadding="4"><tr><th colspan="2">Purchase(prodName, store)</th></tr><tr><td>Gizmo</td><td>Wiz</td></tr><tr><td>Camera</td><td>Ritz</td></tr><tr><td>Camera</td><td>Wiz</td></tr></table><p>Write the result of (a) <code>SELECT p.name, u.store FROM Product p INNER JOIN Purchase u ON p.name = u.prodName;</code>, (b) the same with LEFT JOIN, (c) the LEFT JOIN with <code>WHERE u.store IS NULL</code>.</p>`,
  answer:`(a) Gizmo|Wiz ; Camera|Ritz ; Camera|Wiz   (3 rows)
(b) Gizmo|Wiz ; Camera|Ritz ; Camera|Wiz ; OneClick|NULL   (4 rows)
(c) OneClick|NULL   (1 row)`,
  explain:`<p>Camera appears twice because it has two purchases (one output row per matching pair). OneClick has no purchase: dropped by INNER, kept with NULL by LEFT. (c) is the anti-join: rows of the left table without a match.</p>`,
  rubric:['1: (a) 3 rows, OneClick missing','2: (b) 4 rows, OneClick with NULL, Camera twice','1: (c) only OneClick'] },

{ id:'s10-join-count', title:'How many rows does a join return?', type:'calc', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>Table A has 4 rows with key values 1, 1, 2, 3. Table B has 3 rows with key values 1, 2, 2. Give the number of rows of: (a) A INNER JOIN B ON A.k = B.k, (b) A LEFT JOIN B, (c) A RIGHT JOIN B, (d) A CROSS JOIN B. Show the working.</p>`,
  answer:`(a) k=1: 2 x 1 = 2; k=2: 1 x 2 = 2; k=3: 0 -> 4 rows.
(b) 4 matched + A rows without match (k=3) = 5 rows.
(c) 4 matched + B rows without match (none) = 4 rows.
(d) 4 x 3 = 12 rows.`,
  explain:`<p>For each key value, an equi-join returns (count in A) x (count in B). Outer joins add the unmatched rows of the preserved side. FULL OUTER here would be 5.</p>`,
  rubric:['1: (a) 4','1: (b) 5','1: (c) 4','1: (d) 12'] },

{ id:'s11-fullouter', title:'FULL OUTER JOIN in MySQL', type:'convert', marks:4, level:'hard', minutes:6, lang:'mysql',
  prompt:`<p>MySQL has no FULL OUTER JOIN. Write the query returning every customer and every employee, matched on <code>customers.salesRepEmployeeNumber = employees.employeeNumber</code>, keeping the unmatched rows of both tables. Show customerName and lastName.</p>`,
  answer:`SELECT c.customerName, e.lastName
FROM customers c
LEFT JOIN employees e ON e.employeeNumber = c.salesRepEmployeeNumber
UNION
SELECT c.customerName, e.lastName
FROM customers c
RIGHT JOIN employees e ON e.employeeNumber = c.salesRepEmployeeNumber;`,
  explain:`<p>FULL OUTER = LEFT JOIN UNION RIGHT JOIN. UNION (not UNION ALL) removes the matched rows that appear in both halves. Alternative: LEFT JOIN UNION ALL (RIGHT JOIN ... WHERE c.customerNumber IS NULL).</p>`,
  rubric:['1: LEFT JOIN part','1: RIGHT JOIN part (same columns)','1: UNION','1: correct join condition in both'],
  pitfalls:['UNION ALL, giving duplicate rows for matched pairs.'] },

{ id:'s12-cross', title:'CROSS JOIN report grid', type:'write', marks:4, level:'medium', minutes:5, lang:'mysql',
  prompt:`<p>For a report grid, list every combination of product line and order year. Use <code>productlines(productLine, ...)</code> and the years found in <code>orders.orderDate</code>. Then say how many rows you get if there are 6 lines and 3 years.</p>`,
  answer:`SELECT pl.productLine, y.yr
FROM productlines pl
CROSS JOIN (SELECT DISTINCT YEAR(orderDate) AS yr FROM orders) y;

6 x 3 = 18 rows.`,
  explain:`<p>CROSS JOIN has no ON condition: every row of A with every row of B. The subquery in FROM is a derived table and needs an alias (y).</p>`,
  rubric:['1: CROSS JOIN (no ON)','1: DISTINCT YEAR(orderDate)','1: derived table with alias','1: 18 rows'] },

/* ---------- Grouping ---------- */
{ id:'s13-groupby', title:'Customers per country', type:'write', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`<p>For each country, show the number of customers and the highest creditLimit. Order by number of customers, largest first.</p>`,
  answer:`SELECT country, COUNT(*) AS nbCustomers, MAX(creditLimit) AS maxLimit
FROM customers
GROUP BY country
ORDER BY nbCustomers DESC;`,
  explain:`<p>Every non-aggregated column of SELECT must be in GROUP BY (ONLY_FULL_GROUP_BY, default since MySQL 5.7).</p>`,
  rubric:['1: GROUP BY country','1: COUNT(*) and MAX(creditLimit)','1: ORDER BY the count DESC'],
  run:true, expectRows:7 },

{ id:'s14-having', title:'WHERE versus HAVING', type:'write', marks:5, level:'medium', minutes:6, lang:'sql',
  prompt:`<p>Using <code>orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)</code> show the orderNumber and total value (<code>SUM(quantityOrdered * priceEach)</code>, alias <code>total</code>) of the orders with total above 15000, biggest first. Then, using <code>orders(orderNumber, status, customerNumber)</code>, show the number of orders per status for the statuses with at least 3 orders, excluding <code>'Cancelled'</code> orders before grouping.</p>`,
  answer:`SELECT orderNumber, SUM(quantityOrdered * priceEach) AS total
FROM orderdetails
GROUP BY orderNumber
HAVING SUM(quantityOrdered * priceEach) > 15000
ORDER BY total DESC;

SELECT status, COUNT(*) AS n
FROM orders
WHERE status <> 'Cancelled'
GROUP BY status
HAVING COUNT(*) >= 3;`,
  explain:`<p>WHERE filters rows before grouping (no aggregates); HAVING filters groups after (aggregates allowed). Filter early with WHERE whenever the condition does not need an aggregate. MySQL also accepts the alias in HAVING (<code>HAVING total &gt; 15000</code>); the standard does not.</p>`,
  rubric:['1: GROUP BY orderNumber with SUM','1: HAVING on the aggregate','1: ORDER BY total DESC','1: WHERE status <> Cancelled before GROUP BY','1: HAVING COUNT(*) >= 3'],
  pitfalls:['Aggregate function inside WHERE.','Filtering Cancelled in HAVING (works only if status is grouped; wasteful).'],
  run:true },

{ id:'s15-debug-group', title:'Debug: GROUP BY and WHERE aggregate', type:'debug', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Find the two errors (MySQL 8, ONLY_FULL_GROUP_BY on) and rewrite the query. Goal: for each country with more than 1 customer, the country, the number of customers and their average creditLimit.</p><pre>SELECT country, customerName, COUNT(*), AVG(creditLimit)
FROM customers
WHERE COUNT(*) &gt; 1
GROUP BY country;</pre>`,
  answer:`SELECT country, COUNT(*) AS nbCustomers, AVG(creditLimit) AS avgLimit
FROM customers
GROUP BY country
HAVING COUNT(*) > 1;

-- Bug 1: customerName is neither aggregated nor in GROUP BY (ONLY_FULL_GROUP_BY error) - remove it.
-- Bug 2: an aggregate cannot be used in WHERE (rows are not grouped yet) - use HAVING.`,
  explain:`<p>If the names were wanted, use <code>GROUP_CONCAT(customerName)</code>.</p>`,
  rubric:['1: customerName removed (or aggregated)','1: HAVING COUNT(*) > 1','1: explanation of bug 1','1: explanation of bug 2'],
  run:true, expectRows:4 },

{ id:'s16-count-null', title:'Trace: COUNT and NULL by group', type:'trace', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>Table <code>customers</code> (13 rows; <code>salesRepEmployeeNumber</code> is NULL for customer 184 only). Rows by country: Australia 1, France 3, Japan 1, Norway 2 (one of them is customer 184), Spain 1, Sweden 2, USA 3.</p><p>Give the result of</p><pre>SELECT country, COUNT(*) AS n, COUNT(salesRepEmployeeNumber) AS reps
FROM customers
GROUP BY country
HAVING COUNT(*) &gt;= 2;</pre>`,
  answer:`country | n | reps
France  | 3 | 3
Norway  | 2 | 1
Sweden  | 2 | 2
USA     | 3 | 3
(4 rows; Australia, Japan, Spain have n = 1 and are removed by HAVING)`,
  explain:`<p>COUNT(*) counts rows, COUNT(col) skips NULL. Only Norway contains the NULL sales rep, so reps = 1 there.</p>`,
  rubric:['1: 4 groups kept (n >= 2)','1: n values correct','2: reps column correct, Norway = 1'] },

{ id:'s17-rollup', title:'WITH ROLLUP', type:'trace', marks:4, level:'hard', minutes:5, lang:'mysql',
  prompt:`<p>Table <code>sales(line, yr, total)</code>: (Cars, 2003, 10), (Cars, 2004, 20), (Bikes, 2003, 5).</p><p>Give the result of <code>SELECT line, yr, SUM(total) AS s FROM sales GROUP BY line, yr WITH ROLLUP;</code> and say how to tell a subtotal NULL from a real NULL.</p>`,
  answer:`line  | yr   | s
Bikes | 2003 | 5
Bikes | NULL | 5     (subtotal of Bikes)
Cars  | 2003 | 10
Cars  | 2004 | 20
Cars  | NULL | 30    (subtotal of Cars)
NULL  | NULL | 35    (grand total)

GROUPING(yr) = 1 on rolled-up rows (MySQL 8).`,
  explain:`<p>ROLLUP adds one subtotal row per prefix of the GROUP BY list and a grand-total row. The rolled-up columns show NULL. GROUPING(col) returns 1 for those rows.</p>`,
  rubric:['1: 3 detail rows','1: two subtotals','1: grand total 35','1: GROUPING() mentioned'] },

/* ---------- Subqueries ---------- */
{ id:'s18-scalar', title:'Scalar subquery: largest payment', type:'write', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>(a) Show customerNumber, checkNumber and amount of the payment(s) with the largest amount. (b) For the products of line <code>'Ships'</code>, show productName, buyPrice and the difference to the average buyPrice of ALL products (alias <code>diff</code>).</p>`,
  answer:`-- (a)
SELECT customerNumber, checkNumber, amount
FROM payments
WHERE amount = (SELECT MAX(amount) FROM payments);
-- (b)
SELECT productName, buyPrice,
       buyPrice - (SELECT AVG(buyPrice) FROM products) AS diff
FROM products
WHERE productLine = 'Ships';`,
  explain:`<p>The inner query runs first and returns one value, used by the outer query. Do not write <code>WHERE amount = MAX(amount)</code>: aggregates are not allowed in WHERE. ORDER BY amount DESC LIMIT 1 is accepted but returns only one row when there are ties.</p>`,
  rubric:['1: (a) subquery MAX(amount)','1: (a) comparison = in WHERE','1: (b) scalar subquery AVG in SELECT','1: (b) WHERE productLine and alias'],
  run:true },

{ id:'s19-in-exists', title:'IN versus EXISTS', type:'write', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Show the names of customers that have at least one <code>'Cancelled'</code> order: (a) with IN, (b) with EXISTS, (c) with a JOIN (no duplicates).</p>`,
  answer:`-- (a)
SELECT customerName FROM customers
WHERE customerNumber IN (SELECT customerNumber FROM orders WHERE status = 'Cancelled');
-- (b)
SELECT customerName FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.customerNumber = c.customerNumber AND o.status = 'Cancelled');
-- (c)
SELECT DISTINCT c.customerName
FROM customers c
JOIN orders o ON o.customerNumber = c.customerNumber
WHERE o.status = 'Cancelled';`,
  explain:`<p>The JOIN version repeats a customer once per cancelled order; DISTINCT removes duplicates. EXISTS is correlated and stops at the first match.</p>`,
  rubric:['1: (a) IN subquery with status filter','1: (b) correlated EXISTS','1: (b) correlation condition inside','1: (c) JOIN + DISTINCT'],
  pitfalls:['Forgetting DISTINCT in the join version.'],
  run:true, expectRows:3 },

{ id:'s20-notin-null', title:'NOT IN and NULL trap', type:'debug', marks:4, level:'hard', minutes:6, lang:'sql',
  prompt:`<p>The query must list the employees who are NOT the sales representative of any customer. It returns no row although several employees qualify.</p><pre>SELECT lastName
FROM employees
WHERE employeeNumber NOT IN
      (SELECT salesRepEmployeeNumber FROM customers);</pre><p>Hint: customer 184 has NULL as <code>salesRepEmployeeNumber</code>. (a) Explain why no row is returned. (b) Give two correct versions.</p>`,
  answer:`-- (a) The subquery returns a NULL. "x NOT IN (a, b, NULL)" means x<>a AND x<>b AND x<>NULL; the last test is UNKNOWN, so the whole condition is never TRUE and no row is returned.
-- (b) version 1: remove the NULLs
SELECT lastName
FROM employees
WHERE employeeNumber NOT IN
      (SELECT salesRepEmployeeNumber FROM customers
       WHERE salesRepEmployeeNumber IS NOT NULL);
-- (b) version 2: NOT EXISTS
SELECT lastName
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM customers c
                  WHERE c.salesRepEmployeeNumber = e.employeeNumber);`,
  explain:`<p>Rule: if the subquery of a NOT IN can return NULL, the query returns nothing. NOT EXISTS only tests whether a row exists and has no such trap, which is why the lecture prefers it. Both fixed versions return 4 employees (Murphy, Patterson, Firrelli, Bondur).</p>`,
  rubric:['1: NULL in the subquery result','1: three-valued logic: comparison UNKNOWN, never TRUE','1: version with IS NOT NULL filter','1: version with correlated NOT EXISTS'],
  run:true, expectRows:4 },

{ id:'s21-corr', title:'Correlated subquery: above the average of its group', type:'write', marks:5, level:'hard', minutes:7, lang:'sql',
  prompt:`<p>(a) List the products whose buyPrice is above the average buyPrice of their own productLine (productName, buyPrice). (b) List customers whose creditLimit is above the average creditLimit of their country (customerName, country, creditLimit).</p>`,
  answer:`-- (a)
SELECT productName, buyPrice
FROM products p1
WHERE buyPrice > (SELECT AVG(buyPrice)
                  FROM products
                  WHERE productLine = p1.productLine);
-- (b)
SELECT customerName, country, creditLimit
FROM customers c1
WHERE creditLimit > (SELECT AVG(creditLimit)
                     FROM customers
                     WHERE country = c1.country);`,
  explain:`<p>The inner query uses a column of the outer query (p1.productLine), so it is logically re-evaluated for each outer row. Alternative without correlation: join with a derived table of averages per group, or a window function <code>AVG(buyPrice) OVER (PARTITION BY productLine)</code> in a CTE.</p>`,
  rubric:['1: (a) subquery with AVG(buyPrice)','2: (a) correlation productLine = p1.productLine (inner table must not shadow the alias)','1: (b) AVG(creditLimit) subquery','1: (b) correlation on country'],
  pitfalls:['Missing correlation: compares with the global average.'],
  run:true, expectRows:4 },

{ id:'s22-derived', title:'Derived table: average lines per order', type:'write', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Compute the average number of lines per order (table <code>orderdetails</code>) using a derived table. Then give a corrected version if the inner query is written without an alias, and explain.</p>`,
  answer:`SELECT AVG(nbLines) AS avgLines
FROM (SELECT orderNumber, COUNT(*) AS nbLines
      FROM orderdetails
      GROUP BY orderNumber) t;

-- Without the alias "t" MySQL raises "Every derived table must have its own alias".`,
  explain:`<p>You cannot write <code>AVG(COUNT(*))</code>: nested aggregates are not allowed. Count per order first (inner), then average (outer).</p>`,
  rubric:['1: inner COUNT(*) GROUP BY orderNumber','1: outer AVG on the alias nbLines','1: derived table alias','1: explanation of mandatory alias'],
  pitfalls:['AVG(COUNT(*)) directly.'],
  run:true, expectRows:1 },

{ id:'s23-setops', title:'UNION, INTERSECT, EXCEPT', type:'write', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Using <code>customers(country)</code> and <code>offices(country)</code>: (a) all countries where we have a customer or an office, no duplicate; (b) countries with both; (c) countries with a customer but no office. (MySQL 8.0.31+ supports INTERSECT and EXCEPT.) Then: what is the difference between UNION and UNION ALL?</p>`,
  answer:`-- (a)
SELECT country FROM customers UNION SELECT country FROM offices;
-- (b)
SELECT country FROM customers INTERSECT SELECT country FROM offices;
-- (c)
SELECT country FROM customers EXCEPT SELECT country FROM offices;

-- UNION removes duplicate rows (sorts/hashes); UNION ALL keeps all rows and is faster.`,
  explain:`<p>Before MySQL 8.0.31 use IN / EXISTS for (b) and NOT IN / NOT EXISTS for (c). Both queries must have the same number of columns with compatible types.</p>`,
  rubric:['1: (a) UNION','1: (b) INTERSECT or IN/EXISTS','1: (c) EXCEPT or NOT IN/NOT EXISTS','1: UNION vs UNION ALL'],
  run:true },

{ id:'s24-subq-to-join', title:'Convert a subquery to a join', type:'convert', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Rewrite with a JOIN (no subquery). Keep exactly the same result.</p><pre>SELECT productName
FROM products
WHERE productCode IN (SELECT productCode
                      FROM orderdetails
                      WHERE quantityOrdered &gt; 55);</pre>`,
  answer:`SELECT DISTINCT p.productName
FROM products p
JOIN orderdetails d ON d.productCode = p.productCode
WHERE d.quantityOrdered > 55;`,
  explain:`<p>DISTINCT is needed: a product ordered in several big lines would otherwise repeat. IN never duplicates; a JOIN does.</p>`,
  rubric:['1: JOIN on productCode','1: filter quantityOrdered > 55','2: DISTINCT with explanation'],
  pitfalls:['Missing DISTINCT.'],
  run:true },

/* ---------- Beyond the basics ---------- */
{ id:'s25-case', title:'CASE: customer tiers', type:'write', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`<p>Show customerNumber, customerName and a column <code>tier</code>: <code>'High'</code> if creditLimit &gt;= 100000, <code>'Medium'</code> if &gt;= 50000, else <code>'Low'</code>.</p>`,
  answer:`SELECT customerNumber, customerName,
       CASE WHEN creditLimit >= 100000 THEN 'High'
            WHEN creditLimit >= 50000  THEN 'Medium'
            ELSE 'Low' END AS tier
FROM customers;`,
  explain:`<p>CASE tests the WHEN branches in order and stops at the first true one, so the largest threshold goes first. Do not forget END.</p>`,
  rubric:['1: CASE ... END with alias','1: branches in the correct order','1: ELSE branch'],
  pitfalls:['Smallest threshold first: everything becomes Medium.'],
  run:true, expectRows:13 },

{ id:'s26-cte', title:'CTE: customers above average sales', type:'write', marks:6, level:'hard', minutes:9, lang:'sql',
  prompt:`<p>Using a CTE, show the name and total sales (<code>SUM(quantityOrdered * priceEach)</code> over all their orders) of the customers whose total sales is above the average total sales of customers who ordered. Biggest first.</p><p>Tables: <code>orders(orderNumber, customerNumber)</code>, <code>orderdetails(orderNumber, quantityOrdered, priceEach)</code>, <code>customers(customerNumber, customerName)</code>.</p>`,
  answer:`WITH customer_sales AS (
  SELECT o.customerNumber,
         SUM(d.quantityOrdered * d.priceEach) AS sales
  FROM orders o
  JOIN orderdetails d ON d.orderNumber = o.orderNumber
  GROUP BY o.customerNumber
)
SELECT c.customerName, cs.sales
FROM customer_sales cs
JOIN customers c ON c.customerNumber = cs.customerNumber
WHERE cs.sales > (SELECT AVG(sales) FROM customer_sales)
ORDER BY cs.sales DESC;`,
  explain:`<p>The CTE is a named temporary result, referenced twice (join and average) without repeating the query. Needs MySQL 8.0. The same with derived tables would repeat the inner query.</p>`,
  rubric:['1: WITH name AS (...)','2: CTE sums per customer with correct join and GROUP BY','1: join back to customers','1: scalar subquery AVG(sales) from the CTE','1: ORDER BY DESC'],
  run:true, expectRows:4 },

{ id:'s27-segments', title:'Two CTEs: amount owed (fan-out)', type:'write', marks:8, level:'hard', minutes:12, lang:'sql',
  prompt:`<p>For every customer (including those without orders or payments) show customerName, the amount owed (total ordered minus total paid, missing values count as 0), and the remaining credit (<code>creditLimit - owed</code>). Order by owed descending.</p><p>Tables: <code>customers</code>, <code>orders(orderNumber, customerNumber)</code>, <code>orderdetails(orderNumber, quantityOrdered, priceEach)</code>, <code>payments(customerNumber, amount)</code>. Explain why you must not join orderdetails and payments directly.</p>`,
  answer:`WITH ordered AS (
  SELECT o.customerNumber, SUM(d.quantityOrdered * d.priceEach) AS amt
  FROM orders o JOIN orderdetails d ON d.orderNumber = o.orderNumber
  GROUP BY o.customerNumber),
paid AS (
  SELECT customerNumber, SUM(amount) AS amt
  FROM payments GROUP BY customerNumber)
SELECT c.customerName,
       COALESCE(od.amt, 0) - COALESCE(pd.amt, 0) AS owed,
       c.creditLimit - (COALESCE(od.amt, 0) - COALESCE(pd.amt, 0)) AS remainingCredit
FROM customers c
LEFT JOIN ordered od ON od.customerNumber = c.customerNumber
LEFT JOIN paid    pd ON pd.customerNumber = c.customerNumber
ORDER BY owed DESC;

-- Joining orderdetails and payments directly pairs every order line with every payment of the customer (fan-out), so the sums are multiplied. Sum each table separately first.`,
  explain:`<p>The two CTEs return one row per customer, so joining them cannot multiply rows. LEFT JOIN from customers keeps customers with no orders or no payments; COALESCE turns the resulting NULL into 0 (NULL arithmetic gives NULL).</p>`,
  rubric:['2: CTE ordered (sum per customer)','2: CTE paid (sum per customer)','1: LEFT JOINs from customers','1: COALESCE for NULL','1: owed and remainingCredit','1: fan-out explanation'],
  pitfalls:['Joining all tables in one query and summing: totals are wrong.','Inner joins: customers without orders disappear.'],
  run:true, expectRows:13 },

{ id:'s28-recursive', title:'Recursive CTE: organisation tree', type:'write', marks:6, level:'hard', minutes:9, lang:'sql',
  prompt:`<p>Table <code>employees(employeeNumber, lastName, reportsTo, ...)</code>; the top manager has <code>reportsTo</code> NULL.</p><p>(a) Write a recursive CTE listing every employee with its level in the hierarchy (top manager = 1), ordered by level. (b) When does the recursion stop? (c) What is the advantage over a self join?</p>`,
  answer:`-- (a)
WITH RECURSIVE org AS (
  SELECT employeeNumber, lastName, reportsTo, 1 AS lvl
  FROM employees
  WHERE reportsTo IS NULL
  UNION ALL
  SELECT e.employeeNumber, e.lastName, e.reportsTo, o.lvl + 1
  FROM employees e
  JOIN org o ON e.reportsTo = o.employeeNumber
)
SELECT * FROM org ORDER BY lvl;
-- (b) Stops when the recursive step returns no new row.
-- (c) A self join reaches only one level; the recursive CTE walks the whole tree whatever its depth.`,
  explain:`<p>Anchor member = starting rows; recursive member joins the table to the CTE itself; UNION ALL combines. Wrong join direction (<code>e.employeeNumber = o.reportsTo</code>) walks upwards and returns nothing.</p>`,
  rubric:['1: WITH RECURSIVE','1: anchor with reportsTo IS NULL and lvl 1','2: recursive step with correct join and lvl + 1','1: stop condition','1: advantage over self join'],
  run:true, expectRows:9 },

{ id:'s29-trace-recursive', title:'Trace: recursive CTE', type:'trace', marks:3, level:'medium', minutes:4, lang:'sql',
  prompt:`<p>What does this return?</p><pre>WITH RECURSIVE n AS (
  SELECT 1 AS i
  UNION ALL
  SELECT i + 1 FROM n WHERE i &lt; 5
)
SELECT SUM(i) AS s, COUNT(*) AS c FROM n;</pre>`,
  answer:`n produces i = 1, 2, 3, 4, 5 (stops when i = 5 because WHERE i < 5 fails).
Result: s = 15, c = 5`,
  explain:`<p>Without the WHERE condition the recursion would never stop (MySQL stops it with an error at cte_max_recursion_depth = 1000).</p>`,
  rubric:['1: rows 1 to 5 generated','1: s = 15','1: c = 5'] },

{ id:'s30-rank-trace', title:'Trace: ROW_NUMBER, RANK, DENSE_RANK', type:'trace', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>Table <code>scores(name, pts)</code>: Ann 100, Bob 100, Cy 80, Di 60.</p><pre>SELECT name, pts,
       ROW_NUMBER() OVER (ORDER BY pts DESC) AS rn,
       RANK()       OVER (ORDER BY pts DESC) AS rk,
       DENSE_RANK() OVER (ORDER BY pts DESC) AS dr
FROM scores;</pre><p>Write the result table (Ann before Bob for the row number).</p>`,
  answer:`name | pts | rn | rk | dr
Ann  | 100 | 1  | 1  | 1
Bob  | 100 | 2  | 1  | 1
Cy   | 80  | 3  | 3  | 2
Di   | 60  | 4  | 4  | 3`,
  explain:`<p>ROW_NUMBER never repeats (ties broken arbitrarily). RANK gives ties the same rank and leaves gaps (1, 1, 3). DENSE_RANK gives ties the same rank without gaps (1, 1, 2).</p>`,
  rubric:['1: rn 1,2,3,4','2: rk 1,1,3,4','1: dr 1,1,2,3'] },

{ id:'s31-topn', title:'Top 2 products of each product line', type:'write', marks:6, level:'hard', minutes:9, lang:'sql',
  prompt:`<p>Show, for each productLine, the 2 best-selling products (by total <code>quantityOrdered</code>), with productLine, productName, sold and rank. Ties for rank 2 must all appear. Explain why the window function cannot be filtered in the WHERE of the same SELECT.</p>`,
  answer:`WITH qty AS (
  SELECT p.productLine, p.productName, SUM(d.quantityOrdered) AS sold
  FROM products p
  JOIN orderdetails d ON d.productCode = p.productCode
  GROUP BY p.productCode, p.productLine, p.productName),
ranked AS (
  SELECT *, RANK() OVER (PARTITION BY productLine ORDER BY sold DESC) AS rnk
  FROM qty)
SELECT productLine, productName, sold, rnk
FROM ranked
WHERE rnk <= 2
ORDER BY productLine, rnk;

-- WHERE is evaluated before SELECT, where window functions are computed, so rnk does not exist in WHERE: wrap in a CTE / derived table and filter outside.`,
  explain:`<p>RANK keeps ties; ROW_NUMBER would cut ties arbitrarily; DENSE_RANK would return more rows when ties exist. PARTITION BY restarts the ranking for each line.</p>`,
  rubric:['1: sum of quantity per product','2: RANK() OVER (PARTITION BY productLine ORDER BY sold DESC)','1: filtering rnk <= 2 outside the window query','1: ORDER BY','1: explanation'],
  pitfalls:['LIMIT 2 (gives 2 rows overall, not per group).'],
  run:true, expectRows:12 },

{ id:'s32-lag', title:'LAG and LEAD', type:'write', marks:5, level:'medium', minutes:7, lang:'sql',
  prompt:`<p>Table <code>payments(customerNumber, checkNumber, paymentDate, amount)</code>.</p><p>For each payment show customerNumber, paymentDate, amount, the amount of the previous payment of the same customer (<code>prev</code>) and the difference <code>amount - prev</code> (<code>diff</code>). Order by customer and date. What is <code>prev</code> for the first payment of a customer?</p>`,
  answer:`SELECT customerNumber, paymentDate, amount,
       LAG(amount) OVER (PARTITION BY customerNumber ORDER BY paymentDate) AS prev,
       amount - LAG(amount) OVER (PARTITION BY customerNumber
                                  ORDER BY paymentDate) AS diff
FROM payments
ORDER BY customerNumber, paymentDate;

-- NULL (no previous row in the partition; LAG(amount, 1, 0) would give a default 0).`,
  explain:`<p>LAG looks at the previous row of the window, LEAD at the next. PARTITION BY customer restarts at each customer; ORDER BY inside OVER defines "previous".</p>`,
  rubric:['1: LAG(amount)','1: PARTITION BY customerNumber','1: ORDER BY paymentDate inside OVER','1: diff expression','1: NULL for first row'],
  run:true, expectRows:29 },

{ id:'s33-running', title:'Running total and moving average', type:'write', marks:5, level:'hard', minutes:8, lang:'sql',
  prompt:`<p>(a) For each payment show customerNumber, paymentDate, amount and the cumulative amount paid so far by that customer (<code>running_total</code>). (b) Show a 3-payment moving average of the amount over all payments ordered by date (the current and 2 previous payments).</p>`,
  answer:`-- (a)
SELECT customerNumber, paymentDate, amount,
       SUM(amount) OVER (PARTITION BY customerNumber
                         ORDER BY paymentDate
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM payments;
-- (b)
SELECT paymentDate, amount,
       AVG(amount) OVER (ORDER BY paymentDate
                         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg
FROM payments;`,
  explain:`<p>The frame says which rows of the partition feed the aggregate for the current row. Frame (a) = from the first row to the current one. Frame (b) = 3 rows. Careful: with ORDER BY and no frame, the default is RANGE UNBOUNDED PRECEDING, which treats equal dates as peers.</p>`,
  rubric:['1: SUM(...) OVER','1: PARTITION BY customerNumber ORDER BY paymentDate','1: frame UNBOUNDED PRECEDING to CURRENT ROW','1: AVG(...) OVER with ORDER BY','1: frame 2 PRECEDING and CURRENT ROW'],
  run:true, expectRows:29 },

{ id:'s34-frame-trace', title:'Trace: running sum, LEAD, moving average', type:'trace', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`<p>Table <code>m(d, v)</code>: (1, 10), (2, 20), (3, 30), (4, 40).</p><pre>SELECT d, v,
       SUM(v)  OVER (ORDER BY d) AS run,
       LEAD(v) OVER (ORDER BY d) AS nxt,
       AVG(v)  OVER (ORDER BY d ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS ma
FROM m;</pre><p>Write the result.</p>`,
  answer:`d | v  | run | nxt  | ma
1 | 10 | 10  | 20   | 10
2 | 20 | 30  | 30   | 15
3 | 30 | 60  | 40   | 20
4 | 40 | 100 | NULL | 30`,
  explain:`<p>ma for d=4 is (20+30+40)/3 = 30; for d=1 only one row exists in the frame, so 10. LEAD of the last row has no next row: NULL.</p>`,
  rubric:['1: run column','1: nxt with NULL at the end','2: ma column (10, 15, 20, 30)','1: all four rows kept'] },

{ id:'s35-window-vs-group', title:'GROUP BY versus window function', type:'convert', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Write for each query the version asked. (a) GROUP BY: total creditLimit per country. (b) Window function: every customer row (customerName, country, creditLimit) plus the total creditLimit of its country, and the share <code>creditLimit / total</code>. How many rows does each return for the 13 customers in 7 countries?</p>`,
  answer:`-- (a)
SELECT country, SUM(creditLimit) AS total
FROM customers GROUP BY country;            -- 7 rows
-- (b)
SELECT customerName, country, creditLimit,
       SUM(creditLimit) OVER (PARTITION BY country) AS total,
       creditLimit / SUM(creditLimit) OVER (PARTITION BY country) AS share
FROM customers;                              -- 13 rows`,
  explain:`<p>GROUP BY collapses n rows into one per group; a window function keeps every row and adds the group value next to it.</p>`,
  rubric:['1: GROUP BY query','1: SUM OVER (PARTITION BY country)','1: ratio','1: 7 and 13 rows'],
  run:true },

/* ---------- Functions, DML, text ---------- */
{ id:'s36-functions', title:'Trace: date, string and NULL functions', type:'trace', marks:6, level:'medium', minutes:6, lang:'mysql',
  prompt:`<p>Give the value returned by each MySQL expression.</p><ol type="a"><li><code>DATEDIFF('2005-03-10', '2005-03-01')</code></li><li><code>DATE_ADD('2005-01-31', INTERVAL 1 MONTH)</code></li><li><code>DATE_FORMAT('2005-03-09', '%Y-%m')</code></li><li><code>LAST_DAY('2005-02-10')</code></li><li><code>CONCAT('Mr ', 'Bow')</code> and <code>CONCAT('a', NULL)</code></li><li><code>COALESCE(NULL, 0, 5)</code></li></ol>`,
  answer:`(a) 9
(b) 2005-02-28 (clipped to the end of February)
(c) 2005-03
(d) 2005-02-28
(e) 'Mr Bow' and NULL
(f) 0 (first non-NULL argument)`,
  explain:`<p>DATEDIFF(d1, d2) = d1 - d2 in days. CONCAT returns NULL if any argument is NULL; use CONCAT_WS or COALESCE to protect it.</p>`,
  rubric:['1: (a)','1: (b)','1: (c)','1: (d)','1: (e) both','1: (f)'] },

{ id:'s37-dates', title:'Late orders and monthly sales', type:'write', marks:5, level:'medium', minutes:7, lang:'mysql',
  prompt:`<p>(a) Using <code>orders(orderNumber, orderDate, requiredDate, shippedDate, status)</code>, show orders shipped after their required date with the number of days late (<code>daysLate</code>). (b) Show sales per month: month formatted as <code>2005-03</code> and <code>SUM(quantityOrdered * priceEach)</code>, ordered by month (tables orders, orderdetails). (c) Due date = today + 30 days.</p>`,
  answer:`(a) SELECT orderNumber, DATEDIFF(shippedDate, requiredDate) AS daysLate
    FROM orders
    WHERE shippedDate > requiredDate;
(b) SELECT DATE_FORMAT(o.orderDate, '%Y-%m') AS month,
           SUM(d.quantityOrdered * d.priceEach) AS sales
    FROM orders o
    JOIN orderdetails d ON d.orderNumber = o.orderNumber
    GROUP BY month
    ORDER BY month;
(c) SELECT DATE_ADD(CURDATE(), INTERVAL 30 DAY) AS due;`,
  explain:`<p>MySQL accepts the alias in GROUP BY; standard SQL needs the expression. Unshipped orders have shippedDate NULL: the comparison is UNKNOWN and they are not listed, which is what we want in (a).</p>`,
  rubric:['1: (a) DATEDIFF and condition','1: (b) DATE_FORMAT with %Y-%m','1: (b) join + SUM + GROUP BY month','1: (b) ORDER BY','1: (c) DATE_ADD with INTERVAL 30 DAY'] },

{ id:'s38-dml', title:'INSERT, UPDATE, DELETE', type:'write', marks:6, level:'medium', minutes:8, lang:'sql',
  prompt:`<p>(a) Insert a customer 200, <code>'New Shop'</code>, country <code>'Vietnam'</code>, creditLimit 30000 (columns customerNumber, customerName, country, creditLimit). (b) Increase by 10% the creditLimit of all French customers. (c) Delete the customers that have no order. (d) What happens if you forget the WHERE in (b) or (c)?</p>`,
  answer:`-- (a)
INSERT INTO customers (customerNumber, customerName, country, creditLimit)
VALUES (200, 'New Shop', 'Vietnam', 30000);
-- (b)
UPDATE customers
SET creditLimit = creditLimit * 1.10
WHERE country = 'France';
-- (c)
DELETE FROM customers
WHERE NOT EXISTS (SELECT 1 FROM orders o
                  WHERE o.customerNumber = customers.customerNumber);
-- (d) Every row of the table is updated / deleted.`,
  explain:`<p>List the columns in INSERT so the order of values is explicit. The subquery in (c) is correlated by the table name. NOT IN also works when orders.customerNumber has no NULL. Run a SELECT with the same WHERE first, or use a transaction, before a mass change.</p>`,
  rubric:['1: INSERT with columns and values','1: UPDATE SET expression','1: UPDATE WHERE country','1: DELETE with NOT EXISTS / NOT IN','1: DELETE correct correlation','1: (d) all rows affected'],
  pitfalls:['UPDATE without WHERE.'],
  run:true },

{ id:'s39-fulltext', title:'Full-text search', type:'short', marks:5, level:'medium', minutes:6, lang:'mysql',
  prompt:`<p>(a) Give two weaknesses of <code>LIKE '%word%'</code> for text search. (b) What data structure does a full-text index use? (c) Write the statement creating a FULLTEXT index on <code>products(productName)</code>. (d) Write a query returning products containing <code>Ford</code> but not <code>Truck</code>.</p>`,
  answer:`(a) Scans the whole table (a leading % cannot use an index); no relevance ranking; hard to combine terms (X but not Y).
(b) An inverted index: word -> rows containing it.
(c) CREATE FULLTEXT INDEX ft_name ON products(productName);
(d) SELECT productName FROM products
    WHERE MATCH(productName) AGAINST('+Ford -Truck' IN BOOLEAN MODE);`,
  explain:`<p>Natural-language mode (default) ranks results by relevance score; boolean mode uses + (must), - (must not), * (prefix). Stop-words and words shorter than innodb_ft_min_token_size (3) are ignored.</p>`,
  rubric:['1: two weaknesses','1: inverted index','1: CREATE FULLTEXT INDEX','2: MATCH ... AGAINST with + and - in BOOLEAN MODE'] },

{ id:'s40-explain-query', title:'Read a query in words', type:'explain', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>Say in one sentence what the query returns and name every SQL feature used.</p><pre>WITH qty AS (
  SELECT productCode, SUM(quantityOrdered) AS sold
  FROM orderdetails GROUP BY productCode)
SELECT p.productName, q.sold,
       RANK() OVER (ORDER BY q.sold DESC) AS rnk
FROM qty q JOIN products p ON p.productCode = q.productCode
WHERE q.sold &gt; 100;</pre>`,
  answer:`It returns the products sold more than 100 units in total, with the total and a sales rank (1 = best, ties share the rank).
Features: CTE (qty), aggregate SUM with GROUP BY in the CTE, inner JOIN to products, WHERE on the CTE column, window function RANK() OVER (ORDER BY ...).`,
  explain:`<p>Note: the window function is evaluated after WHERE, so the rank is computed only among products with sold &gt; 100.</p>`,
  rubric:['1: correct meaning (products with total > 100)','1: CTE + GROUP BY/SUM','1: JOIN','1: RANK window function, ranked among the filtered rows'] },

{ id:'s41-design-query', title:'Choose the right tool', type:'design', marks:5, level:'hard', minutes:6, lang:'text',
  prompt:`<p>For each need, name the SQL feature you would use and justify in one line.</p><ol type="a"><li>Customers with no payment at all.</li><li>The 3 most expensive products of every product line.</li><li>Total per product line AND grand total in the same result.</li><li>All employees below the president, at every depth.</li><li>Each order's value compared with the previous order of the same customer.</li></ol>`,
  answer:`(a) LEFT JOIN ... IS NULL or NOT EXISTS: anti-join.
(b) Window function RANK/ROW_NUMBER with PARTITION BY productLine in a CTE, filter rank <= 3.
(c) GROUP BY productLine WITH ROLLUP: subtotals and grand total.
(d) Recursive CTE: unknown depth, a self join gives one level.
(e) LAG() OVER (PARTITION BY customerNumber ORDER BY orderDate).`,
  explain:`<p>Each choice follows the lecture: anti-join for missing, window for per-group ranking and comparisons, ROLLUP for subtotals, recursive CTE for hierarchies.</p>`,
  rubric:['1: (a)','1: (b)','1: (c)','1: (d)','1: (e)'] }
]});
