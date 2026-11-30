(function(){
const W=(slides,title,says,explain,visual,tip)=>{const o={slides,title,says,explain};if(visual)o.visual=visual;if(tip)o.tip=tip;return o;};
const STAR_SETUP=`CREATE TABLE fact_sales AS
SELECT o.orderDate, o.customerNumber, d.productCode, d.quantityOrdered AS quantity, d.quantityOrdered * d.priceEach AS amount
FROM orders o JOIN orderdetails d USING (orderNumber);
CREATE TABLE dim_date AS
SELECT DISTINCT orderDate, CAST(strftime('%m', orderDate) AS INT) AS month,
       (CAST(strftime('%m', orderDate) AS INT) + 2) / 3 AS quarter,
       CAST(strftime('%Y', orderDate) AS INT) AS year
FROM orders;`;
window.LESSONS.push({
id:'bigdata', num:'7', deck:'7', slideCount:59,
title:'Big Data and Data Analysis', emoji:'📊', color:'sky', minutes:65,
summary:'From data too big for one machine (HDFS, MapReduce, Spark, streams) to data used for decisions (warehouses, OLAP cubes, data mining).',
objectives:[
'Describe the 3 (or 7) Vs of big data and a typical big-data architecture.',
'Explain HDFS blocks, replication, NameNode and DataNodes, and do block/replica arithmetic.',
'Trace a MapReduce job (map, shuffle, reduce) and write word count and joins as map/reduce.',
'Contrast MapReduce with Spark (RDDs, lazy transformations, DataFrames) and explain streams, windows and Kafka.',
'Design a star schema and query it with SQL: roll-up, cross-tabs, window functions.',
'Compute support and confidence of association rules and take one k-means step.'],
sections:[
{title:'Big data: the Vs and the architecture',emoji:'🌊',slides:[6,7,8,9],body:`
<div class="eli5"><b>🧸 ELI5:</b> One kitchen can cook for a family. A stadium needs many kitchens working together, a conveyor from the farms (sources), a pantry for raw food (storage), and a menu planner (analytics). Big data is "stadium-size" data.</div>
<p>Until now (L01-L06) we stored and queried data for applications. Today: data <b>too big for one machine</b> (distributed storage, batch and stream processing) and data <b>used for decisions</b> (warehouses, OLAP, data mining).</p>
<ul><li><b>Volume</b>: terabytes to petabytes.</li><li><b>Velocity</b>: batch to near real time - streams, clicks, sensors.</li><li><b>Variety</b>: structured records, semi-structured (JSON, logs), unstructured.</li></ul>
<p>The <b>7 Vs</b> add <b>Veracity</b> (can we trust it? noise, bias, gaps), <b>Variability</b> (meaning and format change over time), <b>Visualization</b> (shown so people understand) and <b>Value</b> (the reason to collect it at all).</p>
<h4>Architecture</h4>
<ol><li><b>Sources</b>: databases, log files, IoT devices.</li><li><b>Big data storage</b>: raw data of all types, before preparation.</li><li><b>Message ingestion</b>: real-time messages for stream processing.</li><li><b>Analytical store</b>: data structured for analytical queries.</li><li><b>Analytics and reporting</b>: OLAP cubes, ML and BI tools.</li></ol>`},
{title:'Storing big data: HDFS, shards, key-value, CAP',emoji:'🗄️',slides:[10,11,12,13,14],body:`
<p>Four storage options: <b>distributed file systems, sharding across databases, key-value stores, parallel/distributed databases</b>. Common idea: split data into <b>partitions</b> on many cheap machines and <b>replicate</b> each one.</p>
<h4>HDFS (Hadoop File System)</h4>
<ul><li>One file-system view over many cheap machines (single namespace).</li><li>Files are cut into <b>blocks of 128 MB</b> (older: 64 MB); each block is stored on <b>3 DataNodes</b>.</li><li>The <b>NameNode</b> knows where the blocks are (metadata in RAM); the client asks it, then <b>reads DataNodes directly</b>.</li><li><b>Write once, read many</b>: append only.</li></ul>
<div class="example"><b>Block arithmetic:</b> a 300 MB file = 128 + 128 + 44 MB (the last block is not padded) = 3 blocks. With 3 copies: 9 block copies and 3 x 300 = 900 MB of disk.</div>
<div class="warn">⚠️ Small files hurt: the NameNode keeps all metadata in RAM, so pack small records into big files.</div>
<div class="eli5"><b>🧸 ELI5:</b> A book torn into chapters; every chapter photocopied on three different shelves. If one shelf burns, two copies still exist and a new third copy is made elsewhere.</div>
<h4>Sharding and key-value stores</h4>
<p>Partition data over several databases by a <b>shard key</b> (e.g. user ID) with a <b>router</b> (user_id to shard): DB1 holds 1-100,000, DB2 100,001-200,000, DB3 200,001-300,000. Range or hash (as in MongoDB, L06). Cross-shard queries and joins are the application's problem. Key-value stores hold billions of small records (KB-MB): the value may be bytes (Amazon S3, Dynamo), a wide row (Bigtable, Cassandra, HBase, DynamoDB) or JSON (MongoDB, CouchDB).</p>
<table class="tbl"><tr><th>Query</th><th>Range sharding</th><th>Hash (id MOD 3)</th></tr><tr><td>user_id = 150000</td><td>DB2 only</td><td>one shard (remainder 0)</td></tr><tr><td>BETWEEN 95000 AND 105000</td><td>DB1 and DB2</td><td>all 3 shards</td></tr></table>
<h4>Replication and consistency (CAP again)</h4>
<p>Replicas make the system available despite failures; consistency means all replicas agree. In a network partition, with replica A holding x=2 and replica B x=1, a read at B must either answer "1" (available, stale) or refuse (consistent) - choose A or C.</p>`},
{title:'MapReduce',emoji:'🗺️',slides:[17,18,19,20,21,22],body:`
<div class="eli5"><b>🧸 ELI5:</b> Counting every word in a library. Hire many helpers: each reads a few pages and writes "word, 1" on index cards (<b>map</b>). Sort the cards into piles per word (<b>shuffle</b>). One helper per pile adds up the cards (<b>reduce</b>).</div>
<p>You write only two functions; the system handles parallelism, coordination and failures, on clusters of 10<sup>3</sup>-10<sup>4</sup> machines (Google 2004, then Hadoop).</p>
<div class="formula">map(k, v) &rarr; list(k<sub>1</sub>, v<sub>1</sub>) &nbsp;&nbsp;|&nbsp;&nbsp; shuffle &amp; sort: all values of one k<sub>1</sub> meet at one reducer &nbsp;&nbsp;|&nbsp;&nbsp; reduce(k<sub>1</sub>, list(v<sub>1</sub>)) &rarr; v<sub>2</sub></div>
<h4>Word count: "I am a tiger, you are also a tiger"</h4>
<pre><code>def map(doc_id, text):
    for word in text.split():
        emit(word, 1)

def reduce(word, counts):
    emit(word, sum(counts))</code></pre>
<p>3 map tasks, 2 reduce tasks: map outputs (I,1) (am,1) (a,1)...; shuffle groups a:[1,1], also:[1], am:[1], are:[1], I:[1], tiger:[1,1], you:[1]; reducers write (a,2), (also,1), ..., (tiger,2). The same job in Hive SQL:</p>
<pre><code>SELECT word, COUNT(*) AS n
FROM (SELECT explode(split(line, ' ')) AS word FROM docs) w
GROUP BY word;</code></pre>
<p>Hive, Pig and SCOPE translate such queries into MapReduce jobs.</p>
<h4>How a job runs</h4>
<p>A user program forks a <b>master</b> and workers. The master assigns map tasks (one per input split/partition, reading local data) and reduce tasks. Map output is written <b>locally</b> as intermediate files; reducers <b>read remotely</b>, sort, reduce and write output files (one per reducer). MapReduce writes every step to disk: robust but heavy I/O.</p>`},
{title:'Spark and DataFrames',emoji:'⚡',slides:[23,24,25,26],body:`
<p>MapReduce writes each step to disk: slow for pipelines and interactive use. <b>Spark keeps intermediate results in memory</b> as <span class="term">RDDs</span> (Resilient Distributed Datasets) and gives one engine for batch, SQL, streaming and ML.</p>
<ul><li>An RDD is partitioned over machines and <b>read-only</b>; it remembers how it was built (its <b>lineage</b>) so a lost partition is recomputed, not replicated.</li>
<li><b>Transformations</b> (lazy): map, filter, flatMap, reduceByKey, join, groupBy. <b>Actions</b> (run the job): count, collect, take, saveAsTextFile. Nothing runs before an action; Spark optimises the whole plan (a DAG).</li></ul>
<pre><code>lines = spark.sparkContext.textFile("hdfs:///data/tiger.txt")
counts = (lines.flatMap(lambda l: l.split())
               .map(lambda w: (w, 1))
               .reduceByKey(lambda a, b: a + b))
counts.saveAsTextFile("hdfs:///data/out")</code></pre>
<p><code>flatMap, map, reduceByKey</code> are transformations; <code>saveAsTextFile</code> is the action.</p>
<h4>DataFrames and Spark SQL</h4>
<pre><code>instructor.filter(F.col("salary") &gt; 100000)
          .join(department, "dept_name")
          .groupBy("building").agg(F.count("ID")).show()

SELECT d.building, COUNT(i.ID) FROM instructor i
JOIN department d USING (dept_name)
WHERE i.salary &gt; 100000 GROUP BY d.building;</code></pre>
<p>Named, typed columns; filter/join/groupBy/agg run in parallel and are optimised like SQL. The two forms are equivalent.</p>`},
{title:'Streaming, Kafka and windows',emoji:'🌀',slides:[27,28,29,30],body:`
<p>A <b>stream</b> is data arriving continuously (trades, sensors, clicks). A <b>stream query</b> is registered once and its results update as data arrives. <b>Windows</b> cut the endless stream: <b>tumbling</b> (no overlap, e.g. clicks per 2 minutes) and <b>sliding</b> (overlap, e.g. a 2-minute average every minute). <b>Late events</b> are handled by waiting until a <b>watermark</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> Counting cars at a crossing: "cars per 2-minute bucket" is tumbling; "cars in the last 2 minutes, updated every minute" is sliding.</div>
<p><b>Publish-subscribe</b>: producers publish tuples to a <i>topic</i>, consumers subscribe; neither knows the other, so each side can be added, removed, scaled freely. <b>Apache Kafka</b> is the parallel version: a topic is partitioned over brokers; a partition is an append-only log and each message has an <b>offset</b>; a consumer group shares the partitions; consumers keep their offset so they can <b>replay</b>.</p>
<pre><code>clicks = (spark.readStream.format("kafka")
    .option("kafka.bootstrap.servers", "broker:9092")
    .option("subscribe", "clicks").load()
    .selectExpr("CAST(value AS STRING) AS page", "timestamp"))
counts = (clicks.withWatermark("timestamp", "2 minutes")
    .groupBy(F.window("timestamp", "1 minute"), "page").count())
counts.writeStream.outputMode("update").format("console").start()</code></pre>
<div class="tip">💡 <b>Lambda</b> architecture: a batch layer beside a speed layer. <b>Kappa</b>: one stream pipeline, re-run from the log.</div>`},
{title:'Analytics, ETL and the data warehouse',emoji:'🏭',slides:[34,35,36,37,38,39,40],body:`
<p><b>Data analytics</b> (business intelligence, BI) finds patterns and models for decisions: aggregates and reports (dashboards, OLAP, statistics) and predictive models (loan default, future sales).</p>
<h4>ETL: Extract, Transform, Load</h4>
<p>Gather data from many sources (orders in MySQL, CRM, MongoDB, log files), clean/convert/join it, and load it into the <b>warehouse</b> - a repository of information from multiple sources under a <b>unified schema</b> at a single site. Design issues: <b>cleansing</b> (misspelt addresses, wrong zip codes), propagating updates, what to summarise.</p>
<div class="eli5"><b>🧸 ELI5:</b> A museum archive: objects arrive from many shops, get cleaned and labelled the same way, then shelved so researchers can compare them.</div>
<h4>Star schema</h4>
<p>A <b>fact table</b> is large and holds <b>measures</b> to aggregate (number, price) plus foreign keys; <b>dimension tables</b> are small. Slide example: <code>sales(item_id, store_id, customer_id, date, number, price)</code> points to <code>item_info</code>, <code>store</code>, <code>customer</code> and <code>date_info</code>. One join per dimension: easy for users and the optimiser. A <b>snowflake</b> schema normalises the dimensions into several levels (less space, more joins).</p>
<table class="tbl"><tr><th></th><th>Warehouse</th><th>Data lake</th></tr><tr><td>Schema</td><td>on write</td><td>on read</td></tr><tr><td>Data</td><td>cleaned, integrated</td><td>raw, any format</td></tr><tr><td>Effort</td><td>upfront</td><td>at query time</td></tr><tr><td>Users</td><td>analysts, BI</td><td>data scientists</td></tr><tr><td>Storage</td><td>DBMS</td><td>DFS / object store</td></tr></table>
<p><b>Lakehouse</b> (Delta Lake, Apache Iceberg): tables, transactions and schemas over files in a lake. Warehouse data is mostly <b>append-only</b>, so concurrency control can be light, and <b>column-oriented storage</b> (each column as a compressed array) lets queries read only the columns they need.</p>`},
{title:'OLAP: cross-tabs, cubes, roll up, drill down',emoji:'🧊',slides:[41,42,43,44,45],body:`
<p><span class="term">OLAP</span>: interactive, summarised views without waiting. A <b>cross-tab (pivot table)</b> shows one measure over two dimensions with totals; a <b>data cube</b> generalises to n dimensions with aggregates in every cell.</p>
<table class="tbl"><tr><th>item_name \\ color</th><th>dark</th><th>pastel</th><th>white</th><th>total</th></tr><tr><td>skirt</td><td>8</td><td>35</td><td>10</td><td>53</td></tr><tr><td>dress</td><td>20</td><td>10</td><td>5</td><td>35</td></tr><tr><td>shirt</td><td>14</td><td>7</td><td>28</td><td>49</td></tr><tr><td>pants</td><td>20</td><td>2</td><td>5</td><td>27</td></tr><tr><td>total</td><td>62</td><td>54</td><td>48</td><td>164</td></tr></table>
<ul><li><b>Pivot</b>: change the dimensions of the cross-tab. <b>Slice</b>: fix one dimension (size = small); <b>dice</b>: fix several.</li><li><b>Roll up</b>: finer to coarser (day to month). <b>Drill down</b>: coarser to finer.</li><li>Hierarchies: time (hour, date, month, quarter, year), location (city, state, country). With hierarchy item_name to category, the table shows subtotals for womenswear (88) and menswear (76) and total 164.</li></ul>
<h4>OLAP in SQL</h4>
<pre><code>-- MySQL: cross-tab with subtotals
SELECT item_name,
  SUM(CASE WHEN color='dark'   THEN quantity ELSE 0 END) AS dark,
  SUM(CASE WHEN color='pastel' THEN quantity ELSE 0 END) AS pastel,
  SUM(CASE WHEN color='white'  THEN quantity ELSE 0 END) AS white,
  SUM(quantity) AS total
FROM sales GROUP BY item_name WITH ROLLUP;

-- whole cube (PostgreSQL / SQL Server / Oracle; not MySQL)
SELECT item_name, color, clothes_size, SUM(quantity)
FROM sales GROUP BY CUBE (item_name, color, clothes_size);
GROUP BY GROUPING SETS ((item_name, color), (color), ());</code></pre>
<div class="warn">⚠️ SQLite has neither <code>WITH ROLLUP</code> nor <code>CUBE</code>. In the lab we emulate subtotals with <code>UNION ALL</code> of several GROUP BYs - exactly what ROLLUP does internally.</div>
<p>Reporting: formatted tables and charts (Power BI, Tableau, Superset, Metabase); the slide shows a quarterly sales report with region, category, sales and subtotals, total 2,100,000.</p>
<h4>Star schema on classicmodels</h4>
<p><code>fact_sales(orderDate, customerNumber, productCode, quantity, amount)</code> with <code>amount = quantityOrdered * priceEach</code> built from orders + orderdetails, and <code>dim_date(orderDate, month, quarter, year)</code>. It points to customers, products (and productlines: a snowflake).</p>`},
{title:'Data mining',emoji:'⛏️',slides:[48,49,50],body:`
<p>Data mining = semi-automatic search for useful patterns in large databases; knowledge as rules or a model learned from past data.</p>
<table class="tbl"><tr><th>Task</th><th>Finds</th></tr><tr><td>Classification</td><td>the class of an item (good/bad credit risk)</td></tr><tr><td>Regression</td><td>a number (next month's sales)</td></tr><tr><td>Association rules</td><td>items bought together</td></tr><tr><td>Clustering</td><td>groups of similar items, no classes given</td></tr></table>
<h4>Association rules</h4>
<p>Baskets: 1 {bread, milk}; 2 {bread, diaper, beer, eggs}; 3 {milk, diaper, beer, cola}; 4 {bread, milk, diaper, beer}; 5 {bread, milk, diaper, cola}.</p>
<div class="formula">support(X&rArr;Y) = baskets containing X and Y / all baskets &nbsp;&nbsp; confidence(X&rArr;Y) = baskets with X and Y / baskets with X</div>
<div class="example">{diaper} &rArr; {beer}: both in baskets 2, 3, 4 = 3 of 5, support 60%; diaper appears in 4 baskets, so confidence 3/4 = 75%. {beer} &rArr; {diaper}: support 60%, confidence 3/3 = 100%: <b>support is symmetric, confidence is not</b>.</div>
<p>Keep rules above a minimum support and confidence ("bought X, also bought Y").</p>
<h4>Classification: a decision tree</h4>
<p>Learned from training instances (past applicants and outcomes): <i>income &gt; 30M VND?</i> no: bad; yes: <i>job &ge; 2 years?</i> yes: good, no: bad. As a rule: income &gt; 30M and job &ge; 2 years &rArr; good. Always evaluate on data the model has not seen. <b>Clustering</b> (k-means): assign each point to the nearest centroid, move each centroid to the mean of its points, repeat.</p>`},
{title:'Summary: the whole course in one line',emoji:'🎓',slides:[52],body:`
<ul><li>Big data: 3 (or 7) Vs; data partitioned and replicated (HDFS, shards, key-value).</li><li>MapReduce: map, shuffle, reduce; heavy disk I/O. Spark: in-memory RDDs, DataFrames; streams: Kafka, windows.</li><li>Warehouse: ETL, facts and dimensions (star), column storage. OLAP: cross-tabs, cubes, roll up, drill down.</li><li>Mining: classification, regression, association rules, clustering.</li></ul>
<div class="tip">💡 From L01 to L07 the same ideas return: declarative queries, partitions, replication and its consistency trade-offs.</div>`}
],
walkthrough:[
W([1],'Title slide','Advanced Databases - Big Data and Data Analysis, HUYNH Vinh Nam, USTH, Hanoi 2026-2027. Lecture 07.','Last lecture: big data processing and analysis.'),
W([2],'Course syllabus','Seven-class table; row 7 Big Data & Data Analysis (HDFS, MapReduce, Spark; streaming, warehouses, OLAP; data mining).','Today is the final lecture of the course.','A table of Class/Module/Time/Type/Topic with row 7 highlighted.'),
W([3],'Labwork','Four labs: Queries, Views and Triggers; Indexing and Partitioning; MySQL Replication; JSON and Application Programming.','Labs for earlier lectures; today\'s practical works 27-31 are pen-and-paper or SQL exercises.'),
W([4],'Table of contents','1 Big Data and its Storage; 2 Processing: MapReduce, Spark, Streaming; 3 Data Warehousing and OLAP; 4 Data Mining.','Four parts, in this order.'),
W([5],'Section: Big Data and its Storage','Big Data and its Storage (divider)','Divider for part 1.'),
W([6],'Motivation','L01-L06: store and query data for applications. Today: data too big for one machine - distributed storage, batch and stream processing. Today: data used for decisions - data warehouses, OLAP, data mining.','Two themes: handling size, then extracting value.'),
W([7],'Big data: the 3 Vs','Growing volume, velocity and variety. Volume: terabytes to petabytes. Velocity: batch to near real time (streams, clicks, sensors). Variety: structured records/tables/files, semi-structured (JSON, logs), unstructured.','Big = a lot, fast, and messy.','Three labelled circles/boxes Volume, Velocity, Variety with the descriptions.'),
W([8],'The 7 Vs of big data','Volume, Velocity, Variety, Veracity (can we trust it? noise, bias, gaps), Variability (meaning and format change over time), Visualization (shown so that people understand), Value (the reason to collect it at all).','Four extra Vs on top of the three; Value is why we bother.','A circle diagram of the seven Vs around "Big Data".'),
W([9],'Big data architecture','Sources: databases, log files, IoT devices. Big data storage: raw data of all types, before preparation. Message ingestion: real-time messages, for stream processing. Analytical store: data structured for analytical queries. Analytics and reporting: OLAP cubes, ML and BI tools.','Data flows left to right from sources to reports; raw storage and the stream path both feed the analytical store.','A flow diagram with boxes Sources, Big data storage, Message ingestion, Stream processing, Analytical data store, Analytics and reporting joined by arrows.'),
W([10],'Big data storage: four options','1 Distributed file systems; 2 Sharding across several databases; 3 Key-value stores; 4 Parallel and distributed databases. Common idea: split data into partitions on many cheap machines; replicate each one.','Partition + replicate is the recipe behind all four.'),
W([11],'Distributed file system: HDFS','One file-system view over many cheap machines; files cut into blocks of 128 MB; each block on 3 DataNodes; NameNode knows where the blocks are; client reads DataNodes directly; write once, read many: append only. Small files: the NameNode keeps all metadata in RAM: pack small records into big files.','The client asks the NameNode "where is block 2?" and then streams from the DataNodes - the NameNode is not a data bottleneck.','Right side: architecture diagram with a NameNode (metadata) and secondary node on top, clients, and DataNodes arranged in two racks, each node holding block replicas.','Many small files = NameNode RAM problem.'),
W([12],'Sharding','Partition data across several databases by a shard key, e.g. user ID. A router sends each query to its shard. DB1 1...100,000; DB2 100,001...200,000; DB3 200,001...300,000. Range or hash (as in MongoDB, L06). Cross-shard queries and joins: the application\'s problem.','A router maps user_id to a database. Range keeps ranges together; hash balances load.','A router box labelled "user_id -> shard" above three database cylinders DB 1, DB 2, DB 3 with their id ranges.'),
W([13],'Key-value stores','Billions of small records (KB-MB), partitioned and replicated over machines; put, get, delete. Value kinds: bytes (Amazon S3, Dynamo), wide table (Bigtable, Cassandra, HBase, DynamoDB), JSON document (MongoDB, CouchDB). Example JSON value: ID 22222, name Albert Einstein, deptname Physics, children [Hans, Eduard].','The key finds the machine; the value can be anything from raw bytes to a whole JSON document.','A table of value types and examples beside a 14-line JSON listing of Einstein with a nested name and a children array.'),
W([14],'Replication and consistency: CAP','Availability: runs although parts failed, thanks to replicas. Consistency: all replicas agree; reads see the latest value. Network partition: nodes cannot reach each other. Then: choose A or C (CAP theorem, L06). Replica A x=2, replica B x=1; write x=2, read x? B answers 1 (available, stale) or refuses (consistent).','A write reached replica A only; a read at B is either old or refused.','Two boxes replica A (x=2) and replica B (x=1) separated by a broken link; a client writes x=2 to A and reads x from B.'),
W([15],'Practical Work 27: Blocks, replicas and shards','Put a 300 MB file in HDFS (128 MB blocks, 3 copies): list its blocks; count the copies and disk space; place copies on DN1-DN4, never two copies of a block on one node; crash DN2: still readable? which copies are re-created, and where? Using the shards of the Sharding slide: which DBs answer user_id = 150000? and BETWEEN 95000 AND 105000? Same with hash sharding on user_id MOD 3. 15 mins.','Answers on slide 54 and in the code lab.'),
W([16],'Section: Processing: MapReduce, Spark, Streaming','Processing: MapReduce, Spark, Streaming (divider)','Divider for part 2.'),
W([17],'Big data processing overview','Big Data Processing: MapReduce, Spark, Streaming. Source: original ADB slides (NewTechWays).','Three processing styles: batch with MapReduce, in-memory with Spark, continuous with streaming.','Three logos/icons for MapReduce, Spark and Streaming.'),
W([18],'MapReduce: the idea','You write map() and reduce(); the system handles parallelism, coordination, failures. Clusters of 10^3-10^4 machines: Google (2004), Hadoop. MapReduce dataflow.','Programmer = two small functions; platform = the hard distributed parts.','A dataflow diagram: input splits to map tasks to shuffle to reduce tasks to output.'),
W([19],'MapReduce programming model','Input: a set of key/value pairs. map(k,v) -> list(k1,v1): intermediate pairs. Shuffle & sort: all values of one k1 meet at one reducer. reduce(k1, list(v1)) -> v2; output: the (k1,v2) pairs.','Keys decide which reducer sees which data.','Flow of keys and values: map inputs (mk1,mv1)... to map outputs (rk1,rv1),(rk7,rv2)... to reduce inputs grouped by key rk1: rv1,rv7,...; rk2: rv8,rvi,...'),
W([20],'Example: word count','Input "I am a tiger, you are also a tiger". 3 map tasks, 2 reduce tasks. Map output pairs (I,1),(am,1),(a,1) / (you,1),(are,1) / (also,1),(a,1),(tiger,1)...; shuffle & sort: a:[1,1], also:[1], am:[1], are:[1], I:[1], tiger:[1,1], you:[1]; reduce output (a,2),(also,1),(am,1),(tiger,2)... in part-0 and part-1.','Each mapper counts nothing - it just emits 1 per word; the shuffle groups equal words so the reducer only has to add.','A diagram with columns input splits, map output, shuffle & sort, reduce output; two reducers each writing a part file.'),
W([21],'Word count: two functions, or one query','Pseudocode map emits (word,1), reduce emits (word,sum(counts)). The same job in SQL (Apache Hive): SELECT word, COUNT(*) AS n FROM (SELECT explode(split(line, " ")) AS word FROM docs) w GROUP BY word. Hive, Pig and SCOPE translate such queries into MapReduce jobs.','GROUP BY is MapReduce in disguise: the group key is the map output key.','','COUNT(*) per group = reduce with sum.'),
W([22],'Parallel processing of a MapReduce job','Parts 1-n of the input file feed Map 1..n; the user program forks a Master that assigns map and reduce tasks; map workers write locally; reducers do a remote read and sort and write output files File 1..m.','Data is moved to computation where possible: maps read local partitions.','A diagram: User program copy to Master; assign map/assign reduce; input partitions Part 1-n to Map 1-n to intermediate files (local write) to Reduce 1-m (remote read, sort) to output files.'),
W([23],'Spark: keep data in memory','MapReduce writes every step to disk: slow for pipelines, interactive use. Spark keeps intermediate results in memory (RDDs). One engine for batch, SQL, streaming and ML.','Memory instead of disk between steps: often much faster for chains of jobs.','The Spark logo and a short bullet list.'),
W([24],'Resilient Distributed Dataset (RDD)','Records partitioned over machines; read-only. Remembers how it was built (its lineage). Lost partition: recomputed, not replicated. Transformations (lazy): map, filter, flatMap, reduceByKey, join, groupBy. Actions (run the job): count, collect, take, saveAsTextFile. Nothing runs before an action: Spark optimises the whole plan (a DAG).','Transformations only write a recipe; an action cooks it.','A two-row table Transformations vs Actions.','Lazy = nothing happens until an action.'),
W([25],'Word count in Spark','PySpark RDD code: SparkSession builder appName WordCount; textFile hdfs:///data/tiger.txt; flatMap(split) .map(w -> (w,1)) .reduceByKey(a+b); saveAsTextFile hdfs:///data/out. flatMap, map, reduceByKey: transformations; saveAsTextFile: the action.','Five lines instead of a full MapReduce program; reduceByKey = shuffle + reduce.'),
W([26],'Spark DataFrames','DataFrame: named, typed columns; filter, join, groupBy, agg run in parallel, optimised like SQL. PySpark: instructor.filter(salary>100000).join(department,"dept_name").groupBy("building").agg(count("ID")).show(). Spark SQL: SELECT d.building, COUNT(i.ID) FROM instructor i JOIN department d USING (dept_name) WHERE i.salary > 100000 GROUP BY d.building.','The same query as a DataFrame chain or as SQL; Spark plans both identically.','Two code panels: PySpark (8 lines) and Spark SQL (5 lines).'),
W([27],'Streams and windows','Stream: data arriving continuously (trades, sensors, clicks). Stream query: registered once, results updated as data arrives. Tumbling: no overlap (clicks per 2 minutes). Sliding: overlap (2-minute average, every minute). Late events: wait until a watermark.','Windows cut an infinite stream into finite buckets.','A time axis 0-6 min with event dots; a row of non-overlapping 2-min blocks (tumbling) and a row of overlapping 2-min blocks starting each minute (sliding).'),
W([28],'Publish-subscribe systems','Producers publish tuples to a topic; consumers subscribe to the topic. Neither knows the other: add, remove, scale each side freely.','Pub-sub decouples senders and receivers.','Producers on the left sending to a topic box, consumers on the right subscribed to it.'),
W([29],'Apache Kafka','Topic partitioned over brokers. Partition = append-only log; message = offset. A consumer group shares the partitions. Consumers keep their offset: can replay.','Because the log is kept, a consumer can re-read from any offset.','A diagram of producers writing to partitioned topic logs on brokers and consumers reading them.'),
W([30],'Spark Structured Streaming','Clicks per page and per minute, read from Kafka: readStream.format(kafka)... selectExpr(CAST(value AS STRING) AS page, timestamp); withWatermark(timestamp, 2 minutes).groupBy(window(timestamp, 1 minute), page).count(); writeStream outputMode(update). Lambda: a batch layer beside a speed layer. Kappa: one stream pipeline, re-run from the log.','A streaming query is written like a batch group-by; the watermark says how late data may arrive (2 minutes).'),
W([31],'Practical Work 28: Word count by hand','Lines: "big data needs big clusters", "spark keeps data in memory", "hadoop keeps data on disk". Write the map output of each line; shuffle: reducer R1 takes words a-m, R2 words n-z; write the input and output of R1 and R2; how many pairs does each reducer get? Is it fair? 10 mins.','Solution on slide 55 (R1 gets 12 pairs, R2 gets 3).'),
W([32],'Practical Work 29: One aggregation, three ways','SQL: total amount per customer; the same with map() and reduce() pseudocode; trace them on the 6 rows (An 30, Binh 50, An 20, Chi 40, Binh 10, An 50); PySpark with reduceByKey; keep totals above 50: where does the filter go? Hint: sparkContext.parallelize([...]) makes a list an RDD. 15 mins.','The same GROUP BY in three notations. Solution on slide 56.','A small table of orders with columns customer and amount (6 rows).'),
W([33],'Section: Data Warehousing and OLAP','Data Warehousing and OLAP (divider)','Divider for part 3.'),
W([34],'Data analytics','Find patterns and models in data to support business decisions: which product to suggest? what to stock, how much? Aggregates and reports: dashboards, OLAP, statistics. Predictive models: loan default, future sales. Also called business intelligence (BI).','Two kinds: describing the past (reports) and predicting (models).'),
W([35],'ETL: Extract, Transform, Load','Gather data from many sources in one place; integrate it into a common schema. Sources orders (MySQL), CRM, MongoDB, log files -> Extract -> Transform data (clean, convert, join) -> Load -> warehouse: reports, OLAP, data mining.','ETL is the pipe that fills the warehouse.','A flow diagram: three source boxes to Extract, Transform, Load to a warehouse cylinder, then to uses.'),
W([36],'Data warehouse','A data warehouse is a repository (archive) of information gathered from multiple sources, stored under a unified schema, at a single site. Design issues: cleansing (misspelt addresses, wrong zip codes), propagating updates, what to summarise.','One consistent copy for analysis.','Several source icons feeding one warehouse icon.'),
W([37],'Star schema: facts and dimensions','Fact table: large; measures to aggregate (number, price). Dimension tables: small; facts point to them (foreign keys). Tables: item_info(item_id, itemname, color, size, category), store(store_id, city, state, country), sales(item_id, store_id, customer_id, date, number, price), date_info(date, month, quarter, year), customer(customer_id, name, street, city, state, zipcode, country). One join per dimension.','The fact table sits in the middle with one foreign key per dimension - looks like a star.','Centre: the orange sales fact table; four blue dimension tables (item_info, store, date_info, customer) connected to it by lines.'),
W([38],'Snowflake schema','Dimensions normalised: several levels of tables. Less space, but more joins.','Snowflake = star where dimensions are split further (e.g. product -> productline).','A star diagram whose dimension tables have additional linked sub-tables.'),
W([39],'Data lakes','Many formats, no common schema. Warehouse vs Lake: schema on write vs on read; data cleaned/integrated vs raw/any format; effort upfront vs at query time; users analysts/BI vs data scientists; storage DBMS vs DFS/object store. Lakehouse (Delta Lake, Apache Iceberg): tables, transactions and schemas over files in a lake.','Lake = store first, decide the structure later.'),
W([40],'Column-oriented storage','Warehouse data is append-only: little concurrency control. Each column stored as a compressed array. Queries read only the columns they need. Parallel storage and query processing.','If a query needs 2 of 50 columns, a column store reads 2/50 of the data and compresses well.','A table drawn with each column stored as a separate stripe.'),
W([41],'OLAP: cross-tabs and data cubes','OLAP: interactive, summarised views, no waiting. Cross-tab (pivot table): one measure over two dimensions, with totals. Data cube: n dimensions; all cells hold aggregates. Table for clothes_size all: item_name (skirt 8/35/10 = 53; dress 20/10/5 = 35; shirt 14/7/28 = 49; pants 20/2/5 = 27) x color (dark 62, pastel 54, white 48) total 164.','Check: 62+54+48 = 164 and 53+35+49+27 = 164.','A cross-tab of item_name rows against dark/pastel/white columns with a total row and column; a small 3D cube sketch.'),
W([42],'OLAP operations','Pivot: change the dimensions of the cross-tab. Slice: fix one dimension (size = small); dice: fix several. Roll up: finer to coarser (day to month). Drill down: coarser to finer. Hierarchies: (a) time: hour of day, date/time, day of week, month, quarter, year; (b) location: city, state, country.','Roll up = zoom out, drill down = zoom in.','Two hierarchy diagrams: time (hour of day -> date -> month -> quarter -> year, plus day of week -> ...) and location (city -> state -> country).'),
W([43],'Roll up and drill down on a hierarchy','Hierarchy item_name -> category. Roll up to categories, drill down to items. Table: womenswear (skirt 8/35/10/53, dress 20/10/5/35, subtotal 28/45/15/88); menswear (shirt 14/7/28/49, pants 20/2/5/27, subtotal 34/9/33/76); total 62/54/48/164.','88 + 76 = 164. Rolled-up view shows only the subtotals; drilled-down shows the items.','The cross-tab regrouped with a category column and subtotal rows.'),
W([44],'OLAP in SQL','Cross-tab with subtotals (MySQL): SELECT item_name, SUM(CASE WHEN color=dark THEN quantity ELSE 0 END) AS dark, ... SUM(quantity) AS total FROM sales GROUP BY item_name WITH ROLLUP. The whole cube (PostgreSQL / SQL Server / Oracle; not MySQL): GROUP BY CUBE (item_name, color, clothes_size); only some combinations: GROUP BY GROUPING SETS ((item_name, color), (color), ()).','CASE builds the pivot columns; WITH ROLLUP adds the subtotal/total row; CUBE gives every combination of dimensions.','Two code panels.','MySQL has WITH ROLLUP but not CUBE; SQLite has neither.'),
W([45],'Reporting and visualization','Reports: formatted tables and charts. Visualization tools: Power BI, Tableau, Superset, Metabase. Acme Supply Company quarterly sales report Jan 1 to March 31, 2009: North: Computer Hardware 1,000,000, Software 500,000, all categories 1,500,000; South: 200,000 + 400,000 = 600,000; Total Sales 2,100,000.','A report is a rolled-up view with subtotals.','A sample report table with region, category, sales and subtotal columns.'),
W([46],'Practical Work 30: A star schema on classicmodels','Build fact_sales(orderDate, customerNumber, productCode, quantity, amount) from orders and orderdetails; dim_date(orderDate, month, quarter, year); draw the star; sales per productLine and year with subtotals (WITH ROLLUP); cross-tab with one row per product line and one column per year. Hint: amount = quantityOrdered * priceEach; MySQL 8. 20 mins.','Solution on slides 57-58; the code lab redoes it in SQLite.'),
W([47],'Section: Data Mining','Data Mining (divider)','Divider for part 4.'),
W([48],'Data mining','Semi-automatic search for useful patterns in large databases; knowledge as rules, or a model learned from past data. Classification: the class of an item (good/bad credit risk). Regression: a number (next month\'s sales). Association rules: items bought together. Clustering: groups of similar items, no classes given.','Four tasks: classes, numbers, co-occurrence, groups.','A table of Task / Finds.'),
W([49],'Association rules','Rule {diaper} => {beer}. Baskets: 1 bread, milk; 2 bread, diaper, beer, eggs; 3 milk, diaper, beer, cola; 4 bread, milk, diaper, beer; 5 bread, milk, diaper, cola. support: baskets with both = 3/5 = 60% (2, 3, 4). confidence: of the baskets with diaper, those with beer = 3/4 = 75%.','Support = how common the pair is overall; confidence = how reliable "if X then Y" is.','A five-row basket table and a box with support and confidence formulas.'),
W([50],'Classification: a decision tree','Root: income > 30M VND? no -> bad; yes -> job >= 2 years? yes -> good, no -> bad. Learned from training instances (past applicants and their outcome); predicts the class of a new applicant. As a rule: income > 30M and job >= 2 years => good. Evaluated on data it has not seen.','A tree is just nested IF rules learned from examples.','A binary tree with two decision nodes and three leaves good/bad.'),
W([51],'Practical Work 31: Support and confidence by hand','Count the baskets with bread, with milk, with both; support and confidence of {bread} => {milk}; same for {beer} => {diaper}; compare with {diaper} => {beer}; same for {milk, diaper} => {cola}; keep the rules with support >= 50% and confidence >= 70%. 10 mins.','Solution on slide 59; the code lab automates it.'),
W([52],'Summary','Big data: 3 (or 7) Vs; data partitioned and replicated (HDFS, shards, key-value). MapReduce: map, shuffle, reduce; heavy disk I/O. Spark: in-memory RDDs, DataFrames; streams: Kafka, windows. Warehouse: ETL, facts and dimensions (star), column storage. OLAP: cross-tabs, cubes, roll up, drill down. Mining: classification, regression, association rules, clustering. End of the course: from L01 to L07 the same ideas return: declarative queries, partitions, replication and its consistency trade-offs.','Course-wide message: declarative queries, partitioning, replication/consistency.'),
W([53],'Thank you','Thank you for listening!','End of the lecture; solutions follow.'),
W([54],'Solution to practical 27','Blocks: 128 + 128 + 44 MB (last one not padded). 3 x 3 = 9 copies, 3 x 300 = 900 MB on disk. DN2 down: B1, B2 keep 2 copies: readable; re-create B1 on DN4, B2 on DN1. Placement table: B1 on DN1, DN2, DN3; B2 on DN2, DN3, DN4; B3 on DN3, DN4, DN1. Queries: user_id=150000: range DB2, hash one shard (remainder 0); BETWEEN 95000 AND 105000: range DB1 and DB2, hash all 3 shards.','Hash sharding helps point lookups but spreads ranges over all shards.','A placement grid DN1-DN4 by B1-B3 with checkmarks (3 per block), and a small range/hash result table.'),
W([55],'Solution to practical 28','Map line 1: (big,1)(data,1)(needs,1)(big,1)(clusters,1); line 2: (spark,1)(keeps,1)(data,1)(in,1)(memory,1); line 3: (hadoop,1)(keeps,1)(data,1)(on,1)(disk,1). R1 (a-m) in: big [1,1], clusters [1], data [1,1,1], disk [1], hadoop [1], in [1], keeps [1,1], memory [1]; out (big,2)(clusters,1)(data,3)(disk,1)(hadoop,1)(in,1)(keeps,2)(memory,1). R2 (n-z) in: needs, on, spark; out (needs,1)(on,1)(spark,1). 15 pairs: R1 gets 12, R2 gets 3: not fair. Hadoop hashes the key instead of splitting by first letter.','Splitting by first letter is skewed; hashing the key balances load.','A table of the map outputs and the reducer inputs/outputs.'),
W([56],'Solution to practical 29','SQL: SELECT customer, SUM(amount) FROM orders GROUP BY customer HAVING SUM(amount) > 50. Map emits (customer, amount); reduce sums and emits only if total > 50. Map: (An,30)(Binh,50)(An,20)(Chi,40)(Binh,10)(An,50); groups An [30,20,50], Binh [50,10], Chi [40]; result (An,100)(Binh,60)(Chi,40); above 50: An, Binh. PySpark: parallelize, reduceByKey(a+b), then filter(kv[1] > 50).collect().','The filter on totals (HAVING) must come after the reduce.','Three code panels: SQL, map/reduce pseudocode, PySpark.'),
W([57],'Solution to practical 30 (1)','CREATE TABLE fact_sales AS SELECT o.orderDate, o.customerNumber, d.productCode, d.quantityOrdered AS quantity, d.quantityOrdered*d.priceEach AS amount FROM orders o JOIN orderdetails d USING (orderNumber); CREATE TABLE dim_date AS SELECT DISTINCT orderDate, MONTH(orderDate) AS month, QUARTER(orderDate) AS quarter, YEAR(orderDate) AS year FROM orders. Star: fact_sales -> dim_date, customers, products (with productlines: a snowflake).','MONTH, QUARTER, YEAR are MySQL; in SQLite use strftime.','Two code panels and a small star diagram.'),
W([58],'Solution to practical 30 (2)','SELECT p.productLine, t.year, SUM(f.amount) AS sales FROM fact_sales f JOIN products p USING (productCode) JOIN dim_date t USING (orderDate) GROUP BY p.productLine, t.year WITH ROLLUP; cross-tab: SUM(CASE WHEN t.year = 2003 THEN f.amount END) AS y2003, y2004, y2005 ... GROUP BY p.productLine.','The first query adds subtotal and grand-total rows; the second pivots years into columns.'),
W([59],'Solution to practical 31','bread: 4 baskets (1,2,4,5); milk: 4 (1,3,4,5); both: 3 (1,4,5). {bread}=>{milk}: support 3/5=60%, confidence 3/4=75%, kept. {beer}=>{diaper}: 60%, 3/3=100%, kept. {diaper}=>{beer}: 60%, 75%, kept. {milk,diaper}=>{cola}: 2/5=40%, 2/3~67%, rejected. Support is symmetric; confidence is not.','Only the last rule fails: both support (<50%) and confidence (<70%).','A four-row rule table with support, confidence and kept/rejected marks.')
],
flashcards:[
{front:'The 3 Vs',back:'Volume, Velocity, Variety (+ Veracity, Variability, Visualization, Value = 7 Vs).'},
{front:'HDFS block size and replication',back:'128 MB blocks, each on 3 DataNodes.'},
{front:'NameNode vs DataNode',back:'NameNode: metadata (where blocks are, kept in RAM). DataNodes: store blocks; clients read them directly.'},
{front:'Why avoid many small files in HDFS?',back:'NameNode keeps all metadata in RAM.'},
{front:'map / shuffle / reduce',back:'map: (k,v)->pairs; shuffle: group by key; reduce: (k, list of v)->result.'},
{front:'Why is Spark faster than MapReduce for pipelines?',back:'Keeps intermediate results in memory (RDDs) instead of writing to disk.'},
{front:'RDD lineage',back:'The recipe of transformations; lost partitions are recomputed from it.'},
{front:'Transformation vs action',back:'Transformations are lazy (map, filter, reduceByKey); actions run the job (count, collect, saveAsTextFile).'},
{front:'Tumbling vs sliding window',back:'Tumbling: no overlap. Sliding: overlapping windows (e.g. 2 min every 1 min).'},
{front:'Kafka offset',back:'Position of a message in a partition log; consumers keep it to replay.'},
{front:'ETL',back:'Extract from sources, Transform (clean, convert, join), Load into the warehouse.'},
{front:'Fact vs dimension table',back:'Fact: large, measures + foreign keys. Dimension: small descriptive tables.'},
{front:'Star vs snowflake',back:'Snowflake normalises dimensions into levels: less space, more joins.'},
{front:'Warehouse vs lake',back:'Warehouse: schema on write, cleaned. Lake: schema on read, raw.'},
{front:'Roll up / drill down',back:'Roll up: finer to coarser (day to month). Drill down: coarser to finer.'},
{front:'Slice vs dice',back:'Slice fixes one dimension; dice fixes several.'},
{front:'GROUP BY ... WITH ROLLUP',back:'MySQL: adds subtotal and total rows. CUBE gives all combinations (not MySQL).'},
{front:'Support and confidence',back:'support = P(X and Y); confidence = P(Y | X) = support(X,Y)/support(X). Support symmetric, confidence not.'}
],
mcq:[
{q:'A 300 MB file is stored in HDFS with 128 MB blocks and 3 replicas. How much disk space do the block copies use?',options:['300 MB','384 MB','900 MB','1152 MB'],answer:2,why:'The last block is not padded: 3 x 300 = 900 MB (9 copies).'},
{q:'How many blocks does that 300 MB file have?',options:['2','3','4','9'],answer:1,why:'128 + 128 + 44: three blocks (nine copies).'},
{q:'Which component of HDFS holds the block locations?',options:['DataNode','NameNode','Client','Reducer'],answer:1,why:'The NameNode keeps the metadata; clients then read DataNodes directly.'},
{q:'In MapReduce, which step guarantees all values of one key reach the same reducer?',options:['map','shuffle and sort','combine of input','output writing'],answer:1,why:'Shuffle & sort groups by key.'},
{q:'In the word count example, the reducer for "tiger" receives:',options:['(tiger,2)','tiger: [1,1]','tiger: 2','nothing'],answer:1,why:'Reducer input is the key with the list of values; it outputs (tiger,2).'},
{q:'Why is Spark often faster than Hadoop MapReduce for multi-step jobs?',options:['It uses SQL','It keeps intermediate data in memory','It has no shuffle','It avoids replication entirely'],answer:1,why:'No disk write between steps.'},
{q:'Which of these is a Spark ACTION?',options:['map','filter','reduceByKey','collect'],answer:3,why:'collect triggers the job; the others are lazy transformations.'},
{q:'"Average over the last 2 minutes, refreshed every minute" is a ___ window.',options:['tumbling','sliding','session only','static'],answer:1,why:'Windows overlap.'},
{q:'In a star schema, the fact table typically contains:',options:['Descriptive attributes only','Measures and foreign keys to dimensions','Only primary keys','Raw log files'],answer:1,why:'Measures (number, price) + foreign keys.'},
{q:'Data lakes use "schema on ___".',options:['write','read','both','neither'],answer:1,why:'Raw data is stored first; the schema is applied at query time.'},
{q:'Which statement is MySQL-specific for subtotals?',options:['GROUP BY CUBE(a,b)','GROUP BY a WITH ROLLUP','GROUP BY GROUPING SETS','PIVOT'],answer:1,why:'MySQL supports WITH ROLLUP, not CUBE.'},
{q:'Cross-tab: skirt 8/35/10, dress 20/10/5 under dark/pastel/white. Total of the "dark" column for these two rows?',options:['28','45','15','88'],answer:0,why:'8 + 20 = 28 (womenswear subtotal for dark).'},
{q:'Baskets: bread appears in 4 of 5, milk in 4 of 5, both in 3. Confidence of {bread} => {milk}?',options:['60%','75%','80%','100%'],answer:1,why:'3/4 = 75%.'},
{q:'With the same data, support of {bread} => {milk}?',options:['60%','75%','80%','40%'],answer:0,why:'3/5 = 60%.'},
{q:'Range sharding user IDs 1-100000, 100001-200000, 200001-300000. Which shards answer BETWEEN 95000 AND 105000?',options:['DB1 only','DB1 and DB2','DB2 only','all three'],answer:1,why:'The range spans the boundary at 100000.'},
{q:'Same query with hash sharding (id MOD 3):',options:['One shard','Two shards','All three shards','None'],answer:2,why:'Consecutive ids have different remainders.'}
],
quiz:[
{type:'tf',q:'The HDFS NameNode stores the actual file data.',answer:false,why:'It stores metadata; DataNodes store blocks.'},
{type:'tf',q:'Spark transformations run immediately when called.',answer:false,why:'They are lazy until an action.'},
{type:'tf',q:'Support of X=>Y equals support of Y=>X.',answer:true,why:'Both count baskets with X and Y.'},
{type:'tf',q:'Confidence of X=>Y always equals confidence of Y=>X.',answer:false,why:'Different denominators: {beer}=>{diaper} 100%, {diaper}=>{beer} 75%.'},
{type:'tf',q:'A warehouse typically has schema on write.',answer:true,why:'Data is cleaned and integrated before loading.'},
{type:'fill',q:'Rolling up goes from finer to ___ granularity.',answers:['coarser','coarse'],why:'Day to month is a roll up.'},
{type:'fill',q:'The three steps of ETL are Extract, Transform and ___.',answers:['load'],why:'Load.'},
{type:'fill',q:'A Kafka consumer replays messages by resetting its ___.',answers:['offset'],why:'Messages are identified by offset in the log.'},
{type:'match',q:'Match the data mining task with what it finds',pairs:[['Classification','a class label'],['Regression','a number'],['Association rules','items bought together'],['Clustering','groups with no given classes']]},
{type:'match',q:'Match the term with its meaning',pairs:[['Fact table','measures to aggregate'],['Dimension table','small descriptive table'],['Slice','fix one dimension'],['Dice','fix several dimensions']]},
{type:'order',q:'Order the MapReduce word-count dataflow',items:['input splits','map','shuffle and sort','reduce','output files']},
{type:'order',q:'Order the big data architecture from source to report',items:['Sources','Storage / message ingestion','Analytical store','Analytics and reporting']}
],
code:[
{id:'hdfs-blocks',title:'HDFS blocks and disk space',level:'easy',kind:'implement',lang:'python',
prompt:`<p>Write <code>hdfs_blocks(size_mb, block_mb=128, replicas=3)</code> returning a tuple <code>(blocks, copies, disk_mb)</code>: the list of block sizes (the last block is smaller, not padded), the number of block copies, and the total disk used by all copies. For a 300 MB file: <code>([128,128,44], 9, 900)</code>.</p>`,
starter:`def hdfs_blocks(size_mb, block_mb=128, replicas=3):
    blocks = []
    # TODO: cut size_mb into blocks
    return blocks, 0, 0
`,
solution:`def hdfs_blocks(size_mb, block_mb=128, replicas=3):
    blocks = []
    left = size_mb
    while left > 0:
        blocks.append(min(block_mb, left))
        left -= blocks[-1]
    return blocks, len(blocks) * replicas, size_mb * replicas
`,
tests:`assert hdfs_blocks(300) == ([128,128,44], 9, 900), 'got %r' % (hdfs_blocks(300),)
assert hdfs_blocks(128) == ([128], 3, 384), 'exact block: %r' % (hdfs_blocks(128),)
assert hdfs_blocks(1000, 256, 2) == ([256,256,256,232], 8, 2000), 'got %r' % (hdfs_blocks(1000,256,2),)
`,
hints:['Loop while some size is left; each block is min(block_mb, left).','Disk used = size_mb * replicas (no padding).']},
{id:'hdfs-place',title:'Place replicas and survive a crash',level:'medium',kind:'implement',lang:'python',
prompt:`<p>Practical 27. <code>place(nblocks, nodes, replicas=3)</code> puts block <code>i</code> on nodes <code>i, i+1, i+2</code> (modulo the number of nodes) - never two copies on one node - and returns <code>{block_index: [nodes]}</code>. <code>recover(placement, dead, nodes, replicas=3)</code> removes the dead node from every block and, for blocks that lost a copy, adds the first live node (in the order of <code>nodes</code>) that does not already hold the block.</p>`,
starter:`def place(nblocks, nodes, replicas=3):
    return {}

def recover(placement, dead, nodes, replicas=3):
    return placement
`,
solution:`def place(nblocks, nodes, replicas=3):
    return {i: [nodes[(i + j) % len(nodes)] for j in range(replicas)] for i in range(nblocks)}

def recover(placement, dead, nodes, replicas=3):
    new = {}
    for b, holders in placement.items():
        alive = [n for n in holders if n != dead]
        for n in nodes:
            if len(alive) >= replicas:
                break
            if n != dead and n not in alive:
                alive.append(n)
        new[b] = alive
    return new
`,
tests:`nodes = ['DN1','DN2','DN3','DN4']
p = place(3, nodes)
assert p[0] == ['DN1','DN2','DN3'] and p[1] == ['DN2','DN3','DN4'] and p[2] == ['DN3','DN4','DN1'], 'placement: %r' % p
r = recover(p, 'DN2', nodes)
assert all(len(set(v)) == 3 and 'DN2' not in v for v in r.values()), 'every block needs 3 distinct live copies: %r' % r
assert 'DN4' in r[0] and 'DN1' in r[1], 'B1 re-created on DN4, B2 on DN1: %r' % r
assert r[2] == p[2], 'block 3 was not on DN2 and must not change'
`,
hints:['nodes[(i + j) % len(nodes)] for j in range(replicas).','In recover: keep the live holders, then add candidates from nodes until you have enough.']},
{id:'shards-range-hash',title:'Which shards answer?',level:'easy',kind:'implement',lang:'python',
prompt:`<p>Range sharding: DB1 holds ids 1-100000, DB2 100001-200000, DB3 200001-300000. Hash sharding: shard <code>id % 3</code>. Write <code>range_shards(lo, hi)</code> returning the set of DB numbers (1-3) touched by <code>user_id BETWEEN lo AND hi</code> and <code>hash_shards(lo, hi)</code> returning the set of remainders touched.</p>`,
starter:`def range_shards(lo, hi):
    return set()

def hash_shards(lo, hi):
    return set()
`,
solution:`def range_shards(lo, hi):
    return {(i - 1) // 100000 + 1 for i in (lo, hi)} | set(range((lo - 1) // 100000 + 1, (hi - 1) // 100000 + 2))

def hash_shards(lo, hi):
    return {i % 3 for i in range(lo, hi + 1)}
`,
tests:`assert range_shards(150000, 150000) == {2}, 'point query 150000 -> DB2'
assert range_shards(95000, 105000) == {1, 2}, 'range crossing a boundary: %r' % range_shards(95000, 105000)
assert hash_shards(150000, 150000) == {0}, 'remainder 0'
assert hash_shards(95000, 105000) == {0, 1, 2}, 'hash scatters ranges'
assert range_shards(1, 300000) == {1, 2, 3}
`,
hints:['Shard for one id: (id - 1) // 100000 + 1.','For ranges, take all shards from the lo shard to the hi shard.']},
{id:'mr-wordcount',title:'Word count: map, shuffle, reduce',level:'medium',kind:'fill',lang:'python',
prompt:`<p>Practical 28. Complete the three phases and the driver. <code>map_fn(line)</code> yields <code>(word, 1)</code>; <code>shuffle(pairs)</code> groups values by key into a dict of lists; <code>reduce_fn(word, counts)</code> returns <code>(word, sum)</code>. <code>partition(word)</code> sends words a-m to reducer 0 and n-z to reducer 1.</p>`,
starter:`def map_fn(line):
    return [(w, 1) for w in line.split()]

def shuffle(pairs):
    groups = {}
    for k, v in pairs:
        groups.___(k, []).append(v)
    return groups

def reduce_fn(word, counts):
    return (word, ___(counts))

def partition(word):
    return 0 if word[0] <= 'm' else 1

def run(lines):
    pairs = [p for line in lines for p in map_fn(line)]
    groups = shuffle(pairs)
    out = [[], []]
    for w in sorted(groups):
        out[partition(w)].append(reduce_fn(w, groups[w]))
    return pairs, out
`,
solution:`def map_fn(line):
    return [(w, 1) for w in line.split()]

def shuffle(pairs):
    groups = {}
    for k, v in pairs:
        groups.setdefault(k, []).append(v)
    return groups

def reduce_fn(word, counts):
    return (word, sum(counts))

def partition(word):
    return 0 if word[0] <= 'm' else 1

def run(lines):
    pairs = [p for line in lines for p in map_fn(line)]
    groups = shuffle(pairs)
    out = [[], []]
    for w in sorted(groups):
        out[partition(w)].append(reduce_fn(w, groups[w]))
    return pairs, out
`,
tests:`lines = ['big data needs big clusters', 'spark keeps data in memory', 'hadoop keeps data on disk']
pairs, out = run(lines)
assert len(pairs) == 15, 'map should emit 15 pairs, got %d' % len(pairs)
assert out[0] == [('big',2),('clusters',1),('data',3),('disk',1),('hadoop',1),('in',1),('keeps',2),('memory',1)], 'R1 output: %r' % out[0]
assert out[1] == [('needs',1),('on',1),('spark',1)], 'R2 output: %r' % out[1]
r1_pairs = sum(1 for w, _ in pairs if partition(w) == 0)
assert r1_pairs == 12, 'R1 receives 12 pairs, got %d' % r1_pairs
`,
hints:['dict.setdefault(key, default) returns the existing list or inserts a new one.','The last blank is a built-in that adds a list of numbers.']},
{id:'mr-join',title:'Reduce-side join',level:'hard',kind:'fill',lang:'python',
prompt:`<p>Join customers and orders with MapReduce (like <code>SELECT name, SUM(amount) FROM customers JOIN orders GROUP BY name</code>). The mapper tags each record with its table and emits it under the <b>customer id</b>; the reducer receives both the customer record and its orders and outputs <code>(name, total)</code>. The driver <code>run_mr</code> is given.</p>`,
starter:`def run_mr(records, mapper, reducer):
    groups = {}
    for r in records:
        for k, v in mapper(r):
            groups.setdefault(k, []).append(v)
    out = []
    for k in sorted(groups):
        out.extend(reducer(k, groups[k]))
    return out

def mapper(rec):
    table, row = rec
    if table == 'C':            # row = (cust_id, name)
        return [(row[0], ('C', row[1]))]
    # TODO: orders: row = (order_id, cust_id, amount)
    return []

def reducer(cust_id, values):
    # TODO: find the name, sum the amounts, emit (name, total); skip customers without orders
    return []
`,
solution:`def run_mr(records, mapper, reducer):
    groups = {}
    for r in records:
        for k, v in mapper(r):
            groups.setdefault(k, []).append(v)
    out = []
    for k in sorted(groups):
        out.extend(reducer(k, groups[k]))
    return out

def mapper(rec):
    table, row = rec
    if table == 'C':
        return [(row[0], ('C', row[1]))]
    return [(row[1], ('O', row[2]))]

def reducer(cust_id, values):
    names = [v[1] for v in values if v[0] == 'C']
    amounts = [v[1] for v in values if v[0] == 'O']
    if not names or not amounts:
        return []
    return [(names[0], sum(amounts))]
`,
tests:`recs = [('C',(1,'An')),('C',(2,'Binh')),('C',(3,'Chi')),
        ('O',(10,1,30)),('O',(11,2,50)),('O',(12,1,20)),('O',(13,1,50)),('O',(14,2,10))]
res = run_mr(recs, mapper, reducer)
assert res == [('An',100),('Binh',60)], 'expected [(An,100),(Binh,60)] (Chi has no orders), got %r' % (res,)
`,
hints:['Orders must be keyed by their customer id (second field).','In the reducer separate values by their tag, then sum the O amounts.']},
{id:'star-fact',title:'Build the fact table',level:'easy',kind:'implement',
prompt:`<p>Practical 30, step 1 (SQLite). Create <code>fact_sales(orderDate, customerNumber, productCode, quantity, amount)</code> from <code>orders</code> and <code>orderdetails</code> with <code>amount = quantityOrdered * priceEach</code> (CREATE TABLE ... AS SELECT). Then finish with <code>SELECT COUNT(*), ROUND(SUM(amount),2) FROM fact_sales;</code>.</p>`,
starter:`-- TODO: CREATE TABLE fact_sales AS SELECT ...
SELECT COUNT(*), ROUND(SUM(amount), 2) FROM fact_sales;`,
solution:`CREATE TABLE fact_sales AS
SELECT o.orderDate, o.customerNumber, d.productCode,
       d.quantityOrdered AS quantity, d.quantityOrdered * d.priceEach AS amount
FROM orders o JOIN orderdetails d USING (orderNumber);
SELECT COUNT(*), ROUND(SUM(amount), 2) FROM fact_sales;`,
tests:`n, tot = db.execute('SELECT COUNT(*), ROUND(SUM(quantityOrdered*priceEach),2) FROM orderdetails').fetchone()
assert rows == [(n, tot)], 'expected %r, got %r' % ((n, tot), rows)
cs = [r[1] for r in db.execute('PRAGMA table_info(fact_sales)')]
assert cs == ['orderDate','customerNumber','productCode','quantity','amount'], 'columns: %r' % cs`,
hints:['JOIN orders and orderdetails USING (orderNumber).','Alias the product with AS quantity and AS amount.']},
{id:'star-rollup',title:'Sales per product line and year with subtotals',level:'medium',kind:'implement',
setup:STAR_SETUP,
prompt:`<p>Practical 30 (WITH ROLLUP, emulated). Tables <code>fact_sales</code> and <code>dim_date(orderDate, month, quarter, year)</code> exist. Return <code>productLine, year, sales</code> (sales = SUM(amount) rounded to 2): one row per (productLine, year), one subtotal row per productLine with year NULL, and one grand total row with both NULL. SQLite has no <code>WITH ROLLUP</code>, so combine three GROUP BY queries with <code>UNION ALL</code>.</p>`,
starter:`SELECT p.productLine, t.year, ROUND(SUM(f.amount), 2) AS sales
FROM fact_sales f
JOIN products p USING (productCode)
JOIN dim_date t USING (orderDate)
GROUP BY p.productLine, t.year;
-- TODO: add subtotal and grand-total queries with UNION ALL`,
solution:`SELECT p.productLine, t.year, ROUND(SUM(f.amount), 2) AS sales
FROM fact_sales f JOIN products p USING (productCode) JOIN dim_date t USING (orderDate)
GROUP BY p.productLine, t.year
UNION ALL
SELECT p.productLine, NULL, ROUND(SUM(f.amount), 2)
FROM fact_sales f JOIN products p USING (productCode)
GROUP BY p.productLine
UNION ALL
SELECT NULL, NULL, ROUND(SUM(f.amount), 2) FROM fact_sales f;`,
tests:`base = db.execute("SELECT p.productLine, t.year, ROUND(SUM(f.amount),2) FROM fact_sales f JOIN products p USING(productCode) JOIN dim_date t USING(orderDate) GROUP BY 1,2").fetchall()
sub = db.execute("SELECT p.productLine, NULL, ROUND(SUM(f.amount),2) FROM fact_sales f JOIN products p USING(productCode) GROUP BY 1").fetchall()
tot = db.execute("SELECT NULL, NULL, ROUND(SUM(amount),2) FROM fact_sales").fetchall()
want = sorted(base + sub + tot, key=lambda r: tuple(str(x) for x in r))
got = sorted(rows, key=lambda r: tuple(str(x) for x in r))
assert len(rows) == len(want), 'expected %d rows (detail + subtotals + grand total), got %d' % (len(want), len(rows))
assert got == want, 'rows differ from the expected ROLLUP result'`,
hints:['Second query: GROUP BY productLine only, select NULL for year.','Third query: no GROUP BY, NULL, NULL and the grand SUM.']},
{id:'star-crosstab',title:'Cross-tab: one column per year',level:'medium',kind:'fill',
setup:STAR_SETUP,
prompt:`<p>Pivot with CASE (practical 30, second query). One row per product line, columns <code>productLine, y2003, y2004, y2005</code> with rounded sales per year (use 0 when there are none). Order by productLine.</p>`,
starter:`SELECT p.productLine,
  ROUND(SUM(CASE WHEN t.year = 2003 THEN f.amount ELSE 0 END), 2) AS y2003,
  ROUND(SUM(CASE WHEN t.year = ___ THEN f.amount ELSE 0 END), 2) AS y2004,
  -- TODO: y2005
FROM fact_sales f
JOIN products p USING (productCode)
JOIN dim_date t USING (orderDate)
GROUP BY p.productLine
ORDER BY p.productLine;`,
solution:`SELECT p.productLine,
  ROUND(SUM(CASE WHEN t.year = 2003 THEN f.amount ELSE 0 END), 2) AS y2003,
  ROUND(SUM(CASE WHEN t.year = 2004 THEN f.amount ELSE 0 END), 2) AS y2004,
  ROUND(SUM(CASE WHEN t.year = 2005 THEN f.amount ELSE 0 END), 2) AS y2005
FROM fact_sales f
JOIN products p USING (productCode)
JOIN dim_date t USING (orderDate)
GROUP BY p.productLine
ORDER BY p.productLine;`,
tests:`assert cols == ['productLine','y2003','y2004','y2005'], 'columns: %r' % (cols,)
want = {}
for pl, y, s in db.execute("SELECT p.productLine, t.year, SUM(f.amount) FROM fact_sales f JOIN products p USING(productCode) JOIN dim_date t USING(orderDate) GROUP BY 1,2"):
    want.setdefault(pl, {})[y] = s
assert len(rows) == len(want), 'one row per product line expected'
for r in rows:
    for i, y in enumerate((2003, 2004, 2005)):
        assert abs((r[i+1] or 0) - want[r[0]].get(y, 0)) < 0.01, '%s %d wrong: %r' % (r[0], y, r[i+1])
assert [r[0] for r in rows] == sorted(want), 'order by productLine'`,
hints:['Copy the y2004 line and change the year.','Remove the TODO comment line - a comment cannot sit between SELECT columns without the column after it!']},
{id:'star-window',title:'Top product line per year (window function)',level:'hard',kind:'implement',
setup:STAR_SETUP,
prompt:`<p>Use a window function. For each <code>year</code>, rank product lines by total sales with <code>RANK() OVER (PARTITION BY year ORDER BY sales DESC)</code> and return only the best one: columns <code>year, productLine, sales, rnk</code> (sales rounded to 2), ordered by year. Hint: aggregate in a subquery or CTE first.</p>`,
starter:`WITH s AS (
  SELECT t.year, p.productLine, ROUND(SUM(f.amount), 2) AS sales
  FROM fact_sales f
  JOIN products p USING (productCode)
  JOIN dim_date t USING (orderDate)
  GROUP BY t.year, p.productLine
)
SELECT * FROM s;
-- TODO: add the rank and keep rank 1`,
solution:`WITH s AS (
  SELECT t.year, p.productLine, ROUND(SUM(f.amount), 2) AS sales
  FROM fact_sales f
  JOIN products p USING (productCode)
  JOIN dim_date t USING (orderDate)
  GROUP BY t.year, p.productLine
), r AS (
  SELECT year, productLine, sales,
         RANK() OVER (PARTITION BY year ORDER BY sales DESC) AS rnk
  FROM s
)
SELECT year, productLine, sales, rnk FROM r WHERE rnk = 1 ORDER BY year;`,
tests:`assert cols == ['year','productLine','sales','rnk'], 'columns: %r' % (cols,)
ref = db.execute("""WITH s AS (SELECT t.year y, p.productLine pl, ROUND(SUM(f.amount),2) sales FROM fact_sales f JOIN products p USING(productCode) JOIN dim_date t USING(orderDate) GROUP BY 1,2)
SELECT y, pl, sales FROM s a WHERE sales = (SELECT MAX(sales) FROM s b WHERE b.y = a.y) ORDER BY y""").fetchall()
assert [r[:3] for r in rows] == ref, 'expected %r, got %r' % (ref, rows)
assert all(r[3] == 1 for r in rows), 'rnk must be 1'
assert 'over' in code.lower(), 'use a window function (OVER)'`,
hints:['A window function cannot be filtered in the same SELECT: wrap it in a CTE or subquery.','RANK() OVER (PARTITION BY year ORDER BY sales DESC) AS rnk, then WHERE rnk = 1.']},
{id:'assoc-rules',title:'Support and confidence',level:'medium',kind:'implement',lang:'python',
prompt:`<p>Practical 31. <code>baskets</code> is a list of sets. Write <code>support(baskets, items)</code> (fraction of baskets containing all <code>items</code>), <code>confidence(baskets, X, Y)</code> (support of X+Y divided by support of X) and <code>strong_rules(baskets, rules, minsup, minconf)</code> returning the list of <code>(X, Y)</code> pairs from <code>rules</code> that meet both minimums.</p>`,
starter:`def support(baskets, items):
    return 0.0

def confidence(baskets, X, Y):
    return 0.0

def strong_rules(baskets, rules, minsup, minconf):
    return []
`,
solution:`def support(baskets, items):
    items = set(items)
    return sum(1 for b in baskets if items <= b) / len(baskets)

def confidence(baskets, X, Y):
    return support(baskets, set(X) | set(Y)) / support(baskets, X)

def strong_rules(baskets, rules, minsup, minconf):
    return [(X, Y) for X, Y in rules
            if support(baskets, set(X) | set(Y)) >= minsup and confidence(baskets, X, Y) >= minconf]
`,
tests:`B = [{'bread','milk'}, {'bread','diaper','beer','eggs'}, {'milk','diaper','beer','cola'},
     {'bread','milk','diaper','beer'}, {'bread','milk','diaper','cola'}]
assert abs(support(B, {'diaper','beer'}) - 0.6) < 1e-9, 'support {diaper,beer} should be 0.6'
assert abs(confidence(B, {'diaper'}, {'beer'}) - 0.75) < 1e-9, 'diaper=>beer confidence 0.75'
assert abs(confidence(B, {'beer'}, {'diaper'}) - 1.0) < 1e-9, 'beer=>diaper confidence 1.0'
rules = [({'bread'},{'milk'}), ({'beer'},{'diaper'}), ({'diaper'},{'beer'}), ({'milk','diaper'},{'cola'})]
got = strong_rules(B, rules, 0.5, 0.7)
assert got == rules[:3], 'only the last rule should be dropped, got %r' % (got,)
`,
hints:['items <= basket tests the subset relation for sets.','Confidence = support(X union Y) / support(X).']},
{id:'kmeans-step',title:'One k-means step',level:'hard',kind:'implement',lang:'python',
prompt:`<p>Clustering by hand. <code>kmeans_step(points, centroids)</code> assigns every 2-D point to the nearest centroid (squared Euclidean distance; ties go to the lower index) and returns <code>(labels, new_centroids)</code> where each new centroid is the mean of its points (keep the old centroid if a cluster is empty).</p>`,
starter:`def kmeans_step(points, centroids):
    labels = []
    return labels, centroids
`,
solution:`def kmeans_step(points, centroids):
    labels = []
    for (x, y) in points:
        d = [(x - cx) ** 2 + (y - cy) ** 2 for cx, cy in centroids]
        labels.append(d.index(min(d)))
    new = []
    for k, c in enumerate(centroids):
        mem = [p for p, l in zip(points, labels) if l == k]
        if mem:
            new.append((sum(p[0] for p in mem) / len(mem), sum(p[1] for p in mem) / len(mem)))
        else:
            new.append(c)
    return labels, new
`,
tests:`pts = [(1,1),(2,1),(4,3),(5,4)]
labels, cents = kmeans_step(pts, [(1,1),(5,4)])
assert labels == [0,0,1,1], 'labels should be [0,0,1,1], got %r' % (labels,)
assert cents == [(1.5,1.0),(4.5,3.5)], 'new centroids wrong: %r' % (cents,)
labels, cents = kmeans_step(pts, [(0,0),(100,100),(2,2)])
assert labels == [2,2,2,2] or labels.count(1) == 0, 'empty cluster handling'
assert cents[1] == (100,100), 'an empty cluster keeps its centroid'
`,
hints:['d.index(min(d)) gives the nearest centroid index.','Mean = sum / len for x and y separately.']}
]
});
})();
