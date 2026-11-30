window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'tx-repl', items: [
{ id:'t1-acid', title:'The four ACID properties', type:'short', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`Define Atomicity, Consistency, Isolation and Durability in one sentence each.`,
  answer:`Atomicity: all statements of the transaction take effect, or none do.
Consistency: the database goes from one valid state to another valid state; all constraints hold.
Isolation: no transaction sees the intermediate state of another one.
Durability: once committed, the effect survives a crash.`,
  explain:`<p>Match each property with the mechanism if asked: atomicity = rollback/undo, durability = redo/write-ahead log, isolation = locks and MVCC, consistency = constraints plus the application logic.</p>`,
  rubric:['1: Atomicity','1: Consistency','1: Isolation','1: Durability'] },

{ id:'t2-which-acid', title:'Which property is broken?', type:'explain', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`Name the ACID property violated in each case. (a) A transfer debits account A, the server crashes, account B is never credited, and after restart A stays debited. (b) A client got "COMMIT OK", the power failed, and after restart the data is missing. (c) Two transactions see each other's half-finished changes. (d) After a transaction, a CHECK / foreign key constraint is violated.`,
  answer:`(a) Atomicity
(b) Durability
(c) Isolation
(d) Consistency`,
  explain:`<p>(b) In MySQL durability depends on innodb_flush_log_at_trx_commit = 1 (the redo log is flushed at commit).</p>`,
  rubric:['1: (a) Atomicity','1: (b) Durability','1: (c) Isolation','1: (d) Consistency'] },

{ id:'t3-order', title:'Add a sales order in a transaction', type:'write', marks:6, level:'medium', minutes:9, lang:'mysql',
  prompt:`Write the transaction that adds a new order for customer 145 dated 2005-05-31 (requiredDate 2005-06-10, status 'In Process') with two lines in <code>orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)</code>: ('S18_1749', 30, 136.00, 1) and ('S18_2248', 50, 55.09, 2). The order number is MAX(orderNumber)+1. Take care of the race on MAX()+1 and use the non-deprecated way to store the value in a variable.`,
  answer:`START TRANSACTION;
SELECT MAX(orderNumber) + 1 INTO @orderNumber FROM orders FOR UPDATE;
INSERT INTO orders(orderNumber, orderDate, requiredDate, status, customerNumber)
VALUES (@orderNumber, '2005-05-31', '2005-06-10', 'In Process', 145);
INSERT INTO orderdetails(orderNumber, productCode, quantityOrdered, priceEach, orderLineNumber)
VALUES (@orderNumber, 'S18_1749', 30, 136.00, 1),
       (@orderNumber, 'S18_2248', 50, 55.09, 2);
COMMIT;`,
  explain:`<p>Three fixes of the original slide: (1) MAX()+1 is a race (two sessions get the same number): lock the read with FOR UPDATE, or better use AUTO_INCREMENT; (2) <code>SELECT @v := expr</code> is deprecated since 8.0.13, use <code>SELECT expr INTO @v</code>; (3) priceEach is DECIMAL: no quotes around numbers.</p>`,
  rubric:['1: START TRANSACTION ... COMMIT','2: SELECT ... INTO @var with FOR UPDATE','1: insert into orders','1: both lines inserted with the variable','1: numbers unquoted'],
  pitfalls:['Using SELECT @orderNumber := MAX(...) (deprecated) with no lock.'] },

{ id:'t4-savepoint', title:'Trace with SAVEPOINT', type:'trace', marks:5, level:'medium', minutes:7, lang:'text',
  prompt:`Table <code>acct(id INT PRIMARY KEY, bal INT)</code> contains (1, 100) and (2, 100). Session A runs:
<pre>
START TRANSACTION;
UPDATE acct SET bal = bal - 30 WHERE id = 1;    -- s1
SAVEPOINT sp1;
UPDATE acct SET bal = bal + 30 WHERE id = 3;    -- s2: id 3 does not exist
UPDATE acct SET bal = bal + 30 WHERE id = 2;    -- s3
ROLLBACK TO SAVEPOINT sp1;
UPDATE acct SET bal = bal + 10 WHERE id = 2;    -- s4
COMMIT;
</pre>
(a) What are the contents of acct after COMMIT? (b) Is the transaction still open after ROLLBACK TO SAVEPOINT? (c) What would the table be if the last statement before s4 were a plain ROLLBACK instead?`,
  answer:`(a) s1 is kept (before the savepoint): id 1 = 70.
    s2 changes no row (0 rows affected, no error).
    s3 (+30 on id 2) is undone by ROLLBACK TO sp1; s4 gives id 2 = 110.
    Final: (1, 70), (2, 110).
(b) Yes, the transaction stays open; only the work after the savepoint is undone.
(c) A plain ROLLBACK undoes everything: (1, 100), (2, 100) (and s4 would then run in autocommit mode: id 2 = 110, id 1 = 100).`,
  explain:`<p>An UPDATE matching no row is not an error. ROLLBACK TO SAVEPOINT keeps the savepoint itself and earlier work.</p>`,
  rubric:['1: id 1 = 70','2: id 2 = 110 (s3 undone, s4 applied)','1: transaction still open','1: plain ROLLBACK undoes all'] },

{ id:'t5-autocommit', title:'Autocommit', type:'trace', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`Table <code>acct(id, bal)</code> = (1, 100). Autocommit is ON (default). Session A runs:
<pre>
UPDATE acct SET bal = 150 WHERE id = 1;     -- (1)
ROLLBACK;                                   -- (2)
START TRANSACTION;
UPDATE acct SET bal = 200 WHERE id = 1;     -- (3)
ROLLBACK;                                   -- (4)
SET autocommit = 0;
UPDATE acct SET bal = 300 WHERE id = 1;     -- (5)
ROLLBACK;                                   -- (6)
</pre>
(a) What is bal after each ROLLBACK (2), (4), (6)? (b) Explain.`,
  answer:`(a) after (2): 150    after (4): 150    after (6): 150
(b) (1) runs in autocommit mode: it is its own transaction and is committed at once, so the ROLLBACK at (2) has nothing to undo.
    START TRANSACTION suspends autocommit until COMMIT/ROLLBACK, so (3) is undone by (4): bal stays 150.
    With autocommit = 0 a transaction starts implicitly; (5) is undone by (6): bal stays 150.`,
  explain:`<p>Common mistake: answering 100 after (2). With autocommit = 1 every statement is committed immediately.</p>`,
  rubric:['1: 150 after (2) with reason autocommit','1: 150 after (4)','1: 150 after (6)','1: START TRANSACTION / autocommit=0 explanation'] },

{ id:'t6-myisam', title:'InnoDB vs MyISAM', type:'short', marks:3, level:'easy', minutes:4, lang:'text',
  prompt:`A table was created with ENGINE = MyISAM. The session runs START TRANSACTION; DELETE FROM t; ROLLBACK; (a) What happens to the rows? (b) Is an error raised? (c) Give two differences between InnoDB and MyISAM.`,
  answer:`(a) The rows stay deleted: MyISAM has no transactions, the DELETE was effective at once.
(b) No error: ROLLBACK silently does nothing (silent failure).
(c) InnoDB: transactions, row-level locking, default engine since 5.5. MyISAM: no transactions, table-level locking (LOCK TABLES ... WRITE / UNLOCK TABLES).`,
  explain:`<p>Only InnoDB supports transactions in MySQL.</p>`,
  rubric:['1: rows are gone','1: no error','1: two differences'] },

{ id:'t7-anomalies', title:'Three read anomalies', type:'short', marks:5, level:'easy', minutes:6, lang:'text',
  prompt:`Define (a) dirty read, (b) non-repeatable read, (c) phantom read in one sentence, and (d) give an example sentence for (c) based on the orders table. (e) Which anomaly is about a changed value and which about new/vanishing rows?`,
  answer:`(a) Dirty read: reading data changed by another transaction that has not committed (and may roll back).
(b) Non-repeatable read: reading the same row twice in one transaction and getting different values because another transaction committed a change in between.
(c) Phantom read: running the same query twice and getting different rows (new or vanished) because another transaction inserted/deleted rows matching the condition.
(d) T1: SELECT COUNT(*) FROM orders WHERE customerNumber = 145 -> 3; T2 inserts an order for customer 145 and commits; T1 repeats the COUNT -> 4.
(e) Non-repeatable read = changed value of an existing row; phantom = rows appear or vanish in a range.`,
  explain:`<p>The original slide said a phantom was a changed value: this is the wrong way round.</p>`,
  rubric:['1: dirty read','1: non-repeatable','1: phantom','1: correct example','1: value vs rows distinction'] },

{ id:'t8-matrix', title:'Isolation level table', type:'complete', marks:6, level:'easy', minutes:6, lang:'text',
  prompt:`Fill in the table with Yes (anomaly possible) / No for the SQL standard, and add the MySQL InnoDB remark.
<pre>
Level              Dirty   Non-repeatable   Phantom
READ UNCOMMITTED   ?       ?                ?
READ COMMITTED     ?       ?                ?
REPEATABLE READ    ?       ?                ?
SERIALIZABLE       ?       ?                ?
</pre>
(b) Which level is the MySQL default? (c) What is different for REPEATABLE READ in InnoDB?`,
  answer:`READ UNCOMMITTED   Yes  Yes  Yes
READ COMMITTED     No   Yes  Yes
REPEATABLE READ    No   No   Yes (standard)
SERIALIZABLE       No   No   No
(b) REPEATABLE READ.
(c) In InnoDB phantoms are (largely) prevented too: the MVCC snapshot gives stable reads, and gap/next-key locks protect locking reads.`,
  explain:`<p>Higher level: fewer anomalies, lower throughput.</p>`,
  rubric:['1: READ UNCOMMITTED row','1: READ COMMITTED row','1: REPEATABLE READ row','1: SERIALIZABLE row','1: default level','1: InnoDB phantom remark'] },

{ id:'t9-setlevel', title:'Setting the isolation level', type:'write', marks:3, level:'easy', minutes:3, lang:'mysql',
  prompt:`(a) Set the isolation level of the current session to READ COMMITTED. (b) Show the current global and session level. (c) Set it for the next transaction only.`,
  answer:`(a) SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
(b) SELECT @@global.transaction_isolation, @@session.transaction_isolation;
(c) SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;   -- applies to the next transaction only`,
  explain:`<p>The old variable tx_isolation was removed in MySQL 8.0.</p>`,
  rubric:['1: SET SESSION TRANSACTION ISOLATION LEVEL ...','1: transaction_isolation variables','1: SET TRANSACTION without SESSION'] },

{ id:'t10-dirty', title:'Two-session timeline: stock update', type:'trace', marks:8, level:'medium', minutes:10, lang:'text',
  prompt:`<code>products</code> row S18_1749 has quantityInStock = 100. B has already started a transaction at the level shown in the header. A runs in autocommit unless stated.
<pre>
t1  A: START TRANSACTION;
t2  A: UPDATE products SET quantityInStock = 90 WHERE productCode='S18_1749';
t3  B: SELECT quantityInStock FROM products WHERE productCode='S18_1749';   -- R1
t4  A: ROLLBACK;
t5  B: SELECT quantityInStock FROM products WHERE productCode='S18_1749';   -- R2
</pre>
Give R1 and R2 for B at (a) READ UNCOMMITTED, (b) READ COMMITTED, (c) REPEATABLE READ, (d) SERIALIZABLE. (e) Name the anomaly shown in (a).`,
  answer:`(a) READ UNCOMMITTED: R1 = 90 (dirty read), R2 = 100.
(b) READ COMMITTED: R1 = 100, R2 = 100.
(c) REPEATABLE READ: R1 = 100, R2 = 100.
(d) SERIALIZABLE: B's plain SELECT is turned into a locking read (shared lock) and blocks at t3 until A ends; after t4 R1 = 100 (and R2 = 100).
(e) Dirty read: B saw 90, a value that never existed (A rolled it back).`,
  explain:`<p>Only READ UNCOMMITTED reads uncommitted changes. In SERIALIZABLE, InnoDB converts plain SELECTs into SELECT ... LOCK IN SHARE MODE when autocommit is off, so B waits for A's exclusive row lock (or times out after innodb_lock_wait_timeout = 50 s).</p>`,
  rubric:['2: (a) 90 then 100','2: (b) 100, 100','2: (c) 100, 100','1: (d) blocks, then 100','1: (e) dirty read'] },

{ id:'t11-nonrep', title:'Two-session timeline: non-repeatable read', type:'trace', marks:8, level:'medium', minutes:10, lang:'text',
  prompt:`<code>products</code>: S18_1749 has quantityInStock = 100. B opens a transaction; A commits in between.
<pre>
t1  B: START TRANSACTION;
t2  B: SELECT quantityInStock FROM products WHERE productCode='S18_1749';  -- R1
t3  A: UPDATE products SET quantityInStock = 50 WHERE productCode='S18_1749';  (autocommit)
t4  B: SELECT quantityInStock FROM products WHERE productCode='S18_1749';  -- R2
t5  B: SELECT quantityInStock FROM products WHERE productCode='S18_1749' FOR UPDATE; -- R3
t6  B: COMMIT;
</pre>
Give R1, R2, R3 at (a) READ COMMITTED and (b) REPEATABLE READ. (c) Which anomaly occurs in (a)? (d) Why does R3 differ from R2 in (b)?`,
  answer:`(a) READ COMMITTED: R1 = 100, R2 = 50, R3 = 50.
(b) REPEATABLE READ: R1 = 100, R2 = 100, R3 = 50.
(c) Non-repeatable read (same row, same query, different value).
(d) R2 is a consistent (snapshot) read: it uses the snapshot made at the first read (t2). FOR UPDATE is a locking read: it always reads the latest committed version, so it sees 50.`,
  explain:`<p>READ COMMITTED takes a fresh snapshot for each statement; REPEATABLE READ takes one snapshot at the first consistent read of the transaction.</p>`,
  rubric:['2: (a) 100, 50, 50','2: (b) 100, 100, 50','1: non-repeatable read','3: snapshot vs locking read explanation'] },

{ id:'t12-phantom', title:'Two-session timeline: phantom', type:'trace', marks:8, level:'hard', minutes:10, lang:'text',
  prompt:`Customer 145 has 3 orders. B runs at the level given in the header.
<pre>
t1  B: START TRANSACTION;
t2  B: SELECT COUNT(*) FROM orders WHERE customerNumber = 145;               -- R1
t3  A: INSERT INTO orders(orderNumber,orderDate,requiredDate,status,customerNumber)
       VALUES (20002,'2005-05-31','2005-06-10','In Process',145);  COMMIT;
t4  B: SELECT COUNT(*) FROM orders WHERE customerNumber = 145;               -- R2
t5  B: SELECT COUNT(*) FROM orders WHERE customerNumber = 145 FOR UPDATE;    -- R3
t6  B: COMMIT;
</pre>
Give R1, R2, R3 for (a) READ COMMITTED, (b) REPEATABLE READ (InnoDB), (c) SERIALIZABLE. (d) Variant: if B had run the FOR UPDATE query already at t2 (instead of the plain COUNT) at REPEATABLE READ, what happens to A's INSERT at t3?`,
  answer:`(a) READ COMMITTED: R1 = 3, R2 = 4, R3 = 4  (phantom).
(b) REPEATABLE READ: R1 = 3, R2 = 3 (snapshot), R3 = 4 (locking read sees latest committed rows).
(c) SERIALIZABLE: R1 = 3 (shared lock on the range at t2); A's INSERT at t3 blocks until B commits, so R2 = 3, R3 = 3; the insert happens after t6.
(d) The FOR UPDATE takes next-key (gap) locks on the customerNumber index range around 145, so A's INSERT for customer 145 waits until B commits (or times out): no phantom.`,
  explain:`<p>This matches the lecture's note: the standard allows phantoms at REPEATABLE READ, but InnoDB prevents them for consistent reads (snapshot) and for locking reads (gap locks). Mixing a snapshot read with a locking read in the same transaction can still show the new row (R3).</p>`,
  rubric:['2: (a) 3, 4, 4','2: (b) 3, 3, 4','2: (c) 3, 3, 3 with insert blocking','2: (d) gap lock blocks the insert'] },

{ id:'t13-lost', title:'Lost update', type:'trace', marks:6, level:'medium', minutes:8, lang:'text',
  prompt:`<code>acct(id, bal)</code> = (1, 100). Two sessions each add 10 with read-modify-write in the application, at READ COMMITTED.
<pre>
t1  A: START TRANSACTION;  A: SELECT bal FROM acct WHERE id=1;      -- A reads 100
t2  B: START TRANSACTION;  B: SELECT bal FROM acct WHERE id=1;      -- B reads 100
t3  A: UPDATE acct SET bal = 110 WHERE id=1;  COMMIT;
t4  B: UPDATE acct SET bal = 110 WHERE id=1;  COMMIT;
</pre>
(a) What is the final balance and what should it be? Name the anomaly. (b) Give two fixes (write the SQL).`,
  answer:`(a) Final bal = 110; correct result = 120. A's update is lost (lost update).
(b) Fix 1 - atomic update, no read in the application:
    UPDATE acct SET bal = bal + 10 WHERE id = 1;
    Fix 2 - lock the read:
    START TRANSACTION;
    SELECT bal FROM acct WHERE id = 1 FOR UPDATE;   -- B now waits for A
    UPDATE acct SET bal = bal + 10 WHERE id = 1;
    COMMIT;`,
  explain:`<p>Other accepted fixes: optimistic locking with a version column (UPDATE ... WHERE id=1 AND version=?), or SERIALIZABLE (which would cause a deadlock/retry here).</p>`,
  rubric:['1: 110 instead of 120','1: lost update','2: atomic update fix','2: FOR UPDATE fix'],
  pitfalls:['Calling this a dirty read: nothing uncommitted was read.'] },

{ id:'t14-locks', title:'Shared and exclusive locks', type:'short', marks:5, level:'medium', minutes:6, lang:'mysql',
  prompt:`(a) Write the two locking reads: one taking a shared (S) lock, one an exclusive (X) lock, on customer 103. (b) Complete the compatibility matrix (Yes = the second request is granted).
<pre>
Held \\ requested     S      X
S                    ?      ?
X                    ?      ?
</pre>
(c) Does a plain SELECT (consistent read at REPEATABLE READ) wait for an X lock?`,
  answer:`(a) SELECT * FROM customers WHERE customerNumber = 103 LOCK IN SHARE MODE;   (or FOR SHARE in 8.0)
    SELECT * FROM customers WHERE customerNumber = 103 FOR UPDATE;
(b) S held: S Yes, X No.   X held: S No, X No.
(c) No: a consistent read uses the MVCC snapshot and takes no lock, so it is not blocked.`,
  explain:`<p>Readers do not block writers and writers do not block readers in InnoDB, unless a locking read is used.</p>`,
  rubric:['1: shared lock query','1: exclusive lock query','2: matrix (only S-S compatible)','1: plain SELECT not blocked'] },

{ id:'t15-lock-timeline', title:'Lock wait trace', type:'trace', marks:5, level:'medium', minutes:7, lang:'text',
  prompt:`REPEATABLE READ, autocommit off in both sessions, products S18_1749 stock 100.
<pre>
t1  A: UPDATE products SET quantityInStock = 90 WHERE productCode='S18_1749';
t2  B: SELECT quantityInStock FROM products WHERE productCode='S18_1749';          -- R1
t3  B: SELECT quantityInStock FROM products WHERE productCode='S18_1749' FOR UPDATE; -- R2
t4  A: COMMIT;
</pre>
(a) What does R1 return, and does B wait? (b) What happens at t3 and what does R2 return? (c) What happens if A never commits?`,
  answer:`(a) R1 = 100, no wait (consistent read from the snapshot, no lock).
(b) B blocks at t3: A holds an exclusive lock on the row. After A's COMMIT at t4 B continues and R2 = 90 (a locking read sees the latest committed value).
(c) B waits until innodb_lock_wait_timeout (default 50 s), then gets error 1205 (lock wait timeout exceeded); the statement is rolled back (not the whole transaction by default).`,
  explain:`<p>Note error 1205 (timeout) is different from error 1213 (deadlock).</p>`,
  rubric:['1: R1 = 100 no wait','2: blocks, R2 = 90','2: timeout 50 s, error 1205'] },

{ id:'t16-deadlock', title:'Trace and fix a deadlock', type:'debug', marks:8, level:'hard', minutes:10, lang:'mysql',
  prompt:`Two sessions run (autocommit off):
<pre>
t1  A: START TRANSACTION;   B: START TRANSACTION;
t2  A: UPDATE products SET quantityInStock = quantityInStock - 1 WHERE productCode='S18_1749';
t3  B: UPDATE products SET quantityInStock = quantityInStock - 1 WHERE productCode='S18_2248';
t4  A: UPDATE products SET quantityInStock = quantityInStock - 1 WHERE productCode='S18_2248';
t5  B: UPDATE products SET quantityInStock = quantityInStock - 1 WHERE productCode='S18_1749';
</pre>
(a) Draw (in words) the wait-for graph and say at which step the deadlock appears. (b) What does InnoDB do, which error is returned, and what must the application do? (c) Give two statements/ways to inspect the deadlock. (d) Fix the code so the deadlock cannot occur.`,
  answer:`(a) t4: A waits for B (B holds the lock on S18_2248). t5: B waits for A (A holds S18_1749). A -> B -> A is a cycle; the deadlock is detected at t5 (when the cycle closes).
(b) InnoDB detects the cycle immediately and rolls back one transaction (the one with the fewer changes, the "smaller"); that session gets error 1213 ER_LOCK_DEADLOCK. The other session continues. The application must retry the whole transaction.
(c) SHOW ENGINE INNODB STATUS; (section LATEST DETECTED DEADLOCK)  and  SELECT * FROM performance_schema.data_locks / data_lock_waits;
(d) Always lock rows in the same order in every transaction, e.g. both sessions update 'S18_1749' first and then 'S18_2248'
    (or lock both at once: SELECT ... WHERE productCode IN ('S18_1749','S18_2248') ORDER BY productCode FOR UPDATE;), keep transactions short, and retry on 1213.`,
  explain:`<p>Deadlock needs: mutual exclusion, hold and wait, no preemption and a circular wait; consistent ordering removes the circular wait. A lock-wait timeout (1205) is different: no cycle, just a long wait.</p>`,
  rubric:['2: wait-for cycle A to B to A','2: InnoDB rolls back one, error 1213, retry','2: inspection (INNODB STATUS / data_lock_waits)','2: same lock order fix'],
  pitfalls:['Answering that the fix is a higher isolation level: it makes deadlocks more likely, not less.'] },

{ id:'t17-mvcc', title:'MVCC reasoning', type:'short', marks:5, level:'hard', minutes:7, lang:'text',
  prompt:`(a) What is MVCC and what does InnoDB keep to implement it? (b) Why do readers not block writers? (c) At which isolation levels is the snapshot taken once per transaction and at which once per statement? (d) Why can a long-running REPEATABLE READ transaction hurt performance?`,
  answer:`(a) Multi-Version Concurrency Control: each transaction reads a snapshot of the data; InnoDB keeps several versions of a row (old versions are kept in the undo log) and each row version carries the transaction id that wrote it.
(b) A consistent read reads the old version from the snapshot and takes no lock, so it does not wait for a writer's lock, and writers do not wait for it.
(c) REPEATABLE READ: one snapshot, at the first consistent read of the transaction. READ COMMITTED: a new snapshot for each statement.
(d) The old row versions needed by its snapshot cannot be purged from the undo log, which grows (history list length), slowing queries and using disk.`,
  explain:`<p>READ UNCOMMITTED does not use snapshots at all; SERIALIZABLE turns reads into locking reads.</p>`,
  rubric:['1: snapshot, several versions / undo log','1: no locks for consistent reads','2: RR once, RC per statement','1: purge blocked'] },

{ id:'t18-wal', title:'Write-ahead log and recovery', type:'short', marks:6, level:'hard', minutes:8, lang:'text',
  prompt:`(a) State the write-ahead logging rule. (b) Why is writing the log sequentially at commit cheaper than writing the changed data pages? (c) After a crash, three transactions are found in the log: T1 committed and its pages were flushed, T2 committed but its pages were not flushed, T3 was running (no commit record). What does recovery do for each (redo / undo / nothing)? (d) Which log of InnoDB is used for redo and which for undo/rollback?`,
  answer:`(a) A log record describing a change must reach stable storage before the changed data page does, and all log records of a transaction must be on disk before its COMMIT is acknowledged.
(b) The log is appended sequentially (fast, one I/O), whereas data pages are scattered random writes and may be flushed later (lazily).
(c) T1: nothing (already on disk). T2: redo (re-apply its changes from the log) - durability. T3: undo (roll back its changes) - atomicity.
(d) Redo log (ib_logfile / redo log files) for redo; undo log (undo tablespaces) for rollback and MVCC.`,
  explain:`<p>This is why a committed transaction survives a crash even though the data pages were not yet written ("force log at commit, no-force of pages").</p>`,
  rubric:['1: log before data page and before commit ack','1: sequential vs random I/O','1: T1 nothing','1: T2 redo','1: T3 undo','1: redo log / undo log'] },

{ id:'t19-2pc', title:'Two-phase commit', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`(a) Describe the two phases of the two-phase commit protocol. (b) What happens if one participant votes NO? (c) Why is the coordinator a weak point?`,
  answer:`(a) Phase 1 (prepare / voting): the coordinator sends PREPARE; every participant makes its changes durable and answers YES (vote commit) or NO. Phase 2 (decision): if all voted YES the coordinator sends COMMIT, otherwise ABORT.
(b) One NO vote: everybody aborts (rolls back).
(c) If the coordinator fails after participants voted YES, they are blocked holding locks until it recovers (blocking protocol).`,
  explain:`<p>2PC gives atomicity across several databases.</p>`,
  rubric:['1: prepare and vote','1: commit decision on unanimous yes','1: one NO aborts all','1: blocking on coordinator failure'] },

{ id:'t20-demo-prac14', title:'Practical Work 14 predictions', type:'trace', marks:6, level:'medium', minutes:8, lang:'text',
  prompt:`Sessions A and B on classicmodels (REPEATABLE READ). Order 20001 does not exist yet.
<pre>
A: START TRANSACTION;
A: INSERT INTO orders(orderNumber,orderDate,requiredDate,status,customerNumber)
   VALUES (20001,'2005-05-31','2005-06-10','In Process',145);
B: SELECT * FROM orders WHERE orderNumber = 20001;             -- (1)
A: SAVEPOINT after_header;
A: INSERT INTO orderdetails(orderNumber,productCode,quantityOrdered,priceEach,orderLineNumber)
   VALUES (20001,'S18_1749',30,136.00,1),(20001,'S18_2248',50,55.09,2);
A: ROLLBACK TO SAVEPOINT after_header;
A: COMMIT;
B: SELECT * FROM orders WHERE orderNumber = 20001;             -- (2)
B: SELECT * FROM orderdetails WHERE orderNumber = 20001;       -- (3)
A: START TRANSACTION;  A: DELETE FROM orders WHERE orderNumber = 20001;  A: ROLLBACK;
B: SELECT * FROM orders WHERE orderNumber = 20001;             -- (4)
</pre>
Give the result of (1)-(4) (B is not inside a transaction: autocommit).`,
  answer:`(1) empty set: A has not committed.
(2) 1 row (order 20001): A committed the header.
(3) empty set: the two lines were rolled back to the savepoint before COMMIT.
(4) 1 row: the DELETE was rolled back, the order still exists.
(Note: the order with no lines is the kind of partial state a savepoint can create; here it is intended.)`,
  explain:`<p>If B had run START TRANSACTION before, its snapshot at REPEATABLE READ would have kept returning an empty set for (2) after A's commit.</p>`,
  rubric:['1: (1) empty','2: (2) the order row','2: (3) empty, savepoint rollback','1: (4) row still there'] },

{ id:'t21-repl-basics', title:'Replication basics', type:'short', marks:6, level:'easy', minutes:7, lang:'text',
  prompt:`(a) Name the three main reasons for replication. (b) Which server accepts writes and where may reads go? (c) Why is a replica not a backup? (d) What are the new names of master / slave since MySQL 8.0.22?`,
  answer:`(a) Availability (a replica can take over), backups taken on a replica without disturbing the source, load balancing (spread read queries over replicas).
(b) Writes go to the source (primary); reads go to the source or to any replica.
(c) A DROP TABLE or a wrong DELETE replicates too, so the replica loses the data as well; and a replica may lag (stale data).
(d) source and replica.`,
  explain:`<p>Replication copies changes; a backup keeps a point in time.</p>`,
  rubric:['3: three reasons','1: writes to source, reads anywhere','1: DROP TABLE replicates','1: source / replica'] },

{ id:'t22-binlog-flow', title:'Asynchronous replication flow', type:'explain', marks:6, level:'medium', minutes:8, lang:'text',
  prompt:`Describe step by step how a committed INSERT on the source reaches a replica in MySQL asynchronous replication. Name the thread/file at each step. Then: (b) at which point is the client told "done"? (c) What data can be lost if the source crashes at that point?`,
  answer:`1. The source executes the statement and writes the change to its binary log (binlog), then commits.
2. The source's dump thread reads the binlog and sends events to the replica.
3. The replica's I/O thread receives them and appends them to the relay log.
4. The replica's SQL thread (applier) reads the relay log and applies the changes to the replica tables.
(b) The client is told "done" after the source commit, before any replica has the event.
(c) If the source dies now, a transaction not yet received by any replica is lost on promotion of a replica.`,
  explain:`<p>Replication is one-way and asynchronous: the source never waits for replicas.</p>`,
  rubric:['1: binlog on source','1: dump thread','1: I/O thread and relay log','1: SQL thread applies','1: client told after source commit','1: possible loss'] },

{ id:'t23-binlog-format', title:'Binary log formats', type:'short', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`(a) Name the three binlog formats and what each stores. (b) Which is the default since MySQL 5.7.7? (c) Give two examples of statements that are unsafe with STATEMENT format and why. (d) Give the statement to read the events of a binlog file.`,
  answer:`(a) STATEMENT: the SQL text. ROW: how each row changed (before/after image). MIXED: statements, switching to row when a statement is unsafe.
(b) ROW.
(c) UUID(), RAND(), SYSDATE(), LIMIT without ORDER BY: the replica may produce a different result than the source (non-deterministic).
(d) SHOW BINLOG EVENTS IN 'mysql-bin.000006' FROM 183;`,
  explain:`<p>The original slide said statement-based was the default: wrong for modern MySQL.</p>`,
  rubric:['1: three formats and content','1: ROW default','2: two unsafe examples with reason','1: SHOW BINLOG EVENTS'] },

{ id:'t24-config', title:'Configure and monitor a replica', type:'write', marks:6, level:'medium', minutes:8, lang:'mysql',
  prompt:`(a) Write the current (GTID-based) statement that points a replica to the source at 192.168.0.100 with user repl (password 'pwd'). (b) Start replication. (c) Show its status. (d) Which three fields tell whether it is healthy and what values do you expect? (e) Name the deprecated old forms of (a), (b), (c).`,
  answer:`(a) CHANGE REPLICATION SOURCE TO
      SOURCE_HOST='192.168.0.100', SOURCE_USER='repl', SOURCE_PASSWORD='pwd',
      SOURCE_AUTO_POSITION=1;
(b) START REPLICA;
(c) SHOW REPLICA STATUS\\G
(d) Replica_IO_Running = Yes (fetching events), Replica_SQL_Running = Yes (applying), Seconds_Behind_Source = 0 (lag; NULL = stopped).
(e) CHANGE MASTER TO ... MASTER_HOST ... MASTER_LOG_FILE, MASTER_LOG_POS; START SLAVE; SHOW SLAVE STATUS.`,
  explain:`<p>SOURCE_AUTO_POSITION=1 lets GTIDs find the position; no file/position needed.</p>`,
  rubric:['2: CHANGE REPLICATION SOURCE TO with host/user/password/auto position','1: START REPLICA','1: SHOW REPLICA STATUS','1: three fields and values','1: old syntax'] },

{ id:'t25-lag-rw', title:'Replication lag and read/write splitting', type:'design', marks:8, level:'hard', minutes:10, lang:'text',
  prompt:`A web shop sends all writes to the source and all reads to two replicas through a router. A user places an order and is immediately redirected to the "My orders" page, which does not show the new order. (a) Explain why. (b) Which status field measures it? (c) Propose two fixes. (d) Which kinds of queries must always go to the source? (e) Why can lag grow even when the network is fast?`,
  answer:`(a) Asynchronous replication: the commit returned before the replica applied the event, and the page was read from a lagging replica (stale read).
(b) Seconds_Behind_Source in SHOW REPLICA STATUS.
(c) 1. Read-your-writes: route a session's reads to the source for a short time after it wrote (or until the replica caught up, e.g. via GTID wait: WAIT_FOR_EXECUTED_GTID_SET).
    2. Use semi-synchronous replication or Group Replication so that at least one replica has the event (reduces loss; apply lag still possible), or read that page from the source.
(d) Reads that must be current: stock check before an order, balance before payment, any read inside a read-write transaction; all writes.
(e) The SQL (applier) thread is single-threaded by default or the replica is busy (big transaction, slow disk), so applying is slower than the source's parallel writes.`,
  explain:`<p>Replicas are for scaling reads and availability, not for strongly consistent reads.</p>`,
  rubric:['1: async + stale replica','1: Seconds_Behind_Source','2: two fixes','2: queries needing the source','2: reason for lag'] },

{ id:'t26-semisync', title:'Async vs semi-sync vs group replication', type:'short', marks:6, level:'hard', minutes:8, lang:'text',
  prompt:`Compare asynchronous, semi-synchronous and Group Replication: (a) when does the client get its answer, (b) what can be lost if the source crashes, (c) which of them works with a majority/consensus, (d) is Group Replication multi-master by default?`,
  answer:`Asynchronous: the answer comes after the source commit, no replica involved; the last transactions may be lost.
Semi-synchronous: the source waits for an ACK from at least one replica (relay log written) before the session gets its answer; at least one replica has the transaction, so loss is avoided (but not applied yet).
Group Replication: members agree on the order of transactions (Paxos-based consensus, certification); a transaction commits when a majority certifies it; no loss while a majority survives.
(d) No: it starts in single-primary mode (one writer, automatic failover); multi-primary is opt-in.`,
  explain:`<p>Other multi-master solutions: Percona XtraDB Cluster and Galera Cluster (synchronous, certification-based).</p>`,
  rubric:['2: async','2: semi-sync (ACK, one replica)','1: group replication, majority/consensus','1: single-primary default'] },

{ id:'t27-isolation-choice', title:'Choosing an isolation level', type:'design', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`Choose the isolation level you would use and justify in one sentence: (a) a dashboard with approximate counts, (b) short OLTP updates of customer data, (c) a month-end report that runs several queries that must agree, (d) a transfer of money / the stock level for the last item.`,
  answer:`(a) READ UNCOMMITTED: approximate numbers, maximum throughput.
(b) READ COMMITTED: short transactions, no dirty reads, fewer locks.
(c) REPEATABLE READ (MySQL default): one stable snapshot for all queries.
(d) SERIALIZABLE (or REPEATABLE READ with FOR UPDATE): no anomaly can be tolerated.`,
  explain:`<p>Higher level: fewer anomalies, lower throughput.</p>`,
  rubric:['1: (a)','1: (b)','1: (c)','1: (d)'] },

{ id:'t28-convert', title:'Transfer with error handling', type:'complete', marks:5, level:'medium', minutes:7, lang:'mysql',
  prompt:`Complete the stored procedure so that a transfer of p_amount from account p_from to p_to either completes or leaves nothing (use the handler to roll back on any SQL error).
<pre>
CREATE PROCEDURE transfer(IN p_from INT, IN p_to INT, IN p_amount INT)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ____1____;
  END;
  ____2____;
  UPDATE acct SET bal = bal - p_amount WHERE id = p_from;
  UPDATE acct SET bal = bal + p_amount WHERE id = p_to;
  ____3____;
END
</pre>
(b) Which error code should the caller retry on?`,
  answer:`1 = ROLLBACK
2 = START TRANSACTION
3 = COMMIT
(b) 1213 (ER_LOCK_DEADLOCK): retry the whole call.`,
  explain:`<p>With an EXIT HANDLER the procedure ends after the rollback; the error is not re-raised unless RESIGNAL is used. A CHECK (bal >= 0) constraint on acct makes an overdraft an SQLEXCEPTION too.</p>`,
  rubric:['1: ROLLBACK in handler','1: START TRANSACTION','1: COMMIT','2: retry on deadlock 1213'] }
]});
