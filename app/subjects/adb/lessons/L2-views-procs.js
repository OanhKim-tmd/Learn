(function(){
const W = (slides, title, says, explain, visual, tip) => { const o = { slides, title, says, explain }; if (visual) o.visual = visual; if (tip) o.tip = tip; return o; };
window.LESSONS.push({
  id: 'views-procs',
  num: '2',
  deck: '2',
  slideCount: 51,
  title: 'Views, Procedures, Functions & Triggers',
  emoji: '🧁',
  color: 'lavender',
  minutes: 45,
  summary: 'Put reusable logic inside the database under a name: views are saved queries, procedures and functions are saved programs, triggers run by themselves when data changes.',
  objectives: [
    'After this lesson you can create, secure and manage a view, and say when a view is updatable (WITH CHECK OPTION, MERGE vs TEMPTABLE).',
    'You can write a MySQL stored procedure and a stored function, and explain IN/OUT/INOUT, DELIMITER and DETERMINISTIC / READS SQL DATA.',
    'You can use IF, CASE, WHILE, REPEAT, LOOP with LEAVE/ITERATE, and the four-step cursor pattern with a NOT FOUND handler.',
    'You can raise and handle errors with DECLARE HANDLER, SIGNAL SQLSTATE 45000 and RESIGNAL.',
    'You can write BEFORE/AFTER row triggers using OLD and NEW, and list the MySQL trigger pitfalls.',
    'You can compare view, procedure, function and trigger and pick the right one for a job.'
  ],
  sections: [
    {
      title: 'Why put logic inside the database?', emoji: '🏠', slides: [5, 6],
      body: `<p>Imagine a restaurant. Instead of every customer shouting the whole recipe to the cook each time, the kitchen keeps <b>named dishes on the menu</b>. You just say the name. A database can do the same: it can store logic <i>on the server</i>, under a name. This lecture is about four kinds of named things stored in the MySQL server:</p>
<table class="tbl"><tr><th>Object</th><th>How you use it</th><th>One-line meaning</th></tr>
<tr><td><span class="term">View</span></td><td><code>SELECT ... FROM v</code></td><td>a named query</td></tr>
<tr><td><span class="term">Procedure</span></td><td><code>CALL p(...)</code></td><td>a saved program</td></tr>
<tr><td><span class="term">Function</span></td><td><code>f(x)</code> inside a query</td><td>a saved computation that returns one value</td></tr>
<tr><td><span class="term">Trigger</span></td><td>fires on INSERT / UPDATE / DELETE</td><td>an automatic reaction</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> A view is a <i>menu item</i>, a procedure is a <i>recipe card</i> the kitchen follows when you ring the bell, a function is a <i>calculator button</i>, and a trigger is a <i>door sensor</i> that rings a bell whenever somebody walks in.</div>
<p>Why bother? Three words from the slide: <b>reuse, secure, automate</b>. The lecture studies real code in MySQL's DVD-rental sample database <code>sakila</code> (tables staff, address, inventory, film, rental, ...), which already ships with views, procedures, functions and triggers. In this app's lab we practise the same ideas on the <code>classicmodels</code> mini database using SQLite, and I will always tell you where SQLite differs from MySQL.</p>
<div class="warn">⚠️ SQLite has views and triggers, but <b>no stored procedures, no functions written in SQL, no cursors, no DELIMITER</b>. Those parts you will read in MySQL syntax and practise by logic (and one Python exercise).</div>`
    },
    {
      title: 'Views: a named query', emoji: '🪟', slides: [8, 9, 10],
      body: `<p>A <span class="term">view</span> is a query stored in the database catalog under a name. You use it like a table, but it is <b>virtual</b>: no data is stored; the query runs again each time you read the view.</p>
<div class="eli5"><b>🧸 ELI5:</b> A view is a window cut in a wall. You look through the window and see only part of the room, and what you see is always the room as it is right now.</div>
<p>Why use one (slide 9):</p>
<ul><li><b>Simplify</b>: write the big join once, then use a plain SELECT.</li><li><b>Secure</b>: users see only the columns and rows they need (hide passwords, bank data).</li><li><b>Decouple</b>: tables may change but the view keeps its column list.</li></ul>
<div class="warn">⚠️ A view is <b>not a speed-up</b>. The query still runs every time, and MySQL has no materialized views.</div>
<p>The lecturer's example, in sakila:</p>
<pre><code>CREATE OR REPLACE VIEW staff_details AS
SELECT s.staff_id, s.first_name, s.last_name,
       a.address, a.phone, city.city,
       country.country, s.store_id
FROM staff AS s
JOIN address AS a ON s.address_id = a.address_id
JOIN city    ON a.city_id = city.city_id
JOIN country ON city.country_id = country.country_id;

SELECT first_name, last_name, address FROM staff_details;</code></pre>
<p>Clause by clause: <code>CREATE OR REPLACE VIEW name AS</code> defines (or redefines) the view; the SELECT after AS is the stored query; the joins walk staff to address to city to country. The key point is <b>list the columns explicitly</b>: a <code>SELECT *</code> over these joins gives <code>ERROR 1060: Duplicate column name</code> because several tables have e.g. <code>last_update</code> or <code>address_id</code>.</p>
<div class="example"><b>On classicmodels</b> the same idea: <code>CREATE VIEW emp_details AS SELECT e.employeeNumber, e.firstName, e.lastName, o.city, o.country FROM employees e JOIN offices o ON e.officeCode = o.officeCode;</code> and then <code>SELECT firstName, city FROM emp_details;</code>.</div>`
    },
    {
      title: 'Views as a security layer', emoji: '🔐', slides: [11],
      body: `<p>Because a view exposes only chosen columns, it makes a nice <b>security layer</b>. Give a reporting user the right to read the view but <i>no right on the real table</i>:</p>
<pre><code>CREATE USER 'report'@'%' IDENTIFIED BY '...';
GRANT SELECT ON sakila.staff_details TO 'report'@'%';
-- no privilege on sakila.staff</code></pre>
<p>User <code>report</code> can read the 8 public columns but is <b>denied</b> the table <code>staff</code> (which also holds password and email). The view runs with the rights of someone else:</p>
<ul><li><code>SQL SECURITY DEFINER</code> (default): runs with the <b>creator's</b> rights.</li><li><code>SQL SECURITY INVOKER</code>: checks the <b>caller's</b> rights.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> A bank clerk (DEFINER) opens the vault for you and brings only the one document you asked about; you never get the vault key.</div>
<div class="warn">⚠️ SQLite has no users or GRANT, so you cannot practise privileges here. You can still practise the <i>idea</i>: a view that simply leaves out secret columns (see the lab).</div>`
    },
    {
      title: 'Updatable views and WITH CHECK OPTION', emoji: '✏️', slides: [12],
      body: `<p>Can you <code>UPDATE</code> through a view? Only if it is <span class="term">updatable</span>: <b>each row of the view corresponds to exactly one row of one base table</b>. A view is <b>not</b> updatable if it uses aggregates, <code>DISTINCT</code>, <code>GROUP BY</code>, <code>HAVING</code>, <code>UNION</code>, or a subquery in the select list (or ALGORITHM = TEMPTABLE).</p>
<pre><code>CREATE VIEW active_customer AS
SELECT customer_id, first_name, last_name, email, active
FROM customer
WHERE active = 1
WITH CHECK OPTION;

UPDATE active_customer SET email = 'mary@example.com'
WHERE customer_id = 1;      -- OK

UPDATE active_customer SET active = 0
WHERE customer_id = 1;      -- ERROR 1369: CHECK OPTION failed</code></pre>
<p><span class="term">WITH CHECK OPTION</span> says: a change through the view <b>may not push a row out of the view</b>. Setting <code>active = 0</code> would make the row disappear from <code>active_customer</code>, so MySQL refuses.</p>
<div class="eli5"><b>🧸 ELI5:</b> The view is a fenced garden. You may repaint a flower, but you may not throw it over the fence.</div>
<div class="warn">⚠️ SQLite views are <b>read-only</b> and there is no WITH CHECK OPTION. The SQLite way: an <code>INSTEAD OF</code> trigger on the view that writes to the base table, and checks the rule itself (you will build exactly this in the lab).</div>`
    },
    {
      title: 'MERGE or TEMPTABLE, materialized views, managing views', emoji: '⚙️', slides: [13, 14, 15],
      body: `<p>How does MySQL run <code>SELECT * FROM v WHERE store_id = 1</code>?</p>
<div class="cols"><div><b>MERGE</b><br>The view text is merged into your query: one query, <b>base-table indexes can be used</b>.</div><div><b>TEMPTABLE</b><br>The view result is copied to a temporary table first: <b>no index, not updatable</b>.</div></div>
<pre><code>CREATE ALGORITHM = MERGE | TEMPTABLE | UNDEFINED VIEW ...</code></pre>
<p><code>UNDEFINED</code> (default) means MERGE when possible. Aggregates, DISTINCT, GROUP BY, UNION... force TEMPTABLE. In EXPLAIN (next lecture) the name <code>&lt;derived2&gt;</code> tells you a view was materialised.</p>
<h4>Materialized views</h4>
<p>A materialized view <b>stores the result</b>: fast to read, but <b>stale until refreshed</b>. PostgreSQL, Oracle and SQL Server (indexed views) have them; <b>MySQL does not</b>. In MySQL you build a summary table and refresh it with an EVENT or with triggers. PostgreSQL example:</p>
<pre><code>CREATE MATERIALIZED VIEW sales_by_store_mv AS
SELECT s.store_id, SUM(p.amount) AS total
FROM payment p JOIN staff s USING (staff_id)
GROUP BY s.store_id;
REFRESH MATERIALIZED VIEW sales_by_store_mv;   -- e.g. every night</code></pre>
<h4>Managing views</h4>
<pre><code>SHOW FULL TABLES IN sakila WHERE table_type = 'VIEW';
SHOW CREATE VIEW sakila.staff_list;
SELECT table_name, is_updatable, security_type
FROM information_schema.views WHERE table_schema = 'sakila';
ALTER VIEW staff_details AS SELECT ...;
DROP VIEW IF EXISTS staff_details;</code></pre>
<div class="tip">💡 <code>SELECT *</code> inside a view is <b>expanded at CREATE time</b>: columns added to the table later do not appear in the view.</div>
<p>In SQLite: <code>SELECT name, sql FROM sqlite_master WHERE type='view'</code> lists views; there is no ALTER VIEW (drop and recreate) and no MATERIALIZED VIEW.</p>`
    },
    {
      title: 'Stored procedures, DELIMITER, variables and parameters', emoji: '📜', slides: [18, 19, 20, 22],
      body: `<p>Normally the client sends the full SQL text every time and receives results of every statement. A <span class="term">stored procedure</span> is saved <b>on the server</b> and run with <code>CALL</code>: only the name and parameters travel, and only the final result comes back. Less network traffic.</p>
<pre><code>DELIMITER $$
CREATE PROCEDURE film_in_stock(
    IN  p_film_id    INT,
    IN  p_store_id   INT,
    OUT p_film_count INT)
READS SQL DATA
BEGIN
    SELECT inventory_id                       -- a result set
    FROM inventory
    WHERE film_id = p_film_id AND store_id = p_store_id
      AND inventory_in_stock(inventory_id);   -- a stored function
    SELECT FOUND_ROWS() INTO p_film_count;    -- the OUT parameter
END $$
DELIMITER ;</code></pre>
<div class="warn">⚠️ <code>FOUND_ROWS()</code> is deprecated since MySQL 8.0.17: count with <code>COUNT(*) ... INTO</code> instead (that is the Practical Work 7 solution).</div>
<h4>The DELIMITER command</h4>
<p>The body contains several <code>;</code>. The client would think <code>CREATE</code> ends at the first one. <code>DELIMITER $$</code> tells the client "the end marker is now $$"; <code>DELIMITER ;</code> restores normal. It is a <b>client command, not SQL</b>.</p>
<h4>Variables and parameters</h4>
<pre><code>DECLARE v_total DECIMAL(8,2) DEFAULT 0;   -- local, inside BEGIN...END
SET v_total = v_total + 1.99;
SELECT SUM(amount) INTO v_total FROM payment WHERE customer_id = 1;
CALL film_in_stock(1, 1, @film_count);    -- @ = session variable
SELECT @film_count;</code></pre>
<ul><li><code>v_total</code>: local, DECLAREd inside BEGIN ... END.</li><li><code>@film_count</code>: user-defined session variable, no declaration, lives until disconnect.</li><li><b>IN</b> (default) passed in, <b>OUT</b> passed back, <b>INOUT</b> both. OUT/INOUT arguments must be variables, not literals.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> IN is a note you hand to the cook, OUT is an empty box the cook fills and hands back, INOUT is a box with something in it that comes back changed.</div>`
    },
    {
      title: 'Stored functions, procedure vs function, pros and cons', emoji: '🧮', slides: [21, 23, 24, 25],
      body: `<p>A <span class="term">stored function</span> returns <b>exactly one value</b> and can be used in any expression:</p>
<pre><code>CREATE FUNCTION inventory_in_stock(p_inventory_id INT)
RETURNS BOOLEAN
READS SQL DATA
BEGIN
    DECLARE v_rentals, v_out INT;
    SELECT COUNT(*) INTO v_rentals FROM rental WHERE inventory_id = p_inventory_id;
    IF v_rentals = 0 THEN RETURN TRUE; END IF;          -- never rented: in stock
    SELECT COUNT(rental_id) INTO v_out
    FROM inventory LEFT JOIN rental USING (inventory_id)
    WHERE inventory.inventory_id = p_inventory_id AND rental.return_date IS NULL;
    IF v_out > 0 THEN RETURN FALSE; ELSE RETURN TRUE; END IF;
END $$</code></pre>
<p>Logic: a DVD that was never rented is in stock. Otherwise count rentals with <code>return_date IS NULL</code> (still out); if any, it is not in stock. You can then write <code>WHERE inventory_in_stock(inventory_id)</code>.</p>
<table class="tbl"><tr><th></th><th>Procedure</th><th>Function</th></tr>
<tr><td>Invoked by</td><td><code>CALL p(...)</code></td><td>an expression: <code>SELECT f(x)</code>, <code>WHERE f(x)</code></td></tr>
<tr><td>Returns</td><td>OUT parameters and/or result sets</td><td>exactly one value (RETURNS type)</td></tr>
<tr><td>May contain</td><td>any statement incl. COMMIT</td><td>no result set, no COMMIT / ROLLBACK</td></tr></table>
<div class="cols"><div><b>Advantages</b><ul><li>less network traffic</li><li>central business logic shared by apps</li><li>secure: GRANT EXECUTE, no table rights</li></ul></div><div><b>Disadvantages</b><ul><li>not portable (T-SQL, PL/SQL, PL/pgSQL)</li><li>needs special skill</li><li>hard to version, unit-test, debug</li><li>uses the DB server's CPU</li></ul></div></div>
<h4>Characteristics and management</h4>
<ul><li><code>DETERMINISTIC</code>: same input gives same output.</li><li><code>READS SQL DATA</code>, <code>MODIFIES SQL DATA</code>, <code>NO SQL</code>, <code>CONTAINS SQL</code>.</li><li><code>SQL SECURITY DEFINER | INVOKER</code>.</li></ul>
<pre><code>SHOW PROCEDURE STATUS WHERE db = 'sakila';
SHOW FUNCTION STATUS WHERE db = 'sakila';
SHOW CREATE PROCEDURE sakila.film_in_stock;
DROP PROCEDURE IF EXISTS hello;
GRANT EXECUTE ON PROCEDURE sakila.film_in_stock TO 'app'@'%';</code></pre>
<div class="warn">⚠️ <b>Error 1418</b> (binary log on, MySQL 8 default): declare a function <code>DETERMINISTIC</code>, <code>NO SQL</code> or <code>READS SQL DATA</code>.</div>`
    },
    {
      title: 'Control flow: IF, CASE and loops', emoji: '🔀', slides: [28, 29, 30],
      body: `<p>Inside a stored program, <code>BEGIN ... END</code> must contain things in a <b>mandatory order</b>: variables and conditions, then cursors, then handlers, then other statements. Any other order gives <code>ERROR 1337</code>.</p>
<pre><code>BEGIN
    DECLARE variables;
    DECLARE conditions;
    DECLARE cursors;
    DECLARE handlers;
    other SQL statements;
END;</code></pre>
<h4>IF and CASE</h4>
<pre><code>IF condition THEN statements;
[ELSEIF condition THEN statements;]
[ELSE statements;]
END IF;

CASE
    WHEN v_rentals &gt;= 40 THEN SET v_level = 'GOLD';
    WHEN v_rentals &gt;= 20 THEN SET v_level = 'SILVER';
    ELSE SET v_level = 'BRONZE';
END CASE;</code></pre>
<p><b>ELSEIF is one word</b>: <code>ELSE IF</code> opens a nested IF needing its own END IF. The simple form is <code>CASE expr WHEN v THEN ...</code>. A CASE <i>statement</i> with no match and no ELSE raises <b>ERROR 1339</b> (the CASE <i>expression</i> returns NULL instead).</p>
<h4>Loops</h4>
<table class="tbl"><tr><th>Loop</th><th>Test</th></tr><tr><td><code>WHILE cond DO ... END WHILE</code></td><td>first (may run 0 times)</td></tr><tr><td><code>REPEAT ... UNTIL cond END REPEAT</code></td><td>at the end (runs at least once)</td></tr><tr><td><code>label: LOOP ... END LOOP label</code></td><td>none; you exit with <code>LEAVE label</code></td></tr></table>
<p><code>LEAVE</code> = break, <code>ITERATE</code> = continue; both need a label. Example with WHILE: procedure <code>next_days(IN n INT)</code> starts with <code>i = 0, s = ''</code>, loops <code>WHILE i &lt; n</code> appending <code>CURDATE() + INTERVAL i DAY</code> and then selects <code>s AS days</code>.</p>
<div class="eli5"><b>🧸 ELI5:</b> WHILE asks "may I go in?" at the door; REPEAT lets you in first and asks "should I stay?" on the way out.</div>`
    },
    {
      title: 'Cursors: one row at a time', emoji: '🧵', slides: [31, 32],
      body: `<p>SQL normally thinks in <b>sets</b>. A <span class="term">cursor</span> lets a stored program walk through a query result <b>one row at a time</b>, like a finger moving down a list. MySQL cursors are <b>read-only</b> (no update through them), <b>non-scrollable</b> (forward only) and <b>asensitive</b> (may or may not see concurrent changes).</p>
<div class="warn">⚠️ <b>Prefer set-based SQL.</b> One <code>UPDATE ... JOIN</code> or <code>INSERT ... SELECT</code> is usually far faster than a cursor loop.</div>
<p>The four-step pattern (declare, open, fetch, close), collecting e-mails:</p>
<pre><code>CREATE PROCEDURE store_emails(IN p_store INT, OUT p_list TEXT)
BEGIN
    DECLARE v_done BOOL DEFAULT FALSE;
    DECLARE v_email VARCHAR(50);
    DECLARE c CURSOR FOR                           -- 1. declare
        SELECT email FROM customer
        WHERE store_id = p_store AND active = 1;
    DECLARE CONTINUE HANDLER FOR NOT FOUND         -- after the last row
        SET v_done = TRUE;
    SET p_list = '';
    OPEN c;                                        -- 2. open
    read_loop: LOOP
        FETCH c INTO v_email;                      -- 3. fetch
        IF v_done THEN LEAVE read_loop; END IF;
        SET p_list = CONCAT(p_list, v_email, ';');
    END LOOP;
    CLOSE c;                                       -- 4. close
END $$</code></pre>
<p>How it works: each FETCH moves to the next row. When there are no more rows, FETCH raises the condition <code>NOT FOUND</code>; the CONTINUE handler sets <code>v_done = TRUE</code>, execution <i>continues</i> after the FETCH, and <code>IF v_done</code> leaves the loop. Note the declaration order: variables, then cursor, then handler.</p>
<div class="tip">💡 Check <code>v_done</code> right after FETCH. If you add the e-mail first, the last e-mail gets added twice (stale value).</div>`
    },
    {
      title: 'Error handling: handlers, SIGNAL, RESIGNAL', emoji: '🚨', slides: [33, 34],
      body: `<pre><code>DECLARE {CONTINUE | EXIT} HANDLER FOR condition statement;
SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not in stock';
RESIGNAL;   -- inside a handler</code></pre>
<ul><li><b>Condition</b>: <code>SQLEXCEPTION</code>, <code>SQLWARNING</code>, <code>NOT FOUND</code>, an error number (1062) or a SQLSTATE.</li><li><b>CONTINUE</b> handler: run the statement, then go on after the failing one. <b>EXIT</b> handler: run it and leave the BEGIN...END block.</li><li><b>SIGNAL</b> raises your own error. SQLSTATE <code>'45000'</code> = "unhandled user-defined exception".</li><li><b>RESIGNAL</b> re-throws the caught error: do not swallow it.</li></ul>
<h4>All or nothing: rent a film</h4>
<pre><code>CREATE PROCEDURE rent_film(IN p_inv INT, IN p_cust INT, IN p_staff INT, IN p_amount DECIMAL(5,2))
BEGIN
  DECLARE v_rental INT;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN ROLLBACK; RESIGNAL; END;       -- undo, re-throw
  IF NOT inventory_in_stock(p_inv) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not in stock';
  END IF;
  START TRANSACTION;
  INSERT INTO rental(rental_date, inventory_id, customer_id, staff_id)
  VALUES (NOW(), p_inv, p_cust, p_staff);
  SET v_rental = LAST_INSERT_ID();
  INSERT INTO payment(customer_id, staff_id, rental_id, amount, payment_date)
  VALUES (p_cust, p_staff, v_rental, p_amount, NOW());
  COMMIT;
END $$</code></pre>
<p>Step by step: (1) refuse early if the DVD is not available; (2) start a transaction; (3) insert the rental, remember its new id with <code>LAST_INSERT_ID()</code>; (4) insert the payment pointing to it; (5) COMMIT. If anything fails, the EXIT handler rolls back both inserts and re-raises the error. The two inserts succeed or fail <b>together</b> (transactions are Lecture 4).</p>
<div class="eli5"><b>🧸 ELI5:</b> Buying a ticket and paying for it must happen together. If the card is declined, the ticket goes back in the box.</div>`
    },
    {
      title: 'Triggers: automatic reactions', emoji: '🪤', slides: [37, 38, 39],
      body: `<p>A <span class="term">trigger</span> is code that runs <b>automatically</b> when an INSERT, UPDATE or DELETE hits its table. In MySQL it is <b>row-level</b>: <code>FOR EACH ROW</code> means it runs once per affected row. There are 2 timings x 3 events = <b>6 kinds</b>.</p>
<p>Flow of <code>UPDATE film SET ... WHERE ...</code>: BEFORE UPDATE trigger (can change NEW) then the row is written then AFTER UPDATE trigger (audit, sync) then the next row.</p>
<table class="tbl"><tr><th></th><th>INSERT</th><th>UPDATE</th><th>DELETE</th></tr><tr><td>OLD (row before)</td><td>-</td><td>read</td><td>read</td></tr><tr><td>NEW (row after)</td><td>read/write*</td><td>read/write*</td><td>-</td></tr></table>
<p>* write only in a BEFORE trigger.</p>
<div class="eli5"><b>🧸 ELI5:</b> BEFORE is the bouncer who can fix your name tag before you enter. AFTER is the camera that records you once you are inside. OLD is your photo from yesterday, NEW is your photo today.</div>
<h4>AFTER trigger: keep a copy in sync (sakila upd_film)</h4>
<pre><code>CREATE TRIGGER upd_film AFTER UPDATE ON film
FOR EACH ROW
BEGIN
    IF (OLD.title != NEW.title) OR (OLD.description != NEW.description) THEN
        UPDATE film_text
        SET title = NEW.title, description = NEW.description, film_id = NEW.film_id
        WHERE film_id = OLD.film_id;
    END IF;
END $$</code></pre>
<div class="warn">⚠️ <b>NULL trap kept from sakila:</b> <code>NULL != 'x'</code> is NULL (not true), so a first description (NULL to text) is never copied. Use the NULL-safe operator: <code>NOT (OLD.description &lt;=&gt; NEW.description)</code>. In SQLite the NULL-safe comparison is <code>IS NOT</code>.</div>
<h4>BEFORE trigger: validate or fix the row</h4>
<pre><code>CREATE TRIGGER payment_check BEFORE INSERT ON payment FOR EACH ROW
BEGIN
    IF NEW.amount &lt; 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Amount must be &gt;= 0';
    END IF;
    IF NEW.payment_date IS NULL THEN
        SET NEW.payment_date = NOW();     -- default
    END IF;
END $$</code></pre>
<p>Only a BEFORE trigger may assign <code>NEW.col</code>. SIGNAL aborts the statement: no row is inserted. From MySQL 8.0.16 a <code>CHECK (amount &gt;= 0)</code> constraint is better for the first rule.</p>
<div class="warn">⚠️ SQLite triggers cannot assign to NEW and use <code>WHEN</code> + <code>SELECT RAISE(ABORT, 'msg')</code> instead of SIGNAL.</div>`
    },
    {
      title: 'Audit triggers, pitfalls and management', emoji: '🕵️', slides: [40, 41, 42],
      body: `<h4>AFTER trigger as an audit log</h4>
<pre><code>CREATE TABLE customer_audit (
    id INT AUTO_INCREMENT PRIMARY KEY, customer_id SMALLINT UNSIGNED,
    old_email VARCHAR(50), new_email VARCHAR(50),
    changed_by VARCHAR(100), changed_at DATETIME);

CREATE TRIGGER customer_email_audit AFTER UPDATE ON customer FOR EACH ROW
BEGIN
    IF NOT (OLD.email &lt;=&gt; NEW.email) THEN
        INSERT INTO customer_audit(customer_id, old_email, new_email, changed_by, changed_at)
        VALUES (OLD.customer_id, OLD.email, NEW.email, CURRENT_USER(), NOW());
    END IF;
END $$</code></pre>
<p>The trigger runs in the <b>same transaction</b> as the UPDATE: if the UPDATE is rolled back, the audit row disappears too.</p>
<div class="cols"><div><b>Advantages</b><ul><li>automate copies and summaries</li><li>catch errors for every application</li><li>easy auditing</li></ul></div><div><b>Disadvantages</b><ul><li>invisible: hard to troubleshoot</li><li>overhead: runs once per row</li></ul></div></div>
<div class="warn">⚠️ <b>MySQL pitfalls:</b> not fired by foreign-key <code>ON DELETE / UPDATE CASCADE</code>; <code>TRUNCATE TABLE</code> fires no DELETE trigger; a trigger cannot modify the table that fired it; no COMMIT / ROLLBACK inside; no triggers on views.</div>
<h4>Managing triggers</h4>
<pre><code>SHOW TRIGGERS FROM sakila;
SHOW CREATE TRIGGER sakila.upd_film;
SELECT trigger_name, event_manipulation, action_timing, event_object_table
FROM information_schema.triggers WHERE trigger_schema = 'sakila';
DROP TRIGGER IF EXISTS sakila.payment_check;</code></pre>
<p>Several triggers on the same event run in <b>creation order</b>; change it with <code>FOLLOWS</code> / <code>PRECEDES</code> in CREATE TRIGGER. In SQLite: <code>SELECT name FROM sqlite_master WHERE type='trigger'</code>.</p>`
    },
    {
      title: 'The lecture practicals and the summary', emoji: '🧪', slides: [16, 26, 35, 43, 44, 45],
      body: `<p>The lecturer's practical works, in one line each (solutions are slides 47-51):</p>
<ul><li><b>PW6 customer summary view</b>: columns customer_id, full_name, nb_rentals, total_paid. Join <b>payment through rental</b> (not through customer) to avoid <b>fan-out</b>, i.e. rows multiplying and inflating SUMs. It has GROUP BY/aggregates, so it is <b>not updatable</b>.</li><li><b>PW7 two procedures</b>: <code>film_revenue(IN film, OUT total)</code> via payment, rental, inventory; and <code>film_in_stock2</code> without FOUND_ROWS().</li><li><b>PW8 customer_level</b>: GOLD at 40 or more rentals, SILVER at 20 or more, else BRONZE; unknown id raises SIGNAL 45000; then count customers per level with GROUP BY.</li><li><b>PW9 rental counter</b>: add <code>film.nb_rentals</code>, fill once, then AFTER INSERT trigger on rental adds 1.</li><li><b>PW10 block a delete</b>: BEFORE DELETE trigger refuses if the customer has an unreturned rental.</li></ul>
<table class="tbl"><tr><th></th><th>Invoked by</th><th>Returns</th><th>Typical use</th></tr>
<tr><td>View</td><td>SELECT ... FROM v</td><td>a virtual table</td><td>simplify queries, restrict columns/rows</td></tr>
<tr><td>Procedure</td><td>CALL p(...)</td><td>OUT params, result sets</td><td>multi-step business operations, transactions</td></tr>
<tr><td>Function</td><td>any expression</td><td>one value</td><td>reusable computation in queries</td></tr>
<tr><td>Trigger</td><td>INSERT/UPDATE/DELETE on a table</td><td>nothing</td><td>validation, audit, keeping copies in sync</td></tr></table>
<div class="tip">💡 Next lecture (L03): indexing and partitioning, how the server finds the rows.</div>`
    }
  ],
  walkthrough: [
    W([1], 'Title slide', 'Advanced Databases. Views, Stored Procedures, Functions &amp; Triggers. HUYNH Vinh Nam, ICTLab, USTH. Lecture 02.', 'Just the cover. Today: logic that lives inside the database under a name.'),
    W([2, 3], 'Course syllabus and labwork', 'Table of the 7 classes (this is class 2: Views, Stored Procedures, Functions & Triggers) and the 4 labs.', 'Where this lecture sits in the course. Lab 1 (Queries, Views and Triggers) practises L01-L02: ranking and grouping queries, full-text search, then a view, a trigger and a procedure.', 'Two tables: the syllabus (class, module, time, topics) and the labwork (lab, module, practises, time, tasks).'),
    W([4], 'Table of contents', '1 Views, 2 Stored Procedures and Functions, 3 Control Flow, Cursors and Handlers, 4 Triggers.', 'The four parts of the lecture, in this order.'),
    W([5], 'Motivation', 'Today\'s question: which logic should live inside the database server, under a name? View = a named query; Procedure = CALL p(...); Function = f(x) in a query; Trigger = fires on a change. Reuse, secure, automate.', 'Four kinds of stored object. They sit in the MySQL server between the client/application and the tables. Reuse (write once), secure (users only touch the named thing), automate (the server reacts by itself).', 'A box labelled "stored in the MySQL server" holding four small cards (View, Procedure, Function, Trigger) with their one-line meaning under each; below it a box "client / application" and the words "reuse, secure, automate".'),
    W([6], 'Sample database: sakila', 'MySQL\'s sakila: a DVD rental store. Ships with MySQL. Already contains views, procedures, functions, triggers: real code to read.', 'sakila is the lecturer\'s playground: staff work in stores, inventory holds copies of films, customers make rentals and payments. Because it ships with MySQL you can read its real stored code.', 'A mini ER diagram: staff (staff_id, first_name, last_name, address_id, email, password, store_id), address (address_id, address, phone, city_id), inventory (inventory_id, film_id, store_id), rental (rental_id, rental_date, inventory_id, customer_id, return_date), film (film_id, title, description), connected by lines on the shared keys.'),
    W([7], 'Section: Views', 'Views', 'Part 1 starts.'),
    W([8], 'A view is a named query', 'Stored in the database catalog, under a name. Used like a (virtual) table. No data stored: the query runs on each use.', 'The view is just text of a SELECT saved under a name. Every time you SELECT from it, the SELECT is run on the real tables.', 'A pink table at the top with columns C2, C3, C5, C7 and a green note "CREATE VIEW V AS SELECT C2, C3, C5, C7 FROM T1 JOIN T2 ... JOIN T3". Three blue tables below (C1 C2 C3 / C4 C5 C6 / C7 C8 C9) with arrows up to the view: the view picks columns from several tables and holds no data of its own.'),
    W([9], 'Why use a view?', 'Simplify: write the joins once. Secure: users see only the columns and rows they need (hide personal or banking data, passwords). Decouple: tables may change, the view keeps its columns. NOT a speed-up: the query still runs every time; MySQL has no materialized views.', 'Three benefits and one myth. A view does not cache anything, so it is not faster than the same query.', null, 'Exam trap: "a view speeds up queries" is FALSE in MySQL.'),
    W([10], 'Create a view: list the columns', 'CREATE OR REPLACE VIEW staff_details AS SELECT ... FROM staff JOIN address JOIN city JOIN country; then SELECT first_name, last_name, address FROM staff_details. Correction: SELECT * over these joins gives ERROR 1060 Duplicate column name.', 'Four tables joined once, then used with a simple SELECT. List columns explicitly: several joined tables share column names (e.g. address_id, last_update), and a view cannot have two columns with the same name.', null, 'OR REPLACE = create or redefine in one go.'),
    W([11], 'Views as a security layer', 'CREATE USER report; GRANT SELECT ON sakila.staff_details TO report; no privilege on sakila.staff. Default SQL SECURITY DEFINER runs with the creator\'s rights; SQL SECURITY INVOKER checks the caller\'s rights.', 'The reporting user can read the view but is denied the base table. DEFINER = the view runs as its creator, so the user gets access to those 8 columns without any right on staff. INVOKER = the caller\'s own rights are checked.', 'Right: a diagram. "user report" has a SELECT-granted arrow to "view staff_details (8 public columns, runs as DEFINER)" and a "denied" arrow straight to "table staff (incl. password, email)". The view reads from the table.'),
    W([12], 'Updatable views and WITH CHECK OPTION', 'Updatable: each row of the view = one row of one base table. Not updatable with aggregates, DISTINCT, GROUP BY, HAVING, UNION, a subquery in the select list, ALGORITHM=TEMPTABLE. Example active_customer WITH CHECK OPTION: updating email OK; setting active = 0 gives ERROR 1369: CHECK OPTION failed.', 'You can only write through a view that maps rows 1:1 to one table. WITH CHECK OPTION stops a change from pushing a row out of the view: active = 0 would make the row vanish from the view of active customers, so it is refused.', 'Left: bullet list of rules. Right: code of the view and two UPDATE statements, the second marked as an error.', 'Remember: WITH CHECK OPTION = "no escaping the WHERE of the view".'),
    W([13], 'How MySQL runs a view: MERGE or TEMPTABLE', 'CREATE ALGORITHM = MERGE | TEMPTABLE | UNDEFINED VIEW. UNDEFINED (default): MERGE when possible. Aggregates, DISTINCT, GROUP BY, UNION force TEMPTABLE. EXPLAIN: &lt;derived2&gt; = view materialised.', 'MERGE rewrites your query by pasting the view text in, so the optimizer can use the indexes of the base tables. TEMPTABLE first fills a temporary table with the whole view result, which has no index and is not updatable.', 'A flow chart: at the top "SELECT * FROM v WHERE store_id = 1" splits into a green box "MERGE: view text merged into the query, one query, base-table indexes usable" and an orange box "TEMPTABLE: view result copied to a temporary table first, no index, view not updatable".'),
    W([14], 'Materialized views (PostgreSQL)', 'Stores the query result: fast to read. Stale until refreshed. PostgreSQL, Oracle, SQL Server (indexed views); not MySQL. MySQL: a summary table, refreshed by an EVENT or by triggers. CREATE MATERIALIZED VIEW sales_by_store_mv ... ; REFRESH MATERIALIZED VIEW ...', 'A materialized view is a view whose result is saved on disk, so reading is fast but data can be out of date until you REFRESH. MySQL lacks it; imitate with a summary table kept up to date by an EVENT (scheduler) or triggers.'),
    W([15], 'Managing views in MySQL and PostgreSQL', 'SHOW FULL TABLES ... table_type = VIEW; SHOW CREATE VIEW; information_schema.views (is_updatable, security_type); ALTER VIEW; DROP VIEW IF EXISTS. Note: SELECT * in a view is expanded at CREATE time.', 'Commands to list, read, inspect, redefine and drop views. information_schema.views even tells you whether MySQL considers a view updatable.', 'A MySQL Workbench screenshot listing the 7 views of sakila, next to the code.', 'Columns added to a table later do not show up in a SELECT * view.'),
    W([16], 'Practical Work 6: a customer summary view', 'Create customer_rental_summary (customer_id, full_name, nb_rentals, total_paid) from customer, rental, payment. List the 10 customers who paid the most. Is the view updatable? Hint: join payment through rental. 15 mins.', 'Build a view with an aggregate; then use it; then reason: GROUP BY means not updatable. The hint avoids the fan-out trap (see Lab exercise "Customer summary view").'),
    W([17], 'Section: Stored Procedures and Functions', 'Stored Procedures and Functions', 'Part 2 starts.'),
    W([18], 'Stored procedure: saved once, called by name', 'Ad hoc: the client sends the SQL text every time. Stored procedure: saved on the server, run with CALL.', 'Ad hoc = full text of many statements go to MySQL and results of each come back. Stored = only CALL film_in_stock(1, 1, @n) goes and only the final result comes back.', 'Two arrow diagrams. Top (Ad hoc): Client sends "full SQL text (many statements)" to MySQL and receives "results of each statement". Bottom (Stored): Client sends "CALL film_in_stock(1, 1, @n)" to MySQL (which holds film_in_stock) and receives "final result only".'),
    W([19], 'Stored procedure example: film_in_stock', 'DELIMITER $$ CREATE PROCEDURE film_in_stock(IN p_film_id INT, IN p_store_id INT, OUT p_film_count INT) READS SQL DATA BEGIN SELECT inventory_id FROM inventory WHERE ... AND inventory_in_stock(inventory_id); SELECT FOUND_ROWS() INTO p_film_count; END $$ DELIMITER ; Update: FOUND_ROWS() deprecated since 8.0.17: use COUNT(*).', 'Two IN parameters and one OUT. The first SELECT is a result set (list of inventory ids available); the second puts the number of rows into the OUT parameter. The WHERE calls a stored function.', null, 'A procedure can both print a result set AND fill OUT parameters.'),
    W([20], 'The DELIMITER command', 'The body contains several ; The client would send CREATE at the first ; DELIMITER $$ = another end marker; DELIMITER ; restores it; a client command, not SQL.', 'Without DELIMITER the client cuts the CREATE PROCEDURE at the first semicolon inside the body and the server sees half a program. Switch the end marker to $$ while defining, then switch back.', 'Code: DELIMITER $$, CREATE PROCEDURE hello() BEGIN SELECT \'Hello\'; SELECT \'World\'; END $$, DELIMITER ;, CALL hello();'),
    W([21], 'Stored function: returns one value', 'CREATE FUNCTION inventory_in_stock(p_inventory_id INT) RETURNS BOOLEAN READS SQL DATA BEGIN DECLARE v_rentals, v_out INT; ... RETURN TRUE/FALSE; END. Usable in any expression: WHERE inventory_in_stock(inventory_id).', 'Count the rentals of the copy. Zero: in stock. Else count rentals with return_date IS NULL (not yet returned): any, so not in stock. The function is called from inside a WHERE.'),
    W([22], 'Variables and parameters', 'DECLARE v_total DECIMAL(8,2) DEFAULT 0; SET v_total = ...; SELECT SUM(amount) INTO v_total ...; CALL film_in_stock(1, 1, @film_count); SELECT @film_count. v_total local; @film_count session variable; IN/OUT/INOUT; OUT and INOUT arguments must be variables, not literals.', 'Local variables disappear at END. @ variables live for the whole connection. SELECT ... INTO stores a query result in a variable.'),
    W([23], 'Procedure or function?', 'Invoked by: CALL p(...) vs an expression. Returns: OUT parameters and/or result sets vs exactly one value. May contain: any statement incl. COMMIT vs no result set, no COMMIT/ROLLBACK.', 'Table of three differences; learn it by heart.', 'A 3-row comparison table.', 'Exam favourite.'),
    W([24], 'Stored procedures: pros and cons', 'Advantages: less network traffic, central business logic, secure (GRANT EXECUTE, no table rights). Disadvantages: not portable (T-SQL, PL/SQL, PL/pgSQL), needs a special skill, hard to version/unit-test/debug, uses the CPU of the database server.', 'Two columns, a balanced view: great for shared rules and security, painful for portability and testing.'),
    W([25], 'Characteristics and management', 'DETERMINISTIC; READS SQL DATA / MODIFIES SQL DATA / NO SQL / CONTAINS SQL; SQL SECURITY DEFINER|INVOKER. SHOW PROCEDURE STATUS, SHOW FUNCTION STATUS, SHOW CREATE PROCEDURE, DROP PROCEDURE IF EXISTS, GRANT EXECUTE. Error 1418 with the binary log on.', 'These keywords tell MySQL (and replication) what the routine does. With the binary log on you must promise DETERMINISTIC, NO SQL or READS SQL DATA, or you get error 1418.'),
    W([26], 'Practical Work 7: two procedures', 'Write film_revenue(IN p_film_id INT, OUT p_total DECIMAL(8,2)): total of payments for the film (payment, rental, inventory). Run CALL film_revenue(1, @t); SELECT @t. Copy film_in_stock as film_in_stock2 without FOUND_ROWS(); compare. 20 mins.', 'One aggregation procedure with an OUT parameter and one refactor.'),
    W([27], 'Section: Control flow, cursors and handlers', 'Control Flow, Cursors and Handlers', 'Part 3 starts.'),
    W([28], 'Inside a stored program', 'Parameters; control flow IF, CASE, loops; CALL other procedures; cursors; handlers; transactions (L04). BEGIN: DECLARE variables; DECLARE conditions; DECLARE cursors; DECLARE handlers; other statements; END. Correction: this order is mandatory, else ERROR 1337.', 'The skeleton of a BEGIN...END block with the compulsory order of declarations: variables and conditions first, then cursors, then handlers, and only then statements.'),
    W([29], 'Control flow: IF and CASE', 'IF cond THEN ... [ELSEIF ...] [ELSE ...] END IF; searched CASE: WHEN v_rentals >= 40 THEN SET v_level = GOLD; WHEN >= 20 SILVER; ELSE BRONZE; END CASE. Simple form CASE expr WHEN v THEN. No match, no ELSE: ERROR 1339. ELSEIF is one word.', 'IF/ELSEIF/ELSE for yes/no chains, CASE for many branches. Order matters: GOLD is tested first because 45 rentals is also at least 20.', null, 'ELSE IF (two words) needs its own END IF.'),
    W([30], 'Control flow: loops', 'REPEAT ... UNTIL cond END REPEAT; WHILE (test first) example next_days(n); LOOP + LEAVE / ITERATE. REPEAT runs at least once. LEAVE = break, ITERATE = continue. Both need a label.', 'next_days builds a text of the next n dates: i starts at 0, while i is less than n it appends today plus i days. REPEAT checks after the body; LOOP never checks, you LEAVE it yourself.'),
    W([31], 'Cursor: one row at a time', 'Walks through a query\'s rows one by one. MySQL cursors are read-only, non-scrollable (forward only), asensitive. Prefer set-based SQL: one UPDATE ... JOIN or INSERT ... SELECT is usually far faster.', 'Picture a finger moving down a list of names; each FETCH advances it. Read-only means you cannot UPDATE through the cursor.', 'A list of names (Mary Smith, Patricia Johnson, Linda Williams, Barbara Jones, ...) with an arrow labelled "cursor" pointing at the first and the caption "each FETCH: the next row".'),
    W([32], 'Cursor example: collect e-mails', 'CREATE PROCEDURE store_emails(IN p_store INT, OUT p_list TEXT) ... DECLARE c CURSOR FOR SELECT email ...; DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE; OPEN c; read_loop: LOOP FETCH c INTO v_email; IF v_done THEN LEAVE read_loop; END IF; SET p_list = CONCAT(...); END LOOP; CLOSE c.', 'Declare (1), open (2), fetch in a loop (3), close (4). The NOT FOUND handler is the trick that tells the loop when the rows run out.'),
    W([33], 'Error handling: handlers and SIGNAL', 'DECLARE {CONTINUE | EXIT} HANDLER FOR condition statement; SIGNAL SQLSTATE 45000 SET MESSAGE_TEXT; RESIGNAL. Conditions: SQLEXCEPTION, SQLWARNING, NOT FOUND, error number or SQLSTATE. SIGNAL raises your own error; 45000 = unhandled user-defined exception; RESIGNAL re-throws.', 'A handler is a safety net. CONTINUE goes on after the error, EXIT leaves the block. SIGNAL is "throw", RESIGNAL is "throw again after cleaning up".'),
    W([34], 'Example: rent a film, all or nothing', 'rent_film with EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END; check inventory_in_stock else SIGNAL; START TRANSACTION; INSERT rental; v_rental = LAST_INSERT_ID(); INSERT payment; COMMIT.', 'Two inserts that must succeed together. If either fails the handler rolls back and re-throws, so the caller sees the error and the database stays consistent.'),
    W([35], 'Practical Work 8: customer levels', 'customer_level(p_id INT) RETURNS VARCHAR(6) READS SQL DATA: count rentals; GOLD (&gt;= 40), SILVER (&gt;= 20), else BRONZE; unknown p_id: SIGNAL SQLSTATE 45000. Count customers of each level (GROUP BY). 15 mins.', 'A function with a CASE and a SIGNAL. See the Python lab for the same logic and the SQL lab for the GROUP BY.'),
    W([36], 'Section: Triggers', 'Triggers', 'Part 4 starts.'),
    W([37], 'Trigger: runs automatically, row by row', 'Fired by INSERT, UPDATE or DELETE on its table. Row-level in MySQL: FOR EACH ROW. BEFORE UPDATE trigger (can change NEW), row is written, AFTER UPDATE trigger (e.g. audit, sync), next row. Table OLD/NEW per event. 2 timings x 3 events = 6 kinds of trigger.', 'The trigger code runs once per affected row, around the actual write. BEFORE can still change the incoming row; AFTER sees the final result. INSERT has only NEW, DELETE has only OLD, UPDATE has both.', 'A flow chart: "UPDATE film SET ... WHERE ..." arrow into "BEFORE UPDATE trigger (can change NEW)" then "row is written" then "AFTER UPDATE trigger (e.g. audit, sync)" then "next row", with a dashed loop back labelled "repeated for each affected row". Below, a table: OLD (row before): - / read / read; NEW (row after): read/write* / read/write* / -. Footnote: * only in a BEFORE trigger.', 'Only BEFORE triggers may assign NEW.col.'),
    W([38], 'Trigger example: upd_film', 'sakila: keep film_text (a copy with a FULLTEXT index) in sync. CREATE TRIGGER upd_film AFTER UPDATE ON film FOR EACH ROW BEGIN IF (OLD.title != NEW.title) OR (OLD.description != NEW.description) THEN UPDATE film_text SET ... WHERE film_id = OLD.film_id; END IF; END. A subtle bug: NULL != x is NULL; use NOT (OLD.description &lt;=&gt; NEW.description).', 'Only copy when title or description really changed. The bug: if description was NULL and becomes text, NULL != text evaluates to NULL (unknown), the IF is not true, and the copy is skipped. The NULL-safe equals operator fixes it.', null, 'NULL traps appear in exams: use &lt;=&gt; (MySQL) or IS NOT (SQLite).'),
    W([39], 'BEFORE trigger: validate or fix the row', 'payment_check BEFORE INSERT ON payment: IF NEW.amount &lt; 0 THEN SIGNAL SQLSTATE 45000 SET MESSAGE_TEXT = Amount must be &gt;= 0; IF NEW.payment_date IS NULL THEN SET NEW.payment_date = NOW(). Only a BEFORE trigger may assign NEW.col. SIGNAL aborts the statement. MySQL 8.0.16+: better as CHECK (amount &gt;= 0).', 'One trigger does two jobs: reject bad data and fill a default. Since modern MySQL has CHECK constraints, the first job is better done declaratively.'),
    W([40], 'AFTER trigger: audit log', 'CREATE TABLE customer_audit (...); CREATE TRIGGER customer_email_audit AFTER UPDATE ON customer ... IF NOT (OLD.email &lt;=&gt; NEW.email) THEN INSERT INTO customer_audit(...) VALUES (OLD.customer_id, OLD.email, NEW.email, CURRENT_USER(), NOW()). Same transaction: UPDATE rolled back, audit row too.', 'Every e-mail change is logged with who and when. Because it is in the same transaction, a rolled-back UPDATE leaves no false audit line.'),
    W([41], 'Triggers: pros, cons and pitfalls', 'Advantages: automate copies, summaries; catch errors for every app; easy auditing. Disadvantages: invisible, hard to troubleshoot; overhead: run once per row. MySQL pitfalls: not fired by foreign-key ON DELETE/UPDATE CASCADE; TRUNCATE fires no DELETE trigger; cannot modify the table that fired it; no COMMIT/ROLLBACK inside; no triggers on views.', 'Triggers are powerful but hidden. Memorise the four pitfalls.', null, 'Cascaded deletes and TRUNCATE do NOT fire triggers in MySQL.'),
    W([42], 'Managing triggers', 'SHOW TRIGGERS FROM sakila; SHOW CREATE TRIGGER; information_schema.triggers; DROP TRIGGER IF EXISTS. Several triggers on one event run in creation order; change with FOLLOWS / PRECEDES.', 'The same management style as for views and routines.'),
    W([43], 'Practical Work 9: a rental counter', 'Add film.nb_rentals INT NOT NULL DEFAULT 0; fill once from rental and inventory (Workbench: SET SQL_SAFE_UPDATES = 0); trigger rental_count AFTER INSERT ON rental adds 1; test with inventory_id = 1. 15 mins.', 'A denormalised counter kept right by a trigger. Matches the SQL lab "Rental counter" (orders per customer).'),
    W([44], 'Practical Work 10: block a delete', 'Trigger customer_no_delete BEFORE DELETE ON customer: refuse if the customer has a rental with return_date IS NULL; SIGNAL SQLSTATE 45000 with a clear message; find such a customer and try to DELETE it. 10 mins.', 'A guard trigger: the DELETE is aborted by SIGNAL.'),
    W([45], 'Summary', 'Table: View (SELECT ... FROM v, virtual table, simplify queries/restrict columns); Procedure (CALL, OUT params/result sets, multi-step operations); Function (any expression, one value, reusable computation); Trigger (INSERT/UPDATE/DELETE, nothing, validation/audit/sync). Next: L03 Indexing and Partitioning.', 'The comparison table of the four objects. Re-read it as your final check.', 'A 4-row, 3-column table (Invoked by, Returns, Typical use) plus a box announcing the next lecture.'),
    W([46], 'Thank you', 'Thank you for listening!', 'End of the lecture proper; slides 47-51 are solutions.'),
    W([47], 'Solution to PW6', 'CREATE OR REPLACE VIEW customer_rental_summary AS SELECT c.customer_id, CONCAT(first_name, space, last_name) AS full_name, COUNT(DISTINCT r.rental_id) AS nb_rentals, COALESCE(SUM(p.amount), 0) AS total_paid FROM customer c LEFT JOIN rental r ... LEFT JOIN payment p ON p.rental_id = r.rental_id GROUP BY c.customer_id; then ORDER BY total_paid DESC LIMIT 10; is_updatable: NO (GROUP BY / aggregates). Joining payment through rental avoids the fan-out seen in L01.', 'LEFT JOINs keep customers with no rentals (they get 0). COALESCE turns a NULL sum into 0. Going payment to rental to customer keeps one payment counted once per rental.'),
    W([48], 'Solution to PW7', 'CREATE PROCEDURE film_revenue(IN p_film_id INT, OUT p_total DECIMAL(8,2)) READS SQL DATA BEGIN SELECT COALESCE(SUM(p.amount),0) INTO p_total FROM payment p JOIN rental r USING (rental_id) JOIN inventory i USING (inventory_id) WHERE i.film_id = p_film_id; END; CALL film_revenue(1, @t); SELECT @t; film_in_stock2: SELECT COUNT(*) FROM inventory WHERE ... INTO p_film_count.', 'Chain of joins payment, rental, inventory to reach the film id. The OUT parameter receives the total. film_in_stock2 replaces FOUND_ROWS() with a direct COUNT(*) ... INTO.'),
    W([49], 'Solution to PW8', 'CREATE FUNCTION customer_level(p_id INT) RETURNS VARCHAR(6) READS SQL DATA BEGIN DECLARE n INT; IF NOT EXISTS (SELECT 1 FROM customer WHERE customer_id = p_id) THEN SIGNAL SQLSTATE 45000 SET MESSAGE_TEXT = Unknown customer; END IF; SELECT COUNT(*) INTO n FROM rental WHERE customer_id = p_id; RETURN CASE WHEN n &gt;= 40 THEN GOLD WHEN n &gt;= 20 THEN SILVER ELSE BRONZE END; END; SELECT customer_level(customer_id) AS lvl, COUNT(*) FROM customer GROUP BY lvl;', 'First check that the customer exists (SIGNAL otherwise), then count, then return a CASE expression (not the CASE statement). Finally the function is used in a GROUP BY.'),
    W([50], 'Solution to PW9', 'ALTER TABLE film ADD nb_rentals INT NOT NULL DEFAULT 0; UPDATE film f SET f.nb_rentals = (SELECT COUNT(*) FROM rental r JOIN inventory i USING (inventory_id) WHERE i.film_id = f.film_id); CREATE TRIGGER rental_count AFTER INSERT ON rental FOR EACH ROW BEGIN UPDATE film f JOIN inventory i ON i.film_id = f.film_id SET f.nb_rentals = f.nb_rentals + 1 WHERE i.inventory_id = NEW.inventory_id; END.', 'Three steps: add the column, initialise it once with a correlated subquery, then keep it correct incrementally with a trigger using NEW.inventory_id.'),
    W([51], 'Solution to PW10', 'CREATE TRIGGER customer_no_delete BEFORE DELETE ON customer FOR EACH ROW BEGIN IF EXISTS (SELECT 1 FROM rental WHERE customer_id = OLD.customer_id AND return_date IS NULL) THEN SIGNAL SQLSTATE 45000 SET MESSAGE_TEXT = Customer still has rentals; END IF; END.', 'OLD.customer_id is the row being deleted. If an open rental exists, SIGNAL aborts the DELETE.')
  ],
  flashcards: [
    { front: 'View', back: 'A named SELECT stored in the catalog; no data stored, the query runs on each use.' },
    { front: 'Three reasons to use a view', back: 'Simplify (write joins once), Secure (hide columns/rows), Decouple (stable columns when tables change). NOT speed.' },
    { front: 'WITH CHECK OPTION', back: 'A change through the view may not push a row out of the view (MySQL error 1369).' },
    { front: 'When is a view NOT updatable?', back: 'Aggregates, DISTINCT, GROUP BY, HAVING, UNION, subquery in select list, ALGORITHM = TEMPTABLE.' },
    { front: 'MERGE vs TEMPTABLE', back: 'MERGE pastes the view into the query (indexes usable); TEMPTABLE copies the result into a temp table (no index, not updatable).' },
    { front: 'Materialized view', back: 'Stored result, fast but stale until REFRESH. In PostgreSQL/Oracle; not in MySQL (use summary table + EVENT/triggers).' },
    { front: 'SQL SECURITY DEFINER vs INVOKER', back: 'DEFINER (default): runs with the creator\'s rights. INVOKER: checks the caller\'s rights.' },
    { front: 'Procedure vs function', back: 'Procedure: CALL, OUT params/result sets, may COMMIT. Function: used in an expression, returns exactly one value, no result set, no COMMIT.' },
    { front: 'Why DELIMITER $$?', back: 'The body contains ;. The client command changes the end marker so the whole CREATE is sent as one statement.' },
    { front: 'IN / OUT / INOUT', back: 'Passed in (default) / passed back / both. OUT and INOUT arguments must be variables.' },
    { front: 'v_x vs @x', back: 'v_x: local variable DECLAREd in BEGIN...END. @x: user session variable, no declaration, lasts until disconnect.' },
    { front: 'Order inside BEGIN ... END', back: 'DECLARE variables/conditions, then cursors, then handlers, then statements (else ERROR 1337).' },
    { front: 'REPEAT vs WHILE', back: 'WHILE tests first (maybe 0 times); REPEAT tests at the end (at least once).' },
    { front: 'LEAVE / ITERATE', back: 'LEAVE = break, ITERATE = continue; both need a loop label.' },
    { front: 'Cursor steps', back: 'DECLARE c CURSOR FOR ..., OPEN, FETCH ... INTO (in a loop with NOT FOUND handler), CLOSE. Read-only, forward-only, asensitive.' },
    { front: 'SIGNAL SQLSTATE 45000', back: 'Raise your own error ("unhandled user-defined exception") with MESSAGE_TEXT. RESIGNAL re-throws the caught one.' },
    { front: 'CONTINUE vs EXIT handler', back: 'CONTINUE: carry on after the failing statement. EXIT: leave the current BEGIN...END block.' },
    { front: 'OLD and NEW in triggers', back: 'INSERT: NEW only. UPDATE: both. DELETE: OLD only. NEW writable only in BEFORE triggers.' },
    { front: 'MySQL trigger pitfalls', back: 'Not fired by FK cascades; TRUNCATE fires no DELETE trigger; cannot modify own table; no COMMIT/ROLLBACK; none on views.' },
    { front: 'NULL-safe comparison in a trigger', back: 'NOT (OLD.c <=> NEW.c) in MySQL; OLD.c IS NOT NEW.c in SQLite. Plain != gives NULL if either side is NULL.' }
  ],
  mcq: [
    { q: 'What does a view store?', options: ['A copy of the query result', 'The text of a query', 'An index of the base table', 'A temporary table'], answer: 1, why: 'A view stores only the query definition in the catalog; the query runs on each use.' },
    { q: 'Which statement about views in MySQL is TRUE?', options: ['They are faster than the equivalent query', 'They are materialized', 'They can hide columns from a user', 'They always allow UPDATE'], answer: 2, why: 'Hiding columns/rows (with GRANT on the view only) is a main use. Views give no speed-up, MySQL has no materialized views, and not every view is updatable.' },
    { q: 'Which view is NOT updatable?', options: ['SELECT id, name FROM t WHERE active = 1', 'SELECT id, name FROM t', 'SELECT country, COUNT(*) FROM t GROUP BY country', 'SELECT id, email FROM t WHERE id &gt; 5'], answer: 2, why: 'GROUP BY/aggregates break the one-view-row = one-table-row rule.' },
    { q: 'View active_customer (WHERE active = 1 WITH CHECK OPTION). What happens on UPDATE active_customer SET active = 0 WHERE customer_id = 1?', options: ['It works and the row leaves the view', 'ERROR 1369: CHECK OPTION failed', 'It works but the view is rebuilt', 'Nothing is changed and no error is raised'], answer: 1, why: 'The new row would no longer satisfy WHERE active = 1, so the CHECK OPTION refuses it.' },
    { q: 'EXPLAIN shows &lt;derived2&gt;. What does that suggest?', options: ['The view was merged', 'The view was materialised in a temporary table (TEMPTABLE)', 'A trigger fired', 'A full-text index is used'], answer: 1, why: 'A derived table means the view result was materialised first.' },
    { q: 'Which can be called inside a SELECT ... WHERE clause?', options: ['A stored procedure via CALL', 'A stored function', 'A trigger', 'DELIMITER'], answer: 1, why: 'Only functions return one value usable in expressions; procedures are invoked by CALL.' },
    { q: 'Why do we write DELIMITER $$ before CREATE PROCEDURE in the mysql client?', options: ['MySQL needs $$ in the syntax of procedures', 'The body contains semicolons that the client would treat as end of statement', 'To make the procedure DETERMINISTIC', 'To enable triggers'], answer: 1, why: 'DELIMITER is a client-side command that changes the statement terminator.' },
    { q: 'A procedure has OUT p_total. Which call is valid?', options: ['CALL film_revenue(1, 100)', 'CALL film_revenue(1, @t)', 'CALL film_revenue(1)', 'CALL film_revenue(1, p_total)'], answer: 1, why: 'OUT arguments must be variables; a session variable like @t is fine.' },
    { q: 'IF v = 1 THEN ... ELSE IF v = 2 THEN ... END IF; (one END IF only). What is the problem?', options: ['Nothing, it is valid', 'ELSE IF opens a nested IF that needs its own END IF; use ELSEIF', 'IF cannot have ELSE', 'v must be a session variable'], answer: 1, why: 'ELSEIF is one word; ELSE IF starts a nested IF.' },
    { q: 'A WHILE loop condition is false from the start. How many times does its body run? And a REPEAT ... UNTIL true loop?', options: ['0 and 0', '0 and 1', '1 and 1', '1 and 0'], answer: 1, why: 'WHILE tests first (0 runs); REPEAT tests at the end (at least 1 run).' },
    { q: 'In the cursor example, what does the NOT FOUND handler do?', options: ['Closes the cursor', 'Sets v_done = TRUE after the last row so the loop can LEAVE', 'Rolls back the transaction', 'Skips the next row'], answer: 1, why: 'FETCH past the last row raises NOT FOUND; the CONTINUE handler sets the flag.' },
    { q: 'What is the mandatory order of DECLARE statements?', options: ['handlers, cursors, variables', 'cursors, variables, handlers', 'variables/conditions, cursors, handlers', 'any order'], answer: 2, why: 'Otherwise ERROR 1337.' },
    { q: 'A CASE statement (not expression) has no matching WHEN and no ELSE. Result?', options: ['NULL', 'ERROR 1339 Case not found', 'The first branch runs', 'Silently nothing'], answer: 1, why: 'The CASE statement raises error 1339; the CASE expression would return NULL.' },
    { q: 'Which trigger can change the value of the row being inserted?', options: ['AFTER INSERT', 'BEFORE INSERT', 'AFTER UPDATE', 'Both BEFORE and AFTER'], answer: 1, why: 'Only a BEFORE trigger may assign NEW.col.' },
    { q: 'In an AFTER DELETE trigger, which row variable exists?', options: ['NEW only', 'OLD only', 'OLD and NEW', 'None'], answer: 1, why: 'A deleted row has a before-image (OLD) but no after-image.' },
    { q: 'IF OLD.description != NEW.description in an UPDATE trigger. OLD.description is NULL and NEW.description is \'Hello\'. What happens?', options: ['The IF is true', 'The IF is NULL, so the branch is not executed', 'Error', 'The row is rejected'], answer: 1, why: 'NULL compared with != gives NULL; use the NULL-safe operator &lt;=&gt;.' },
    { q: 'Which action does NOT fire a MySQL DELETE trigger?', options: ['DELETE FROM t WHERE id = 1', 'DELETE FROM t', 'TRUNCATE TABLE t', 'A DELETE inside a procedure'], answer: 2, why: 'TRUNCATE does not fire DELETE triggers; neither do FK cascades.' },
    { q: 'Three BEFORE INSERT triggers exist on one table. In which order do they run?', options: ['Alphabetical', 'Creation order (unless FOLLOWS/PRECEDES)', 'Random', 'Last created first'], answer: 1, why: 'MySQL uses creation order and lets you change it with FOLLOWS / PRECEDES.' },
    { q: 'Error 1418 appears when creating a function with the binary log on. Which fix is right?', options: ['Add DETERMINISTIC, NO SQL or READS SQL DATA', 'Use DELIMITER', 'Replace FUNCTION by PROCEDURE', 'Use SQL SECURITY INVOKER'], answer: 0, why: 'MySQL needs a promise that the function is safe for replication.' }
  ],
  quiz: [
    { type: 'tf', q: 'A view speeds up the queries that use it.', answer: false, why: 'The view query runs on every use; MySQL has no materialized views.' },
    { type: 'tf', q: 'A stored function must return exactly one value.', answer: true, why: 'RETURNS type, usable in an expression.' },
    { type: 'tf', q: 'A stored function may contain COMMIT.', answer: false, why: 'Functions cannot COMMIT/ROLLBACK or return result sets.' },
    { type: 'tf', q: 'MySQL cursors are read-only and forward only.', answer: true, why: 'They are non-scrollable, read-only and asensitive.' },
    { type: 'tf', q: 'A foreign key ON DELETE CASCADE fires the DELETE trigger of the child table in MySQL.', answer: false, why: 'Cascaded actions do not fire triggers in MySQL.' },
    { type: 'tf', q: 'DELIMITER is an SQL statement understood by the server.', answer: false, why: 'It is a command of the client program.' },
    { type: 'fill', q: 'A ___ is a named query stored in the database and used like a virtual table.', answers: ['view'], why: 'That is the definition of a view.' },
    { type: 'fill', q: 'To re-throw the error caught by a handler you write ___;', answers: ['resignal'], why: 'RESIGNAL inside the handler.' },
    { type: 'fill', q: 'The SQLSTATE used for user-defined exceptions with SIGNAL is ___.', answers: ['45000', "'45000'"], why: 'SQLSTATE 45000 = unhandled user-defined exception.' },
    { type: 'fill', q: 'The NULL-safe equality operator in MySQL is ___.', answers: ['<=>'], why: 'NULL <=> NULL is true.' },
    { type: 'match', q: 'Match each object with how it is used', pairs: [['View', 'SELECT ... FROM v'], ['Procedure', 'CALL p(...)'], ['Function', 'inside an expression'], ['Trigger', 'fires on INSERT/UPDATE/DELETE']] },
    { type: 'match', q: 'Match the loop construct with its property', pairs: [['WHILE', 'tests before the body'], ['REPEAT', 'tests after the body'], ['LEAVE', 'break out of a labelled loop'], ['ITERATE', 'continue with the next turn']] },
    { type: 'order', q: 'Put the cursor steps in the right order', items: ['DECLARE c CURSOR FOR SELECT ...', 'OPEN c', 'FETCH c INTO v (loop)', 'CLOSE c'] },
    { type: 'order', q: 'Order of events for an UPDATE of one row with triggers', items: ['BEFORE UPDATE trigger', 'row is written', 'AFTER UPDATE trigger', 'next row'] }
  ],
  code: [
    {
      id: 'emp-details-view', title: 'A view that joins once', level: 'easy', kind: 'fill',
      prompt: `<p>Story: managers keep retyping the same join of <code>employees</code> and <code>offices</code>. Save it as a view, like <code>staff_details</code> in the lecture (SQLite: <code>CREATE VIEW</code>; MySQL would use <code>CREATE OR REPLACE VIEW</code>).</p><ol><li>Finish the view <code>emp_details</code> (employeeNumber, firstName, lastName, city, country) by joining the offices on <code>officeCode</code>.</li><li>Then select <code>firstName, lastName, city</code> from the view.</li></ol>`,
      starter: `CREATE VIEW emp_details AS
SELECT e.employeeNumber, e.firstName, e.lastName, o.city, o.country
FROM employees e
JOIN ___ o ON ___;   -- TODO: fill the blanks

SELECT firstName, lastName, city FROM emp_details;`,
      solution: `CREATE VIEW emp_details AS
SELECT e.employeeNumber, e.firstName, e.lastName, o.city, o.country
FROM employees e
JOIN offices o ON e.officeCode = o.officeCode;

SELECT firstName, lastName, city FROM emp_details;`,
      tests: `assert cols == ['firstName','lastName','city'], 'last SELECT should return firstName, lastName, city but got %r' % (cols,)
assert len(rows) == 9, 'expected 9 employees, got %d' % len(rows)
assert ('Gerard','Bondur','Paris') in rows, 'Bondur works in Paris'
names = [r[0] for r in db.execute("select name from sqlite_master where type='view'")]
assert 'emp_details' in names, 'view emp_details was not created'`,
      hints: ['The offices table is joined on the shared column officeCode.', 'JOIN offices o ON e.officeCode = o.officeCode']
    },
    {
      id: 'security-view', title: 'A view as a security layer', level: 'easy', kind: 'debug',
      prompt: `<p>Story: the reporting team may see customers but <b>not</b> <code>creditLimit</code> or the sales rep (like the 8 public columns of <code>staff_details</code>). SQLite has no GRANT, so the protection here is simply that the view leaves the secret columns out.</p><p>The view below leaks <code>creditLimit</code> because of <code>SELECT *</code>. Fix it so that it exposes only <code>customerNumber, customerName, city, country</code>; the last query returns the USA customers from the view.</p>`,
      starter: `CREATE VIEW customers_public AS
SELECT * FROM customers;

SELECT * FROM customers_public WHERE country = 'USA';`,
      solution: `CREATE VIEW customers_public AS
SELECT customerNumber, customerName, city, country FROM customers;

SELECT * FROM customers_public WHERE country = 'USA';`,
      tests: `cols_v = [r[1] for r in db.execute("pragma table_info(customers_public)")]
assert cols_v == ['customerNumber','customerName','city','country'], 'view columns should be the 4 public ones, got %r' % (cols_v,)
assert len(rows) == 3, 'there are 3 USA customers, got %d' % len(rows)`,
      hints: ['List the four allowed columns instead of *.', 'SELECT customerNumber, customerName, city, country FROM customers']
    },
    {
      id: 'level-case', title: 'Customer levels with CASE', level: 'medium', kind: 'implement',
      prompt: `<p>Practical Work 8 (<code>customer_level</code>) used <code>CASE</code>. MySQL would write a stored function; SQLite has none, so we use a <b>view</b> with the same CASE logic. Our thresholds (small database): <b>GOLD</b> for 4 or more orders, <b>SILVER</b> for 2 or 3, else <b>BRONZE</b>.</p><ol><li>Create view <code>customer_level_v(customerNumber, nb_orders, level)</code>. Customers without orders must appear (BRONZE, 0).</li><li>Last query: <code>level, COUNT(*)</code> per level (GROUP BY).</li></ol>`,
      starter: `-- TODO 1: CREATE VIEW customer_level_v AS ... LEFT JOIN orders ... CASE ... END AS level

-- TODO 2: SELECT level, COUNT(*) ... GROUP BY level;`,
      solution: `CREATE VIEW customer_level_v AS
SELECT c.customerNumber,
       COUNT(o.orderNumber) AS nb_orders,
       CASE WHEN COUNT(o.orderNumber) >= 4 THEN 'GOLD'
            WHEN COUNT(o.orderNumber) >= 2 THEN 'SILVER'
            ELSE 'BRONZE' END AS level
FROM customers c
LEFT JOIN orders o ON o.customerNumber = c.customerNumber
GROUP BY c.customerNumber;

SELECT level, COUNT(*) FROM customer_level_v GROUP BY level;`,
      tests: `assert dict(rows) == {'GOLD': 2, 'SILVER': 7, 'BRONZE': 4}, 'expected GOLD 2, SILVER 7, BRONZE 4 but got %r' % (dict(rows),)
r = db.execute("select nb_orders, level from customer_level_v where customerNumber=184").fetchall()
assert r == [(0, 'BRONZE')], 'customer 184 has no orders: should be (0, BRONZE), got %r' % (r,)`,
      hints: ['COUNT(o.orderNumber) (not COUNT(*)) gives 0 for a customer with no orders after a LEFT JOIN.', 'Test the largest threshold first in the CASE.']
    },
    {
      id: 'summary-fanout', title: 'Customer summary view (no fan-out)', level: 'hard', kind: 'debug',
      prompt: `<p>Practical Work 6 in classicmodels form: view <code>customer_summary(customerNumber, customerName, nb_orders, total_paid)</code>. The buggy version joins <code>orders</code> and <code>payments</code> side by side, so every order is paired with every payment (<b>fan-out</b>) and both numbers are wrong. Fix it, e.g. with two correlated subqueries or by pre-aggregating. Customers with no orders/payments must show 0. The last query lists the top 3 by <code>total_paid</code>.</p>
<p>Because it uses aggregates the view would not be updatable in MySQL either.</p>`,
      starter: `CREATE VIEW customer_summary AS
SELECT c.customerNumber, c.customerName,
       COUNT(o.orderNumber) AS nb_orders,
       COALESCE(SUM(p.amount), 0) AS total_paid
FROM customers c
LEFT JOIN orders o ON o.customerNumber = c.customerNumber
LEFT JOIN payments p ON p.customerNumber = c.customerNumber
GROUP BY c.customerNumber;

SELECT * FROM customer_summary ORDER BY total_paid DESC LIMIT 3;`,
      solution: `CREATE VIEW customer_summary AS
SELECT c.customerNumber, c.customerName,
       (SELECT COUNT(*) FROM orders o WHERE o.customerNumber = c.customerNumber) AS nb_orders,
       (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.customerNumber = c.customerNumber) AS total_paid
FROM customers c;

SELECT * FROM customer_summary ORDER BY total_paid DESC LIMIT 3;`,
      tests: `exp = {}
for (cn,) in db.execute('select customerNumber from customers').fetchall():
    n = db.execute('select count(*) from orders where customerNumber=?', (cn,)).fetchone()[0]
    s = db.execute('select coalesce(sum(amount),0) from payments where customerNumber=?', (cn,)).fetchone()[0]
    exp[cn] = (n, s)
got = {r[0]: (r[1], r[2]) for r in db.execute('select customerNumber, nb_orders, total_paid from customer_summary')}
assert set(got) == set(exp), 'view must contain all 13 customers'
for cn in exp:
    assert got[cn][0] == exp[cn][0], 'customer %d: nb_orders should be %d but got %r' % (cn, exp[cn][0], got[cn][0])
    assert abs(got[cn][1] - exp[cn][1]) < 0.01, 'customer %d: total_paid should be %.2f but got %r' % (cn, exp[cn][1], got[cn][1])
top = sorted(exp, key=lambda k: -exp[k][1])[:3]
assert [r[0] for r in rows] == top, 'top 3 should be %r, got %r' % (top, [r[0] for r in rows])`,
      hints: ['Orders and payments are unrelated lists for one customer: joining both multiplies the rows.', 'Compute each number separately: (SELECT COUNT(*) FROM orders ...) and (SELECT SUM(amount) FROM payments ...).']
    },
    {
      id: 'instead-of-check', title: 'Updatable view with CHECK OPTION (INSTEAD OF)', level: 'hard', kind: 'fill',
      prompt: `<p>MySQL: <code>CREATE VIEW ... WITH CHECK OPTION</code> lets you update through the view but forbids pushing a row out of it. SQLite views are read-only, so we emulate it with an <b>INSTEAD OF UPDATE trigger</b> on the view.</p><p>The view <code>usa_customers</code> is given. Finish the trigger <code>usa_upd</code> so that:</p><ul><li>an update through the view is written to <code>customers</code> (customerName, country, creditLimit);</li><li>if <code>NEW.country</code> is not 'USA' the update is refused with <code>RAISE(ABORT, 'CHECK OPTION failed')</code>.</li></ul>`,
      starter: `CREATE VIEW usa_customers AS
SELECT customerNumber, customerName, country, creditLimit
FROM customers WHERE country = 'USA';

CREATE TRIGGER usa_upd INSTEAD OF UPDATE ON usa_customers
BEGIN
  -- TODO: refuse when NEW.country is not 'USA'
  --   SELECT RAISE(ABORT, 'CHECK OPTION failed') WHERE ...;
  UPDATE customers
  SET customerName = NEW.customerName, country = NEW.country, creditLimit = NEW.creditLimit
  WHERE customerNumber = OLD.customerNumber;
END;`,
      solution: `CREATE VIEW usa_customers AS
SELECT customerNumber, customerName, country, creditLimit
FROM customers WHERE country = 'USA';

CREATE TRIGGER usa_upd INSTEAD OF UPDATE ON usa_customers
BEGIN
  SELECT RAISE(ABORT, 'CHECK OPTION failed') WHERE NEW.country <> 'USA';
  UPDATE customers
  SET customerName = NEW.customerName, country = NEW.country, creditLimit = NEW.creditLimit
  WHERE customerNumber = OLD.customerNumber;
END;`,
      tests: `db.execute("update usa_customers set creditLimit = 99999 where customerNumber = 107")
assert db.execute("select creditLimit from customers where customerNumber=107").fetchone()[0] == 99999, 'the base table must be updated through the view'
try:
    db.execute("update usa_customers set country = 'France' where customerNumber = 107")
    ok = True
except Exception:
    ok = False
assert not ok, 'moving a row out of the view (country=France) must raise an error'
assert db.execute("select country from customers where customerNumber=107").fetchone()[0] == 'USA', 'row 107 must still be USA'`,
      hints: ['In an INSTEAD OF trigger: SELECT RAISE(ABORT, msg) WHERE <bad condition>; stops the statement.', "WHERE NEW.country <> 'USA'"]
    },
    {
      id: 'audit-null', title: 'Audit trigger and the NULL trap', level: 'medium', kind: 'debug',
      prompt: `<p>Like <code>customer_email_audit</code> in the lecture: log every change of a customer's <code>salesRepEmployeeNumber</code> into <code>customer_audit</code> (the table already exists). The trigger below uses <code>&lt;&gt;</code>, the same bug as the sakila <code>upd_film</code> trigger: when the old value is <b>NULL</b> (customer 184, 'Never Orders Ltd') the comparison is NULL and nothing is logged. In MySQL you would use <code>&lt;=&gt;</code>; in SQLite the NULL-safe operator is <code>IS NOT</code>. Fix the WHEN condition.</p>`,
      setup: `CREATE TABLE customer_audit(id INTEGER PRIMARY KEY AUTOINCREMENT, customerNumber INT, old_rep INT, new_rep INT, changed_at TEXT);`,
      starter: `CREATE TRIGGER rep_audit AFTER UPDATE ON customers
FOR EACH ROW
WHEN OLD.salesRepEmployeeNumber <> NEW.salesRepEmployeeNumber
BEGIN
  INSERT INTO customer_audit(customerNumber, old_rep, new_rep, changed_at)
  VALUES (OLD.customerNumber, OLD.salesRepEmployeeNumber, NEW.salesRepEmployeeNumber, datetime('now'));
END;`,
      solution: `CREATE TRIGGER rep_audit AFTER UPDATE ON customers
FOR EACH ROW
WHEN OLD.salesRepEmployeeNumber IS NOT NEW.salesRepEmployeeNumber
BEGIN
  INSERT INTO customer_audit(customerNumber, old_rep, new_rep, changed_at)
  VALUES (OLD.customerNumber, OLD.salesRepEmployeeNumber, NEW.salesRepEmployeeNumber, datetime('now'));
END;`,
      tests: `db.execute("update customers set salesRepEmployeeNumber = 1370 where customerNumber = 184")
n = db.execute("select count(*) from customer_audit").fetchone()[0]
assert n == 1, 'NULL -> 1370 must be logged (1 audit row), got %d' % n
db.execute("update customers set customerName = 'Renamed' where customerNumber = 100")
n = db.execute("select count(*) from customer_audit").fetchone()[0]
assert n == 1, 'changing only the name must not log anything, got %d rows' % n
db.execute("update customers set salesRepEmployeeNumber = 1401 where customerNumber = 100")
r = db.execute("select customerNumber, old_rep, new_rep from customer_audit order by id").fetchall()
assert r == [(184, None, 1370), (100, 1370, 1401)], 'unexpected audit rows %r' % (r,)`,
      hints: ['NULL <> 1370 evaluates to NULL, which is not true.', 'Use WHEN OLD.salesRepEmployeeNumber IS NOT NEW.salesRepEmployeeNumber']
    },
    {
      id: 'before-check', title: 'BEFORE trigger: payment_check', level: 'medium', kind: 'fill',
      prompt: `<p>The lecture's <code>payment_check</code> refuses negative amounts with <code>SIGNAL SQLSTATE '45000'</code>. In SQLite the equivalent of SIGNAL is <code>SELECT RAISE(ABORT, 'message')</code> and the condition goes into <code>WHEN</code> (SQLite triggers cannot assign <code>NEW.col</code> either, so only the validation half is possible). Complete the trigger so inserting a payment with a negative amount aborts.</p>`,
      starter: `CREATE TRIGGER payment_check
BEFORE INSERT ON payments
FOR EACH ROW
WHEN NEW.amount ___ 0
BEGIN
  SELECT RAISE(ABORT, ___);
END;`,
      solution: `CREATE TRIGGER payment_check
BEFORE INSERT ON payments
FOR EACH ROW
WHEN NEW.amount < 0
BEGIN
  SELECT RAISE(ABORT, 'Amount must be >= 0');
END;`,
      tests: `try:
    db.execute("insert into payments values (100,'CKNEG','2005-01-01',-5)")
    bad = False
except Exception as e:
    bad = True
    assert 'Amount' in str(e), 'error message should mention Amount, got %r' % str(e)
assert bad, 'a negative payment must be refused'
assert db.execute("select count(*) from payments").fetchone()[0] == 29, 'no row should have been inserted'
db.execute("insert into payments values (100,'CKOK','2005-01-01',10)")
assert db.execute("select count(*) from payments").fetchone()[0] == 30, 'a positive payment must still be accepted'`,
      hints: ['WHEN NEW.amount < 0', "RAISE(ABORT, 'Amount must be >= 0')"]
    },
    {
      id: 'order-counter', title: 'Order counter trigger (PW9)', level: 'hard', kind: 'implement',
      prompt: `<p>Practical Work 9 (<code>film.nb_rentals</code> + trigger <code>rental_count</code>) on classicmodels: keep a counter of orders per customer.</p><ol><li><code>ALTER TABLE customers ADD COLUMN nb_orders INT NOT NULL DEFAULT 0;</code></li><li>Fill it once with an <code>UPDATE</code> and a correlated subquery counting the customer's orders.</li><li>Create <code>AFTER INSERT ON orders</code> trigger <code>order_count</code> adding 1 to the customer of <code>NEW</code>.</li></ol>`,
      starter: `ALTER TABLE customers ADD COLUMN nb_orders INT NOT NULL DEFAULT 0;

-- TODO: fill it once (UPDATE customers SET nb_orders = (SELECT COUNT(*) ...))

-- TODO: CREATE TRIGGER order_count AFTER INSERT ON orders ...`,
      solution: `ALTER TABLE customers ADD COLUMN nb_orders INT NOT NULL DEFAULT 0;

UPDATE customers
SET nb_orders = (SELECT COUNT(*) FROM orders o WHERE o.customerNumber = customers.customerNumber);

CREATE TRIGGER order_count AFTER INSERT ON orders
FOR EACH ROW
BEGIN
  UPDATE customers SET nb_orders = nb_orders + 1 WHERE customerNumber = NEW.customerNumber;
END;`,
      tests: `g = lambda c: db.execute("select nb_orders from customers where customerNumber=?", (c,)).fetchone()[0]
assert g(121) == 7 and g(184) == 0 and g(107) == 4, 'initial fill is wrong: 121->7, 184->0, 107->4, got %r' % ((g(121), g(184), g(107)),)
db.execute("insert into orders values (20000,'2005-12-01',NULL,'In Process',121)")
db.execute("insert into orders values (20001,'2005-12-02',NULL,'In Process',184)")
assert g(121) == 8, 'trigger should add 1 to customer 121, got %r' % g(121)
assert g(184) == 1, 'trigger should add 1 to customer 184, got %r' % g(184)
assert g(107) == 4, 'other customers must not change'`,
      hints: ['The correlated subquery refers to the outer table by name: WHERE o.customerNumber = customers.customerNumber.', 'In the trigger, NEW.customerNumber is the customer of the inserted order.']
    },
    {
      id: 'py-customer-level', title: 'customer_level as a function (Python)', level: 'easy', kind: 'implement', lang: 'python',
      prompt: `<p>SQLite has no stored functions, so write the logic of Practical Work 8 in Python. <code>customer_level(counts, cid)</code>: <code>counts</code> is a dict {customer id: number of rentals}. Return <code>'GOLD'</code> if 40 or more, <code>'SILVER'</code> if 20 or more, else <code>'BRONZE'</code>. For an unknown id, raise <code>ValueError('Unknown customer')</code> (the Python version of <code>SIGNAL SQLSTATE '45000'</code>).</p>`,
      starter: `def customer_level(counts, cid):
    # TODO: unknown cid -> ValueError('Unknown customer'); then GOLD / SILVER / BRONZE
    pass`,
      solution: `def customer_level(counts, cid):
    if cid not in counts:
        raise ValueError('Unknown customer')
    n = counts[cid]
    if n >= 40:
        return 'GOLD'
    elif n >= 20:
        return 'SILVER'
    return 'BRONZE'`,
      tests: `c = {1: 45, 2: 20, 3: 19, 4: 0}
assert customer_level(c, 1) == 'GOLD', '45 rentals should be GOLD'
assert customer_level(c, 2) == 'SILVER', '20 rentals should be SILVER (>= 20)'
assert customer_level(c, 3) == 'BRONZE', '19 rentals should be BRONZE'
assert customer_level(c, 4) == 'BRONZE'
try:
    customer_level(c, 99)
    raised = False
except ValueError:
    raised = True
assert raised, 'unknown customer must raise ValueError'`,
      hints: ['Check membership first, then test the largest threshold first.', 'if cid not in counts: raise ValueError(...)']
    }
  ]
});

})();
