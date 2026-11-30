window.LESSONS.push({
  id: 'adb-intro',
  num: '0',
  deck: '0',
  slideCount: 22,
  title: 'Why Advanced Databases?',
  emoji: '🗺️',
  color: 'sky',
  minutes: 25,
  summary: 'A friendly map of the whole course: why every app needs a database, which real-life problems appear next, and how the 7 lectures and 4 labs fit together.',
  objectives: [
    'After this lesson you can name the four promises of a database: store, find, share, protect.',
    'After this lesson you can match real-life database problems (slow query, double sale, crash, injection) to the lecture that solves them.',
    'After this lesson you can describe the course map and the two sample databases (classicmodels and sakila).',
    'After this lesson you can run your first queries, a join, a transaction and an index in the live SQL lab.',
    'After this lesson you can explain what this course adds to your first database course.'
  ],

  sections: [
    { title: 'Every app is a database app', emoji: '🛒', slides: [6, 7],
      body: `<p>Open any app on your phone: a shop, a ride-hailing app, a bank, the university portal. Behind the pretty screen there is always the same chain: you <b>click</b>, the <span class="term">server</span> runs its logic, the server sends an <span class="term">SQL query</span> to the <span class="term">database</span>, and the database returns <b>rows</b> that become the page you see.</p>
<div class="eli5"><b>🧸 ELI5:</b> a database is like the giant, super-organised notebook of a restaurant. The waiter (the app) never remembers the menu or the orders; he writes and reads everything in the notebook.</div>
<p>The lecturer's examples: online shopping (products, carts, orders), ride hailing (drivers, trips, payments), banking (accounts, transfers), the USTH portal (students, courses, grades).</p>
<p>A <span class="term">DBMS</span> (database management system) gives you <b>four promises</b>:</p>
<table class="tbl"><tr><th>Promise</th><th>Meaning</th></tr>
<tr><td>Store</td><td>data survives crashes (and power cuts)</td></tr>
<tr><td>Find</td><td>the right rows, fast</td></tr>
<tr><td>Share</td><td>many users at the same time</td></tr>
<tr><td>Protect</td><td>correct, consistent, secure</td></tr></table>
<div class="tip">💡 The course question: <i>how does a DBMS keep these four promises, and what must YOU do to help it?</i></div>` },

    { title: 'One order, many problems', emoji: '📦', slides: [8, 9],
      body: `<p>Follow one online order: <b>search products → place the order → pay → ship → monthly report</b>. Each step touches the database, and each step hits a <i>different</i> problem:</p>
<table class="tbl"><tr><th>Step</th><th>Problem area</th><th>Lecture</th></tr>
<tr><td>Search products</td><td>Indexes (speed)</td><td>L03</td></tr>
<tr><td>Place order</td><td>Transactions</td><td>L04</td></tr>
<tr><td>Pay</td><td>Security</td><td>L05</td></tr>
<tr><td>Ship</td><td>Replication</td><td>L04</td></tr>
<tr><td>Monthly report</td><td>Warehouse, OLAP</td><td>L07</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> baking one cake needs an oven, a mixer, a fridge and a scale. A "basic" cook knows the recipe; an "advanced" cook knows how every tool behaves.</div>
<p>Also, <b>data is not only tables any more</b>: there is more of it (more users, devices, events) and it has other shapes: JSON documents from web APIs, text to search, locations on a map, logs and streams of events. We also use data in two ways: <i>running</i> the business and <i>analysing</i> it.</p>
<div class="tip">💡 Key question of the course: <b>Which tool, for which data, and how do you use it well?</b></div>` },

    { title: 'What you already know vs. real life', emoji: '🔧', slides: [11, 12],
      body: `<p>From your first database course you already have: entity-relationship modelling, the relational model (tables, keys, foreign keys), normalisation and basic SQL (<code>SELECT</code>, <code>JOIN</code>, <code>GROUP BY</code>). That is enough to <b>design a small database and query it on one machine for one user</b>.</p>
<p>Real systems break that comfortable world. The lecturer lists typical complaints and the lecture that fixes each:</p>
<table class="tbl"><tr><th>Complaint</th><th>Lecture</th></tr>
<tr><td>"The same query is typed in five places"</td><td>L02 views, procedures</td></tr>
<tr><td>"The query takes 30 seconds"</td><td>L03 indexing</td></tr>
<tr><td>"Two customers bought the last item"</td><td>L04 transactions</td></tr>
<tr><td>"The server died at 2 a.m."</td><td>L04 replication</td></tr>
<tr><td>"A user typed <code>' OR 1=1 --</code> in the login form"</td><td>L05 SQL injection</td></tr>
<tr><td>"Every record has different fields"</td><td>L05 JSON, L06 NoSQL</td></tr>
<tr><td>"Too much data for one machine"</td><td>L07 big data</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> riding a bike alone in the garden is easy. Riding in Hanoi traffic at rush hour needs new skills: brakes, rules, a helmet.</div>` },

    { title: 'The course map', emoji: '🧭', slides: [13, 14, 15],
      body: `<p>The seven lectures form <b>four groups</b>:</p>
<ul><li><b>Query and logic:</b> L01 SQL review (joins, CTEs, window functions); L02 views, stored procedures, triggers.</li>
<li><b>Fast and reliable:</b> L03 indexing and partitioning; L04 transactions and replication.</li>
<li><b>Beyond tables:</b> L05 complex data types and programming with databases (JSON, XML, JDBC, SQL injection); L06 NoSQL and MongoDB.</li>
<li><b>Scale and analytics:</b> L07 big data (HDFS, MapReduce, Spark, warehouses, OLAP, data mining).</li></ul>
<p>Four labs practise L01 to L05 on the same sample databases.</p>
<p><b>After the course you can:</b> write advanced SQL (CTEs, window functions); put logic in the database (views, procedures, triggers); make a slow query fast with the right index; keep data correct under concurrent users; keep a database running when a server fails; use the database safely from code; choose between SQL, JSON, NoSQL and a warehouse.</p>
<p><b>Who uses this?</b> Backend developers (SQL, transactions, injection), data engineers (pipelines, warehouses, Spark), database administrators (indexes, replication, backups), data analysts (SQL, window functions, OLAP).</p>
<div class="eli5"><b>🧸 ELI5:</b> think of the map as a video game: levels 1-2 teach your sword skills, levels 3-4 make you fast and tough, level 5-6 open new worlds, level 7 is the giant boss: huge data.</div>` },

    { title: 'Syllabus and labs', emoji: '📅', slides: [1, 2, 3, 4, 5],
      body: `<p>The course has <b>7 lectures (3 h each)</b> and <b>4 labs (3 h each)</b>.</p>
<table class="tbl"><tr><th>Class</th><th>Module</th><th>Topics</th></tr>
<tr><td>1</td><td>Relational databases and advanced queries</td><td>relational model, SQL review (joins, grouping), subqueries, CTEs, window functions</td></tr>
<tr><td>2</td><td>Views, stored procedures, functions, triggers</td><td>updatable views, procedures, cursors, error handlers, triggers</td></tr>
<tr><td>3</td><td>Indexing and partitioning</td><td>cost model, index internals, compound / clustered / functional / full-text indexes, partitioning</td></tr>
<tr><td>4</td><td>Transactions and replication</td><td>ACID, commit, rollback, savepoints, isolation levels, MVCC, deadlocks, async / semi-sync / group replication</td></tr>
<tr><td>5</td><td>Complex data types and programming</td><td>JSON, XML, object and spatial types, JDBC, SQL injection, transactions in code, ORM</td></tr>
<tr><td>6</td><td>NoSQL and MongoDB</td><td>key-value, column, graph, document stores, CAP, BASE, MongoDB CRUD, aggregation, sharding</td></tr>
<tr><td>7</td><td>Big data and data analysis</td><td>HDFS, MapReduce, Spark, streaming, warehouses, OLAP, data mining</td></tr></table>
<table class="tbl"><tr><th>Lab</th><th>Module</th><th>Tasks</th></tr>
<tr><td>1</td><td>Queries, views, triggers (L01-L02)</td><td>ranking and grouping queries on Sakila, text and full-text search, a view, a trigger and a procedure</td></tr>
<tr><td>2</td><td>Indexing and partitioning (L03)</td><td>reading execution plans, compound indexes, HASH and RANGE partitioning</td></tr>
<tr><td>3</td><td>MySQL replication (L04)</td><td>binary log, server ids, source-replica set-up, GTIDs</td></tr>
<tr><td>4</td><td>JSON and application programming (L05)</td><td>JSON columns/files, prepared statements, transactions, SQL injection shown and fixed</td></tr></table>
<p>The table of contents of this lecture: (1) Why databases matter, (2) From databases to advanced databases, (3) How this course works.</p>` },

    { title: 'How the course works and your tools', emoji: '🧰', slides: [16, 17, 18, 21],
      body: `<p><b>Format:</b> short slides and live demos; Practical Work in class on your laptop; 4 labs with longer exercises on the same databases (Lab 01 after L02, Lab 02 after L03, Lab 03 after L04, Lab 04 after L05). Bring a laptop with MySQL to every session.</p>
<p><b>Tools:</b> every session uses MySQL 8.0 or 8.4 with MySQL Workbench or the <code>mysql</code> client. Later you add MongoDB and <code>mongosh</code> (L06), Docker Desktop (Lab 03), Java or Node.js (L05, Lab 04).</p>
<div class="warn">⚠️ Windows: in Command Prompt, <code>mysql -u root -p &lt; file.sql</code> works; PowerShell does not accept <code>&lt;</code>.</div>
<p><b>How to do well:</b> type and run every query yourself; finish the Practical Work in class; before a lab, the lecture's SQL must run on your laptop. And ask <b>two questions of every query</b>:</p>
<ol><li>Is it fast enough?</li><li>What if two users run it at the same time?</li></ol>
<div class="eli5"><b>🧸 ELI5:</b> learning SQL by watching is like learning to swim by watching: you have to get in the water. Type every query!</div>
<p>Next lecture: L01, SQL review on classicmodels.</p>` },

    { title: 'Two sample databases and your setup', emoji: '🗄️', slides: [19, 20],
      body: `<p>Two sample databases are used all course long:</p>
<div class="cols"><div><b>classicmodels</b> (a retailer of scale-model cars): customers, orders, orderdetails, products, payments, employees, offices. Used in L01, L03-L07, Lab 04.</div>
<div><b>sakila</b> (a DVD rental shop): film, actor, category, inventory, rental, customer, payment, store, staff. Used in L02, Labs 01-02.</div></div>
<p><b>Practical Work 1 (20 min):</b> install MySQL 8 and MySQL Workbench, download <code>sakila-db.zip</code> and the classicmodels script, then load them (sakila schema first):</p>
<pre><code>mysql -u root -p &lt; sakila-schema.sql
mysql -u root -p &lt; sakila-data.sql
mysql -u root -p &lt; mysqlsampledatabase.sql</code></pre>
<p>Check: <code>SELECT COUNT(*) FROM sakila.film;</code> returns <b>1000</b>.</p>
<div class="tip">💡 In this app you do not need to install anything: the code lab runs a small classicmodels copy (SQLite) in your browser. Some MySQL features are emulated; each exercise says how.</div>` }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'Advanced Databases. Introduction: Why Advanced Databases? HUYNH Vinh Nam, ICTLab, USTH, Hanoi 2026-2027. Adapted from LE Hong Hai (UET-VNU). Lecture 00.',
      explain: 'The opening slide of the course. This lecture is the warm-up: no heavy SQL, just the big picture.' },
    { slides: [2], title: 'Course syllabus', says: 'Table of 7 classes (3h lectures): 1 Relational databases and advanced queries; 2 Views, stored procedures, functions and triggers; 3 Indexing and partitioning; 4 Transactions and replication; 5 Complex data types and programming; 6 NoSQL and MongoDB; 7 Big data and data analysis.',
      visual: 'A table with columns Class, Module, Time, Type (all Lecture, 3h) and Topic bullets for each of the seven modules.',
      explain: 'Seven weeks, seven themes. Each class is one module and adds one more skill: queries, logic in the database, speed, correctness, new data types, NoSQL, big data.' },
    { slides: [3], title: 'Labwork', says: 'Four labs of 3h: 1 Queries, views and triggers (L01-L02); 2 Indexing and partitioning (L03); 3 MySQL replication (L04); 4 JSON and application programming (L05).',
      visual: 'A table: Lab, Module, Practises, Time, Tasks, listing e.g. Sakila ranking queries, execution plans, binary log, GTIDs, prepared statements and SQL injection.',
      explain: 'Labs are the "gym sessions" that follow the theory. Each lab practises one or two lectures on the sample databases.' },
    { slides: [4, 5], title: 'Table of contents and section 1', says: 'Table of contents: 1 Why databases matter, 2 From databases to advanced databases, 3 How this course works. Section divider: Why Databases Matter.',
      explain: 'The agenda of this short lecture. We start with why databases matter at all.' },
    { slides: [6], title: 'Every application is a database application', says: 'Web / mobile app -- click --> Server (logic) -- SQL query --> Database; database returns rows --> page. Examples: online shopping (products, carts, orders), ride hailing (drivers, trips, payments), banking (accounts, transfers), USTH portal (students, courses, grades).',
      visual: 'A left-to-right flow: a box "Web / mobile app", an arrow labelled "click" to a box "Server (logic)", an arrow "SQL query" to a database cylinder, and a return arrow "rows / page" back to the app.',
      explain: 'The user never talks to the database directly. The server translates clicks into SQL, the database answers with rows, and the server turns them into a page. Every example app on the list is just tables of things: products, trips, accounts, grades.' },
    { slides: [7], title: 'What the database does for you', says: 'Store: data survives crashes. Find: the right rows, fast. Share: many users at the same time. Protect: correct, consistent, secure. This course: how a DBMS keeps these four promises, and what you must do.',
      visual: 'Four coloured boxes in a 2x2 grid: Store, Find, Share, Protect, each with a one-line description.',
      explain: 'Remember the four verbs: store, find, share, protect. Later lectures map onto them: indexes = find, transactions = share and protect, replication = store (survive), security = protect.' },
    { slides: [8], title: 'One order, many database problems', says: 'Search products, Place order, Pay, Ship, Monthly report. Each step works with the database and meets a different problem: Indexes (L03), Transactions (L04), Security (L05), Replication (L04), Warehouse/OLAP (L07).',
      visual: 'Five white boxes in a row connected by arrows (Search products, Place order, Pay, Ship, Monthly report). Under each, a dashed line to a red label: Indexes L03, Transactions L04, Security L05, Replication L04, Warehouse OLAP L07.',
      explain: 'One simple purchase already needs five different skills. Searching must be fast (index), placing the order must be all-or-nothing (transaction), paying must be safe (security), shipping must survive a server crash (replication), and the boss wants a monthly report (warehouse).' },
    { slides: [9], title: 'Data is not only tables any more', says: 'More data: more users, more devices, more events. Other shapes of data: JSON documents from web APIs, text to search, locations on a map, logs and streams of events. Other uses: running the business and analysing it. The question: which tool, for which data, and how do you use it well?',
      explain: 'Tables are great but not the only shape. JSON (L05), text search (L01, L03), spatial data (L05), event streams (L07). And "running the business" (OLTP) differs from "analysing it" (OLAP).' },
    { slides: [10, 11], title: 'From databases to advanced databases; what you already know', says: 'Section divider. From your first database course: ER modelling, relational model (tables, keys, foreign keys), normalisation, basic SQL (SELECT, JOIN, GROUP BY). Enough for designing a small database and querying it on one machine for one user.',
      explain: 'This is your starting point. The key limit is "one machine, one user": real systems have many users, many machines and lots of data.' },
    { slides: [12], title: 'What happens in a real system', says: 'Problem / Lecture: same query typed in five places (L02); query takes 30 seconds (L03); two customers bought the last item (L04); server died at 2 a.m. (L04 replication); a user typed \' OR 1=1 -- in the login form (L05 SQL injection); every record has different fields (L05 JSON, L06 NoSQL); too much data for one machine (L07).',
      visual: 'A two-column table: quoted real-life complaints on the left, the lecture that answers each on the right.',
      explain: 'Seven everyday disasters. The login example is a classic attack: the text <code>\' OR 1=1 --</code> turns a password check into "always true". We will see how to prevent it with prepared statements.' },
    { slides: [13], title: 'The course map', says: 'Query and logic: L01 SQL review; L02 views, procedures, triggers. Fast and reliable: L03 indexing, partitioning; L04 transactions, replication. Beyond tables: L05 complex data, DB programming; L06 NoSQL, MongoDB. Scale and analytics: L07 big data, data analysis. 4 labs practise L01-L05 on the same sample databases.',
      visual: 'Four coloured rounded groups (blue, pink, green, orange) each containing small boxes L01..L07.',
      explain: 'Four neighbourhoods on one map. Blue is writing smart queries, pink is making things fast and safe, green is data beyond tables, orange is huge data.' },
    { slides: [14], title: 'After this course you can', says: 'Write advanced SQL (CTEs, window functions); put logic in the database (views, procedures, triggers); make a slow query fast with the right index; keep data correct under concurrent users; keep a database running when a server fails; use the database safely from application code; choose between SQL, JSON, NoSQL and a warehouse.',
      explain: 'Seven learning outcomes: one for each lecture, roughly. Use this as a checklist at the end of the course.' },
    { slides: [15], title: 'Who uses these skills', says: 'Backend developer: SQL, transactions, injection. Data engineer: pipelines, warehouses, Spark. Database administrator: indexes, replication, backups. Data analyst: SQL, window functions, OLAP.',
      visual: 'Four labelled boxes, one per job role, each listing the skills used.',
      explain: 'Four careers that use the course. Knowing which one you prefer helps you decide which lectures to focus on.' },
    { slides: [16, 17], title: 'How this course works: format', says: '7 lectures of 3h with short slides and live demos. Practical Work in class on your laptop. 4 labs of 3h with longer exercises on the same databases: Lab 01 after L02, Lab 02 after L03, Lab 03 after L04, Lab 04 after L05. Bring a laptop with MySQL to every session.',
      explain: 'You learn by doing. Each lecture contains short "Practical Work" blocks (15-20 min) where you run queries yourself.' },
    { slides: [18], title: 'Tools', says: 'Every session: MySQL 8.0 or 8.4, MySQL Workbench or the mysql client. Later: MongoDB, mongosh (L06), Docker Desktop (Lab 03), Java or Node.js (L05, Lab 04). Windows: run mysql -u root -p < file.sql in Command Prompt: PowerShell does not accept <.',
      visual: 'Two lists: "Every session" and "Later", plus a Windows note box.',
      explain: 'MySQL is the main system. A very common pitfall on Windows: the redirect symbol <code>&lt;</code> is not supported by PowerShell.' },
    { slides: [19], title: 'Two sample databases', says: 'classicmodels: a retailer of scale-model cars (customers, orders, orderdetails, products, payments, employees, offices); used in L01, L03-L07, Lab 04. sakila: a DVD rental shop (film, actor, category, inventory, rental, customer, payment, store, staff); used in L02, Labs 01-02.',
      visual: 'Two side-by-side boxes, one per database, each listing its main tables and where it is used.',
      explain: 'classicmodels is the star of this app: you can query a mini copy in the code lab.' },
    { slides: [20], title: 'Practical Work 1: set up your environment', says: 'Install MySQL 8 and MySQL Workbench. Download sakila-db.zip and the classicmodels script. Load them, sakila schema first, with mysql -u root -p < file.sql. Check: SELECT COUNT(*) FROM sakila.film; returns 1000. 20 mins.',
      explain: 'Order matters: sakila-schema.sql creates tables, sakila-data.sql fills them. The check query counts rows: 1000 films means all is fine.',
      tip: 'Try the first code exercise below: it is the same COUNT(*) idea on classicmodels.' },
    { slides: [21], title: 'How to do well', says: 'Type and run every query yourself. Finish the Practical Work in class. Before a lab, the lecture SQL must run on your laptop. Ask two questions of every query: Is it fast enough? What if two users run it at the same time? Next lecture: L01 SQL review on classicmodels.',
      explain: 'These two questions are the heart of the whole course: speed (L03) and concurrency (L04).' },
    { slides: [22], title: 'Thank you', says: 'Thank you for listening!', explain: 'End of the introduction. Next: SQL review (L01).' }
  ],

  flashcards: [
    { front: 'The four promises of a DBMS', back: 'Store, Find, Share, Protect.' },
    { front: 'Store (promise)', back: 'Data survives crashes.' },
    { front: 'Find (promise)', back: 'Get the right rows, fast (indexes).' },
    { front: 'Share (promise)', back: 'Many users at the same time (transactions).' },
    { front: 'Protect (promise)', back: 'Data stays correct, consistent and secure.' },
    { front: 'Which lecture covers indexing?', back: 'L03 Indexing and partitioning.' },
    { front: 'Which lecture covers transactions and replication?', back: 'L04.' },
    { front: 'Which lecture covers SQL injection?', back: 'L05 (complex data types and programming with databases).' },
    { front: 'Which lecture covers MongoDB and CAP?', back: 'L06 NoSQL and MongoDB.' },
    { front: 'Which lecture covers MapReduce, Spark, OLAP?', back: 'L07 Big data and data analysis.' },
    { front: 'classicmodels', back: 'Sample DB of a scale-model car retailer: customers, orders, orderdetails, products, payments, employees, offices.' },
    { front: 'sakila', back: 'Sample DB of a DVD rental shop: film, actor, category, inventory, rental, customer, payment, store, staff.' },
    { front: 'The two questions to ask of every query', back: 'Is it fast enough? What if two users run it at the same time?' },
    { front: 'Why does PowerShell fail with mysql ... < file.sql?', back: 'PowerShell does not accept the < redirect; use Command Prompt.' }
  ],

  mcq: [
    { q: 'In the request chain of a typical app, what does the server send to the database?', options: ['HTML pages', 'An SQL query', 'Mouse clicks', 'JSON logs only'], answer: 1, why: 'Click goes to the server, the server sends an SQL query, the database returns rows.' },
    { q: 'Which is NOT one of the four promises of a DBMS?', options: ['Store', 'Find', 'Design the user interface', 'Protect'], answer: 2, why: 'The four are store, find, share, protect.' },
    { q: '"The query takes 30 seconds." Which lecture helps?', options: ['L02 views', 'L03 indexing', 'L06 NoSQL', 'L05 JDBC'], answer: 1, why: 'Making a slow query fast is the job of indexes (L03).' },
    { q: '"Two customers bought the last item." What do you need?', options: ['A bigger disk', 'Transactions and isolation', 'A JSON column', 'A full-text index'], answer: 1, why: 'Concurrency problems are solved with transactions and isolation (L04).' },
    { q: 'A user types \' OR 1=1 -- in a login form. This is called...', options: ['A deadlock', 'Replication lag', 'SQL injection', 'Normalisation'], answer: 2, why: 'Injecting SQL text into a query: L05, prevented by prepared statements.' },
    { q: 'Which lecture treats "every record has different fields"?', options: ['L01 and L02', 'L03 only', 'L05 JSON and L06 NoSQL', 'L04'], answer: 2, why: 'Flexible-schema data fits JSON and document stores.' },
    { q: 'The server died at 2 a.m. Which topic keeps the service running?', options: ['Replication', 'Window functions', 'Views', 'ORDER BY'], answer: 0, why: 'A replica can take over: replication in L04.' },
    { q: 'Which sample database is used for L01 and L03-L07?', options: ['sakila', 'classicmodels', 'northwind', 'employees'], answer: 1, why: 'classicmodels is used in L01, L03-L07 and Lab 04; sakila in L02 and Labs 01-02.' },
    { q: 'After the load of sakila, SELECT COUNT(*) FROM sakila.film; should return...', options: ['100', '500', '1000', '16044'], answer: 2, why: 'The lecture says 1000 films.' },
    { q: 'Which lab practises reading execution plans?', options: ['Lab 01', 'Lab 02', 'Lab 03', 'Lab 04'], answer: 1, why: 'Lab 02: indexing and partitioning (reading execution plans, compound indexes, HASH/RANGE partitioning).' },
    { q: 'In the one-order flow, which step is linked with "Warehouse, OLAP"?', options: ['Search products', 'Place order', 'Ship', 'Monthly report'], answer: 3, why: 'Reporting and analysis is the data-warehouse job (L07).' },
    { q: 'Why did the lecturer say "one machine, one user" about your first course?', options: ['It only taught NoSQL', 'It ignored SQL', 'It covered design and basic queries but not concurrency, scale or speed', 'It was only theory'], answer: 2, why: 'First course = ER, relational model, normalisation, basic SQL. Real systems add many users and machines.' },
    { q: 'Which of these runs in Windows Command Prompt but not PowerShell?', options: ['mysql -u root -p < file.sql', 'SELECT 1;', 'DESCRIBE t;', 'USE db;'], answer: 0, why: 'PowerShell does not accept the < redirection.' }
  ],

  quiz: [
    { type: 'tf', q: 'Every application is, in some way, a database application.', answer: true, why: 'Shops, banks, ride hailing and the portal all store and query data.' },
    { type: 'tf', q: 'SQL injection is solved by a bigger server.', answer: false, why: 'It is an application-level security problem: use prepared statements (L05).' },
    { type: 'tf', q: 'Data in modern systems comes only as tables.', answer: false, why: 'JSON documents, text, locations, logs and streams too.' },
    { type: 'fill', q: 'The four promises of a DBMS are store, find, share and ___.', answers: ['protect'], why: 'Protect = correct, consistent, secure.' },
    { type: 'fill', q: 'Indexes are covered in lecture L___ (digits only).', answers: ['03', '3'], why: 'L03 Indexing and partitioning.' },
    { type: 'fill', q: 'The sample database of a DVD rental shop is called ___.', answers: ['sakila'], why: 'sakila: film, actor, rental...' },
    { type: 'match', q: 'Match problem and lecture topic', pairs: [['Query takes 30 s', 'Indexing (L03)'], ['Last item sold twice', 'Transactions (L04)'], ['Server died', 'Replication (L04)'], ['Login hack with OR 1=1', 'SQL injection (L05)'], ['Too much data for one machine', 'Big data (L07)']] },
    { type: 'match', q: 'Match job role and skill', pairs: [['Backend developer', 'SQL, transactions, injection'], ['Data engineer', 'Pipelines, warehouses, Spark'], ['DBA', 'Indexes, replication, backups'], ['Data analyst', 'SQL, window functions, OLAP']] },
    { type: 'order', q: 'Put the steps of the online order in order', items: ['Search products', 'Place order', 'Pay', 'Ship', 'Monthly report'] },
    { type: 'order', q: 'Order the request chain', items: ['User clicks', 'Server runs logic', 'SQL query is sent', 'Database returns rows', 'Page is shown'] }
  ],

  code: [
    { id: 'count-customers', title: 'How many customers?', level: 'easy', kind: 'fill',
      prompt: `<p>Like the lecture check <code>SELECT COUNT(*) FROM sakila.film;</code> (should be 1000), count the rows of the <code>customers</code> table of our mini classicmodels.</p>`,
      starter: `-- fill the blank\nSELECT COUNT(*) FROM ___;`,
      solution: `SELECT COUNT(*) FROM customers;`,
      tests: `assert rows == [(13,)], 'Expected one row with 13 but got %r' % (rows,)`,
      hints: ['The table is called customers.', 'SELECT COUNT(*) FROM customers;'] },

    { id: 'france-customers', title: 'Customers in France', level: 'easy', kind: 'implement',
      prompt: `<p>Practical-work style: list <code>customerName</code> and <code>creditLimit</code> of customers in <b>France</b>, highest creditLimit first.</p>`,
      starter: `-- TODO: write the query\n`,
      solution: `SELECT customerName, creditLimit FROM customers WHERE country = 'France' ORDER BY creditLimit DESC;`,
      tests: `assert len(rows) == 3, 'There are 3 customers in France, got %d' % len(rows)
assert [r[1] for r in rows] == [71800, 21000, 0], 'Sort by creditLimit DESC: got %r' % [r[1] for r in rows]
assert rows[0][0] == 'Atelier graphique', 'Biggest credit is Atelier graphique'`,
      hints: ['WHERE country = \'France\'', 'ORDER BY creditLimit DESC'] },

    { id: 'first-join', title: 'Employees and their office city', level: 'easy', kind: 'fill',
      prompt: `<p>Data lives in several tables linked by keys. Join <code>employees</code> to <code>offices</code> on <code>officeCode</code> to show each employee's <code>lastName</code> and office <code>city</code>.</p>`,
      starter: `SELECT e.lastName, o.city\nFROM employees e\nJOIN offices o ON ___ = ___;`,
      solution: `SELECT e.lastName, o.city\nFROM employees e\nJOIN offices o ON e.officeCode = o.officeCode;`,
      tests: `assert len(rows) == 9, 'Expected 9 employees, got %d' % len(rows)
d = dict(rows)
assert d['Bondur'] == 'Paris' and d['Bott'] == 'Tokyo' and d['Murphy'] == 'San Francisco', 'Wrong cities: %r' % d`,
      hints: ['Both tables have a column officeCode.', 'ON e.officeCode = o.officeCode'] },

    { id: 'transaction-commit', title: 'Buy one item in a transaction', level: 'medium', kind: 'implement',
      prompt: `<p>Foreshadowing L04: a purchase must be <b>all-or-nothing</b>. Product <code>S15_1221</code> has 742 in stock. Inside a transaction (<code>BEGIN; ... COMMIT;</code>) decrease its <code>quantityInStock</code> by 1, then finish with a final <code>SELECT quantityInStock FROM products WHERE productCode='S15_1221';</code>.</p>`,
      starter: `BEGIN;\n-- TODO: UPDATE the stock\nCOMMIT;\nSELECT quantityInStock FROM products WHERE productCode = 'S15_1221';`,
      solution: `BEGIN;\nUPDATE products SET quantityInStock = quantityInStock - 1 WHERE productCode = 'S15_1221';\nCOMMIT;\nSELECT quantityInStock FROM products WHERE productCode = 'S15_1221';`,
      tests: `assert rows == [(741,)], 'Stock should be 741 after one sale, got %r' % (rows,)
assert 'COMMIT' in code.upper(), 'End the transaction with COMMIT'`,
      hints: ['UPDATE products SET quantityInStock = quantityInStock - 1 WHERE ...', 'Do not forget the WHERE, or every product loses one!'] },

    { id: 'transaction-rollback', title: 'Change your mind: ROLLBACK', level: 'medium', kind: 'fill',
      prompt: `<p>Something went wrong after the update, so the shop cancels the sale. Replace the blank so that the change is undone and the final SELECT still shows 742.</p>`,
      starter: `BEGIN;\nUPDATE products SET quantityInStock = quantityInStock - 1 WHERE productCode = 'S15_1221';\n___;\nSELECT quantityInStock FROM products WHERE productCode = 'S15_1221';`,
      solution: `BEGIN;\nUPDATE products SET quantityInStock = quantityInStock - 1 WHERE productCode = 'S15_1221';\nROLLBACK;\nSELECT quantityInStock FROM products WHERE productCode = 'S15_1221';`,
      tests: `assert rows == [(742,)], 'After ROLLBACK stock must be 742 again, got %r' % (rows,)`,
      hints: ['Which statement undoes an open transaction?', 'ROLLBACK;'] },

    { id: 'index-plan', title: 'Make the search fast: an index', level: 'medium', kind: 'implement',
      prompt: `<p>"The query takes 30 seconds" is solved in L03 by indexes. Create an index named <code>idx_cust_country</code> on <code>customers(country)</code> so that a search by country uses it. (SQLite practises the MySQL <code>CREATE INDEX</code>; we check the plan with <code>EXPLAIN QUERY PLAN</code>.)</p>`,
      starter: `-- TODO: create the index\n`,
      solution: `CREATE INDEX idx_cust_country ON customers(country);`,
      tests: `plan = ' '.join(str(r) for r in db.execute("EXPLAIN QUERY PLAN SELECT * FROM customers WHERE country = 'France'").fetchall())
assert 'idx_cust_country' in plan, 'The plan should use idx_cust_country, plan was: ' + plan`,
      hints: ['CREATE INDEX name ON table(column);', 'CREATE INDEX idx_cust_country ON customers(country);'] },

    { id: 'json-docs', title: 'Data is not only tables: JSON', level: 'medium', kind: 'fill',
      prompt: `<p>Web APIs send JSON documents (L05, L06). SQLite (like MySQL) can read inside JSON. Extract the <code>name</code> field and the <b>second</b> tag (index 1) from the document. (MySQL: <code>JSON_EXTRACT</code>; SQLite: <code>json_extract</code>.)</p>`,
      starter: `SELECT json_extract(doc, '$.___') AS name,\n       json_extract(doc, '$.tags[___]') AS tag2\nFROM (SELECT '{"name":"Ada","tags":["db","sql","json"]}' AS doc);`,
      solution: `SELECT json_extract(doc, '$.name') AS name,\n       json_extract(doc, '$.tags[1]') AS tag2\nFROM (SELECT '{"name":"Ada","tags":["db","sql","json"]}' AS doc);`,
      tests: `assert rows == [('Ada', 'sql')], 'Expected [("Ada","sql")], got %r' % (rows,)`,
      hints: ['Paths look like $.field and $.array[index].', 'Arrays start at 0, so the second tag has index 1.'] },

    { id: 'sales-by-year', title: 'Monthly report, yearly version', level: 'hard', kind: 'implement',
      prompt: `<p>The "monthly report" step of the order flow. Return, for each year, the sales total: <code>yr</code> (4-char year of <code>orderDate</code>) and <code>total</code> = SUM(quantityOrdered * priceEach) over orders joined with orderdetails. Order by year. (MySQL would use <code>YEAR(orderDate)</code>; SQLite: <code>substr(orderDate,1,4)</code>.)</p>`,
      starter: `-- TODO: join orders and orderdetails, group by year\n`,
      solution: `SELECT substr(o.orderDate,1,4) AS yr, SUM(d.quantityOrdered * d.priceEach) AS total\nFROM orders o JOIN orderdetails d ON d.orderNumber = o.orderNumber\nGROUP BY yr ORDER BY yr;`,
      tests: `assert len(rows) == 3, 'Expected 3 years, got %d rows' % len(rows)
exp = {'2003': 37755.78, '2004': 64046.33, '2005': 119116.65}
got = {str(r[0]): round(r[1], 2) for r in rows}
assert got == exp, 'Totals differ: got %r' % got
assert [str(r[0]) for r in rows] == ['2003', '2004', '2005'], 'Order by year'`,
      hints: ['JOIN orderdetails d ON d.orderNumber = o.orderNumber', 'GROUP BY substr(o.orderDate,1,4) and SUM(d.quantityOrdered * d.priceEach)'] }
  ]
});
