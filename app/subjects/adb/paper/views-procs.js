window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'views-procs', items: [

{ id:'v1-create', title:'A view of USA customers', type:'write', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`Table <code>customers(customerNumber, customerName, city, country, salesRepEmployeeNumber, creditLimit)</code>.<br>
(a) Create a view <code>usa_customers</code> that exposes <code>customerNumber, customerName, city, creditLimit</code> of the customers located in the USA.<br>
(b) Write a query that uses the view to list the names of those customers, biggest credit limit first.`,
  answer:`CREATE VIEW usa_customers AS
SELECT customerNumber, customerName, city, creditLimit
FROM customers
WHERE country = 'USA';

SELECT customerName
FROM usa_customers
ORDER BY creditLimit DESC;`,
  explain:`A view is a named query stored in the catalog; no data is copied. It is then used exactly like a table. <code>CREATE OR REPLACE VIEW</code> is also accepted. Listing the columns explicitly (not <code>SELECT *</code>) is good practice because <code>*</code> is expanded at CREATE time.`,
  rubric:['1: CREATE VIEW usa_customers AS ...','1: correct column list and WHERE country = USA','1: SELECT from the view with ORDER BY creditLimit DESC'],
  pitfalls:['Writing the filter in the outer query only and forgetting it must be inside the view definition.'],
  run:true, expectRows:3 },

{ id:'v2-join-agg', title:'Order totals view', type:'write', marks:4, level:'medium', minutes:6, lang:'sql',
  prompt:`Tables <code>orders(orderNumber, orderDate, status, customerNumber)</code> and <code>orderdetails(orderNumber, productCode, quantityOrdered, priceEach)</code>.<br>
(a) Create a view <code>v_order_total(orderNumber, customerNumber, total)</code> where <code>total</code> is the sum of <code>quantityOrdered * priceEach</code> of the order.<br>
(b) Using the view, list the 3 biggest orders (order number and total).`,
  answer:`CREATE VIEW v_order_total AS
SELECT o.orderNumber, o.customerNumber,
       SUM(d.quantityOrdered * d.priceEach) AS total
FROM orders o
JOIN orderdetails d ON d.orderNumber = o.orderNumber
GROUP BY o.orderNumber, o.customerNumber;

SELECT orderNumber, total
FROM v_order_total
ORDER BY total DESC
LIMIT 3;`,
  explain:`The join and GROUP BY are written once inside the view (simplification). Every non-aggregated selected column must be in GROUP BY. Because of GROUP BY and SUM, this view is <b>not updatable</b> and MySQL runs it with the TEMPTABLE algorithm.`,
  rubric:['1: join orders-orderdetails on orderNumber','1: SUM(quantityOrdered*priceEach) with alias total','1: GROUP BY on the selected non-aggregate columns','1: outer query ORDER BY total DESC LIMIT 3'],
  run:true, expectRows:3 },

{ id:'v3-join-view', title:'Staff and office view', type:'write', marks:3, level:'easy', minutes:4, lang:'sql',
  prompt:`Tables <code>employees(employeeNumber, lastName, firstName, officeCode, jobTitle)</code> and <code>offices(officeCode, city, country)</code>.<br>
Create a view <code>staff_details</code> with columns <code>employeeNumber, full_name, city, country</code> (full_name = first name, a space, last name). Then select the employees working in Paris.`,
  answer:`CREATE OR REPLACE VIEW staff_details AS
SELECT e.employeeNumber,
       CONCAT(e.firstName, ' ', e.lastName) AS full_name,
       o.city, o.country
FROM employees e
JOIN offices o ON o.officeCode = e.officeCode;

SELECT * FROM staff_details WHERE city = 'Paris';`,
  explain:`Same pattern as the lecture view <code>staff_details</code> (sakila). Naming the columns avoids duplicate-column errors (ERROR 1060) that <code>SELECT *</code> over several joined tables can cause. MySQL syntax with CONCAT; SQLite would use ||, so this is MySQL-only.`,
  rubric:['1: CREATE [OR REPLACE] VIEW with correct join','1: CONCAT for full_name with alias','1: SELECT from the view filtered on city'] },

{ id:'v4-security', title:'Views as a security layer', type:'short', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`The table <code>staff(staff_id, first_name, last_name, email, password, store_id)</code> holds sensitive data. A reporting account must read only staff id, names and store.<br>
(a) Write the statements to create the view <code>staff_public</code> and the account <code>report</code> with the right privilege only.<br>
(b) Name the two values of <code>SQL SECURITY</code> and say what each one checks.`,
  answer:`(a)
CREATE VIEW staff_public AS
SELECT staff_id, first_name, last_name, store_id FROM staff;

CREATE USER 'report'@'%' IDENTIFIED BY 'secret';
GRANT SELECT ON sakila.staff_public TO 'report'@'%';
-- no privilege on sakila.staff

(b) SQL SECURITY DEFINER (default): the view runs with the rights of its creator, so 'report' needs no rights on the base table. SQL SECURITY INVOKER: the rights of the user who queries the view are checked on the base tables.`,
  explain:`The view hides the columns password and email and gives column-level protection without extra GRANT syntax. Because of DEFINER, the account can read the view while being denied the table.`,
  rubric:['1: view selects only the public columns','1: CREATE USER + GRANT SELECT on the view only','1: DEFINER = creator rights','1: INVOKER = caller rights checked'],
  pitfalls:['Granting SELECT on the base table, which defeats the purpose.'] },

{ id:'v5-check-option', title:'WITH CHECK OPTION', type:'trace', marks:4, level:'medium', minutes:6, lang:'mysql',
  prompt:`Given
<pre>CREATE VIEW active_customer AS
SELECT customer_id, first_name, email, active
FROM customer
WHERE active = 1
WITH CHECK OPTION;</pre>
and a table <code>customer</code> where customer 1 has <code>active = 1</code> and customer 2 has <code>active = 0</code>. For each statement, say whether it succeeds or fails (give the MySQL error number if it fails) and why.<br>
(a) <code>UPDATE active_customer SET email='a@x.com' WHERE customer_id = 1;</code><br>
(b) <code>UPDATE active_customer SET active = 0 WHERE customer_id = 1;</code><br>
(c) <code>INSERT INTO active_customer(customer_id, first_name, email, active) VALUES (9,'Zoe','z@x.com',0);</code><br>
(d) <code>UPDATE active_customer SET email='b@x.com' WHERE customer_id = 2;</code>`,
  answer:`(a) OK: the row stays visible in the view (active = 1).
(b) ERROR 1369: CHECK OPTION failed - the change would push the row out of the view.
(c) ERROR 1369: CHECK OPTION failed - the new row has active = 0, so it would not appear in the view.
(d) OK but 0 rows affected: customer 2 is not in the view, so the WHERE matches nothing.`,
  explain:`WITH CHECK OPTION forbids any INSERT or UPDATE through the view that would produce a row not satisfying the view WHERE clause. Case (d) is a trap: no error, because the row is simply not visible.`,
  rubric:['1: (a) succeeds','1: (b) fails with 1369, row would leave the view','1: (c) fails with 1369','1: (d) succeeds with 0 rows affected, customer 2 not visible'] },

{ id:'v6-updatable', title:'Updatable or not?', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`(a) State the general rule for a view to be updatable in MySQL.<br>
(b) List four constructs that make a view non-updatable.<br>
(c) Which of these views is updatable? Justify.<br>
<code>V1: SELECT customerNumber, customerName FROM customers WHERE country='France'</code><br>
<code>V2: SELECT country, COUNT(*) AS n FROM customers GROUP BY country</code><br>
<code>V3: SELECT DISTINCT city FROM customers</code>`,
  answer:`(a) Each row of the view corresponds to exactly one row of one base table.
(b) Aggregate functions (SUM, COUNT...), DISTINCT, GROUP BY / HAVING, UNION, a subquery in the select list, ALGORITHM = TEMPTABLE.
(c) Only V1: simple selection and projection on one table. V2 uses COUNT and GROUP BY; V3 uses DISTINCT, so one view row can stand for several table rows.`,
  explain:`An UPDATE on V2 would not tell MySQL which customers to change; the same reasoning rules out V3. You can check with <code>SELECT is_updatable FROM information_schema.views</code>.`,
  rubric:['1: one row of the view = one row of one base table','1: four valid constructs','1: V1 only','1: reason for V2 and V3'] },

{ id:'v7-algorithm', title:'MERGE or TEMPTABLE', type:'explain', marks:4, level:'hard', minutes:6, lang:'text',
  prompt:`A view is created with <code>CREATE ALGORITHM = TEMPTABLE VIEW v AS SELECT ... ;</code>.<br>
(a) Explain the difference between ALGORITHM = MERGE and TEMPTABLE.<br>
(b) What is the default (UNDEFINED) and when is TEMPTABLE forced?<br>
(c) Give two consequences of TEMPTABLE. Does MySQL have materialized views?`,
  answer:`(a) MERGE: the text of the view is merged into the outer query, giving one query on the base tables. TEMPTABLE: the view result is first copied to a temporary table and the outer query reads that table.
(b) UNDEFINED lets MySQL choose: MERGE whenever possible. TEMPTABLE is forced by aggregates, DISTINCT, GROUP BY, UNION, etc.
(c) The temporary table has no index (base indexes cannot be used) and the view is not updatable. No: MySQL has no materialized views; use a summary table refreshed by an EVENT or triggers (PostgreSQL has CREATE MATERIALIZED VIEW ... REFRESH MATERIALIZED VIEW).`,
  explain:`In EXPLAIN a view materialised through TEMPTABLE appears as a derived table (<code>&lt;derived2&gt;</code>). A view is never a performance gain by itself: the query is re-run on each use.`,
  rubric:['1: MERGE vs TEMPTABLE mechanism','1: UNDEFINED = MERGE when possible; list of forcing constructs','1: two consequences (no index, not updatable)','1: no materialized views in MySQL, alternative'] },

{ id:'v8-manage', title:'Managing views', type:'write', marks:3, level:'easy', minutes:3, lang:'mysql',
  prompt:`Write the MySQL statement for each task.<br>
(a) list all views of the schema <code>sakila</code> (SHOW form);<br>
(b) show the definition of the view <code>staff_details</code>;<br>
(c) redefine <code>staff_details</code> to select only <code>staff_id, first_name</code> from <code>staff</code>;<br>
(d) remove the view if it exists.`,
  answer:`SHOW FULL TABLES IN sakila WHERE table_type = 'VIEW';
SHOW CREATE VIEW sakila.staff_details;
ALTER VIEW staff_details AS SELECT staff_id, first_name FROM staff;
DROP VIEW IF EXISTS staff_details;`,
  explain:`Alternative for (a): <code>SELECT table_name FROM information_schema.views WHERE table_schema='sakila'</code> (this table also gives is_updatable and security_type).`,
  rubric:['1: SHOW FULL TABLES with table_type = VIEW','1: SHOW CREATE VIEW and ALTER VIEW','1: DROP VIEW IF EXISTS'] },

{ id:'p1-hello-delim', title:'Missing DELIMITER', type:'debug', marks:4, level:'easy', minutes:5, lang:'mysql',
  prompt:`This script is sent from the mysql client and fails with a syntax error near the second statement.
<pre>CREATE PROCEDURE hello()
BEGIN
  SELECT 'Hello';
  SELECT 'World';
END;

CALL hello();</pre>
(a) Explain the cause. (b) Write the corrected script. (c) Is DELIMITER an SQL statement?`,
  answer:`(a) The client ends the CREATE statement at the first ; (after SELECT 'Hello'), so the server receives an incomplete BEGIN block.
(b)
DELIMITER $$
CREATE PROCEDURE hello()
BEGIN
  SELECT 'Hello';
  SELECT 'World';
END $$
DELIMITER ;

CALL hello();
(c) No: it is a client command (not sent to the server), it only changes the end-of-statement marker.`,
  explain:`The body contains several semicolons. Choose another terminator ($$ or //), end CREATE with it, then restore ;. CALL hello() returns two result sets (Hello, then World).`,
  rubric:['1: cause: client cuts at the first semicolon','1: DELIMITER $$ before CREATE and END $$','1: DELIMITER ; restored','1: client command, not SQL'] },

{ id:'p2-in-out', title:'Procedure with IN and OUT', type:'write', marks:5, level:'medium', minutes:8, lang:'mysql',
  prompt:`Tables <code>payments(customerNumber, checkNumber, paymentDate, amount)</code>.<br>
(a) Write a stored procedure <code>customer_total(IN p_cust INT, OUT p_total DECIMAL(12,2))</code> that returns the total of the customer payments (0 if none) in the OUT parameter.<br>
(b) Write the two statements that call it for customer 100 and display the result.`,
  answer:`DELIMITER $$
CREATE PROCEDURE customer_total(IN p_cust INT, OUT p_total DECIMAL(12,2))
READS SQL DATA
BEGIN
  SELECT COALESCE(SUM(amount), 0)
  INTO p_total
  FROM payments
  WHERE customerNumber = p_cust;
END $$
DELIMITER ;

CALL customer_total(100, @t);
SELECT @t;`,
  explain:`<code>SELECT ... INTO</code> stores the single result in the OUT parameter. COALESCE handles customers with no payment (SUM is NULL). The OUT argument must be a variable (<code>@t</code>, a session variable), not a literal.`,
  rubric:['1: DELIMITER used and restored','1: header with IN and OUT parameters and types','1: SELECT SUM ... INTO p_total with correct WHERE','1: COALESCE for the empty case','1: CALL with @variable then SELECT @t'],
  pitfalls:['CALL customer_total(100, 0): an OUT argument must be a variable.'] },

{ id:'p3-var-trace', title:'Trace a procedure with INOUT', type:'trace', marks:4, level:'medium', minutes:6, lang:'mysql',
  prompt:`<pre>DELIMITER $$
CREATE PROCEDURE bump(IN a INT, INOUT b INT, OUT c INT)
BEGIN
  DECLARE t INT DEFAULT 10;
  SET t = t + a;
  SET b = b * 2 + t;
  SET c = b - a;
  SET a = 0;
END $$
DELIMITER ;

SET @x = 3;
SET @y = 5;
CALL bump(@x, @y, @z);
SELECT @x, @y, @z;</pre>
Give the output of the last SELECT and show the working.`,
  answer:`Inside: t = 10 + 3 = 13
b = 5*2 + 13 = 23   (INOUT: @y becomes 23)
c = 23 - 3 = 20     (OUT: @z becomes 20)
a = 0 only changes the local copy (IN), @x stays 3.

@x | @y | @z
 3 | 23 | 20`,
  explain:`IN parameters are copies: changing them does not affect the caller. INOUT passes the value in and back out; OUT returns the final value (it starts as NULL inside). DECLAREd variable <code>t</code> is local and disappears after END.`,
  rubric:['1: t = 13','1: @y = 23 (INOUT)','1: @z = 20 (OUT)','1: @x unchanged = 3 (IN is a copy)'] },

{ id:'p4-call-trace', title:'Output of a procedure with a loop', type:'trace', marks:4, level:'medium', minutes:6, lang:'mysql',
  prompt:`<pre>CREATE PROCEDURE squares(IN n INT)
BEGIN
  DECLARE i INT DEFAULT 1;
  DECLARE s VARCHAR(100) DEFAULT '';
  WHILE i <= n DO
    SET s = CONCAT(s, i*i, ' ');
    SET i = i + 1;
  END WHILE;
  SELECT s AS squares, i AS final_i;
END</pre>
(a) What does <code>CALL squares(4);</code> display? (b) And <code>CALL squares(0);</code>? (c) Rewrite the loop with REPEAT ... UNTIL (same result for n >= 1). What would REPEAT give for n = 0?`,
  answer:`(a)
squares      | final_i
1 4 9 16     | 5      (s ends with a trailing space)
(b) squares = '' (empty string), final_i = 1 : the WHILE test is done first, the body never runs.
(c)
REPEAT
  SET s = CONCAT(s, i*i, ' ');
  SET i = i + 1;
UNTIL i > n
END REPEAT;
For n = 0 the body runs once: squares = '1 ', final_i = 2, because REPEAT tests at the end.`,
  explain:`WHILE tests first (0 or more iterations), REPEAT tests last (at least one iteration) and stops when the UNTIL condition becomes true.`,
  rubric:['1: (a) 1 4 9 16 and final_i = 5','1: (b) empty string, i = 1','1: REPEAT/UNTIL with condition i > n','1: n = 0 gives 1 and 2 (runs once)'] },

{ id:'f1-function', title:'Stored function', type:'write', marks:5, level:'medium', minutes:8, lang:'mysql',
  prompt:`Tables <code>orderdetails(orderNumber, productCode, quantityOrdered, priceEach)</code>.<br>
(a) Write a stored function <code>order_value(p_order INT)</code> returning the order total (<code>DECIMAL(12,2)</code>, 0 when the order has no line). It only reads data.<br>
(b) Use it to list the order numbers whose value exceeds 10000.<br>
(c) Why does the server demand DETERMINISTIC, NO SQL or READS SQL DATA (error 1418)?`,
  answer:`DELIMITER $$
CREATE FUNCTION order_value(p_order INT)
RETURNS DECIMAL(12,2)
READS SQL DATA
BEGIN
  DECLARE v_total DECIMAL(12,2);
  SELECT COALESCE(SUM(quantityOrdered * priceEach), 0)
  INTO v_total
  FROM orderdetails
  WHERE orderNumber = p_order;
  RETURN v_total;
END $$
DELIMITER ;

SELECT DISTINCT orderNumber
FROM orderdetails
WHERE order_value(orderNumber) > 10000;

(c) With the binary log on (MySQL 8 default), the function must be safe to replicate; the characteristic tells the server it does not modify data, so replicas get the same result.`,
  explain:`A function must RETURN exactly one value and has a RETURNS type in its header. Unlike a procedure it is used inside an expression (SELECT, WHERE). Do not mark it DETERMINISTIC: it reads a table whose content can change.`,
  rubric:['1: RETURNS type and characteristic','1: DECLARE + SELECT ... INTO with SUM and COALESCE','1: RETURN v_total','1: function used in WHERE (expression)','1: reason for error 1418 (binary log / replication safety)'] },

{ id:'f2-vs-proc', title:'Procedure versus function', type:'short', marks:5, level:'easy', minutes:5, lang:'text',
  prompt:`Compare a stored procedure and a stored function on: (a) how it is invoked, (b) what it returns, (c) what statements it may contain. Then (d) give two advantages and two disadvantages of stored procedures.`,
  answer:`(a) Procedure: CALL p(...). Function: inside an expression, e.g. SELECT f(x), WHERE f(x) > 3.
(b) Procedure: OUT/INOUT parameters and/or result sets. Function: exactly one value (RETURNS type), no result set.
(c) Procedure: any statement, including COMMIT / ROLLBACK and result-set SELECTs. Function: no result set, no COMMIT / ROLLBACK.
(d) Advantages: less network traffic (name + parameters); central business logic shared by applications; security with GRANT EXECUTE. Disadvantages: not portable (T-SQL, PL/SQL, PL/pgSQL); hard to version, test and debug; uses the database server CPU.`,
  explain:`Remember: function = value inside a query; procedure = multi-step operation called alone.`,
  rubric:['1: invocation','1: return','1: allowed statements','1: two advantages','1: two disadvantages'] },

{ id:'c1-if-elseif', title:'Credit level function (IF/ELSEIF)', type:'write', marks:5, level:'medium', minutes:8, lang:'mysql',
  prompt:`Table <code>customers(customerNumber, customerName, creditLimit)</code>. Write the function <code>credit_level(p_id INT)</code> returning <code>VARCHAR(6)</code>: 'GOLD' if the credit limit is at least 100000, 'SILVER' if at least 50000, else 'BRONZE'. If the customer does not exist, raise SQLSTATE '45000' with message 'Unknown customer'. Use IF / ELSEIF.`,
  answer:`DELIMITER $$
CREATE FUNCTION credit_level(p_id INT)
RETURNS VARCHAR(6)
READS SQL DATA
BEGIN
  DECLARE v_limit DECIMAL(10,2);
  DECLARE v_n INT;
  SELECT COUNT(*) INTO v_n FROM customers WHERE customerNumber = p_id;
  IF v_n = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Unknown customer';
  END IF;
  SELECT creditLimit INTO v_limit FROM customers WHERE customerNumber = p_id;
  IF v_limit >= 100000 THEN
    RETURN 'GOLD';
  ELSEIF v_limit >= 50000 THEN
    RETURN 'SILVER';
  ELSE
    RETURN 'BRONZE';
  END IF;
END $$
DELIMITER ;`,
  explain:`ELSEIF is one word; <code>ELSE IF</code> opens a nested IF that needs its own END IF. The existence test is done with COUNT(*) because SELECT INTO with no row gives only a warning (NOT FOUND) and leaves the variable NULL.`,
  rubric:['1: header RETURNS VARCHAR(6) + characteristic','1: SIGNAL SQLSTATE 45000 with MESSAGE_TEXT for unknown customer','1: SELECT creditLimit INTO a variable','1: IF / ELSEIF / ELSE / END IF with correct thresholds','1: RETURN in each branch'],
  pitfalls:['Writing ELSE IF and forgetting the extra END IF.','Testing thresholds in the wrong order (50000 before 100000).'] },

{ id:'c2-case', title:'Searched CASE', type:'complete', marks:3, level:'easy', minutes:4, lang:'mysql',
  prompt:`Complete the body so that <code>v_level</code> is 'GOLD' for 40 or more rentals, 'SILVER' for 20 or more, otherwise 'BRONZE'. Use the searched CASE statement.
<pre>CASE
  WHEN v_rentals ____ 40 THEN SET v_level = ____;
  WHEN v_rentals >= 20 ____ SET v_level = 'SILVER';
  ____ SET v_level = 'BRONZE';
____ ____;</pre>
Also: what happens if no WHEN matches and there is no ELSE?`,
  answer:`CASE
  WHEN v_rentals >= 40 THEN SET v_level = 'GOLD';
  WHEN v_rentals >= 20 THEN SET v_level = 'SILVER';
  ELSE SET v_level = 'BRONZE';
END CASE;

Without a matching WHEN and without ELSE: ERROR 1339 (Case not found for CASE statement).`,
  explain:`The CASE statement (in a program) ends with END CASE, unlike the CASE expression in a query which ends with END.`,
  rubric:['1: >= and quoted GOLD, THEN','1: ELSE and END CASE','1: error 1339'] },

{ id:'c3-loop-leave', title:'LOOP with LEAVE and ITERATE', type:'trace', marks:4, level:'hard', minutes:7, lang:'mysql',
  prompt:`<pre>CREATE PROCEDURE odd_sum(IN n INT)
BEGIN
  DECLARE i INT DEFAULT 0;
  DECLARE s INT DEFAULT 0;
  lp: LOOP
    SET i = i + 1;
    IF i > n THEN
      LEAVE lp;
    END IF;
    IF i MOD 2 = 0 THEN
      ITERATE lp;
    END IF;
    SET s = s + i;
  END LOOP lp;
  SELECT s, i;
END</pre>
(a) Give the output of <code>CALL odd_sum(6);</code> with a trace table of i and s at each pass.<br>
(b) What do LEAVE and ITERATE do (equivalent of which keywords)? Why is a label needed?`,
  answer:`(a)
pass | i | action        | s
1    | 1 | add           | 1
2    | 2 | ITERATE       | 1
3    | 3 | add           | 4
4    | 4 | ITERATE       | 4
5    | 5 | add           | 9
6    | 6 | ITERATE       | 9
7    | 7 | 7 > 6: LEAVE  | 9
Output: s = 9, i = 7.
(b) LEAVE label = break (exit the loop); ITERATE label = continue (jump to the next pass). Both name the loop to act on, hence the label.`,
  explain:`LOOP has no condition of its own: without LEAVE it never ends. i is incremented before the test, so it ends at n + 1 = 7.`,
  rubric:['1: s accumulates 1, 4, 9 only on odd i','1: i = 7 at the end (incremented before the test)','1: output s = 9, i = 7','1: LEAVE = break, ITERATE = continue, label required'] },

{ id:'cur1-write', title:'Cursor with CONTINUE HANDLER', type:'write', marks:8, level:'hard', minutes:12, lang:'mysql',
  prompt:`Table <code>customers(customerNumber, customerName, country, creditLimit)</code>. Write the procedure <code>country_names(IN p_country VARCHAR(30), OUT p_list TEXT)</code> that concatenates, with a semicolon after each name, the names of the customers of that country. Use a cursor, a CONTINUE HANDLER FOR NOT FOUND and a labelled LOOP. Respect the mandatory declaration order.`,
  answer:`DELIMITER $$
CREATE PROCEDURE country_names(IN p_country VARCHAR(30), OUT p_list TEXT)
BEGIN
  DECLARE v_done BOOL DEFAULT FALSE;
  DECLARE v_name VARCHAR(50);
  DECLARE c CURSOR FOR
    SELECT customerName FROM customers WHERE country = p_country;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

  SET p_list = '';
  OPEN c;
  read_loop: LOOP
    FETCH c INTO v_name;
    IF v_done THEN
      LEAVE read_loop;
    END IF;
    SET p_list = CONCAT(p_list, v_name, ';');
  END LOOP;
  CLOSE c;
END $$
DELIMITER ;`,
  explain:`Four steps: DECLARE cursor, OPEN, FETCH in a loop, CLOSE. The NOT FOUND handler fires after the last row and sets the flag; the flag must be tested right after FETCH, before using the variable. Order inside BEGIN: variables and conditions, then cursors, then handlers (otherwise ERROR 1337). Remember that a single UPDATE/INSERT ... SELECT or GROUP_CONCAT would be faster than a cursor.`,
  rubric:['1: declares flag and fetch variable','1: DECLARE c CURSOR FOR the correct SELECT with parameter','1: CONTINUE HANDLER FOR NOT FOUND sets the flag','1: declaration order correct (variables, cursor, handler)','1: SET p_list = empty string before the loop','1: OPEN and CLOSE','1: FETCH c INTO then IF done THEN LEAVE','1: CONCAT inside the loop after the test'],
  pitfalls:['Testing the flag after CONCAT: the last name is appended twice or NULL spoils the list.','Forgetting to initialise p_list: CONCAT with NULL gives NULL.'] },

{ id:'cur2-debug', title:'Cursor procedure with bugs', type:'debug', marks:5, level:'hard', minutes:8, lang:'mysql',
  prompt:`This procedure should count the customers of a country with a cursor. It fails (ERROR 1337) and also loops forever once the declaration problem is fixed. Find and fix all the bugs.
<pre>CREATE PROCEDURE cnt(IN p_country VARCHAR(30), OUT p_n INT)
BEGIN
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;
  DECLARE v_done BOOL DEFAULT FALSE;
  DECLARE v_id INT;
  DECLARE c CURSOR FOR
    SELECT customerNumber FROM customers WHERE country = p_country;
  SET p_n = 0;
  OPEN c;
  lp: LOOP
    FETCH c INTO v_id;
    SET p_n = p_n + 1;
  END LOOP;
  CLOSE c;
END</pre>`,
  answer:`CREATE PROCEDURE cnt(IN p_country VARCHAR(30), OUT p_n INT)
BEGIN
  DECLARE v_done BOOL DEFAULT FALSE;
  DECLARE v_id INT;
  DECLARE c CURSOR FOR
    SELECT customerNumber FROM customers WHERE country = p_country;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;
  SET p_n = 0;
  OPEN c;
  lp: LOOP
    FETCH c INTO v_id;
    IF v_done THEN LEAVE lp; END IF;
    SET p_n = p_n + 1;
  END LOOP lp;
  CLOSE c;
END

Bugs: (1) handler declared before variable and cursor: the order must be variables, cursors, handlers; v_done was also used before its DECLARE. (2) no test of v_done and no LEAVE: infinite loop (and the last FETCH would be counted). (3) (minor) the END LOOP label is optional but good style; with the DELIMITER $$ wrapper missing in the real client.`,
  explain:`A simpler solution is <code>SELECT COUNT(*) INTO p_n FROM customers WHERE country = p_country;</code> - set-based SQL, no cursor.`,
  rubric:['2: handler/variable declaration order fixed (variables, cursor, handler)','1: IF v_done THEN LEAVE after FETCH','1: counting only real rows (test before incrementing)','1: mentions the set-based alternative COUNT(*) INTO'] },

{ id:'h1-handlers', title:'Error handlers and SIGNAL', type:'short', marks:5, level:'medium', minutes:6, lang:'mysql',
  prompt:`(a) Give the general syntax of a handler declaration and the difference between CONTINUE and EXIT.<br>
(b) List four kinds of condition a handler can name.<br>
(c) Write the statement that raises the error 'Not in stock' as a user-defined exception.<br>
(d) What does RESIGNAL do?`,
  answer:`(a) DECLARE {CONTINUE | EXIT} HANDLER FOR condition statement;
CONTINUE: run the handler statement then continue after the statement that raised the condition. EXIT: run the handler then leave the current BEGIN ... END block.
(b) SQLEXCEPTION, SQLWARNING, NOT FOUND, a MySQL error number (e.g. 1062) or a SQLSTATE value.
(c) SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not in stock';
(d) Re-throws the caught error from inside a handler instead of swallowing it.`,
  explain:`SQLSTATE '45000' means unhandled user-defined exception. SIGNAL aborts the current statement.`,
  rubric:['1: syntax','1: CONTINUE vs EXIT','1: four conditions','1: SIGNAL statement with 45000 and MESSAGE_TEXT','1: RESIGNAL'] },

{ id:'h2-transfer', title:'All-or-nothing procedure', type:'write', marks:9, level:'hard', minutes:15, lang:'mysql',
  prompt:`Tables <code>products(productCode, productName, quantityInStock, buyPrice)</code>, <code>orders(orderNumber, orderDate, shippedDate, status, customerNumber)</code>, <code>orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)</code>.<br>
Write <code>place_order(IN p_order INT, IN p_cust INT, IN p_prod VARCHAR(15), IN p_qty INT, IN p_price DECIMAL(10,2))</code> that:<br>
1. raises SQLSTATE '45000' with message 'Not enough stock' if <code>quantityInStock &lt; p_qty</code>;<br>
2. in one transaction: inserts the order (status 'In Process', today's date), inserts the order line (line number 1), and decreases the stock;<br>
3. on any SQL error rolls back and re-throws the error.`,
  answer:`DELIMITER $$
CREATE PROCEDURE place_order(IN p_order INT, IN p_cust INT,
        IN p_prod VARCHAR(15), IN p_qty INT, IN p_price DECIMAL(10,2))
BEGIN
  DECLARE v_stock INT;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  SELECT quantityInStock INTO v_stock
  FROM products WHERE productCode = p_prod;
  IF v_stock < p_qty THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough stock';
  END IF;

  START TRANSACTION;
  INSERT INTO orders(orderNumber, orderDate, status, customerNumber)
  VALUES (p_order, CURDATE(), 'In Process', p_cust);
  INSERT INTO orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)
  VALUES (p_order, p_prod, p_qty, p_price, 1);
  UPDATE products SET quantityInStock = quantityInStock - p_qty
  WHERE productCode = p_prod;
  COMMIT;
END $$
DELIMITER ;`,
  explain:`Modelled on the lecture <code>rent_film</code>. The EXIT HANDLER is declared in the declaration section (after variables). The stock test comes before START TRANSACTION so nothing needs undoing; if the SIGNAL is raised, the SQLEXCEPTION handler (which catches SQLSTATE 45000 too) rolls back (nothing yet) and re-throws it. A COMMIT is allowed in a procedure (not in a function or a trigger).`,
  rubric:['1: IN parameters, DELIMITER','1: DECLARE EXIT HANDLER FOR SQLEXCEPTION with ROLLBACK and RESIGNAL','1: handler declared before the executable statements','1: SELECT quantityInStock INTO a variable','1: IF + SIGNAL SQLSTATE 45000 with message','1: START TRANSACTION','1: INSERT order with CURDATE() and status','2: INSERT order line and UPDATE stock (quantityInStock - p_qty)'] },

{ id:'t1-audit', title:'Audit trigger', type:'write', marks:7, level:'hard', minutes:12, lang:'mysql',
  prompt:`Table <code>customers(customerNumber, customerName, creditLimit, ...)</code>.<br>
(a) Create the log table <code>credit_audit(id AUTO_INCREMENT PRIMARY KEY, customerNumber INT, old_limit DECIMAL(10,2), new_limit DECIMAL(10,2), changed_by VARCHAR(100), changed_at DATETIME)</code>.<br>
(b) Write a trigger <code>credit_audit_trg</code> that logs every real change of creditLimit (also when one value is NULL), with the current user and time.`,
  answer:`CREATE TABLE credit_audit (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customerNumber INT,
  old_limit DECIMAL(10,2),
  new_limit DECIMAL(10,2),
  changed_by VARCHAR(100),
  changed_at DATETIME
);

DELIMITER $$
CREATE TRIGGER credit_audit_trg
AFTER UPDATE ON customers
FOR EACH ROW
BEGIN
  IF NOT (OLD.creditLimit <=> NEW.creditLimit) THEN
    INSERT INTO credit_audit(customerNumber, old_limit, new_limit, changed_by, changed_at)
    VALUES (OLD.customerNumber, OLD.creditLimit, NEW.creditLimit, CURRENT_USER(), NOW());
  END IF;
END $$
DELIMITER ;`,
  explain:`AFTER trigger: the row is already written, we only record it (audit). <code>&lt;=&gt;</code> is the NULL-safe equality: <code>OLD.x != NEW.x</code> is NULL (so false) when one side is NULL and would miss a first value. The audit row is in the same transaction: a ROLLBACK of the UPDATE removes it too.`,
  rubric:['1: CREATE TABLE with AUTO_INCREMENT key and columns','1: CREATE TRIGGER ... AFTER UPDATE ON customers FOR EACH ROW','1: BEGIN ... END with DELIMITER','2: condition on real change using NULL-safe <=> (1 if plain != used)','1: INSERT with OLD values and NEW value','1: CURRENT_USER() and NOW()'],
  pitfalls:['Using OLD.creditLimit != NEW.creditLimit: NULL changes are missed.','Using a BEFORE trigger for an audit of a change that might still fail.'] },

{ id:'t2-validation', title:'BEFORE INSERT validation', type:'write', marks:5, level:'medium', minutes:8, lang:'mysql',
  prompt:`Table <code>payments(customerNumber, checkNumber, paymentDate, amount)</code>. Write a trigger <code>payment_check</code> that, before an insert: refuses a negative amount with the message 'Amount must be >= 0', and replaces a NULL paymentDate by today's date. Why must it be a BEFORE trigger? Which table constraint (MySQL 8.0.16+) could replace the first test?`,
  answer:`DELIMITER $$
CREATE TRIGGER payment_check
BEFORE INSERT ON payments
FOR EACH ROW
BEGIN
  IF NEW.amount < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Amount must be >= 0';
  END IF;
  IF NEW.paymentDate IS NULL THEN
    SET NEW.paymentDate = CURDATE();
  END IF;
END $$
DELIMITER ;

Only a BEFORE trigger may assign NEW.col (the row is not yet written). The first test could be CHECK (amount >= 0).`,
  explain:`SIGNAL aborts the statement: no row is inserted. In an AFTER trigger, assigning NEW.paymentDate gives an error.`,
  rubric:['1: BEFORE INSERT ON payments FOR EACH ROW','1: IF NEW.amount < 0 ... SIGNAL SQLSTATE 45000 with the message','1: SET NEW.paymentDate = CURDATE() when NULL','1: reason: NEW is writable only in BEFORE','1: CHECK constraint'] },

{ id:'t3-new-old', title:'NEW and OLD availability', type:'short', marks:4, level:'easy', minutes:4, lang:'text',
  prompt:`(a) Fill the table with: not available / read / read-write (for a row-level MySQL trigger).
<pre>               INSERT     UPDATE     DELETE
OLD
NEW</pre>
(b) How many kinds of triggers exist in MySQL and why? (c) What does FOR EACH ROW imply?`,
  answer:`(a)
          INSERT              UPDATE                DELETE
OLD       not available       read                  read
NEW       read / write*       read / write*         not available
(* write only in a BEFORE trigger)
(b) 6 = 2 timings (BEFORE, AFTER) x 3 events (INSERT, UPDATE, DELETE).
(c) The trigger body runs once for every affected row (MySQL has only row-level triggers).`,
  explain:`An INSERT has no old row; a DELETE has no new row.`,
  rubric:['1: OLD row correct','1: NEW row correct with write only in BEFORE','1: 6 = 2 x 3','1: executed once per row'] },

{ id:'t4-count', title:'Maintain a counter with a trigger', type:'write', marks:4, level:'medium', minutes:7, lang:'mysql',
  prompt:`Add a column <code>customers.nb_orders INT NOT NULL DEFAULT 0</code> (assume it is filled once). Write the trigger(s) that keep it correct when an order is inserted and when an order is deleted (<code>orders(orderNumber, customerNumber, ...)</code>).`,
  answer:`ALTER TABLE customers ADD nb_orders INT NOT NULL DEFAULT 0;

DELIMITER $$
CREATE TRIGGER orders_count_ins
AFTER INSERT ON orders
FOR EACH ROW
BEGIN
  UPDATE customers SET nb_orders = nb_orders + 1
  WHERE customerNumber = NEW.customerNumber;
END $$

CREATE TRIGGER orders_count_del
AFTER DELETE ON orders
FOR EACH ROW
BEGIN
  UPDATE customers SET nb_orders = nb_orders - 1
  WHERE customerNumber = OLD.customerNumber;
END $$
DELIMITER ;`,
  explain:`Two triggers are needed (one per event). Use NEW for INSERT and OLD for DELETE. The trigger updates another table (customers), which is allowed; it cannot modify the table that fired it (orders).`,
  rubric:['1: ALTER TABLE ADD column','1: AFTER INSERT trigger using NEW.customerNumber and +1','1: AFTER DELETE trigger using OLD.customerNumber and -1','1: DELIMITER / BEGIN END / FOR EACH ROW correct'] },

{ id:'t5-block-delete', title:'Block a delete', type:'write', marks:4, level:'medium', minutes:7, lang:'mysql',
  prompt:`Tables <code>customers(customerNumber, ...)</code> and <code>orders(orderNumber, status, customerNumber)</code>. Write a trigger <code>customer_no_delete</code> that refuses to delete a customer who has an order whose status is 'In Process', with a clear message.`,
  answer:`DELIMITER $$
CREATE TRIGGER customer_no_delete
BEFORE DELETE ON customers
FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM orders
             WHERE customerNumber = OLD.customerNumber
               AND status = 'In Process') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Customer has an order in process';
  END IF;
END $$
DELIMITER ;`,
  explain:`BEFORE DELETE so the statement can be refused; only OLD exists. SIGNAL aborts the DELETE.`,
  rubric:['1: BEFORE DELETE ON customers FOR EACH ROW','1: EXISTS subquery using OLD.customerNumber and status','1: SIGNAL SQLSTATE 45000 with MESSAGE_TEXT','1: DELIMITER and END IF / END'] },

{ id:'t6-sync-bug', title:'NULL bug in a sync trigger', type:'debug', marks:3, level:'hard', minutes:5, lang:'mysql',
  prompt:`This trigger keeps the copy table <code>film_text</code> in sync. A film whose description was NULL and is now updated to 'A story' is not copied. Find the bug and correct the condition.
<pre>CREATE TRIGGER upd_film AFTER UPDATE ON film
FOR EACH ROW
BEGIN
  IF (OLD.title != NEW.title) OR (OLD.description != NEW.description) THEN
    UPDATE film_text SET title = NEW.title, description = NEW.description
    WHERE film_id = OLD.film_id;
  END IF;
END</pre>`,
  answer:`Bug: NULL != 'A story' evaluates to NULL (not TRUE), so the IF is not entered.
Fix with the NULL-safe operator:
IF NOT (OLD.title <=> NEW.title) OR NOT (OLD.description <=> NEW.description) THEN`,
  explain:`<code>a &lt;=&gt; b</code> is true when both are NULL and false when exactly one is NULL, never NULL.`,
  rubric:['1: cause: comparison with NULL yields NULL','1: use of <=>','1: both conditions corrected'] },

{ id:'t7-pitfalls', title:'Trigger pitfalls', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`(a) Give two advantages and two disadvantages of triggers.<br>
(b) Say whether a trigger fires: (i) on a DELETE that is the cascade of a foreign key ON DELETE CASCADE, (ii) on TRUNCATE TABLE, (iii) on a view.<br>
(c) May a trigger COMMIT? May an AFTER UPDATE trigger on t modify t?`,
  answer:`(a) Advantages: automatic copies / summaries, rules enforced for every application, easy auditing. Disadvantages: invisible and hard to troubleshoot, overhead (once per row).
(b) (i) No, foreign-key cascades do not fire triggers. (ii) No, TRUNCATE fires no DELETE trigger. (iii) No: triggers cannot be created on views.
(c) No COMMIT or ROLLBACK inside a trigger; a trigger cannot modify the table that fired it.`,
  explain:`Use DELETE FROM t instead of TRUNCATE if the DELETE trigger must run.`,
  rubric:['1: two advantages and two disadvantages','1: cascade and TRUNCATE do not fire','1: no triggers on views','1: no COMMIT and cannot modify its own table'] },

{ id:'m1-manage', title:'Managing procedures and triggers', type:'write', marks:4, level:'easy', minutes:4, lang:'mysql',
  prompt:`Write the MySQL statement for each task.<br>
(a) list the stored procedures of database <code>shop</code>; (b) list the functions; (c) show the source of procedure <code>place_order</code>; (d) drop the procedure <code>hello</code> only if it exists; (e) allow user <code>app</code> to call <code>place_order</code> only; (f) list the triggers of <code>shop</code>; (g) show the source of trigger <code>payment_check</code>; (h) drop it.`,
  answer:`SHOW PROCEDURE STATUS WHERE db = 'shop';
SHOW FUNCTION STATUS WHERE db = 'shop';
SHOW CREATE PROCEDURE shop.place_order;
DROP PROCEDURE IF EXISTS hello;
GRANT EXECUTE ON PROCEDURE shop.place_order TO 'app'@'%';
SHOW TRIGGERS FROM shop;
SHOW CREATE TRIGGER shop.payment_check;
DROP TRIGGER IF EXISTS shop.payment_check;`,
  explain:`<code>information_schema.triggers</code> gives trigger_name, event_manipulation, action_timing, event_object_table. Several triggers on the same event run in creation order; FOLLOWS or PRECEDES in CREATE TRIGGER changes it.`,
  rubric:['1: (a)(b) SHOW ... STATUS','1: (c)(d) SHOW CREATE and DROP IF EXISTS','1: (e) GRANT EXECUTE ON PROCEDURE','1: (f)(g)(h) SHOW TRIGGERS, SHOW CREATE TRIGGER, DROP TRIGGER'] },

{ id:'m2-matview', title:'Materialized view vs MySQL', type:'convert', marks:4, level:'hard', minutes:6, lang:'mysql',
  prompt:`PostgreSQL:
<pre>CREATE MATERIALIZED VIEW sales_by_country_mv AS
SELECT c.country, SUM(p.amount) AS total
FROM customers c JOIN payments p USING (customerNumber)
GROUP BY c.country;
REFRESH MATERIALIZED VIEW sales_by_country_mv;</pre>
MySQL has no materialized views. Translate it to MySQL with a summary table and a nightly refresh (an EVENT, or a procedure). State the drawback of materialized data.`,
  answer:`CREATE TABLE sales_by_country_mv AS
SELECT c.country, SUM(p.amount) AS total
FROM customers c JOIN payments p USING (customerNumber)
GROUP BY c.country;

DELIMITER $$
CREATE EVENT refresh_sales_by_country
ON SCHEDULE EVERY 1 DAY
DO
BEGIN
  TRUNCATE TABLE sales_by_country_mv;
  INSERT INTO sales_by_country_mv
  SELECT c.country, SUM(p.amount)
  FROM customers c JOIN payments p USING (customerNumber)
  GROUP BY c.country;
END $$
DELIMITER ;

Drawback: the data is stale between refreshes (and uses storage).`,
  explain:`Fast reads (no recomputation, can be indexed) but stale until refreshed. Triggers on payments could update the summary row by row for fresh data, at an overhead cost on each insert.`,
  rubric:['1: summary table created from the query','1: a refresh mechanism (EVENT / procedure / triggers)','1: refresh recomputes the table','1: stale data drawback'] },

{ id:'m3-trace-trigger', title:'Trace an audit trigger', type:'trace', marks:5, level:'hard', minutes:8, lang:'mysql',
  prompt:`Table <code>acct(id INT PRIMARY KEY, bal INT)</code> contains (1, 100), (2, 50), (3, NULL). Table <code>log(id INT AUTO_INCREMENT PRIMARY KEY, acct_id INT, old_bal INT, new_bal INT)</code> is empty.
<pre>CREATE TRIGGER trg AFTER UPDATE ON acct
FOR EACH ROW
BEGIN
  IF NOT (OLD.bal <=> NEW.bal) THEN
    INSERT INTO log(acct_id, old_bal, new_bal) VALUES (OLD.id, OLD.bal, NEW.bal);
  END IF;
END</pre>
Statements executed in order:
<pre>UPDATE acct SET bal = bal + 10;
UPDATE acct SET bal = 60 WHERE id = 2;
UPDATE acct SET bal = 5 WHERE id = 3;</pre>
Give the final content of <code>log</code>.`,
  answer:`Statement 1: row 1: 100 -> 110 (logged); row 2: 50 -> 60 (logged); row 3: NULL + 10 = NULL, NULL <=> NULL is true, so NOT(...) is false: not logged.
Statement 2: row 2 already 60: 60 <=> 60, not logged.
Statement 3: row 3: NULL -> 5 (logged).

id | acct_id | old_bal | new_bal
1  | 1       | 100     | 110
2  | 2       | 50      | 60
3  | 3       | NULL    | 5`,
  explain:`The trigger fires once per row even when the value does not change; the IF filters. Because of <=>, the NULL to 5 change is caught.`,
  rubric:['1: rows 1 and 2 logged for statement 1','1: row 3 not logged in statement 1 (NULL stays NULL)','1: statement 2 logs nothing','1: statement 3 logs NULL -> 5','1: AUTO_INCREMENT ids 1, 2, 3 in order'] }

]});
