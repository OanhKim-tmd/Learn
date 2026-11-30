window.LESSONS.push({
  id: 'tx-repl',
  num: '4',
  deck: '4',
  slideCount: 44,
  title: 'Transactions & Replication',
  emoji: '🏦',
  color: 'sky',
  minutes: 60,
  summary: 'How a database keeps promises: all-or-nothing transactions, safe concurrent access, and copies of the data on many servers.',
  objectives: [
    'After this lesson you can run a transaction with COMMIT, ROLLBACK and SAVEPOINT and say what each one does.',
    'You can name the four ACID properties and explain each with a bank example.',
    'You can tell dirty reads, non-repeatable reads and phantoms apart and read the isolation-level table.',
    'You can explain MVCC snapshots, how a deadlock is a cycle of waits, and why the application must retry.',
    'You can describe source/replica replication, the binary log, and the difference between async, semi-sync and Group Replication.'
  ],

  sections: [
    {
      title: 'Why transactions? All or nothing',
      emoji: '🧺', slides: [6, 7],
      body: `
<p>Many real tasks need <b>several statements</b>. A bank transfer is "subtract from savings" <i>and</i> "add to current account". Adding a sales order is "insert into <code>orders</code>" <i>and</i> "insert its lines into <code>orderdetails</code>". If step 2 fails after step 1 worked, you get money that left one account and never arrived, or an order with no lines.</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine buying a toy at a shop. You hand over coins and the shopkeeper hands over the toy. A <i>transaction</i> is the rule "either both things happen, or the whole swap is cancelled and everybody gets their stuff back". Nobody walks away with coins gone and no toy.</div>
<p>A <span class="term">transaction</span> is a set of statements run as <b>one unit</b>:</p>
<ul>
<li>No error: <code>COMMIT</code> keeps every change.</li>
<li>An error: <code>ROLLBACK</code> restores the original state.</li>
<li>The database never holds a <i>partial</i> result.</li>
</ul>
<pre><code>START TRANSACTION;      -- MySQL (SQLite: BEGIN;)
  INSERT ...;
  UPDATE ...;
  DELETE ...;
COMMIT;                 -- success: keep all
-- or: ROLLBACK;        -- failure: undo all</code></pre>
<div class="tip">💡 The slide's flow chart: START TRANSACTION, then INSERT/UPDATE/DELETE, then a "Success?" diamond. Yes leads to COMMIT (database after changes); No leads to ROLLBACK (database before changes). There is no third outcome.</div>`
    },
    {
      title: 'Example: add a sales order (and 3 fixes)',
      emoji: '🧾', slides: [8, 9],
      body: `
<p>The lecturer's script inserts an order and two lines in one transaction:</p>
<pre><code>START TRANSACTION;
SELECT @orderNumber := MAX(orderNumber) + 1 FROM orders;
INSERT INTO orders(orderNumber, orderDate, requiredDate,
                   shippedDate, status, customerNumber)
VALUES (@orderNumber, '2005-05-31', '2005-06-10',
        '2005-06-11', 'In Process', 145);
INSERT INTO orderdetails(orderNumber, productCode,
                         quantityOrdered, priceEach, orderLineNumber)
VALUES (@orderNumber, 'S18_1749', 30, '136',   1),
       (@orderNumber, 'S18_2248', 50, '55.09', 2);
COMMIT;</code></pre>
<p>The slides then point out <b>three things that are wrong</b>:</p>
<ol>
<li><b><code>MAX()+1</code> is a race.</b> Two sessions run at the same moment and both read the same maximum, so both try to use the same number. Fix: lock the read with <code>FOR UPDATE</code>, or better, let the table use <code>AUTO_INCREMENT</code>.</li>
<li><b><code>SELECT @v := expr</code> is deprecated</b> since MySQL 8.0.13. Use <code>SELECT expr INTO @v</code>.</li>
<li><b><code>priceEach</code> is DECIMAL, so no quotes around numbers</b>: write <code>136.00</code>, not <code>'136'</code>.</li>
</ol>
<pre><code>SELECT MAX(orderNumber) + 1 INTO @orderNumber FROM orders FOR UPDATE;
INSERT INTO orderdetails(orderNumber, productCode,
                         quantityOrdered, priceEach, orderLineNumber)
VALUES (@orderNumber, 'S18_1749', 30, 136.00, 1),
       (@orderNumber, 'S18_2248', 50, 55.09, 2);</code></pre>
<div class="eli5"><b>🧸 ELI5:</b> <code>MAX()+1</code> is like two kids both looking at the last ticket in the queue ("number 7") and both taking ticket 8. A ticket machine (<code>AUTO_INCREMENT</code>) hands out each number exactly once.</div>
<div class="warn">⚠️ <b>SQLite difference:</b> SQLite has no <code>@variables</code> and no <code>FOR UPDATE</code>. Use <code>BEGIN</code> for <code>START TRANSACTION</code>, an <code>INTEGER PRIMARY KEY</code> column (it auto-numbers) and <code>last_insert_rowid()</code> in the labs. Our mini database has no <code>requiredDate</code> column and no customer 145; we use customer 114.</div>`
    },
    {
      title: 'Savepoints and the storage engine',
      emoji: '📌', slides: [10, 11, 12],
      body: `
<p>Sometimes only <i>part</i> of a transaction went wrong. A <span class="term">savepoint</span> is a marker inside the transaction. <code>ROLLBACK TO SAVEPOINT name</code> undoes everything back to the marker, and <b>the transaction stays open</b>.</p>
<pre><code>START TRANSACTION;
  INSERT INTO orders ...;
  SAVEPOINT after_header;            -- marker
  INSERT INTO orderdetails ...;      -- suppose this one is wrong
  ROLLBACK TO SAVEPOINT after_header;
  INSERT INTO orderdetails ...;      -- corrected
COMMIT;</code></pre>
<div class="eli5"><b>🧸 ELI5:</b> It is a bookmark in a video game. You save just before the boss fight. If you lose, you reload the bookmark, not the whole game from level 1.</div>
<p>The second chart: START TRANSACTION, changes, "Success?" (No: whole ROLLBACK, back to "before changes"), then SAVEPOINT <code>ponta</code>, more changes, "Success?" (No: <code>ROLLBACK TO ponta</code>, database at the savepoint; Yes: COMMIT).</p>
<h3>Only InnoDB supports transactions</h3>
<table class="tbl"><tr><th></th><th>InnoDB</th><th>MyISAM</th></tr>
<tr><td>Transactions</td><td>yes</td><td>no</td></tr>
<tr><td>Locking granularity</td><td>row</td><td>table</td></tr>
<tr><td>Default engine since</td><td>MySQL 5.5</td><td>-</td></tr></table>
<div class="warn">⚠️ <b>Silent failure:</b> <code>ROLLBACK</code> on a MyISAM table raises <b>no error</b>: the changes simply stay. You think you undid something, but you did not.</div>`
    },
    {
      title: 'ACID and two-phase commit',
      emoji: '🧪', slides: [13, 14],
      body: `
<table class="tbl"><tr><th>Letter</th><th>Property</th><th>Meaning</th></tr>
<tr><td>A</td><td>Atomicity</td><td>All statements take effect, or none do</td></tr>
<tr><td>C</td><td>Consistency</td><td>Valid state to valid state; all constraints hold</td></tr>
<tr><td>I</td><td>Isolation</td><td>No one sees another transaction's intermediate state</td></tr>
<tr><td>D</td><td>Durability</td><td>Once committed, the effect survives a crash</td></tr></table>
<div class="eli5"><b>🧸 ELI5 (bank):</b> <b>A</b>: a transfer never ends with money in the air. <b>C</b>: the total money in the bank is the same before and after (and no account breaks a rule like "balance at least 0"). <b>I</b>: while you are mid-transfer, another teller does not see a half-finished number. <b>D</b>: once the receipt is printed, a power cut cannot erase the transfer.</div>
<h3>Distributed transactions: two-phase commit (2PC)</h3>
<p>What if the data lives on several servers? A <b>coordinator</b> asks everybody to agree. Phase 1: coordinator sends <b>PREPARE</b>, each participant answers with a <b>VOTE</b> (yes/no). Phase 2: if <i>all</i> voted yes, commit; <b>one "no" vote and everybody aborts</b>. The figure shows Coordinator on top with Participants A, B, C below; arrows labelled "1. PREPARE" go down and dashed "2. VOTE" arrows come back up.</p>
<div class="tip">💡 Think of a group of friends deciding on a restaurant: it is booked only if every single one says yes.</div>`
    },
    {
      title: 'Concurrency and the three anomalies',
      emoji: '👯', slides: [17, 18, 19, 20],
      body: `
<p>Many users read and write the same rows at once. Without <span class="term">isolation</span> you get inconsistent data. There are three classic anomalies, each harder to prevent than the one before:</p>
<ol>
<li><b>Dirty read</b>: reading <i>uncommitted</i> data.</li>
<li><b>Non-repeatable read</b>: the <i>same row</i> changes value between two reads.</li>
<li><b>Phantom read</b>: the <i>same query</i> returns <i>new rows</i>.</li>
</ol>
<div class="eli5"><b>🧸 ELI5:</b> You are copying homework from a friend's notebook. <i>Dirty read</i>: you copy an answer they wrote in pencil and then erased. <i>Non-repeatable</i>: you look at answer 3 twice and they changed it in between. <i>Phantom</i>: you count 3 problems on the page, look again, and a 4th has been added.</div>
<div class="cols"><div>
<h3>Dirty read</h3>
<p>T1 updates a product line (not committed). T2 selects it and sees the new value. T1 then rolls back. T2 has read a row <b>that never existed</b>.</p>
<h3>Non-repeatable read</h3>
<p>T1 reads stock of S18_1749: 100. T2 sets it to 50 and commits. T1 reads again: 50. Same row, different value.</p>
</div><div>
<h3>Phantom read</h3>
<p>T1: <code>SELECT COUNT(*) FROM orders WHERE customer=145</code> gives 3. T2 inserts an order for customer 145 and commits. T1 repeats and gets 4: a phantom.</p>
<div class="warn">⚠️ <b>Correction on the slide:</b> a phantom is a row that appears or vanishes <i>in a range</i>, not a changed value (that would be a non-repeatable read).</div>
</div></div>`
    },
    {
      title: 'Isolation levels, MVCC',
      emoji: '🔒', slides: [21, 22, 23],
      body: `
<p>An <span class="term">isolation level</span> says which anomalies you are willing to tolerate in exchange for speed. Higher level = fewer anomalies = lower throughput.</p>
<table class="tbl"><tr><th>Level</th><th>Dirty</th><th>Non-rep.</th><th>Phantom</th><th>Typical use</th></tr>
<tr><td>READ UNCOMMITTED</td><td>Yes</td><td>Yes</td><td>Yes</td><td>approximate dashboards</td></tr>
<tr><td>READ COMMITTED</td><td>No</td><td>Yes</td><td>Yes</td><td>short OLTP transactions</td></tr>
<tr><td>REPEATABLE READ</td><td>No</td><td>No</td><td>Yes*</td><td>stable reports; <b>MySQL default</b></td></tr>
<tr><td>SERIALIZABLE</td><td>No</td><td>No</td><td>No</td><td>money, stock levels</td></tr></table>
<div class="warn">⚠️ *Phantom is "Yes" in the SQL standard but <b>No in InnoDB</b> (MVCC snapshot plus gap locks).</div>
<pre><code>-- Standard SQL form, valid on every version
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
-- Inspect the current values
SELECT @@global.transaction_isolation, @@session.transaction_isolation;</code></pre>
<p><code>tx_isolation</code> was <i>removed</i> in MySQL 8.0 (not just renamed), so use the statement above.</p>
<h3>MVCC: each transaction reads a snapshot</h3>
<p><span class="term">MVCC</span> (multi-version concurrency control) is how InnoDB does it: each connection reads a <b>snapshot</b> of the data, changes stay invisible to others until <code>COMMIT</code>, and InnoDB keeps <b>several versions</b> of a row.</p>
<div class="eli5"><b>🧸 ELI5:</b> A library keeps old editions on the shelf. While someone is writing a new edition, readers keep reading the old printed one. Readers never wait for writers, and writers never block readers.</div>
<p>In <b>READ COMMITTED</b> every statement takes a fresh snapshot (so a second read sees new commits: non-repeatable). In <b>REPEATABLE READ</b> the snapshot is taken at the first read and reused for the whole transaction. The code lab below simulates a version list.</p>`
    },
    {
      title: 'Deadlocks and table locks',
      emoji: '🚦', slides: [24, 25, 26],
      body: `
<p>A <span class="term">deadlock</span> is a <b>cycle of lock waits</b>. T1 holds a lock on <i>Student</i> and requests <i>Grade</i>; T2 holds <i>Grade</i> and requests <i>Student</i>. Each waits for the other forever. In the figure the "hold" arrows go straight down and the two "request" arrows cross.</p>
<div class="eli5"><b>🧸 ELI5:</b> Two kids each hold one crayon and each want the other kid's crayon. Nobody lets go. Somebody must give up their crayon.</div>
<p>A <b>wait-for graph</b> makes it precise: draw an arrow T1 → T2 when T1 waits for a lock T2 holds. A deadlock exists exactly when the graph has a <b>cycle</b>.</p>
<ul>
<li>InnoDB finds the cycle at once and <b>rolls back the smaller transaction</b> (the victim).</li>
<li>The victim gets <b>error 1213 ER_LOCK_DEADLOCK</b>; the <b>application retries</b>.</li>
<li>Ordinary lock waits (no cycle) simply time out: <code>innodb_lock_wait_timeout</code>, default 50 s.</li>
</ul>
<pre><code>SHOW ENGINE INNODB STATUS;                    -- LATEST DETECTED DEADLOCK section
SELECT * FROM performance_schema.data_locks;       -- MySQL 8.0+
SELECT * FROM performance_schema.data_lock_waits;  -- who waits for whom
SHOW VARIABLES LIKE 'innodb_lock_wait_timeout';    -- default 50 s</code></pre>
<div class="tip">💡 Prevent deadlocks by locking rows in the <b>same order</b> everywhere (always S18_1749 before S18_2248) and keep transactions short.</div>
<h3>MyISAM: lock whole tables</h3>
<p>No transactions, so you lock manually: <code>LOCK TABLES orders WRITE, orderdetails WRITE; ... UNLOCK TABLES;</code></p>`
    },
    {
      title: 'Replication: one source, many replicas',
      emoji: '🪞', slides: [30, 31, 32, 33],
      body: `
<p>With <span class="term">replication</span> writes go to the <b>source</b> (primary); changes are copied automatically to <b>replicas</b>; reads can go to the source or to any replica. A router / load balancer sits in front. (Since MySQL 8.0.22 the words are source/replica, formerly master/slave.)</p>
<p><b>Why?</b> Availability (a replica takes over if the source dies), backups (taken on a replica while the source keeps working) and load balancing (spread reads).</p>
<div class="warn">⚠️ <b>Replication is not a backup.</b> A <code>DROP TABLE</code> replicates too, and a lagging replica serves stale reads.</div>
<div class="eli5"><b>🧸 ELI5:</b> The teacher writes on the board (source). Students copy it into their notebooks (replicas). Anyone can read a notebook, but only the teacher writes. A slow student's notebook is behind, and if the teacher erases something, the students erase it too.</div>
<h3>How MySQL does it: one-way and asynchronous</h3>
<ol>
<li>The source writes every change to its <b>binary log</b> (binlog).</li>
<li>A <b>dump thread</b> sends it; the replica's <b>I/O thread</b> writes it to a <b>relay log</b>.</li>
<li>The replica's <b>SQL thread</b> (applier) reads the relay log and applies it to the replica tables.</li>
</ol>
<p>The source <b>never waits</b>. Timeline: source does execute, binlog, commit; the client is told "done" right at commit, before either replica even has the event. Each replica then does relay log, apply, binlog, commit. <b>If the source dies right now, that transaction is lost.</b></p>
<p>Replica lag is the time between the commit on the source and the apply on the replica. The lab simulates it.</p>`
    },
    {
      title: 'Binlog formats, GTID and monitoring',
      emoji: '📜', slides: [34, 35, 36],
      body: `
<table class="tbl"><tr><th>Format</th><th>The log holds</th><th>Note</th></tr>
<tr><td>STATEMENT</td><td>the SQL statements</td><td>unsafe for UUID(), RAND(), SYSDATE(), LIMIT without ORDER BY</td></tr>
<tr><td>ROW</td><td>how each row changed</td><td><b>default since MySQL 5.7.7</b></td></tr>
<tr><td>MIXED</td><td>statements; rows when a statement is unsafe</td><td></td></tr></table>
<div class="warn">⚠️ Correction: the default is <b>ROW</b>, not statement-based. Reason: <code>UPDATE ... SET x = RAND()</code> replayed on a replica would give different random numbers.</div>
<h3>Configuring the replica</h3>
<pre><code>-- Original (deprecated): by file name and byte position
CHANGE MASTER TO
  MASTER_HOST='192.168.0.100', MASTER_USER='slave_user',
  MASTER_PASSWORD='&lt;pwd&gt;',
  MASTER_LOG_FILE='mysql-bin.006', MASTER_LOG_POS=183;

-- Current syntax, GTID-based
CHANGE REPLICATION SOURCE TO
  SOURCE_HOST='192.168.0.100', SOURCE_USER='repl',
  SOURCE_PASSWORD='&lt;pwd&gt;', SOURCE_AUTO_POSITION=1;</code></pre>
<div class="eli5"><b>🧸 ELI5:</b> A <b>GTID</b> (global transaction identifier) is a serial number on every transaction, like a receipt number. The old way said "continue from page 183 of notebook 6" (file and position, which differ per server). With GTIDs the replica says "I have receipts 1 to 500, send me 501 onward" and <code>SOURCE_AUTO_POSITION=1</code> does that automatically.</div>
<pre><code>START REPLICA;            -- was: START SLAVE
SHOW REPLICA STATUS\\G     -- was: SHOW SLAVE STATUS</code></pre>
<table class="tbl"><tr><th>Field</th><th>Healthy value</th></tr>
<tr><td>Replica_IO_Running</td><td>Yes: still fetching events</td></tr>
<tr><td>Replica_SQL_Running</td><td>Yes: still applying them</td></tr>
<tr><td>Seconds_Behind_Source</td><td>lag; 0 is healthy, NULL = stopped</td></tr></table>`
    },
    {
      title: 'Semi-sync, Group Replication, multi-master',
      emoji: '🤝', slides: [38, 39, 40],
      body: `
<p><b>Semi-synchronous replication:</b> after writing the binlog, the source <b>waits for an ACK</b> from at least one replica (that the event reached its relay log) <i>before</i> it commits and answers the client. A lost source no longer means a lost acknowledged transaction, at the cost of waiting for a network round trip.</p>
<p><b>Group Replication:</b> members agree on the <b>order</b> of transactions by consensus (Paxos-based); every member <b>certifies</b> the transaction (checks it conflicts with no concurrent one) and then commits. A transaction commits when a <b>majority</b> agrees.</p>
<div class="warn">⚠️ Correction: multi-master is <b>opt-in</b>. A group starts as <b>single-primary</b> (one writer, automatic failover).</div>
<table class="tbl"><tr><th>Mode</th><th>Who must answer before commit?</th><th>Risk</th></tr>
<tr><td>Asynchronous</td><td>nobody</td><td>lost transaction if source dies; lag</td></tr>
<tr><td>Semi-sync</td><td>one replica ACK</td><td>slower commits</td></tr>
<tr><td>Group Replication</td><td>a majority of members</td><td>needs a majority up</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> Async: you tell the class the homework and leave. Semi-sync: you wait until <i>one</i> student says "got it". Group: the class votes, and a majority must agree.</div>
<h3>Multi-master solutions for MySQL</h3>
<ul><li><b>MySQL Group Replication</b>: built in since 8.0; Paxos-derived consensus, certification.</li>
<li><b>Percona XtraDB Cluster</b>: Galera-based; synchronous, certification.</li>
<li><b>Galera Cluster</b>: the underlying library; virtually synchronous multi-primary.</li></ul>`
    },
    {
      title: 'Putting it together (summary)',
      emoji: '🎀', slides: [41],
      body: `
<ol>
<li>Transaction: COMMIT all or ROLLBACK nothing; a SAVEPOINT undoes part of it.</li>
<li>ACID; only InnoDB is transactional.</li>
<li>Isolation level: which anomalies you accept; MySQL default REPEATABLE READ.</li>
<li>MVCC: each transaction reads a snapshot.</li>
<li>Deadlocks: detected and broken by InnoDB; design for retry.</li>
<li>Replication: the binary log, asynchronous, ROW format.</li>
<li>Semi-sync waits for one ACK, Group Replication for a majority.</li>
</ol>
<div class="tip">💡 Next lecture: complex data types and programming with databases.</div>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title: Transactions & Replication', says: 'Advanced Databases. Transactions & Replication. HUYNH Vinh Nam, ICTLab, USTH. Hanoi, 2026-2027. Lecture 04.', explain: 'Title slide. Today: how a database keeps data correct when things fail (transactions) or when many people work at once (concurrency), and how it keeps copies on several servers (replication).' },
    { slides: [2, 3, 4], title: 'Syllabus, labwork and table of contents', says: 'Course syllabus (7 classes), labwork (4 labs) and the table of contents: 1 Transactions: Commit, Rollback and Savepoints; 2 Concurrency: Isolation Levels and Deadlocks; 3 Replication: Asynchronous, Semi-sync and Group.', visual: 'Two tables listing modules and labs; lecture 4 (ACID, isolation, MVCC, deadlocks, replication) is highlighted in the syllabus and Lab 3 is MySQL replication. The TOC lists the three parts.', explain: 'Housekeeping slides. The three parts of today: transactions, concurrency, replication. Lab 3 (replication) practises today\'s last part.' },
    { slides: [5], title: 'Section: Transactions', says: 'Transactions: Commit, Rollback and Savepoints', explain: 'Section divider for part 1.' },
    { slides: [6], title: 'Some tasks need several statements', says: 'Transfer money: savings to current account. Add a sales order: 1 insert the order into orders, 2 insert its lines into orderdetails. What if one step fails? Money leaves one account, never arrives. An order exists with no order lines.', explain: 'The motivation. Two statements that belong together. If the second fails, the first has already changed the database and you are left with a broken state. We need a way to say "these go together".', tip: 'Exam: always motivate transactions with a multi-statement example and name the failure (partial result).' },
    { slides: [7], title: 'A transaction is all or nothing', says: 'A set of statements run as one unit. No error: COMMIT keeps every change. An error: ROLLBACK restores the original state. The database never holds a partial result.', visual: 'A flow chart: START TRANSACTION; then a box INSERT/UPDATE/DELETE, then a diamond "Success?". The Yes arrow goes to COMMIT; and the result "Database after changes". The No arrow goes to ROLLBACK; giving "Database before changes".', explain: 'Only two outcomes: everything applied (commit) or nothing applied (rollback). Like the toy shop swap: both halves or neither.' },
    { slides: [8], title: 'Example: add a sales order', says: 'The script: START TRANSACTION; SELECT @orderNumber := MAX(orderNumber)+1 FROM orders; INSERT INTO orders(...) VALUES(@orderNumber, ..., 145); INSERT INTO orderdetails(...) VALUES (@orderNumber, S18_1749, 30, 136, 1), (@orderNumber, S18_2248, 50, 55.09, 2); COMMIT; "The script of the original slides: three things in it are wrong."', explain: 'Five steps: begin, compute a new order number, insert the header, insert two lines, commit. The red note warns that this original script has three defects, fixed on the next slide. Because the order and its lines are in one transaction, you will never see the order without lines.' },
    { slides: [9], title: 'Three fixes to the script', says: '1 MAX()+1 is a race: two sessions get the same number: lock the read (FOR UPDATE), or better AUTO_INCREMENT. 2 SELECT @v := expr: deprecated since MySQL 8.0.13: use SELECT expr INTO @v. 3 priceEach is DECIMAL: no quotes around numbers. Corrected code with SELECT MAX(orderNumber)+1 INTO @orderNumber FROM orders FOR UPDATE and 136.00.', explain: 'Fix 1: race condition, two sessions reading the same maximum. FOR UPDATE locks the rows read so the second session waits; AUTO_INCREMENT is cleaner. Fix 2: assignment inside a SELECT with := is deprecated; INTO is the supported form. Fix 3: numbers are numbers, so 136.00 rather than \'136\'.', tip: 'A classic exam question: "why is SELECT MAX(id)+1 unsafe?" Answer: race between concurrent sessions.' },
    { slides: [10], title: 'Savepoint: undo part of a transaction', says: 'SAVEPOINT name: a marker inside the transaction. ROLLBACK TO SAVEPOINT name: undo back to the marker. The transaction stays open. Code: START TRANSACTION; INSERT INTO orders; SAVEPOINT after_header; INSERT INTO orderdetails (wrong); ROLLBACK TO SAVEPOINT after_header; INSERT INTO orderdetails (corrected); COMMIT;', explain: 'The header insert is kept; only the wrong line is undone, then we insert the correct line and commit. Note the transaction is still open after ROLLBACK TO, so you must still COMMIT (or ROLLBACK).', tip: 'ROLLBACK TO SAVEPOINT does not end the transaction. Only COMMIT or a full ROLLBACK does.' },
    { slides: [11], title: 'Transaction with savepoint (flow chart)', says: 'START TRANSACTION; inserts, updates, deletes; Success? No: ROLLBACK (database before changes). Yes: SAVEPOINT ponta; further changes; Success? No: ROLLBACK TO ponta (database at the savepoint). Yes: COMMIT; (database after changes).', visual: 'A vertical flow chart with two decision diamonds. First diamond: No branch goes right to "ROLLBACK; Database before changes". Yes goes down to "SAVEPOINT ponta;" then "Further changes after the savepoint". Second diamond: No branch goes right to "ROLLBACK TO ponta: Database at the savepoint"; Yes goes down to "COMMIT;" giving "Database after changes".', explain: 'Same idea as the previous slide as a chart: there are now three possible resting states of the database: before everything, at the savepoint, or after everything.' },
    { slides: [12], title: 'Only InnoDB supports transactions', says: 'Table InnoDB vs MyISAM: transactions yes/no; locking row/table; default engine since MySQL 5.5 (InnoDB). Silent failure: ROLLBACK on MyISAM raises no error: the changes simply stay.', visual: 'A small 3-row comparison table with columns InnoDB and MyISAM, and a red box "Silent failure".', explain: 'Check the engine of your tables. On MyISAM a rollback does nothing and does not even complain, which is dangerous because your code looks correct.', tip: 'Remember: row locks + transactions = InnoDB; table locks + no transactions = MyISAM.' },
    { slides: [13], title: 'ACID: the four properties', says: 'Atomicity: all statements take effect, or none do. Consistency: valid state to valid state; all constraints hold. Isolation: no one sees another transaction\'s intermediate state. Durability: once committed, the effect survives a crash. Links to mysqltutorial.org.', explain: 'Bank transfer: atomic (no half transfer), consistent (rules such as balance>=0 hold), isolated (others do not see the middle), durable (survives a power cut, thanks to logs written to disk).', tip: 'Mnemonic: A-C-I-D = "All or nothing, Correct, Independent, Durable".' },
    { slides: [14], title: 'Distributed transactions: two-phase commit', says: '2PC: every participant must agree to commit. One "no" vote: everybody aborts.', visual: 'A Coordinator box at the top, three participant boxes A, B, C at the bottom. Solid arrows labelled "1. PREPARE" go from coordinator down to each participant; dashed arrows labelled "2. VOTE" come back up.', explain: 'Phase 1: coordinator sends PREPARE and collects votes. Phase 2: if all say yes it sends commit, otherwise abort. This keeps several databases atomic together.' },
    { slides: [15], title: 'Practical Work 14: Commit, rollback, savepoint', says: 'Open two sessions A and B on classicmodels. A: START TRANSACTION, insert order 20001 for customer 145. B: can you see order 20001? A: SAVEPOINT after_header, insert two lines. A: ROLLBACK TO SAVEPOINT, then COMMIT. B: what is in orders and orderdetails? A: delete order 20001 inside a transaction, then ROLLBACK. 15 mins.', explain: 'Expected: B does not see 20001 before A commits (isolation). After the rollback to the savepoint and commit, orders has the header but orderdetails has no lines for 20001. The delete is undone by ROLLBACK, so the order is still there. The solution is on slide 43. Our SQL lab practises the same moves in SQLite.' },
    { slides: [16], title: 'Section: Concurrency', says: 'Concurrency: Isolation Levels and Deadlocks', explain: 'Section divider for part 2.' },
    { slides: [17], title: 'Concurrent transactions: three anomalies', says: 'Many users read and write the same data at once. Without isolation: inconsistent, inaccurate data. Three anomalies, each harder to prevent: 1 Dirty read: reading uncommitted data. 2 Non-repeatable read: the same row changes value. 3 Phantom read: the same query returns new rows. Isolation level: which anomalies you tolerate, in exchange for throughput.', explain: 'Overview of the three problems and the central idea: the isolation level is a dial between correctness and speed.' },
    { slides: [18], title: 'Dirty read: reading uncommitted data', says: 'T1: UPDATE products set line = Classic Cars (not committed). T2: SELECT products WHERE line = Classic Cars; will list the row that T1 has not committed. T1: ROLLBACK the wrong update. T2 has read a row that never existed.', visual: 'A three-column table (Transaction 1, Transaction 2, Notes) read top to bottom as a timeline: T1 updates, T2 reads, T1 rolls back, with notes on the right.', explain: 'T2 trusted data that was never committed. It acted on a fiction. Only READ UNCOMMITTED allows this.' },
    { slides: [19], title: 'Non-repeatable read: same row, new value', says: 'T1: SELECT stock WHERE code=S18_1749 gives 100. T2: UPDATE stock = 50, COMMIT. T1: same query gives 50. Same row, different value: the read is not repeatable.', visual: 'Timeline table: T1 reads 100, T2 updates to 50 and commits, T1 reads again and gets 50.', explain: 'Here T2 committed, so nothing is dirty; yet T1 saw two values for one row within one transaction. Report totals can then disagree with themselves. REPEATABLE READ prevents this.' },
    { slides: [20], title: 'Phantom read: same query, new rows', says: 'T1: SELECT COUNT(*) FROM orders WHERE customer=145 gives 3. T2: INSERT INTO orders (customer 145), COMMIT. T1: same COUNT(*) gives 4 (phantom). Correction: a phantom is a row that appears or vanishes in a range, not a changed value.', visual: 'Two-column timeline: T1 count 3, T2 inserts and commits, T1 count 4 highlighted as "phantom".', explain: 'No existing row changed. A new row now matches the query\'s range. Locking only rows you read cannot stop this because the new row did not exist yet; you need range (gap) locks or SERIALIZABLE.', tip: 'Non-repeatable = a row changed (UPDATE). Phantom = a row appeared/disappeared (INSERT/DELETE).' },
    { slides: [21], title: 'MySQL isolation levels', says: 'Higher level: fewer anomalies, lower throughput. READ UNCOMMITTED: dirty yes, non-rep yes, phantom yes (approximate dashboards). READ COMMITTED: no, yes, yes (short OLTP). REPEATABLE READ: no, no, Yes* (stable reports; MySQL default). SERIALIZABLE: no, no, no (money, stock levels). *Yes in the SQL standard, No in InnoDB: MVCC snapshot plus gap locks.', visual: 'A table with 4 rows (levels) and columns Dirty / Non-rep. / Phantom / Typical use; a correction box explains the asterisk.', explain: 'Read it as a staircase: each step down the table removes one anomaly. In practice InnoDB\'s REPEATABLE READ is even stronger than the standard says.', tip: 'Learn the table by heart: the "No" region grows from left-top to bottom-right.' },
    { slides: [22], title: 'Setting the isolation level', says: 'SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED; and SELECT @@global.transaction_isolation, @@session.transaction_isolation. Correction: tx_isolation was removed in MySQL 8.0, not renamed.', explain: 'GLOBAL changes the default for new connections; SESSION affects your connection only. Inspect both with the @@ variables.' },
    { slides: [23], title: 'MVCC: each transaction reads a snapshot', says: 'MySQL (InnoDB) manages transactions with MVCC. Each connection reads a snapshot of the data. Changes stay invisible to others until COMMIT. InnoDB keeps several versions of a row.', explain: 'Instead of locking readers out, InnoDB keeps old versions (in the undo log) and shows each transaction the version that was committed at its snapshot time. Readers do not block writers.' },
    { slides: [24], title: 'Deadlock: a cycle of lock waits', says: 'Each transaction holds a lock the other one requests.', visual: 'Two boxes at top: Transaction T1 (left) and Transaction T2 (right); two green boxes at bottom: Student (left) and Grade (right). Straight arrows "hold" from T1 to Student and from T2 to Grade; crossing arrows "request" from T1 to Grade and from T2 to Student.', explain: 'T1 holds Student and wants Grade, T2 holds Grade and wants Student: a cycle, so neither can ever proceed.' },
    { slides: [25], title: 'InnoDB detects deadlocks', says: 'Finds the cycle at once, rolls back the smaller transaction. Error 1213 ER_LOCK_DEADLOCK: the application retries. Other lock waits time out: innodb_lock_wait_timeout. Code: SHOW ENGINE INNODB STATUS; performance_schema.data_locks; data_lock_waits; SHOW VARIABLES LIKE innodb_lock_wait_timeout (default 50 s).', explain: 'The victim is the transaction that has changed the fewest rows (cheapest to undo). Your code must catch error 1213 and run the whole transaction again.', tip: 'Deadlock = detected immediately, error 1213. Plain lock wait = timeout after 50 s. Do not confuse them.' },
    { slides: [26], title: 'MyISAM: lock whole tables instead', says: 'No transactions: lock the tables with LOCK TABLES. Release them with UNLOCK TABLES. LOCK TABLES orders WRITE, orderdetails WRITE; -- statements; UNLOCK TABLES;', explain: 'The poor-man\'s alternative: nobody else can touch those tables while you hold the lock.' },
    { slides: [27], title: 'Practical Work 15: Read anomalies', says: 'B: SET SESSION TRANSACTION ISOLATION LEVEL READ UNCOMMITTED. Dirty read: A lowers the stock of S18_1749 without commit, B reads it, A rolls back. Non-repeatable: B (READ COMMITTED) reads twice, A commits a change between. Phantom: B (REPEATABLE READ) counts orders of customer 145 twice, A inserts one between. Redo each at one level higher, then the phantom with FOR UPDATE. 20 mins. Solution on slide 44.', explain: 'Do it with two terminals. Expected: dirty read visible at READ UNCOMMITTED; vanishes at READ COMMITTED. Non-repeatable visible at READ COMMITTED; vanishes at REPEATABLE READ. In InnoDB the plain count shows no phantom in REPEATABLE READ (snapshot), but FOR UPDATE reads the latest data and then sees it.' },
    { slides: [28], title: 'Practical Work 16: Force a deadlock', says: 'A and B: START TRANSACTION. A: update S18_1749. B: same update for S18_2248. A: update S18_2248 (waits); then B: update S18_1749. Which session gets error 1213? What happened to its work? Read LATEST DETECTED DEADLOCK in SHOW ENGINE INNODB STATUS\\G. Hint: while A waits, query performance_schema.data_lock_waits. 15 mins.', explain: 'Opposite lock order creates the cycle. InnoDB picks a victim, rolls its whole transaction back (its work is lost, so the app must retry), and the other proceeds.' },
    { slides: [29], title: 'Section: Replication', says: 'Replication: Asynchronous, Semi-sync and Group', explain: 'Section divider for part 3.' },
    { slides: [30], title: 'Replication: one source, many replicas', says: 'Writes go to the source (primary). Changes are copied to the replicas automatically. Reads go to the source or to any replica. Terminology: master/slave became source/replica since MySQL 8.0.22.', visual: 'Left to right: Applications/Users, then Router/Load balancer (reads+writes in). From the router, a "writes" arrow goes to Source (primary) in the middle; "reads" arrows go to two Replicas above and below; "replicate" arrows run from the source to both replicas.', explain: 'The router sends writes to the one source and spreads reads over the replicas, so reads scale out.' },
    { slides: [31], title: 'Why replicate?', says: 'Availability: a replica takes over if the source fails. Backups: take them on a replica, the source keeps running. Load balancing: spread read queries over replicas. Not a backup: DROP TABLE replicates too. And a replica may lag: stale reads.', explain: 'Three benefits and one big warning: replication copies mistakes too, so keep real backups.' },
    { slides: [32], title: 'MySQL replication: one-way, asynchronous', says: 'The source writes every change to its binary log. Replicas connect, read the log, apply the changes. The source never waits for them.', visual: 'Two boxes: Source with "binary log", Replica with "relay log" and "replica tables". A "dump thread" arrow goes from the binary log to an "I/O thread" that writes the relay log; the "SQL thread (applier)" reads the relay log and writes the replica tables.', explain: 'Three threads: dump thread (source), I/O thread and SQL thread (replica). The relay log is a buffer on the replica.' },
    { slides: [33], title: 'Asynchronous replication: timeline', says: 'Source: execute, binlog, commit (client is told "done" here). Replica 1 and 2: relay log, apply, binlog, commit. The source answers the client before any replica has the event. Source dies now: that transaction is lost.', visual: 'Three horizontal timelines. Source: execute, binlog, commit boxes; a dotted arrow from commit up to "client is told done here". Replica 1 and 2: curved arrows from binlog to their relay log boxes (later in time), then apply, binlog, commit.', explain: 'The replicas get the event after the client already heard "done". The gap is replica lag; if the source crashes inside it, the committed transaction exists nowhere else.' },
    { slides: [34], title: 'Binary log formats', says: 'STATEMENT: the SQL statements; unsafe for UUID(), RAND(), SYSDATE(), LIMIT without ORDER BY. ROW: how each row changed; default since MySQL 5.7.7. MIXED: statements; rows when a statement is unsafe. Correction: the default is ROW.', visual: 'A three-row table Format / The log holds / Note, with a correction box underneath.', explain: 'Statement logs are small but non-deterministic functions give different results on the replica. Row logs record the actual before/after rows, so they are safe.' },
    { slides: [35], title: 'Configuring the replica', says: 'Original (deprecated): CHANGE MASTER TO MASTER_HOST, MASTER_USER, MASTER_PASSWORD, MASTER_LOG_FILE=mysql-bin.006, MASTER_LOG_POS=183. Current syntax, GTID-based: CHANGE REPLICATION SOURCE TO SOURCE_HOST, SOURCE_USER, SOURCE_PASSWORD, SOURCE_AUTO_POSITION=1.', explain: 'The old way needs an exact file and byte position, easy to get wrong after a failover. GTIDs identify transactions globally so the replica finds its place automatically.', tip: 'SOURCE_AUTO_POSITION=1 means "use GTIDs".' },
    { slides: [36], title: 'Starting and monitoring the replica', says: 'START REPLICA (was START SLAVE); SHOW REPLICA STATUS\\G (was SHOW SLAVE STATUS). Replica_IO_Running Yes: still fetching events; Replica_SQL_Running Yes: still applying them; Seconds_Behind_Source: lag, 0 healthy, NULL = stopped.', explain: 'Check three fields: both threads Yes and lag near 0. NULL lag means replication is stopped, not that it is perfect.' },
    { slides: [37], title: 'Practical Work 17: Read the binary log', says: 'SELECT @@server_id, @@log_bin, @@binlog_format. SHOW BINARY LOG STATUS (8.0: SHOW MASTER STATUS), note File and Position. Update one row of products and read the status again: what moved? SHOW BINLOG EVENTS IN file FROM position. SET SESSION binlog_format = STATEMENT; repeat and compare. 15 mins.', explain: 'The Position increases after each write. With ROW you see row images; with STATEMENT you see the SQL text.' },
    { slides: [38], title: 'Semi-synchronous: the source waits for an ACK', says: 'Source: execute, binlog, (blocks) ACK, commit. The source waits for a replica\'s ACK before it commits. Only then does the session get its answer.', visual: 'Timeline like the async one, but the source line has a gap labelled "source blocks here" between binlog and commit; a short arrow "ACK" returns from Replica 1\'s relay log to the source before commit.', explain: 'Now the event is safely on at least one other machine before the client hears "done". Trade-off: each commit pays a network round trip.' },
    { slides: [39], title: 'Group Replication: agree, certify, commit', says: 'Member 1: execute, certify, binlog, commit. Members 2, 3: certify, relay log, apply, commit. Consensus (Paxos-based). The group agrees on the order; every member certifies, then commits. Correction: multi-master is opt-in; a group starts single-primary (one writer, automatic failover).', visual: 'Three member timelines. A vertical band labelled "Consensus (Paxos-based)" sits between execute and certify; all members have a certify box after it.', explain: 'Instead of one source dictating, the group votes on transaction order. Certification detects conflicts (two members changing the same row at once). A majority must agree.' },
    { slides: [40], title: 'Multi-master solutions for MySQL', says: 'MySQL Group Replication: built in since 8.0; Paxos-derived consensus, certification. Percona XtraDB Cluster: Galera-based; synchronous, certification. Galera Cluster: the underlying library; virtually synchronous multi-primary.', visual: 'A 3-row table Solution / Approach.', explain: 'Three ways to have several writers. All rely on certification of concurrent writes.' },
    { slides: [41], title: 'Summary', says: '1 Transaction: COMMIT all or ROLLBACK nothing; SAVEPOINT. 2 ACID; only InnoDB. 3 Isolation level; default REPEATABLE READ. 4 MVCC snapshot. 5 Deadlocks detected, design for retry. 6 Replication: binary log, asynchronous, ROW. 7 Semi-sync one ACK, Group Replication majority. Next: complex data types.', explain: 'The seven take-aways of the lecture; each has a section in this lesson.' },
    { slides: [42], title: 'Thank you', says: 'Thank you for listening!', explain: 'Closing slide.' },
    { slides: [43], title: 'Solution to Practical Work 14', says: 'A: START TRANSACTION; INSERT INTO orders(...) VALUES (20001, ..., 145). B: SELECT * FROM orders WHERE orderNumber = 20001. A: SAVEPOINT after_header; INSERT INTO orderdetails(...) two lines; ROLLBACK TO SAVEPOINT after_header; COMMIT. B: SELECT * FROM orderdetails WHERE orderNumber = 20001. A: START TRANSACTION; DELETE FROM orders WHERE orderNumber = 20001; ROLLBACK. B: SELECT again.', explain: 'Results: first B select returns nothing (uncommitted). After commit, the order exists but orderdetails for 20001 is empty (the lines were rolled back to the savepoint). After the delete and rollback, the order is still there.' },
    { slides: [44], title: 'Solution to Practical Work 15', says: 'B sets READ UNCOMMITTED; A updates stock minus 10 without commit; B selects (sees the dirty value); A rolls back. B sets READ COMMITTED: non-repeatable read between two selects, with A updating alone in between. B sets REPEATABLE READ, START TRANSACTION, counts customer 145 orders; A inserts order 20002; B counts again; B COMMIT. Last step: SELECT COUNT(*) ... FOR UPDATE.', explain: 'The dirty and non-repeatable reads show up exactly where the table on slide 21 predicts. The phantom does not show in a plain InnoDB count (snapshot), but FOR UPDATE reads current data and therefore sees the new row.' }
  ],

  flashcards: [
    { front: 'Transaction', back: 'A set of statements executed as one unit: all committed or all rolled back.' },
    { front: 'COMMIT vs ROLLBACK', back: 'COMMIT keeps every change of the transaction; ROLLBACK restores the state before it started.' },
    { front: 'SAVEPOINT', back: 'A marker inside a transaction; ROLLBACK TO SAVEPOINT undoes back to it while the transaction stays open.' },
    { front: 'ACID', back: 'Atomicity, Consistency, Isolation, Durability.' },
    { front: 'Durability', back: 'Once committed, the effect survives a crash.' },
    { front: 'Two-phase commit', back: 'Coordinator sends PREPARE, participants VOTE; commit only if all vote yes, otherwise everybody aborts.' },
    { front: 'Dirty read', back: 'Reading data another transaction has changed but not committed (it may be rolled back).' },
    { front: 'Non-repeatable read', back: 'Reading the same row twice in one transaction and getting different values because another transaction committed an update.' },
    { front: 'Phantom read', back: 'The same query returns extra/missing rows because another transaction inserted/deleted rows in the range.' },
    { front: 'MySQL default isolation level', back: 'REPEATABLE READ (InnoDB prevents phantoms too via MVCC snapshot and gap locks).' },
    { front: 'MVCC', back: 'Multi-version concurrency control: each transaction reads a snapshot; InnoDB keeps several row versions.' },
    { front: 'Deadlock', back: 'A cycle of lock waits: each transaction holds a lock the other requests. InnoDB rolls back one (error 1213); the app retries.' },
    { front: 'Why only InnoDB for transactions?', back: 'MyISAM has table locks and no transactions; ROLLBACK there silently does nothing.' },
    { front: 'Binary log', back: 'The source\'s record of every change; replicas read it to replicate.' },
    { front: 'Binlog formats', back: 'STATEMENT (SQL text), ROW (row changes, default since 5.7.7), MIXED.' },
    { front: 'GTID', back: 'Global transaction identifier: lets a replica find its position automatically (SOURCE_AUTO_POSITION=1).' },
    { front: 'Async vs semi-sync vs group', back: 'Async: no waiting; semi-sync: wait for one replica ACK; Group Replication: majority consensus and certification.' },
    { front: 'Seconds_Behind_Source', back: 'Replica lag in seconds: 0 healthy, NULL means replication stopped.' }
  ],

  mcq: [
    { q: 'A transfer subtracts 100 from account A, then the server crashes before adding 100 to B. Which ACID property guarantees A is restored?', options: ['Consistency', 'Atomicity', 'Durability', 'Isolation'], answer: 1, why: 'Atomicity: all statements take effect or none. The incomplete transaction is rolled back at recovery.' },
    { q: 'After ROLLBACK TO SAVEPOINT s1, what is the state of the transaction?', options: ['It is committed', 'It is rolled back entirely', 'It is still open', 'It is deadlocked'], answer: 2, why: 'ROLLBACK TO only undoes back to the marker; you must still COMMIT or ROLLBACK.' },
    { q: 'You run ROLLBACK on a MyISAM table. What happens?', options: ['Changes are undone', 'An error is raised', 'Nothing is undone and no error is raised', 'The table is locked'], answer: 2, why: 'MyISAM has no transactions: rollback silently leaves the changes.' },
    { q: 'T1 reads a row (100). T2 updates it to 50 and commits. T1 reads again and sees 50. This is a:', options: ['Dirty read', 'Non-repeatable read', 'Phantom read', 'Lost update'], answer: 1, why: 'Same row, different committed value: non-repeatable read.' },
    { q: 'T1: SELECT COUNT(*) gives 3; T2 inserts a matching row and commits; T1 counts again: 4. This is a:', options: ['Dirty read', 'Non-repeatable read', 'Phantom read', 'Deadlock'], answer: 2, why: 'A new row entered the range: phantom.' },
    { q: 'Which isolation level allows dirty reads?', options: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'], answer: 0, why: 'Only READ UNCOMMITTED lets you see uncommitted changes.' },
    { q: 'Which level is MySQL (InnoDB) default?', options: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'], answer: 2, why: 'REPEATABLE READ.' },
    { q: 'In the SQL standard, which level still allows phantom reads but forbids non-repeatable reads?', options: ['READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE', 'READ UNCOMMITTED'], answer: 1, why: 'Standard table: REPEATABLE READ = No, No, Yes. (InnoDB additionally blocks phantoms.)' },
    { q: 'Wait-for graph: T1 waits for T2, T2 waits for T3, T3 waits for T1. Is there a deadlock?', options: ['No, it is just a chain', 'Yes, it is a cycle', 'Only with SERIALIZABLE', 'Only after the 50 s timeout'], answer: 1, why: 'T1 to T2 to T3 to T1 is a cycle. InnoDB detects it immediately.' },
    { q: 'A deadlock victim in InnoDB receives:', options: ['Error 1062 duplicate key', 'Error 1213 ER_LOCK_DEADLOCK', 'A silent commit', 'Nothing; it just waits 50 s'], answer: 1, why: 'The smaller transaction is rolled back with 1213 and the app should retry.' },
    { q: 'Why is SELECT MAX(orderNumber)+1 a bad way to number orders?', options: ['MAX is slow', 'Two sessions may read the same maximum', 'It needs COMMIT first', 'It locks the table forever'], answer: 1, why: 'It is a race; use FOR UPDATE or AUTO_INCREMENT.' },
    { q: 'Asynchronous replication: the source crashes just after commit. What can be lost?', options: ['Nothing', 'A transaction the client was told succeeded but no replica had received', 'Only uncommitted data', 'The replicas\' relay logs'], answer: 1, why: 'The source answers the client before replicas get the event.' },
    { q: 'Which binlog format is the default since MySQL 5.7.7?', options: ['STATEMENT', 'ROW', 'MIXED', 'JSON'], answer: 1, why: 'ROW. Statement format is unsafe for RAND(), UUID(), etc.' },
    { q: 'SHOW REPLICA STATUS shows Seconds_Behind_Source = NULL. What does it mean?', options: ['Perfectly in sync', 'Replication is stopped', 'Lag of 0 seconds', 'The source is down'], answer: 1, why: '0 is healthy; NULL means the replica is not applying (stopped).' },
    { q: 'A group of 5 Group Replication members: how many must agree to commit?', options: ['1', '2', '3', '5'], answer: 2, why: 'A majority: 5//2+1 = 3.' },
    { q: 'Which is NOT a reason to replicate?', options: ['Availability', 'Backups on a replica', 'Spreading reads', 'Protecting against an accidental DROP TABLE'], answer: 3, why: 'DROP TABLE replicates to every replica; replication is not a backup.' }
  ],

  quiz: [
    { type: 'tf', q: 'After ROLLBACK TO SAVEPOINT the transaction is automatically committed.', answer: false, why: 'The transaction stays open until COMMIT or ROLLBACK.' },
    { type: 'tf', q: 'In a two-phase commit, one "no" vote aborts the transaction everywhere.', answer: true, why: 'All participants must vote yes.' },
    { type: 'tf', q: 'A phantom read is when an existing row changes its value.', answer: false, why: 'That is a non-repeatable read. A phantom is a new/vanished row in a range.' },
    { type: 'tf', q: 'In InnoDB with REPEATABLE READ, a plain SELECT COUNT(*) will normally not show phantoms.', answer: true, why: 'The MVCC snapshot is reused for the whole transaction.' },
    { type: 'tf', q: 'Replication is a replacement for backups.', answer: false, why: 'DROP TABLE and bad updates replicate too.' },
    { type: 'tf', q: 'Semi-synchronous replication makes the source wait for at least one replica ACK.', answer: true, why: 'The source blocks before commit until an ACK arrives.' },
    { type: 'fill', q: 'The ___ is a marker inside a transaction that you can roll back to.', answers: ['savepoint', 'save point'], why: 'SAVEPOINT name; ROLLBACK TO SAVEPOINT name.' },
    { type: 'fill', q: 'MySQL manages concurrent transactions with ___, which keeps several versions of a row.', answers: ['mvcc'], why: 'Multi-version concurrency control.' },
    { type: 'fill', q: 'A deadlock appears as a ___ in the wait-for graph.', answers: ['cycle', 'loop'], why: 'A cycle of waits: nobody can proceed.' },
    { type: 'fill', q: 'The binary log format that is the default since MySQL 5.7.7 is ___.', answers: ['row'], why: 'ROW logs how each row changed.' },
    { type: 'match', q: 'Match each property to its meaning', pairs: [['Atomicity', 'all or nothing'], ['Consistency', 'constraints still hold'], ['Isolation', 'others cannot see intermediate state'], ['Durability', 'survives a crash after commit']] },
    { type: 'match', q: 'Match each anomaly to the situation', pairs: [['Dirty read', 'reads uncommitted data later rolled back'], ['Non-repeatable read', 'same row, different value'], ['Phantom read', 'same query, new rows']] },
    { type: 'order', q: 'Order the steps of a MySQL source-to-replica copy', items: ['Source writes the change to its binary log', 'Dump thread sends it to the replica', 'I/O thread stores it in the relay log', 'SQL thread applies it to the replica tables'] },
    { type: 'order', q: 'Order a transaction with a savepoint', items: ['START TRANSACTION', 'SAVEPOINT after_header', 'ROLLBACK TO SAVEPOINT after_header', 'Insert the corrected row', 'COMMIT'] }
  ],

  code: [
    {
      id: 'tx-rollback', title: 'Undo an insert with ROLLBACK', level: 'easy', kind: 'fill',
      prompt: `<p>Practical Work 14, in SQLite. Start a transaction (<code>BEGIN</code>, which is MySQL's <code>START TRANSACTION</code>), insert a new order 20001 for customer 114, check it is visible <i>inside</i> the transaction, then <b>undo it</b>. The last SELECT must show that order 20001 no longer exists (count 0).</p>`,
      starter: `BEGIN;
INSERT INTO orders(orderNumber, orderDate, shippedDate, status, customerNumber)
VALUES (20001, '2005-05-31', NULL, 'In Process', 114);
SELECT COUNT(*) FROM orders WHERE orderNumber = 20001;   -- 1 inside the transaction
-- TODO: undo the insert here

SELECT COUNT(*) FROM orders WHERE orderNumber = 20001;   -- must be 0`,
      solution: `BEGIN;
INSERT INTO orders(orderNumber, orderDate, shippedDate, status, customerNumber)
VALUES (20001, '2005-05-31', NULL, 'In Process', 114);
SELECT COUNT(*) FROM orders WHERE orderNumber = 20001;
ROLLBACK;
SELECT COUNT(*) FROM orders WHERE orderNumber = 20001;`,
      tests: `assert 'ROLLBACK' in code.upper(), 'Use ROLLBACK to undo the transaction'
assert results[0][1] == [(1,)], 'Inside the transaction the order should be visible (count 1)'
assert rows == [(0,)], 'After ROLLBACK the count should be 0 but got %r' % (rows,)
assert not db.in_transaction, 'The transaction should be finished'`,
      hints: ['One word replaces the TODO comment.', 'ROLLBACK; on its own line.']
    },
    {
      id: 'tx-savepoint', title: 'Roll back to a savepoint', level: 'medium', kind: 'implement',
      prompt: `<p>The lecture's savepoint script, in SQLite. The order header is fine, but the first line was typed wrongly (quantity -5). Undo <b>only the line</b> (keep the header), insert the corrected line (<code>S10_1000</code>, quantity 30, price 136.00, line 1) and <code>COMMIT</code>. The final SELECT must show exactly the corrected line. MySQL: <code>ROLLBACK TO SAVEPOINT name</code>; SQLite accepts <code>ROLLBACK TO name</code> (same effect, transaction stays open).</p>`,
      starter: `BEGIN;
INSERT INTO orders(orderNumber, orderDate, shippedDate, status, customerNumber)
VALUES (20001, '2005-05-31', NULL, 'In Process', 114);
SAVEPOINT after_header;
INSERT INTO orderdetails VALUES (20001, 'S10_1000', -5, 136.00, 1);   -- wrong!
-- TODO: undo only the wrong line, insert the corrected one, commit

SELECT productCode, quantityOrdered, priceEach FROM orderdetails WHERE orderNumber = 20001;`,
      solution: `BEGIN;
INSERT INTO orders(orderNumber, orderDate, shippedDate, status, customerNumber)
VALUES (20001, '2005-05-31', NULL, 'In Process', 114);
SAVEPOINT after_header;
INSERT INTO orderdetails VALUES (20001, 'S10_1000', -5, 136.00, 1);
ROLLBACK TO SAVEPOINT after_header;
INSERT INTO orderdetails VALUES (20001, 'S10_1000', 30, 136.00, 1);
COMMIT;
SELECT productCode, quantityOrdered, priceEach FROM orderdetails WHERE orderNumber = 20001;`,
      tests: `assert rows == [('S10_1000', 30, 136.0)], 'Expected only the corrected line, got %r' % (rows,)
assert not db.in_transaction, 'Did you forget COMMIT?'
assert db.execute('select count(*) from orders where orderNumber=20001').fetchone()[0] == 1, 'The order header must survive (only the line is rolled back)'`,
      hints: ['ROLLBACK TO SAVEPOINT after_header; keeps the transaction open.', 'Then insert the right line and finish with COMMIT;']
    },
    {
      id: 'tx-transfer', title: 'Fix the stock transfer', level: 'medium', kind: 'debug',
      prompt: `<p>Move <b>100 units of stock</b> from product <code>S10_1000</code> to <code>S11_1013</code> in one transaction. This script has <b>two bugs</b>: the transfer never sticks, and units get lost instead of arriving. Fix it so that S10_1000 goes from 7204 to 7104 and S11_1013 from 7055 to 7155.</p>`,
      starter: `BEGIN;
UPDATE products SET quantityInStock = quantityInStock - 100 WHERE productCode = 'S10_1000';
UPDATE products SET quantityInStock = quantityInStock - 100 WHERE productCode = 'S11_1013';
ROLLBACK;
SELECT productCode, quantityInStock FROM products WHERE productCode IN ('S10_1000','S11_1013') ORDER BY productCode;`,
      solution: `BEGIN;
UPDATE products SET quantityInStock = quantityInStock - 100 WHERE productCode = 'S10_1000';
UPDATE products SET quantityInStock = quantityInStock + 100 WHERE productCode = 'S11_1013';
COMMIT;
SELECT productCode, quantityInStock FROM products WHERE productCode IN ('S10_1000','S11_1013') ORDER BY productCode;`,
      tests: `assert not db.in_transaction, 'Finish the transaction'
assert rows == [('S10_1000', 7104), ('S11_1013', 7155)], 'Got %r; expected 7104 and 7155' % (rows,)`,
      hints: ['Atomicity: the second UPDATE must add, not subtract.', 'Which keyword makes changes permanent?']
    },
    {
      id: 'tx-autoinc', title: 'Order number without MAX()+1', level: 'hard', kind: 'fill',
      prompt: `<p>Fix 1 of the lecture: avoid the <code>MAX()+1</code> race. In SQLite <code>orderNumber</code> is an <code>INTEGER PRIMARY KEY</code>, so leaving it out makes the engine assign the next number (MySQL: <code>AUTO_INCREMENT</code> and <code>LAST_INSERT_ID()</code>). Insert an order for customer 114 <i>without</i> giving the number, then insert two lines using the number just generated: <code>last_insert_rowid()</code>. We capture it once in a CTE because inserting the first line changes it. Fill in the blank. Wrap everything in a transaction and commit.</p>`,
      starter: `BEGIN;
INSERT INTO orders(orderDate, status, customerNumber) VALUES ('2005-05-31', 'In Process', 114);
WITH new(n) AS MATERIALIZED (SELECT ___)
INSERT INTO orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)
SELECT n, p, q, pe, l FROM new,
  (SELECT 'S10_1000' AS p, 30 AS q, 136.00 AS pe, 1 AS l
   UNION ALL SELECT 'S11_1013', 50, 55.09, 2);
COMMIT;
SELECT orderNumber, productCode, quantityOrdered FROM orderdetails WHERE orderNumber > 10129 ORDER BY orderLineNumber;`,
      solution: `BEGIN;
INSERT INTO orders(orderDate, status, customerNumber) VALUES ('2005-05-31', 'In Process', 114);
WITH new(n) AS MATERIALIZED (SELECT last_insert_rowid())
INSERT INTO orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)
SELECT n, p, q, pe, l FROM new,
  (SELECT 'S10_1000' AS p, 30 AS q, 136.00 AS pe, 1 AS l
   UNION ALL SELECT 'S11_1013', 50, 55.09, 2);
COMMIT;
SELECT orderNumber, productCode, quantityOrdered FROM orderdetails WHERE orderNumber > 10129 ORDER BY orderLineNumber;`,
      tests: `assert rows == [(10130, 'S10_1000', 30), (10130, 'S11_1013', 50)], 'Expected both lines on order 10130, got %r' % (rows,)
assert not db.in_transaction`,
      hints: ['The blank is a SQLite function that returns the rowid of the last inserted row.', 'last_insert_rowid()']
    },
    {
      id: 'tx-anomaly-table', title: 'Which anomalies does each level allow?', level: 'easy', kind: 'fill', lang: 'python',
      prompt: `<p>Fill in the isolation-level table of slide 21 (the <b>SQL standard</b> column for phantoms). Return the set of anomalies a level <i>allows</i>, using the names <code>'dirty'</code>, <code>'non-repeatable'</code>, <code>'phantom'</code>.</p>`,
      starter: `def anomalies(level):
    table = {
        'READ UNCOMMITTED': {'dirty', 'non-repeatable', 'phantom'},
        'READ COMMITTED': ___,
        'REPEATABLE READ': ___,
        'SERIALIZABLE': ___,
    }
    return table[level]`,
      solution: `def anomalies(level):
    table = {
        'READ UNCOMMITTED': {'dirty', 'non-repeatable', 'phantom'},
        'READ COMMITTED': {'non-repeatable', 'phantom'},
        'REPEATABLE READ': {'phantom'},
        'SERIALIZABLE': set(),
    }
    return table[level]`,
      tests: `assert anomalies('READ COMMITTED') == {'non-repeatable','phantom'}, 'READ COMMITTED forbids only dirty reads'
assert anomalies('REPEATABLE READ') == {'phantom'}, 'REPEATABLE READ (standard) still allows phantoms'
assert anomalies('SERIALIZABLE') == set(), 'SERIALIZABLE allows nothing'
assert anomalies('READ UNCOMMITTED') == {'dirty','non-repeatable','phantom'}`,
      hints: ['Each level removes one more anomaly than the one above it.', 'SERIALIZABLE is the empty set().']
    },
    {
      id: 'tx-mvcc-snapshot', title: 'MVCC: read a snapshot', level: 'medium', kind: 'implement', lang: 'python',
      prompt: `<p>Simulate InnoDB's version list. A row's history is a list <code>versions = [(commit_ts, value), ...]</code> sorted by commit time. A transaction with <code>snapshot_ts</code> sees the <b>latest version committed at or before</b> its snapshot, or <code>None</code> if the row did not exist yet.</p><p>Example: stock history <code>[(1, 100), (5, 50)]</code>: a snapshot at time 3 sees 100, at time 5 sees 50. This is why REPEATABLE READ (one snapshot for the whole transaction) gives repeatable reads, while READ COMMITTED (fresh snapshot each statement) does not.</p>`,
      starter: `def read_snapshot(versions, snapshot_ts):
    # TODO: return the value of the newest version with commit_ts <= snapshot_ts
    pass`,
      solution: `def read_snapshot(versions, snapshot_ts):
    result = None
    for ts, value in versions:
        if ts <= snapshot_ts:
            result = value
    return result`,
      tests: `h = [(1, 100), (5, 50)]
assert read_snapshot(h, 3) == 100, 'snapshot 3 should see 100'
assert read_snapshot(h, 5) == 50, 'snapshot 5 should see 50'
assert read_snapshot(h, 0) is None, 'snapshot 0: row did not exist'
assert read_snapshot(h, 99) == 50
# REPEATABLE READ: same snapshot twice = same value even if a commit happens in between
assert read_snapshot(h, 3) == read_snapshot(h + [(4, 77)], 3)`,
      hints: ['Loop through the versions; remember the last one whose ts is <= snapshot_ts.', 'Because the list is sorted, the last match is the newest.']
    },
    {
      id: 'tx-deadlock', title: 'Detect a deadlock cycle', level: 'hard', kind: 'implement', lang: 'python',
      prompt: `<p>InnoDB finds deadlocks by looking for a cycle in the <b>wait-for graph</b>. Implement <code>has_deadlock(waits)</code> where <code>waits</code> maps each transaction to the list of transactions it waits for, e.g. <code>{'T1': ['T2'], 'T2': ['T1']}</code> (the Student/Grade figure). Return <code>True</code> if the graph has a cycle. Use depth-first search.</p>`,
      starter: `def has_deadlock(waits):
    # TODO: depth-first search; True if you reach a node that is on the current path
    return False`,
      solution: `def has_deadlock(waits):
    state = {}  # 1 = on current path, 2 = finished
    def visit(t):
        if state.get(t) == 1:
            return True
        if state.get(t) == 2:
            return False
        state[t] = 1
        for u in waits.get(t, []):
            if visit(u):
                return True
        state[t] = 2
        return False
    return any(visit(t) for t in list(waits))`,
      tests: `assert has_deadlock({'T1': ['T2'], 'T2': ['T1']}) is True, 'two transactions waiting for each other'
assert has_deadlock({'T1': ['T2'], 'T2': ['T3'], 'T3': []}) is False, 'a chain is not a deadlock'
assert has_deadlock({'T1': ['T2'], 'T2': ['T3'], 'T3': ['T1']}) is True, 'three-cycle'
assert has_deadlock({}) is False
assert has_deadlock({'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': []}) is False, 'diamond shape is no cycle'`,
      hints: ['Mark a node "on the current path" before visiting its neighbours.', 'If you arrive at a node that is on the current path, you found a cycle. Mark nodes finished when done so the diamond case works.']
    },
    {
      id: 'tx-victim', title: 'Pick the deadlock victim', level: 'easy', kind: 'implement', lang: 'python',
      prompt: `<p>InnoDB rolls back the <b>smaller</b> transaction (the cheapest to undo). Given <code>sizes = {'T1': 12, 'T2': 3}</code> (rows changed so far), return the name of the victim.</p>`,
      starter: `def pick_victim(sizes):
    # TODO
    return None`,
      solution: `def pick_victim(sizes):
    return min(sizes, key=lambda t: sizes[t])`,
      tests: `assert pick_victim({'T1': 12, 'T2': 3}) == 'T2', 'T2 changed fewer rows'
assert pick_victim({'A': 5, 'B': 9, 'C': 7}) == 'A'`,
      hints: ['min() accepts a key function.', 'min(sizes, key=...) looks at dictionary keys, ordered by their size value.']
    },
    {
      id: 'tx-repl-lag', title: 'Replica lag (Seconds_Behind_Source)', level: 'medium', kind: 'implement', lang: 'python',
      prompt: `<p>Simulate asynchronous replication lag. The source committed events at times <code>event_times</code> (seconds, in order). The replica has applied the first <code>applied</code> events. At time <code>now</code>, lag is how old the <b>oldest not-yet-applied</b> event is; if everything is applied, lag is 0.</p><p>Example: events at 10, 12, 15; replica applied 1; now = 20: oldest unapplied is at 12, so lag = 8.</p>`,
      starter: `def seconds_behind(event_times, applied, now):
    # TODO
    return None`,
      solution: `def seconds_behind(event_times, applied, now):
    if applied >= len(event_times):
        return 0
    return now - event_times[applied]`,
      tests: `assert seconds_behind([10, 12, 15], 1, 20) == 8, 'oldest unapplied event is at 12, 20-12 = 8'
assert seconds_behind([10, 12, 15], 3, 20) == 0, 'all applied: lag 0'
assert seconds_behind([10, 12, 15], 0, 11) == 1
assert seconds_behind([], 0, 50) == 0`,
      hints: ['The oldest unapplied event is event_times[applied].', 'If applied == len(event_times) there is nothing left: return 0.']
    },
    {
      id: 'tx-commit-rule', title: 'When may a transaction commit?', level: 'medium', kind: 'implement', lang: 'python',
      prompt: `<p>Write <code>commit_allowed(mode, acks, n_members)</code>. <code>acks</code> is how many other-or-own members have confirmed. Modes: <code>'async'</code> never waits (always True); <code>'semisync'</code> needs at least 1 replica ACK; <code>'group'</code> needs a <b>majority</b> of <code>n_members</code>.</p>`,
      starter: `def commit_allowed(mode, acks, n_members):
    # TODO
    return False`,
      solution: `def commit_allowed(mode, acks, n_members):
    if mode == 'async':
        return True
    if mode == 'semisync':
        return acks >= 1
    if mode == 'group':
        return acks >= n_members // 2 + 1
    raise ValueError(mode)`,
      tests: `assert commit_allowed('async', 0, 3) is True, 'async never waits'
assert commit_allowed('semisync', 0, 3) is False, 'semi-sync needs one ACK'
assert commit_allowed('semisync', 1, 3) is True
assert commit_allowed('group', 2, 3) is True, '2 of 3 is a majority'
assert commit_allowed('group', 1, 3) is False
assert commit_allowed('group', 2, 5) is False, '2 of 5 is not a majority'
assert commit_allowed('group', 3, 5) is True`,
      hints: ['Majority of n is n // 2 + 1.', 'Three branches: async, semisync, group.']
    }
  ]
});
