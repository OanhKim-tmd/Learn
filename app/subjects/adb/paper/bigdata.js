window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'bigdata', items: [

{ id:'b01-vs', title:'The Vs of big data', type:'short', marks:3, level:'easy', minutes:4, lang:'text',
  prompt:`(a) Name and explain the <b>3 Vs</b> of big data. (b) Name the four additional Vs of the 7-V model and say in one phrase what each means.`,
  answer:`(a) Volume: terabytes to petabytes of data. Velocity: data arrives fast, from batch to near real time (streams, clicks, sensors). Variety: structured, semi-structured (JSON, logs) and unstructured data.
(b) Veracity: can we trust the data (noise, bias, gaps). Variability: meaning and format of data change over time. Visualization: data shown so that people understand it. Value: the reason to collect the data at all.`,
  explain:`The lecture lists Volume, Velocity, Variety as the core and adds Veracity, Variability, Visualization, Value for 7 Vs.`,
  rubric:['1: Volume, Velocity, Variety named with correct meaning','1: Veracity and Variability correct','1: Visualization and Value correct'],
  pitfalls:['Confusing Variety (types of data) with Variability (meaning changing over time).'] },

{ id:'b02-hdfs-blocks', title:'A 300 MB file in HDFS', type:'calc', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`HDFS uses a block size of 128 MB and replication factor 3. A file of 300 MB is stored. (a) List the blocks and their sizes. (b) How many block copies exist? (c) How much disk space is used in total? (d) Which component stores the block locations and which stores the data?`,
  answer:`(a) 3 blocks: B1 = 128 MB, B2 = 128 MB, B3 = 300 - 256 = 44 MB (the last block is not padded).
(b) 3 blocks x 3 replicas = 9 block copies.
(c) 3 x 300 MB = 900 MB on disk (not 9 x 128 MB).
(d) The NameNode keeps the metadata (file -> blocks -> DataNodes) in RAM; the DataNodes store the block data. The client asks the NameNode for locations and then reads the DataNodes directly.`,
  explain:`A partial last block only takes the space of its real size in HDFS. Common wrong answer: 9 x 128 = 1152 MB.`,
  rubric:['1: blocks 128, 128, 44','1: 9 copies','1: 900 MB','1: NameNode metadata vs DataNode data'],
  pitfalls:['Padding the last block to 128 MB.'] },

{ id:'b03-hdfs-crash', title:'DataNode failure', type:'calc', marks:5, level:'medium', minutes:7, lang:'text',
  prompt:`A 300 MB file (blocks B1, B2, B3; replication 3) is placed on DataNodes DN1-DN4 so that no node holds two copies of the same block. (a) Give one valid placement. (b) DN2 crashes: is the file still readable? (c) Which copies must be re-created and on which nodes? (d) What is the maximum number of simultaneous node failures that is guaranteed not to lose any block?`,
  answer:`(a) B1: DN1, DN2, DN3. B2: DN2, DN3, DN4. B3: DN1, DN3, DN4.
(b) Yes. B1 still on DN1, DN3; B2 on DN3, DN4; B3 is not affected (DN1, DN3, DN4).
(c) B1 and B2 dropped to 2 copies. NameNode orders re-replication: B1 to DN4 (the only node without it), B2 to DN1.
(d) 2 failures (3 replicas on 3 different nodes: at least one copy survives).`,
  explain:`The NameNode notices missing heartbeats from DN2, finds under-replicated blocks, and copies them from a surviving DataNode to a node that does not hold the block yet. With replication r, r-1 failures are tolerated.`,
  rubric:['1: placement valid, 3 distinct nodes per block','1: still readable, with reason','2: B1 -> DN4, B2 -> DN1 (1 each)','1: r-1 = 2 failures'],
  pitfalls:['Putting two copies of a block on the same DataNode.'] },

{ id:'b04-small-files', title:'Small files problem', type:'calc', marks:4, level:'medium', minutes:6, lang:'text',
  prompt:`The NameNode stores about 150 bytes of metadata in RAM per file and per block. You must store 1 TB (= 1,048,576 MB) of data. Compare (a) 1,048,576 files of 1 MB with (b) 8,192 files of 128 MB (block 128 MB). Count objects (file + its blocks) and NameNode RAM for each, then state the lesson.`,
  answer:`(a) 1,048,576 files, 1 block each: 2 x 1,048,576 = 2,097,152 objects x 150 B = about 300 MB RAM.
(b) 8,192 files, 1 block each: 2 x 8,192 = 16,384 objects x 150 B = about 2.3 MB RAM.
Same data, 128 times more metadata for small files. The NameNode keeps all metadata in RAM, so pack small records into big files (and HDFS is write-once, read-many, append only).`,
  explain:`1 TB is the same in both cases; only the number of files changes (factor 128). The metadata, not the data size, limits the NameNode.`,
  rubric:['1: objects (a) 2,097,152','1: RAM (a) about 300 MB','1: (b) 16,384 objects, about 2.3 MB','1: conclusion pack into big files'],
  pitfalls:['Forgetting that each file also has block entries.'] },

{ id:'b05-sharding', title:'Range vs hash sharding', type:'calc', marks:6, level:'medium', minutes:7, lang:'text',
  prompt:`Three databases hold users: DB1 user_id 1..100,000, DB2 100,001..200,000, DB3 200,001..300,000 (range sharding). A second design uses hash sharding with shard = user_id MOD 3 (remainder 0, 1, 2 give DB1, DB2, DB3). For each query say which shards are contacted in both designs: (a) user_id = 150000 (b) user_id = 250001 (c) user_id BETWEEN 95000 AND 105000. (d) Which design is better for (c), and which for even load?`,
  answer:`(a) Range: DB2. Hash: 150000 MOD 3 = 0, so one shard (DB1).
(b) Range: DB3. Hash: 250001 MOD 3 = 2, so one shard (DB3).
(c) Range: DB1 and DB2 (95000-100000 and 100001-105000). Hash: all 3 shards (neighbouring ids are spread over every remainder).
(d) Range is better for range queries (few shards). Hash gives an even spread of data and load (no hot last shard when ids grow). Cross-shard queries and joins are the application's problem.`,
  explain:`A router maps user_id to a shard. Range keeps neighbours together (good ranges, risk of hot spots); hash spreads evenly (good point queries, ranges hit all shards).`,
  rubric:['1: (a) both designs','1: (b) both designs','2: (c) range DB1+DB2, hash all 3','2: (d) trade-off range vs hash'],
  pitfalls:['Saying a BETWEEN query hits one shard under hash sharding.'] },

{ id:'b06-cap', title:'Replication and CAP', type:'short', marks:3, level:'medium', minutes:4, lang:'text',
  prompt:`Replica A holds x = 2 (just written), replica B still holds x = 1, and the network between them is partitioned. A client reads x from B. (a) What can B do? (b) State the CAP choice in each case.`,
  answer:`(a) B can answer 1 (available but stale) or refuse the request / wait (consistent but not available).
(b) Answering 1 = choose A (availability) over C. Refusing = choose C (consistency) over A. During a network partition (P) we cannot have both.`,
  explain:`CAP: when a partition happens, choose availability or consistency. Replicas give availability but cost consistency.`,
  rubric:['1: stale answer option','1: refuse option','1: A vs C under partition'] },

{ id:'b07-mr-wordcount', title:'Word count: map and reduce', type:'write', marks:5, level:'easy', minutes:6, lang:'python',
  prompt:`Write the pseudo-code (Python style) of <code>map(doc_id, text)</code> and <code>reduce(word, counts)</code> that count how often each word occurs in a set of documents. Use <code>emit(key, value)</code>. Then say what the shuffle and sort step does between them.`,
  answer:`def map(doc_id, text):
    for word in text.split():
        emit(word, 1)

def reduce(word, counts):
    emit(word, sum(counts))

# Shuffle and sort: groups all intermediate pairs by key, so that all values of one word
# (word, [1,1,1,...]) arrive together at the same reducer.`,
  explain:`The programmer writes only map and reduce; the system handles parallelism, shuffle, coordination and failures. A combiner (same code as reduce) could pre-add counts on the map side.`,
  rubric:['2: map emits (word, 1) for every word','2: reduce sums the list and emits (word, total)','1: shuffle groups by key to one reducer'],
  pitfalls:['Emitting the whole text as key, or counting in the mapper without a reducer.'] },

{ id:'b08-mr-trace', title:'Word count by hand with 2 reducers', type:'trace', marks:6, level:'medium', minutes:9, lang:'text',
  prompt:`Input (3 lines = 3 map tasks):<pre>big data needs big clusters
spark keeps data in memory
hadoop keeps data on disk</pre>Use word count. (a) Write the map output of each line. (b) Shuffle: reducer R1 takes words a-m, R2 takes words n-z. Write the input of R1 and R2 (sorted by key). (c) Write the output of R1 and R2. (d) How many pairs does each reducer receive? Is it fair, and what does Hadoop do instead?`,
  answer:`(a) line1: (big,1) (data,1) (needs,1) (big,1) (clusters,1)
    line2: (spark,1) (keeps,1) (data,1) (in,1) (memory,1)
    line3: (hadoop,1) (keeps,1) (data,1) (on,1) (disk,1)
(b) R1 in: big [1,1], clusters [1], data [1,1,1], disk [1], hadoop [1], in [1], keeps [1,1], memory [1]
    R2 in: needs [1], on [1], spark [1]
(c) R1 out: (big,2) (clusters,1) (data,3) (disk,1) (hadoop,1) (in,1) (keeps,2) (memory,1)
    R2 out: (needs,1) (on,1) (spark,1)
(d) 15 pairs in total: R1 gets 12, R2 gets 3. Not fair (skewed load). Hadoop hashes the key (hash(key) MOD number of reducers) instead of splitting by first letter.`,
  explain:`Count the pairs: 5 + 5 + 5 = 15. R1: big 2 + clusters 1 + data 3 + disk 1 + hadoop 1 + in 1 + keeps 2 + memory 1 = 12.`,
  rubric:['2: map output of 3 lines','2: shuffled groups with correct value lists','1: reduce output','1: 12 vs 3 and hash partitioner'],
  pitfalls:['Forgetting to group identical keys before reduce (e.g. data [1,1,1]).'] },

{ id:'b09-mr-sum', title:'One aggregation, three ways', type:'write', marks:8, level:'medium', minutes:12, lang:'python',
  prompt:`Table <code>orders(customer, amount)</code> has rows: (An,30) (Binh,50) (An,20) (Chi,40) (Binh,10) (An,50). Task: total amount per customer, keeping only totals above 50.<br>(a) Write the SQL. (b) Write map() and reduce() pseudo-code. (c) Trace map output, groups and result. (d) Write the PySpark version with <code>reduceByKey</code> starting from <code>sparkContext.parallelize</code>. Where does the filter go in each version?`,
  answer:`(a) SELECT customer, SUM(amount)
    FROM orders
    GROUP BY customer
    HAVING SUM(amount) > 50;
(b) def map(row_id, r):
        emit(r.customer, r.amount)

    def reduce(customer, amounts):
        total = sum(amounts)
        if total > 50:
            emit(customer, total)
(c) Map: (An,30) (Binh,50) (An,20) (Chi,40) (Binh,10) (An,50)
    Groups: An [30,20,50], Binh [50,10], Chi [40]
    Totals: (An,100) (Binh,60) (Chi,40); result above 50: (An,100) (Binh,60)
(d) orders = spark.sparkContext.parallelize(
        [("An", 30), ("Binh", 50), ("An", 20),
         ("Chi", 40), ("Binh", 10), ("An", 50)])
    totals = orders.reduceByKey(lambda a, b: a + b)
    print(totals.filter(lambda kv: kv[1] > 50).collect())
Filter position: HAVING in SQL, inside reduce (after the sum) in MapReduce, filter after reduceByKey in Spark. It must come after the aggregation, not before.`,
  explain:`Filtering rows with amount > 50 before the sum would give a different, wrong result (An would lose 30 and 20). The condition is on the total, so it is a HAVING.`,
  rubric:['1: SQL with HAVING','2: map and reduce with the test after the sum','2: trace map, groups, result','2: PySpark reduceByKey then filter','1: filter after aggregation'],
  pitfalls:['Filtering amount > 50 before summing.'] },

{ id:'b10-mr-avg', title:'Average per key in MapReduce', type:'write', marks:6, level:'hard', minutes:9, lang:'python',
  prompt:`Input pairs (department, salary): (IT,10) (HR,6) (IT,20) (IT,30) (HR,8). Write map() and reduce() to compute the average salary per department. (a) Why can reduce not simply be used as a combiner if it outputs an average? (b) Make it combiner-safe by emitting (sum, count) pairs. (c) Trace your solution on the input.`,
  answer:`(a) An average of partial averages is wrong (avg is not associative): avg(avg(10,20), 30) = 22.5, true average = 20.
(b) def map(k, r):
        emit(r.dept, (r.salary, 1))

    def combine(dept, pairs):       # also valid as partial step
        emit(dept, (sum(s for s, c in pairs), sum(c for s, c in pairs)))

    def reduce(dept, pairs):
        s = sum(p[0] for p in pairs)
        c = sum(p[1] for p in pairs)
        emit(dept, s / c)
(c) Map: (IT,(10,1)) (HR,(6,1)) (IT,(20,1)) (IT,(30,1)) (HR,(8,1))
    Groups: IT [(10,1),(20,1),(30,1)], HR [(6,1),(8,1)]
    Reduce: IT sum 60, count 3 -> 20; HR sum 14, count 2 -> 7
    Output: (IT,20) (HR,7)`,
  explain:`Sum and count are associative, so partial (sum,count) pairs can be merged anywhere (combiner, reducer in any order). The ratio is computed only at the end.`,
  rubric:['1: average of averages is wrong, with reason or example','2: map emits (salary, 1) pairs','1: reduce adds sums and counts, divides at the end','2: trace groups and final (IT,20) (HR,7)'],
  pitfalls:['Reducer that averages the values and also used as combiner.'] },

{ id:'b11-mr-max', title:'Maximum per key', type:'write', marks:4, level:'easy', minutes:5, lang:'python',
  prompt:`Input (city, temperature): (HN,31) (HCM,35) (HN,33) (HCM,34) (DN,30). Write map and reduce that output the highest temperature per city, and give the final output.`,
  answer:`def map(row_id, r):
    emit(r.city, r.temp)

def reduce(city, temps):
    emit(city, max(temps))

Groups: HN [31,33], HCM [35,34], DN [30]
Output: (HN,33) (HCM,35) (DN,30)`,
  explain:`max is associative and commutative, so the same function can also be the combiner. SQL equivalent: SELECT city, MAX(temp) FROM t GROUP BY city.`,
  rubric:['1: map emits (city, temp)','1: reduce uses max over the list','2: groups and output correct'] },

{ id:'b12-mr-join', title:'Reduce-side join', type:'write', marks:7, level:'hard', minutes:10, lang:'python',
  prompt:`<code>customers(id, name)</code>: (1,An) (2,Binh). <code>orders(order_id, cust_id, amount)</code>: (101,1,30) (102,2,50) (103,1,20) (104,3,5). Write map and reduce for the inner join (name, amount) of the two files, and trace the intermediate pairs and the output.`,
  answer:`def map_customers(row_id, c):
    emit(c.id, ("C", c.name))

def map_orders(row_id, o):
    emit(o.cust_id, ("O", o.amount))

def reduce(cust_id, values):
    names   = [v[1] for v in values if v[0] == "C"]
    amounts = [v[1] for v in values if v[0] == "O"]
    for n in names:
        for a in amounts:
            emit(n, a)

Map output: (1,(C,An)) (2,(C,Binh)) (1,(O,30)) (2,(O,50)) (1,(O,20)) (3,(O,5))
Groups: 1 [(C,An),(O,30),(O,20)]; 2 [(C,Binh),(O,50)]; 3 [(O,5)]
Output: (An,30) (An,20) (Binh,50)   (customer 3 has no match: dropped)`,
  explain:`Both mappers use the join key as the output key and tag the value with its source; the shuffle brings matching rows to the same reducer, which forms the cross product per key. Same as SELECT name, amount FROM customers c JOIN orders o ON c.id = o.cust_id.`,
  rubric:['2: both mappers emit join key with source tag','2: reducer separates sources and pairs them','1: map output / groups','2: correct output, key 3 dropped'],
  pitfalls:['Not tagging the source of each value.'] },

{ id:'b13-mr-index', title:'Inverted index', type:'write', marks:5, level:'medium', minutes:8, lang:'python',
  prompt:`Documents: 1 = "big data", 2 = "data lake", 3 = "big lake data". Write map and reduce that build an inverted index (word -> sorted list of document ids, no duplicates) and give the output.`,
  answer:`def map(doc_id, text):
    for word in set(text.split()):
        emit(word, doc_id)

def reduce(word, doc_ids):
    emit(word, sorted(set(doc_ids)))

Map: (big,1) (data,1) (data,2) (lake,2) (big,3) (lake,3) (data,3)
Groups: big [1,3], data [1,2,3], lake [2,3]
Output: (big,[1,3]) (data,[1,2,3]) (lake,[2,3])`,
  explain:`Key = word, value = doc id; the reducer only collects the list. Using set avoids duplicate ids when a word repeats in a document.`,
  rubric:['2: map emits (word, doc_id)','1: reduce sorted unique list','2: correct groups and output'] },

{ id:'b14-mr-debug', title:'Debug: wrong average with combiner', type:'debug', marks:4, level:'hard', minutes:6, lang:'python',
  prompt:`A student computes the average salary per department with this job, and the same reduce function is also configured as the combiner:<pre>def map(k, r):
    emit(r.dept, r.salary)

def reduce(dept, salaries):
    emit(dept, sum(salaries) / len(salaries))</pre>Mapper A has IT salaries 10, 20 and mapper B has IT salary 30. (a) What does the job return for IT? (b) Fix the code.`,
  answer:`(a) Combiner on A gives (IT,15), on B gives (IT,30); the reducer averages [15,30] = 22.5. True average = 60/3 = 20. Wrong.
(b) def map(k, r):
        emit(r.dept, (r.salary, 1))

    def reduce(dept, pairs):          # also used as combiner (returns a pair)
        emit(dept, (sum(p[0] for p in pairs), sum(p[1] for p in pairs)))

    # final step: avg = total / count
Bug: avg is not associative; combine (sum, count) and divide only at the end.`,
  explain:`A combiner must be associative and its output type must equal the map output type. avg fails both.`,
  rubric:['1: 22.5 instead of 20','1: reason: average of averages','2: sum and count pairs, division at the end'] },

{ id:'b15-hive', title:'Hive word count and explode', type:'complete', marks:4, level:'medium', minutes:6, lang:'sql',
  prompt:`Table <code>docs(line STRING)</code> holds the lines "a b a" and "b c". Complete the Hive query that counts words:<pre>SELECT word, COUNT(*) AS n
FROM (SELECT ______(______(line, ' ')) AS word FROM docs) w
GROUP BY ______;</pre>Give the result, and say what Hive does with the query.`,
  answer:`SELECT word, COUNT(*) AS n
FROM (SELECT explode(split(line, ' ')) AS word FROM docs) w
GROUP BY word;

split gives arrays [a,b,a] and [b,c]; explode makes one row per element: a, b, a, b, c.
Result: (a,2) (b,2) (c,1).
Hive (like Pig, SCOPE) translates the SQL into MapReduce jobs: map = split/explode, shuffle on word, reduce = count.`,
  explain:`SQL-on-Hadoop gives a declarative interface; the engine generates the map/reduce plan (or Spark/Tez jobs).`,
  rubric:['1: explode(split(line, space))','1: GROUP BY word','1: result a2 b2 c1','1: Hive compiles to MapReduce'] },

{ id:'b16-mr-vs-spark', title:'MapReduce vs Spark', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`Compare MapReduce and Spark: (a) where intermediate results go, (b) typical use, (c) fault tolerance, (d) programming scope.`,
  answer:`(a) MapReduce writes every step to disk (HDFS): heavy disk I/O. Spark keeps intermediate results in memory (RDDs).
(b) MapReduce: simple large batch jobs. Spark: pipelines of many steps, iterative and interactive use.
(c) MapReduce re-runs failed tasks and replicates output in HDFS. Spark remembers the lineage of an RDD and recomputes a lost partition (no replication).
(d) MapReduce: only map and reduce. Spark: one engine for batch, SQL, streaming and ML with DataFrames.`,
  explain:`The key difference is in-memory computation, which makes multi-step jobs much faster.`,
  rubric:['1: disk vs memory','1: use cases','1: lineage recomputation','1: one engine, more APIs'] },

{ id:'b17-rdd-actions', title:'Transformations, actions, lazy evaluation', type:'short', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`(a) Classify as transformation (T) or action (A): map, count, filter, collect, reduceByKey, flatMap, take, saveAsTextFile, join, groupBy. (b) What is lazy evaluation and what are its benefits? (c) What is a lineage?`,
  answer:`(a) T: map, filter, reduceByKey, flatMap, join, groupBy. A: count, collect, take, saveAsTextFile.
(b) Transformations only build a plan (a DAG); nothing runs until an action is called. Spark can optimise the whole plan and avoid computing unused data.
(c) The lineage is the recorded recipe of how an RDD was built from other RDDs; a lost partition is recomputed from it.`,
  explain:`RDD: read-only, partitioned over machines. Transformations are lazy; actions run the job.`,
  rubric:['1: transformations correct','1: actions correct','1: nothing runs before an action, DAG optimisation','1: lineage'],
  pitfalls:['Calling reduceByKey or collect wrongly.'] },

{ id:'b18-spark-wc', title:'PySpark word count', type:'complete', marks:5, level:'easy', minutes:7, lang:'python',
  prompt:`Complete the RDD word count and name transformations and action:<pre>lines = spark.sparkContext.textFile("hdfs:///data/tiger.txt")
counts = (lines.______(lambda l: l.split())
               .______(lambda w: (w, 1))
               .______(lambda a, b: a + b))
counts.______("hdfs:///data/out")</pre>`,
  answer:`counts = (lines.flatMap(lambda l: l.split())
               .map(lambda w: (w, 1))
               .reduceByKey(lambda a, b: a + b))
counts.saveAsTextFile("hdfs:///data/out")

flatMap, map, reduceByKey = transformations (lazy); saveAsTextFile = action that triggers the job.`,
  explain:`flatMap gives one element per word (map would give one list per line). reduceByKey adds the 1s per word, locally first and then after shuffle.`,
  rubric:['1: flatMap','1: map to (w,1)','1: reduceByKey','1: saveAsTextFile','1: identifies transformations vs action'] },

{ id:'b19-rdd-trace', title:'Trace RDD code', type:'trace', marks:5, level:'medium', minutes:7, lang:'python',
  prompt:`<pre>rdd = sc.parallelize([("a",1),("b",2),("a",3),("b",4),("c",5)])
t = rdd.reduceByKey(lambda x, y: x + y)
print(t.filter(lambda kv: kv[1] &gt; 4).collect())
l = sc.parallelize(["a b", "c"])
print(l.map(lambda s: s.split()).collect())
print(l.flatMap(lambda s: s.split()).collect())</pre>Write the three outputs (order of the first may vary) and say when the job actually runs.`,
  answer:`t = [("a",4), ("b",6), ("c",5)]
1st print: [('b', 6), ('c', 5)]   (order not guaranteed)
2nd print: [['a', 'b'], ['c']]    (map: one list per line)
3rd print: ['a', 'b', 'c']        (flatMap: flattened)
The jobs run at each collect() (action); parallelize, reduceByKey, filter, map, flatMap only build the plan.`,
  explain:`The sums are a = 1 + 3 = 4, b = 2 + 4 = 6, c = 5; keep values greater than 4, so a is dropped.`,
  rubric:['2: first output','1: map output','1: flatMap output','1: executes at the action'],
  pitfalls:['Keeping a (4 is not greater than 4).'] },

{ id:'b20-dependencies', title:'Narrow vs wide dependencies', type:'short', marks:4, level:'hard', minutes:5, lang:'text',
  prompt:`(a) Define narrow and wide dependencies in Spark and classify map, filter, flatMap, reduceByKey, groupBy, join. (b) Which one causes a shuffle and why does it matter?`,
  answer:`(a) Narrow: each output partition depends on one input partition (map, filter, flatMap); computed locally, can be pipelined. Wide: an output partition depends on many input partitions (reduceByKey, groupBy, join): data must be redistributed by key.
(b) Wide dependencies cause a shuffle: network and disk transfer, a stage boundary in the DAG, the costly part of a job. Hence prefer reduceByKey (pre-aggregates before the shuffle) over groupBy and reduce data early with filter.`,
  explain:`A shuffle splits a Spark job into stages, the same shuffle as between MapReduce map and reduce. (join of co-partitioned inputs can be narrow, but in general it is wide.)`,
  rubric:['1: narrow definition','1: wide definition','1: correct classification','1: wide = shuffle, stage boundary, cost'] },

{ id:'b21-cache', title:'Caching and lineage', type:'short', marks:3, level:'medium', minutes:4, lang:'python',
  prompt:`An RDD <code>big = lines.filter(...).map(...)</code> is used by two actions: <code>big.count()</code> and <code>big.take(5)</code>. (a) How many times is it computed without caching? (b) Write the line that fixes it. (c) What happens if a cached partition is lost?`,
  answer:`(a) Twice: each action recomputes the whole lineage from the file.
(b) big = lines.filter(...).map(...).cache()    # or persist(); first action fills the cache
(c) Spark recomputes the lost partition from its lineage (no replication needed).`,
  explain:`Caching keeps the data in memory after the first action; this is why Spark suits iterative and interactive work.`,
  rubric:['1: computed twice','1: cache() or persist()','1: recomputed from lineage'] },

{ id:'b22-dataframe', title:'SQL and DataFrame API', type:'convert', marks:6, level:'medium', minutes:9, lang:'python',
  prompt:`(a) Convert to PySpark DataFrame API:<pre>SELECT d.building, COUNT(i.ID)
FROM instructor i JOIN department d USING (dept_name)
WHERE i.salary &gt; 100000
GROUP BY d.building;</pre>(b) Convert to Spark SQL / MySQL:<pre>customers.filter(F.col("country") == "France")
         .groupBy("city").agg(F.count("customerNumber").alias("n"))
         .orderBy(F.col("n").desc())</pre>`,
  answer:`(a) from pyspark.sql import functions as F
(instructor.filter(F.col("salary") > 100000)
           .join(department, "dept_name")
           .groupBy("building")
           .agg(F.count("ID"))
           .show())
(b) SELECT city, COUNT(customerNumber) AS n
FROM customers
WHERE country = 'France'
GROUP BY city
ORDER BY n DESC;`,
  explain:`filter = WHERE, join = JOIN ... USING, groupBy + agg = GROUP BY with aggregate, orderBy = ORDER BY, show() = action. DataFrames have named typed columns and are optimised like SQL.`,
  rubric:['2: (a) filter, join on dept_name','1: (a) groupBy + agg + show','2: (b) WHERE and GROUP BY','1: (b) alias and ORDER BY DESC'] },

{ id:'b23-streams', title:'Tumbling and sliding windows', type:'calc', marks:5, level:'medium', minutes:7, lang:'text',
  prompt:`Click events arrive at minutes 0.5, 1.5, 2.5, 3.0 and 5.5. (a) Give the count per tumbling window of 2 minutes (windows [0,2), [2,4), [4,6)). (b) Give the count per sliding window of 2 minutes advancing every 1 minute for windows starting at 0, 1, 2, 3, 4. (c) What is a watermark?`,
  answer:`(a) [0,2): 0.5, 1.5 = 2; [2,4): 2.5, 3.0 = 2; [4,6): 5.5 = 1.
(b) [0,2) = 2; [1,3): 1.5, 2.5 = 2; [2,4) = 2; [3,5): 3.0 = 1; [4,6): 5.5 = 1.
(c) A watermark is how long the system waits for late events (e.g. 2 minutes); after that the window result is final and later events are dropped.`,
  explain:`Tumbling windows do not overlap; sliding windows overlap, so one event belongs to several windows (3.0 is in [2,4) and [3,5), not in [1,3)).`,
  rubric:['1: (a) 2,2,1','3: (b) five counts (1 mark for 3 correct, +1 for 4, +1 for all)','1: watermark = wait for late events'],
  pitfalls:['Putting event 3.0 in window [1,3) (right end is exclusive).'] },

{ id:'b24-kafka', title:'Kafka and structured streaming', type:'complete', marks:5, level:'medium', minutes:7, lang:'python',
  prompt:`(a) Explain publish-subscribe and four Kafka terms: topic, partition, offset, consumer group. (b) Complete the Spark Structured Streaming query counting clicks per page and per 1-minute window, tolerating events up to 2 minutes late:<pre>counts = (clicks
    .______("timestamp", "2 minutes")
    .groupBy(F.______("timestamp", "1 minute"), "page")
    .______())</pre>`,
  answer:`(a) Producers publish tuples to a topic, consumers subscribe to it; neither knows the other, so each side can be added, removed, scaled freely. Kafka: topic is partitioned over brokers; a partition is an append-only log in which each message has an offset; a consumer group shares the partitions among consumers; consumers keep their offset and can replay.
(b) counts = (clicks
        .withWatermark("timestamp", "2 minutes")
        .groupBy(F.window("timestamp", "1 minute"), "page")
        .count())`,
  explain:`Lambda architecture: batch layer beside a speed layer. Kappa: only one stream pipeline, re-run from the log when needed.`,
  rubric:['1: pub-sub decoupling','2: topic, partition, offset, consumer group','1: withWatermark','1: window and count'] },

{ id:'b25-batch-stream', title:'Batch vs stream; Lambda vs Kappa', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`(a) Compare batch and stream processing (data, latency, query). (b) Explain Lambda and Kappa architectures.`,
  answer:`(a) Batch: finite stored data, high latency (minutes-hours), query run on demand over all data (MapReduce, Spark). Stream: data arrives continuously (clicks, sensors, trades), low latency, query registered once and results updated as data arrives (windows, Kafka, Structured Streaming).
(b) Lambda: a batch layer (accurate, complete) beside a speed layer (fast, approximate), results merged. Kappa: one stream pipeline only; to reprocess, replay the log from the start.`,
  explain:`Kappa avoids writing and maintaining the same logic twice.`,
  rubric:['1: batch','1: stream','1: Lambda','1: Kappa'] },

{ id:'b26-etl', title:'ETL and data warehouse', type:'short', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`(a) Define a data warehouse. (b) Describe the three ETL steps with an example for each. (c) Name two design issues.`,
  answer:`(a) A repository of information gathered from many sources, stored under a unified schema at a single site, for analysis (BI).
(b) Extract: read from sources (MySQL orders, MongoDB CRM, log files). Transform: clean, convert, join into the common schema (fix zip codes, unify date format). Load: write into the warehouse tables.
(c) Cleansing (misspelt addresses, wrong zip codes), propagating updates from sources, deciding what to summarise.`,
  explain:`The warehouse then feeds reports, OLAP and data mining.`,
  rubric:['1: definition (many sources, unified schema, one site)','2: E, T, L with examples','1: two design issues'] },

{ id:'b27-star', title:'Design a star schema', type:'design', marks:7, level:'medium', minutes:10, lang:'text',
  prompt:`A shop sells items to customers in stores. Design a star schema for sales analysis: (a) name the fact table with its columns, (b) three dimension tables with their columns, (c) mark primary/foreign keys, (d) write the query for total sales amount (number * price) per category and year, (e) how does a snowflake schema differ?`,
  answer:`(a) sales(item_id, store_id, customer_id, date, number, price): measures = number, price.
(b) item_info(item_id, itemname, color, size, category); store(store_id, city, state, country); customer(customer_id, name, street, city, state, zipcode, country); date_info(date, month, quarter, year).
(c) item_id, store_id, customer_id, date are foreign keys in sales (together its key) and primary keys of the dimensions.
(d) SELECT i.category, d.year, SUM(s.number * s.price) AS total
    FROM sales s
    JOIN item_info i ON s.item_id = i.item_id
    JOIN date_info d ON s.date = d.date
    GROUP BY i.category, d.year;
(e) Snowflake: dimensions are normalised into several levels of tables (e.g. store -> city -> country): less space but more joins. Star: one join per dimension, simpler for users and optimiser.`,
  explain:`Fact table = large, measures; dimension tables = small, facts point to them with foreign keys.`,
  rubric:['1: fact table with measures and FKs','2: dimensions','1: keys','2: query with one join per dimension and GROUP BY','1: snowflake'],
  pitfalls:['Putting descriptive text columns in the fact table.'] },

{ id:'b28-olap-ops', title:'OLAP operations', type:'short', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`Define: cross-tab (pivot table), data cube, pivot, slice, dice, roll up, drill down. Give one example hierarchy for each of time and location.`,
  answer:`Cross-tab: table with one measure aggregated over two dimensions plus totals. Data cube: n-dimensional generalisation; every cell holds an aggregate. Pivot: change the dimensions of the cross-tab. Slice: fix one dimension (size = small); dice: fix several. Roll up: finer to coarser (day -> month). Drill down: coarser to finer.
Time: date -> month -> quarter -> year. Location: city -> state -> country -> region.`,
  explain:`OLAP = interactive summarised views with no waiting, over aggregates in a warehouse.`,
  rubric:['1: cross-tab and cube','1: pivot, slice, dice','1: roll up, drill down','1: two hierarchies'] },

{ id:'b29-rollup', title:'Cross-tab and WITH ROLLUP', type:'trace', marks:6, level:'medium', minutes:9, lang:'sql',
  prompt:`<code>sales(item_name, color, quantity)</code>: (skirt,dark,8) (skirt,pastel,35) (dress,dark,20) (dress,white,5).<br>(a) Write a MySQL query giving one row per item with a column per color (dark, pastel, white) and a total. (b) Add a grand-total row. (c) Write its result table.`,
  answer:`SELECT item_name,
  SUM(CASE WHEN color = 'dark'   THEN quantity ELSE 0 END) AS dark,
  SUM(CASE WHEN color = 'pastel' THEN quantity ELSE 0 END) AS pastel,
  SUM(CASE WHEN color = 'white'  THEN quantity ELSE 0 END) AS white,
  SUM(quantity) AS total
FROM sales
GROUP BY item_name WITH ROLLUP;

Result:
item_name  dark  pastel  white  total
dress       20      0      5     25
skirt        8     35      0     43
NULL        28     35      5     68`,
  explain:`CASE-inside-SUM pivots rows into columns; WITH ROLLUP adds the superaggregate row with NULL for item_name. ELSE 0 avoids NULL cells.`,
  rubric:['3: conditional SUM per color','1: SUM total','1: GROUP BY item_name WITH ROLLUP','1: result table incl. NULL row'],
  pitfalls:['Using GROUP BY color instead of pivoting with CASE.'] },

{ id:'b30-cube', title:'CUBE and GROUPING SETS', type:'calc', marks:4, level:'hard', minutes:6, lang:'sql',
  prompt:`(a) Write the PostgreSQL query for the whole cube on <code>sales(item_name, color, clothes_size, quantity)</code>. (b) How many grouping combinations does CUBE of 3 attributes produce? List them. (c) Write the query producing only (item_name, color), (color) and the grand total. (d) Why does MySQL need another way?`,
  answer:`(a) SELECT item_name, color, clothes_size, SUM(quantity)
    FROM sales
    GROUP BY CUBE (item_name, color, clothes_size);
(b) 2^3 = 8: (item,color,size), (item,color), (item,size), (color,size), (item), (color), (size), ().
(c) SELECT item_name, color, SUM(quantity) FROM sales
    GROUP BY GROUPING SETS ((item_name, color), (color), ());
(d) MySQL has no CUBE or GROUPING SETS, only WITH ROLLUP (hierarchical subtotals); combine several GROUP BY queries with UNION.`,
  explain:`ROLLUP over (a,b,c) gives n+1 = 4 groupings (a,b,c), (a,b), (a), (); CUBE gives all 2^n.`,
  rubric:['1: CUBE query','1: 8 combinations listed','1: GROUPING SETS','1: MySQL limitation and WITH ROLLUP'] },

{ id:'b31-fact-etl', title:'Build fact and dimension tables', type:'write', marks:6, level:'hard', minutes:10, lang:'sql',
  prompt:`On classicmodels (MySQL 8): (a) create <code>fact_sales(orderDate, customerNumber, productCode, quantity, amount)</code> from orders and orderdetails (amount = quantityOrdered * priceEach); (b) create <code>dim_date(orderDate, month, quarter, year)</code>; (c) sales per productLine and year with subtotals.`,
  answer:`CREATE TABLE fact_sales AS
SELECT o.orderDate, o.customerNumber, d.productCode,
       d.quantityOrdered AS quantity,
       d.quantityOrdered * d.priceEach AS amount
FROM orders o
JOIN orderdetails d USING (orderNumber);

CREATE TABLE dim_date AS
SELECT DISTINCT orderDate, MONTH(orderDate) AS month,
       QUARTER(orderDate) AS quarter, YEAR(orderDate) AS year
FROM orders;

SELECT p.productLine, t.year, SUM(f.amount) AS sales
FROM fact_sales f
JOIN products p USING (productCode)
JOIN dim_date t USING (orderDate)
GROUP BY p.productLine, t.year WITH ROLLUP;`,
  explain:`This is the Transform+Load of ETL. The star is fact_sales -> dim_date, customers, products (and productlines, making it a snowflake). DISTINCT in dim_date gives one row per date.`,
  rubric:['2: fact_sales join and amount','2: dim_date functions and DISTINCT','2: join fact with products and dim_date, WITH ROLLUP'],
  pitfalls:['Missing DISTINCT in dim_date, duplicating fact rows in the join.'] },

{ id:'b32-lake', title:'Warehouse, lake, OLTP vs OLAP', type:'short', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`(a) Compare data warehouse and data lake (schema, data, effort, users, storage). (b) What is a lakehouse? (c) Compare OLTP and OLAP.`,
  answer:`(a) Warehouse: schema on write, cleaned integrated data, effort upfront, analysts and BI, stored in a DBMS. Lake: schema on read, raw data in any format, effort at query time, data scientists, stored in a DFS or object store.
(b) Lakehouse (Delta Lake, Apache Iceberg): tables, transactions and schemas on top of files in a lake.
(c) OLTP: many short transactions (insert/update) on current detail data, row storage, ACID, normalised. OLAP: few long read-mostly queries aggregating historical data, interactive summaries, star schema, often column storage.`,
  explain:`The lecture contrasts the two approaches: structure first (warehouse) vs store first (lake).`,
  rubric:['2: warehouse vs lake pairs (at least 4 of 5)','1: lakehouse','2: OLTP vs OLAP'] },

{ id:'b33-column', title:'Column-oriented storage', type:'short', marks:3, level:'medium', minutes:4, lang:'text',
  prompt:`Why do warehouses often use column-oriented storage? Give three reasons.`,
  answer:`1) Each column is stored as a compressed array, so similar values compress well. 2) Queries read only the columns they need (few of many) instead of whole rows. 3) Warehouse data is append-only (little concurrency control overhead) and scans parallelise easily.`,
  explain:`Good for aggregates over many rows and few columns, bad for updating single rows (OLTP).`,
  rubric:['1: compression','1: read only needed columns','1: append-only, parallel scan'] },

{ id:'b34-assoc', title:'Association rules: support and confidence', type:'calc', marks:6, level:'medium', minutes:8, lang:'text',
  prompt:`Baskets: 1 {bread, milk}; 2 {bread, diaper, beer, eggs}; 3 {milk, diaper, beer, cola}; 4 {bread, milk, diaper, beer}; 5 {bread, milk, diaper, cola}.<br>(a) Define support and confidence. Compute them for (i) {milk} =&gt; {diaper} (ii) {bread} =&gt; {beer} (iii) {cola} =&gt; {milk}. (b) Which rules are kept with minimum support 50% and minimum confidence 70%?`,
  answer:`(a) Support = fraction of all baskets containing X and Y. Confidence = of the baskets with X, the fraction that also contain Y = support(X and Y) / support(X).
(i) milk in 1,3,4,5 (4); milk and diaper in 3,4,5 (3): support 3/5 = 60%, confidence 3/4 = 75%.
(ii) bread in 1,2,4,5 (4); bread and beer in 2,4 (2): support 2/5 = 40%, confidence 2/4 = 50%.
(iii) cola in 3,5 (2); cola and milk in 3,5 (2): support 2/5 = 40%, confidence 2/2 = 100%.
(b) Only (i): (ii) fails both, (iii) has support 40% < 50%.`,
  explain:`Support is symmetric, confidence is not (for X =&gt; Y divide by count of X).`,
  rubric:['1: definitions','1: (i)','1: (ii)','1: (iii)','2: correct kept rules with reasons'],
  pitfalls:['Dividing the confidence by the total number of baskets.'] },

{ id:'b35-mining', title:'Data mining tasks and decision tree', type:'short', marks:5, level:'easy', minutes:6, lang:'text',
  prompt:`(a) Name the task (classification, regression, association rules, clustering) for: (i) predict next month's sales (ii) group customers with no predefined groups (iii) find items bought together (iv) decide good or bad credit risk. (b) A tree tests "income &gt; 30M VND?"; if no, class bad; if yes tests "job &gt;= 2 years?": yes good, no bad. Classify (income 35M, job 1 yr), (40M, 3 yrs), (20M, 5 yrs). (c) How should the tree be evaluated?`,
  answer:`(a) (i) regression (ii) clustering (iii) association rules (iv) classification.
(b) (35M, 1 yr): income yes, job no: bad. (40M, 3 yrs): good. (20M, 5 yrs): income no: bad.
(c) On data it has not seen (test set), not on the training instances it was learned from.`,
  explain:`Data mining is the semi-automatic search for useful patterns in large databases; the rule is, for example, income &gt; 30M and job &gt;= 2 years =&gt; good.`,
  rubric:['2: (a) four tasks (0.5 each)','2: (b) three classes','1: unseen data'] }

]});
