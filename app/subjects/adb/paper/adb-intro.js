window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'adb-intro', items: [
{ id:'i1-promises', title:'The four promises of a DBMS', type:'short', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`<p>A DBMS keeps four promises to the application that uses it.</p><p>(a) Name the four promises. (b) For each one, give a few words saying what it means.</p>`,
  answer:`Store: data survives crashes and power cuts.
Find: the right rows are found fast (indexes, query optimiser).
Share: many users work at the same time.
Protect: data stays correct, consistent and secure.`,
  explain:`<p>These are the four verbs of Lecture 00. Each later lecture develops one: indexes (find), transactions and replication (share, store), security and injection (protect).</p>`,
  rubric:['1: Store and Find named with correct meaning','1: Share named with correct meaning','1: Protect named with correct meaning'],
  pitfalls:['Writing "backup" or "speed" only, without linking to the promise.'] },

{ id:'i2-problems', title:'Match the problem to the lecture', type:'short', marks:4, level:'easy', minutes:4, lang:'text',
  prompt:`<p>For each real-life complaint, say which topic of the course solves it.</p><ol type="a"><li>"The query takes 30 seconds."</li><li>"Two customers bought the last item."</li><li>"The server died at 2 a.m."</li><li>"A user typed <code>' OR 1=1 --</code> in the login form."</li></ol>`,
  answer:`(a) Indexing (and partitioning), lecture L03.
(b) Transactions and isolation / locking, L04.
(c) Replication (a replica takes over), L04.
(d) SQL injection: use prepared statements, L05.`,
  explain:`<p>Other pairs from the lecture: "same query typed in five places" is views and procedures (L02); "every record has different fields" is JSON / NoSQL (L05, L06); "too much data for one machine" is big data (L07).</p>`,
  rubric:['1: (a) index / L03','1: (b) transactions / concurrency control','1: (c) replication','1: (d) prepared statements / SQL injection'] },

{ id:'i3-keys', title:'Primary, foreign and unique keys', type:'short', marks:4, level:'easy', minutes:4, lang:'text',
  prompt:`<p>(a) Define a primary key and give two rules it follows. (b) Define a foreign key and the rule it enforces. (c) What is a unique (candidate) key? (d) Which column(s) form the primary key of <code>orderdetails</code>?</p>`,
  answer:`(a) A primary key identifies each row. At most one per table, never NULL; it can have several columns.
(b) A foreign key is a column that points to a key of another table, e.g. orders.customerNumber -> customers.customerNumber. It enforces referential integrity: no order without an existing customer.
(c) A unique key is another column (or set) whose values are all different (UNIQUE); a table can have many.
(d) (orderNumber, productCode) - a composite key.`,
  explain:`<p>The primary key is also a unique key but cannot be NULL. A UNIQUE column may allow NULL in MySQL. A foreign key may be NULL if the relationship is optional (for example <code>customers.salesRepEmployeeNumber</code>).</p>`,
  rubric:['1: PK: identifies row, one per table, not NULL','1: FK: points to key of another table + referential integrity','1: unique key defined','1: composite key (orderNumber, productCode)'],
  pitfalls:['Saying a table may have several primary keys.','Giving only orderNumber as key of orderdetails.'] },

{ id:'i4-schema-read', title:'Reading the classicmodels schema', type:'short', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`<p>Schema (PK underlined by name, FK marked):</p><pre>customers(customerNumber, customerName, city, country, salesRepEmployeeNumber FK-&gt;employees, creditLimit)
employees(employeeNumber, lastName, firstName, officeCode FK-&gt;offices, reportsTo FK-&gt;employees, jobTitle)
orders(orderNumber, orderDate, shippedDate, status, customerNumber FK-&gt;customers)
orderdetails(orderNumber FK, productCode FK, quantityOrdered, priceEach, orderLineNumber)
products(productCode, productName, productLine FK-&gt;productlines, quantityInStock, buyPrice, MSRP)</pre><p>(a) Which tables must you join to list each order with the product names it contains? (b) Give the join conditions. (c) Which foreign key is a self-reference, and what does it model?</p>`,
  answer:`(a) orders, orderdetails, products (customers too if the customer name is wanted).
(b) orders.orderNumber = orderdetails.orderNumber
    orderdetails.productCode = products.productCode
(c) employees.reportsTo -> employees.employeeNumber: the manager of an employee (hierarchy).`,
  explain:`<p>orderdetails is the bridge table of the many-to-many relationship between orders and products, so you always pass through it.</p>`,
  rubric:['1: orders, orderdetails, products','2: both join conditions (1 each)','1: reportsTo = manager hierarchy'],
  pitfalls:['Joining orders directly to products (no common column).'] },

{ id:'i5-select-basic', title:'Customers from France', type:'write', marks:3, level:'easy', minutes:3, lang:'sql',
  prompt:`<p>Table <code>customers(customerNumber, customerName, city, country, creditLimit)</code>.</p><p>List name, city and credit limit of customers in France, highest credit limit first.</p>`,
  answer:`SELECT customerName, city, creditLimit
FROM customers
WHERE country = 'France'
ORDER BY creditLimit DESC;`,
  explain:`<p>WHERE filters rows, ORDER BY ... DESC sorts descending (default is ASC). String literals use single quotes.</p>`,
  rubric:['1: correct SELECT list and FROM','1: WHERE country = \'France\'','1: ORDER BY creditLimit DESC'],
  pitfalls:['Forgetting DESC.','Double quotes around the string (works in MySQL but not standard).'],
  run:true, expectRows:3 },

{ id:'i6-between', title:'Motorcycles with a mid price', type:'write', marks:3, level:'easy', minutes:3, lang:'sql',
  prompt:`<p>Table <code>products(productCode, productName, productLine, buyPrice, ...)</code>.</p><p>Show code, name and buyPrice of the products of line <code>'Motorcycles'</code> whose buyPrice is from 50 to 100 (both included).</p>`,
  answer:`SELECT productCode, productName, buyPrice
FROM products
WHERE productLine = 'Motorcycles'
  AND buyPrice BETWEEN 50 AND 100;`,
  explain:`<p>BETWEEN is inclusive. Equivalent: <code>buyPrice &gt;= 50 AND buyPrice &lt;= 100</code>.</p>`,
  rubric:['1: correct table and columns','1: productLine condition','1: BETWEEN (or two comparisons) with AND'],
  run:true, expectRows:1 },

{ id:'i7-null', title:'Orders not shipped yet', type:'debug', marks:3, level:'easy', minutes:3, lang:'sql',
  prompt:`<p>The query below should list orders that have not been shipped (<code>shippedDate</code> is empty) but returns no rows. Find and fix the error, and explain.</p><pre>SELECT orderNumber, orderDate, status
FROM orders
WHERE shippedDate = NULL;</pre>`,
  answer:`SELECT orderNumber, orderDate, status
FROM orders
WHERE shippedDate IS NULL;

-- Bug: "= NULL" is never true (comparison with NULL is unknown). Use IS NULL.`,
  explain:`<p>NULL means unknown, so <code>x = NULL</code>, even <code>NULL = NULL</code>, evaluates to UNKNOWN and WHERE keeps only TRUE rows. Use IS NULL / IS NOT NULL.</p>`,
  rubric:['1: IS NULL used','1: rest of query unchanged and correct','1: explanation (comparison with NULL is unknown)'],
  run:true, expectRows:11 },

{ id:'i8-like-in', title:'LIKE, IN and NOT IN', type:'write', marks:4, level:'easy', minutes:4, lang:'sql',
  prompt:`<p>Table <code>employees(employeeNumber, lastName, firstName, officeCode, reportsTo, jobTitle)</code>.</p><p>(a) Employees whose last name starts with <code>'B'</code>. (b) Employees working in office 1, 2 or 3. (c) Employees whose job title is not <code>'Sales Rep'</code>.</p>`,
  answer:`-- (a)
SELECT * FROM employees WHERE lastName LIKE 'B%';
-- (b)
SELECT * FROM employees WHERE officeCode IN (1, 2, 3);
-- (c)
SELECT * FROM employees WHERE jobTitle <> 'Sales Rep';`,
  explain:`<p>% matches any string (also empty), _ matches exactly one character. <code>!=</code> and <code>NOT jobTitle = ...</code> are also accepted for (c).</p>`,
  rubric:['1: LIKE with % wildcard','1: IN list','1: negation of equality (<>, !=, NOT)','1: three correct complete queries'],
  run:true },

{ id:'i9-eval-order', title:'Logical order of a SELECT', type:'short', marks:3, level:'medium', minutes:4, lang:'text',
  prompt:`<p>(a) Write the logical evaluation order of the clauses FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT. (b) Consequently: why does <code>SELECT price*qty AS total FROM t WHERE total &gt; 10</code> fail while <code>ORDER BY total</code> works?</p>`,
  answer:`(a) FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT (+ window functions) -> DISTINCT -> ORDER BY -> LIMIT/OFFSET.
(b) WHERE runs before SELECT, so the alias "total" does not exist yet. ORDER BY runs after SELECT, so it can use the alias.`,
  explain:`<p>The written order (SELECT first) differs from the evaluation order. Fix for WHERE: repeat the expression <code>WHERE price*qty &gt; 10</code> or use a derived table.</p>`,
  rubric:['1: FROM, WHERE, GROUP BY, HAVING in order','1: SELECT, DISTINCT, ORDER BY, LIMIT in order','1: alias reasoning'],
  pitfalls:['Putting SELECT first in the logical order.'] },

{ id:'i10-order-by', title:'Sort by an expression alias', type:'write', marks:3, level:'medium', minutes:4, lang:'sql',
  prompt:`<p>Table <code>orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)</code>.</p><p>Show orderNumber, orderLineNumber and the line subtotal (<code>quantityOrdered * priceEach</code>, alias <code>subtotal</code>) of the 5 biggest lines.</p>`,
  answer:`SELECT orderNumber, orderLineNumber,
       quantityOrdered * priceEach AS subtotal
FROM orderdetails
ORDER BY subtotal DESC
LIMIT 5;`,
  explain:`<p>ORDER BY can use the alias; LIMIT 5 keeps the first five rows after sorting.</p>`,
  rubric:['1: computed column with alias','1: ORDER BY subtotal DESC','1: LIMIT 5'],
  run:true, expectRows:5 },

{ id:'i11-trace-null', title:'Trace: NULL and COUNT', type:'trace', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>Table <code>t</code>:</p><table border="1" cellpadding="4"><tr><th>id</th><th>v</th></tr><tr><td>1</td><td>10</td></tr><tr><td>2</td><td>NULL</td></tr><tr><td>3</td><td>30</td></tr><tr><td>4</td><td>NULL</td></tr></table><p>Give the result of: <code>SELECT COUNT(*), COUNT(v), SUM(v), AVG(v) FROM t;</code> and of <code>SELECT id FROM t WHERE v &lt;&gt; 10;</code></p>`,
  answer:`COUNT(*) = 4, COUNT(v) = 2, SUM(v) = 40, AVG(v) = 20 (40 / 2, NULLs ignored).
Second query: id = 3 only (rows with v NULL give UNKNOWN and are dropped).`,
  explain:`<p>Aggregates skip NULL, except COUNT(*). AVG divides by the number of non-NULL values, not by 4.</p>`,
  rubric:['1: COUNT(*)=4 and COUNT(v)=2','1: SUM=40','1: AVG=20','1: second query returns only id 3'],
  pitfalls:['AVG = 10 (dividing by 4).'] },

{ id:'i12-relalg', title:'Relational algebra translation', type:'convert', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>Translate to SQL (a) and to relational algebra (b), on <code>customers(customerNumber, customerName, country, creditLimit)</code>: the names of customers from the USA with creditLimit above 50000.</p>`,
  answer:`-- (a)
SELECT customerName FROM customers WHERE country = 'USA' AND creditLimit > 50000;
-- (b)
pi_customerName( sigma_{country='USA' AND creditLimit>50000}(customers) )`,
  explain:`<p>SELECT = projection (pi), WHERE = selection (sigma), FROM = relation, JOIN = natural / theta join. Note: SQL keeps duplicates, relational algebra is a set (no duplicates), so SELECT DISTINCT matches it exactly.</p>`,
  rubric:['1: SQL projection and table','1: SQL WHERE with two conditions','1: pi on the outside','1: sigma with the condition inside'] },

{ id:'i13-declarative', title:'Declarative language and SQL families', type:'short', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`<p>(a) Why is SQL called declarative? (b) Put these statements in their family (DDL, DML, DQL, TCL): CREATE TABLE, INSERT, SELECT, COMMIT, DROP.</p>`,
  answer:`(a) You say WHAT result you want; the DBMS (optimiser) decides HOW to compute it (indexes, join order).
(b) DDL: CREATE TABLE, DROP. DML: INSERT. DQL: SELECT. TCL: COMMIT.`,
  explain:`<p>DCL (GRANT, REVOKE) is the security family; the lecture groups it with TCL.</p>`,
  rubric:['1: what not how','1: DDL items correct','1: DML/DQL/TCL items correct'] },

{ id:'i14-join-keys', title:'Which join to use', type:'design', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<p>For each need, choose INNER JOIN, LEFT JOIN or a self join and name the tables:</p><ol type="a"><li>Orders with the name of their customer.</li><li>All customers, even those without orders, with their order numbers.</li><li>Each employee with the last name of their manager.</li><li>Customers who never ordered.</li></ol>`,
  answer:`(a) INNER JOIN orders - customers ON customerNumber.
(b) customers LEFT JOIN orders ON customerNumber (customers on the left).
(c) Self join: employees e JOIN employees m ON m.employeeNumber = e.reportsTo (LEFT JOIN to keep the top manager).
(d) customers LEFT JOIN orders ... WHERE orders.orderNumber IS NULL (anti-join).`,
  explain:`<p>Use INNER when only matching pairs matter, LEFT when every row of the left table must survive. Anti-join = LEFT JOIN + IS NULL on the right key.</p>`,
  rubric:['1: (a) inner join','1: (b) left join, customers left','1: (c) self join with aliases','1: (d) left join + IS NULL'] },

{ id:'i15-first-query', title:'Write your first join (practical work)', type:'write', marks:4, level:'medium', minutes:5, lang:'sql',
  prompt:`<p>Tables <code>employees(employeeNumber, lastName, firstName, officeCode, reportsTo, jobTitle)</code> and <code>offices(officeCode, city, country)</code>.</p><p>Show each employee's last name, first name and the city of their office.</p>`,
  answer:`SELECT e.lastName, e.firstName, f.city
FROM employees e
JOIN offices f ON f.officeCode = e.officeCode;`,
  explain:`<p>officeCode is the foreign key in employees and the primary key in offices. Aliases e and f shorten the query. Using <code>USING (officeCode)</code> is also accepted.</p>`,
  rubric:['1: correct columns','1: JOIN offices','1: ON condition on officeCode','1: aliases or qualified names, no ambiguity'],
  run:true, expectRows:9 }
]});
