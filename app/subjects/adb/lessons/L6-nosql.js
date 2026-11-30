(function(){
const W=(slides,title,says,explain,visual,tip)=>{const o={slides,title,says,explain};if(visual)o.visual=visual;if(tip)o.tip=tip;return o;};
const MOVIES_SQL=`CREATE TABLE movies(doc TEXT);
INSERT INTO movies VALUES('{"title":"Blade Runner","year":1982,"rating":8.1,"genres":["Sci-Fi","Thriller"],"director":{"name":"Ridley Scott","country":"UK"}}');
INSERT INTO movies VALUES('{"title":"E.T.","year":1982,"rating":7.9,"genres":["Sci-Fi","Family"],"director":{"name":"Steven Spielberg","country":"USA"}}');
INSERT INTO movies VALUES('{"title":"Ghostbusters","year":1984,"rating":7.8,"genres":["Comedy","Fantasy"]}');
INSERT INTO movies VALUES('{"title":"Stand by Me","year":1986,"rating":8.1,"genres":["Drama"]}');
INSERT INTO movies VALUES('{"title":"The Matrix","year":1999,"rating":8.7,"genres":["Sci-Fi","Action"]}');
INSERT INTO movies VALUES('{"title":"Spirited Away","year":2001,"rating":8.6,"genres":["Animation","Fantasy"]}');`;
const PYMOVIES=`MOVIES = [
 {'title':'Blade Runner','year':1982,'rating':8.1,'genres':['Sci-Fi','Thriller'],'director':{'name':'Ridley Scott','country':'UK'}},
 {'title':'E.T.','year':1982,'rating':7.9,'genres':['Sci-Fi','Family'],'director':{'name':'Steven Spielberg','country':'USA'}},
 {'title':'Ghostbusters','year':1984,'rating':7.8,'genres':['Comedy','Fantasy']},
 {'title':'Stand by Me','year':1986,'rating':8.1,'genres':['Drama']},
 {'title':'The Matrix','year':1999,'rating':8.7,'genres':['Sci-Fi','Action']},
 {'title':'Spirited Away','year':2001,'rating':8.6,'genres':['Animation','Fantasy']},
]`;
window.LESSONS.push({
id:'nosql', num:'6', deck:'6', slideCount:56,
title:'NoSQL and MongoDB', emoji:'🍃', color:'mint', minutes:60,
summary:'Why we sometimes leave tables behind: the four NoSQL families, CAP and BASE, and how MongoDB stores, queries, aggregates and shards documents.',
objectives:[
'Explain why relational databases struggle to scale out and what NoSQL trades away to do it.',
'State the CAP theorem and contrast ACID with BASE.',
'Name the four NoSQL data models and pick a good use case for each.',
'Write MongoDB insert, find, update, delete and aggregate commands (real mongosh syntax).',
'Choose between embedding and referencing, and reason about indexes (leftmost prefix).',
'Explain sharding: mongos, config servers, chunks, and what makes a good or bad shard key.'],
sections:[
{title:'Why leave the tables? Scale up vs scale out',emoji:'🏗️',slides:[6,7,8],body:`
<div class="eli5"><b>🧸 ELI5:</b> Imagine one super-librarian in one giant library. When more readers come you can buy a faster, bigger librarian (<b>scale up</b>) - but there is a limit and it is very expensive. Or you can open many small libraries with cheap librarians and split the books between them (<b>scale out</b>). NoSQL stores are built for the second plan.</div>
<p>Relational databases (L01-L05) give us solid theory, SQL, ACID and great tools. Even JSON lived <i>inside</i> a relational engine in L05. But at web scale they hurt:</p>
<ul><li>they were <b>not built for distributed applications</b> - one machine is the assumption;</li>
<li><b>joins are expensive</b>: the slide's example "show my feed" needs user, friend, post, comment, commenter, like, liker = a 6-table join for millions of users every second;</li>
<li>scaling out horizontally is hard; scaling up costs licences, high-end hardware and maintenance;</li>
<li>a <b>rigid schema</b>: ALTER TABLE on a huge table is a project.</li></ul>
<table class="tbl"><tr><th></th><th>Scale up (vertical)</th><th>Scale out (horizontal)</th></tr>
<tr><td>How</td><td>faster CPU, more memory, bigger machine</td><td>add commodity machines, partition the data</td></tr>
<tr><td>Limit</td><td>hard ceiling, expensive</td><td>nearly linear, cheap boxes</td></tr>
<tr><td>Typical</td><td>RDBMS</td><td>NoSQL</td></tr></table>
<div class="tip">💡 NoSQL gives up joins, multi-row transactions and a fixed schema ... in exchange for scaling out.</div>`},
{title:'What NoSQL means, CAP and BASE',emoji:'⚖️',slides:[9,10,11],body:`
<p><span class="term">NoSQL = "Not Only SQL"</span>: any store that does not follow RDBMS principles. It is non-relational, distributed, usually open source, runs on clusters, is schema-less (fast, frequent changes), offers a simple API instead of a full query language and is often BASE rather than ACID. The word became popular around 2009.</p>
<h4>CAP theorem - two out of three</h4>
<ul><li><b>C</b>onsistency: every read sees the latest write.</li><li><b>A</b>vailability: every request gets a non-error answer.</li><li><b>P</b>artition tolerance: the system keeps working when the network splits.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> Two bank branches, the phone line between them is cut. A customer asks branch B for the balance, but the last deposit happened at branch A. B can <i>answer with the old balance</i> (available, but stale) or <i>say "come back later"</i> (consistent, but not available). It cannot do both.</div>
<div class="warn">⚠️ "Two out of three" needs care: partitions <b>will</b> happen on real networks. So the real choice is: <b>during a partition, choose C or A</b>. Without a partition you can have both.</div>
<h4>ACID vs BASE</h4>
<table class="tbl"><tr><th></th><th>ACID (RDBMS)</th><th>BASE (many NoSQL)</th></tr>
<tr><td>Consistency</td><td>strong, immediate</td><td>eventual: replicas converge</td></tr>
<tr><td>Availability</td><td>may refuse during failures</td><td><b>B</b>asically <b>A</b>vailable</td></tr>
<tr><td>State</td><td>always consistent</td><td><b>S</b>oft state</td></tr>
<tr><td>Scaling</td><td>mostly vertical</td><td>horizontal</td></tr>
<tr><td>Typical data</td><td>orders, payments, stock</td><td>sessions, feeds, logs, catalogues</td></tr></table>
<p>BASE = Basically Available, Soft state, Eventually consistent. The 2009 advice was "do not use NoSQL for financial, strict-ACID data" - but note that MongoDB has had <b>multi-document ACID transactions since 4.0 (2018)</b>, so the line has moved.</p>
<div class="tip">💡 Quorum rule for replicated stores (used in the lab): with N replicas, R read-replicas and W write-replicas, reads are strongly consistent when R + W &gt; N.</div>`},
{title:'Key-value stores and Redis',emoji:'🗝️',slides:[13,14,15],body:`
<p>The four families: <b>key-value, column family (wide column), graph, document</b>.</p>
<div class="eli5"><b>🧸 ELI5:</b> A coat-check. You hand in a coat and get a ticket number (key). To get the coat back you show the ticket. The attendant does not care what is inside the coat pocket (the value) - he only looks things up by ticket.</div>
<p>A <span class="term">key-value store</span> is a big hash table: a string key maps to a value with no required format. API: <code>put(key,value)</code>, <code>get(key)</code>, <code>delete(key)</code>. Average access is O(1). Examples: Redis, DynamoDB, Riak, Memcached. Only the key is indexed, so you cannot ask "which values contain X".</p>
<p>The lecture's example: key <code>Name</code> = "Jon The Boss", <code>Birthday</code> = "11-12-1985", <code>Hobbies</code> = "archery, conquering the world".</p>
<h4>Redis in practice (sessions, carts, caches)</h4>
<pre><code># session: value + time-to-live (30 minutes)
SET session:8f3a "{\\"user\\":42}" EX 1800
GET session:8f3a
TTL session:8f3a            # seconds left

# shopping cart: a hash per user
HSET cart:42 S10_1678 2 S12_1099 1
HINCRBY cart:42 S10_1678 1
HGETALL cart:42

# cache / counter
INCR page:home:views</code></pre>
<p>Clause by clause: <code>EX 1800</code> makes the key expire after 1800 s (logout or time-out for free); <code>HSET</code> stores several field/value pairs under one key; <code>HINCRBY</code> atomically adds to one field; <code>INCR</code> is an atomic counter.</p>`},
{title:'Column family stores and Cassandra',emoji:'🧱',slides:[16,17,18,19],body:`
<p>A <span class="term">column family (wide column)</span> store keeps, for each <b>row key</b>, a set of columns. Rows are sorted by row key, and every row can have its <b>own large, dynamic set of columns</b> (row 2 may have Column 1 and Column 4 while row 1 has Columns 1-3). Examples: Cassandra, HBase, Google Bigtable. Great for time series, IoT and event logs - huge write volume, known queries; poor for ad hoc joins and aggregates.</p>
<h4>A shopping cart in one wide row (CQL)</h4>
<pre><code>CREATE TABLE shopping_cart (
  username text, cart_id timeuuid, item text, qty int,
  PRIMARY KEY ((username), cart_id, item));

SELECT cart_id, item, qty FROM shopping_cart
WHERE username = 'joe';</code></pre>
<p><code>(username)</code> is the <b>partition key</b>: it decides which node stores the row. <code>cart_id, item</code> are <b>clustering columns</b>: the sort order inside the partition. So all of Joe's items are stored together and sorted.</p>
<h4>Cassandra: a masterless ring</h4>
<p>Built at Facebook (2008), now Apache; it mixes Amazon <b>Dynamo</b> (cluster, replication) with Google <b>Bigtable</b> (column data model). <b>Masterless</b>: any node accepts reads and writes. The partition key is hashed to a <b>token</b> that places the row on a node of the ring; replicas live on the next N nodes clockwise.</p>
<div class="eli5"><b>🧸 ELI5:</b> Kids sit in a circle, each owns a stretch of the circle. Your name is turned into a number; whoever owns that number's spot keeps your toy, and the next two kids keep spare copies.</div>
<div class="example"><b>Facebook inbox search (2008, &gt;50 GB):</b> MySQL writes ~300 ms, reads ~350 ms; Cassandra writes 0.12 ms, reads 15 ms. Read carefully: one workload, 2008 hardware; writes are fast because they are <i>appended</i>, not updated in place.</div>`},
{title:'Graph and document stores, choosing a model',emoji:'🕸️',slides:[20,21,22,23,24],body:`
<h4>Graph databases</h4>
<p>Data = <b>nodes</b> (objects), <b>edges</b> (typed, directed relationships) and <b>properties</b> on both. No JOINs: edges are stored with the nodes, so everything is optimised for <i>traversal</i>: recommendations, fraud rings. Neo4j, Amazon Neptune, ArangoDB.</p>
<pre><code>// Cypher: friends of my friends
MATCH (me:Person {name:'Dan'})-[:KNOWS]->(f)-[:KNOWS]->(fof)
WHERE fof &lt;&gt; me AND NOT (me)-[:KNOWS]-&gt;(fof)
RETURN DISTINCT fof.name;

-- the same in SQL: two self-joins (L01)
SELECT DISTINCT p3.name FROM person p1
JOIN knows k1 ON k1.src = p1.id
JOIN knows k2 ON k2.src = k1.dst
JOIN person p3 ON p3.id = k2.dst
WHERE p1.name = 'Dan' AND p3.id &lt;&gt; p1.id;</code></pre>
<h4>Document stores</h4>
<p>Documents (JSON, BSON, XML) are found by a unique key and read as a whole; grouped into <b>collections</b>; <b>self-describing</b> with a flexible schema; independent units, so easy to distribute. MongoDB and CouchDB. In the lecture's example two documents of one collection differ: <code>department</code> is an array in Tom's and a string in Sammy's, and Sammy has no <code>socialMediaAccounts</code>.</p>
<table class="tbl"><tr><th>Model</th><th>Good fit</th><th>Poor fit</th></tr>
<tr><td>Relational</td><td>structured data, many relationships, ad-hoc queries, transactions</td><td>massive writes on one node, very irregular data</td></tr>
<tr><td>Key-value</td><td>sessions, carts, caches, counters</td><td>queries on the value's content</td></tr>
<tr><td>Column family</td><td>time series, IoT, event logs</td><td>ad-hoc joins and aggregates</td></tr>
<tr><td>Graph</td><td>social networks, recommendations, fraud</td><td>bulk scans and aggregates</td></tr>
<tr><td>Document</td><td>catalogues, user profiles, CMS</td><td>data that is mostly many-to-many</td></tr></table>
<div class="tip">💡 <b>Polyglot persistence</b>: combine stores - MySQL for orders, Redis for sessions, Elasticsearch for search.</div>`},
{title:'MongoDB documents and BSON',emoji:'📄',slides:[26,27,28,29],body:`
<table class="tbl"><tr><th>SQL</th><th>MongoDB</th></tr>
<tr><td>Database</td><td>Database</td></tr><tr><td>Table</td><td>Collection (no fixed schema)</td></tr>
<tr><td>Row</td><td>Document (JSON stored as BSON)</td></tr><tr><td>Column</td><td>Field (primitives, arrays, embedded docs)</td></tr>
<tr><td>Index</td><td>Index (B-tree, as in L03)</td></tr><tr><td>Primary key</td><td><code>_id</code>, mandatory and unique</td></tr>
<tr><td>Join</td><td>embedding, or <code>$lookup</code></td></tr></table>
<h4>Anatomy of a document (collection people)</h4>
<pre><code>{ _id: ObjectId("5099803df3f4948bd2f98391"),
  name: { first: "Alan", last: "Turing" },
  birth: new Date("1912-06-23"),
  death: new Date("1954-06-07"),
  contribs: [ "Turing machine", "Turing test", "Turingery" ],
  views: NumberLong(1250000) }</code></pre>
<p><code>name</code> is an embedded document, <code>contribs</code> an array of strings. The <b>ObjectId</b> is 12 bytes: 4-byte timestamp (seconds) + 5-byte random value + 3-byte counter (<code>5099803d</code> <code>f3f4948bd2</code> <code>f98391</code>). The driver generates it when <code>_id</code> is omitted; <code>.getTimestamp()</code> reveals the creation time.</p>
<table class="tbl"><tr><th>BSON type</th><th>Notes</th></tr><tr><td>Null</td><td>null, or a non-existent field</td></tr><tr><td>Boolean</td><td>true/false</td></tr>
<tr><td>Number</td><td>64-bit float by default; NumberInt, NumberLong, NumberDecimal (use for money!)</td></tr>
<tr><td>String</td><td>UTF-8</td></tr><tr><td>Date</td><td>ms since the Unix epoch, no time zone</td></tr>
<tr><td>Array</td><td>mixed types allowed</td></tr><tr><td>Embedded doc</td><td>a document as a value</td></tr><tr><td>ObjectId</td><td>12-byte identifier</td></tr></table>
<p>Stored as binary JSON; <b>max document size 16 MB</b>.</p>
<h4>Store together what is read together</h4>
<pre><code>{ _id: 10100, orderDate: "2003-01-06", status: "Shipped",
  customer: { number: 363, name: "Online Diecast" },
  items: [ { product: "S18_1749", qty: 30 },
           { product: "S18_2248", qty: 50 } ] }</code></pre>
<p>A classicmodels order becomes <i>one</i> document: no join needed to display it, and it maps straight to an application object (no ORM mismatch, L05). <b>Embed</b> one-to-few data read with the parent; <b>reference</b> large or shared data.</p>`},
{title:'CRUD: insert, find, update, delete',emoji:'🛠️',slides:[30,32,33,34,36],body:`
<div class="eli5"><b>🧸 ELI5:</b> Think of a filing cabinet of loose forms. <i>find</i> says "bring me all forms where age is 27"; <i>update</i> says "on that form, write this extra line"; no form needs the same boxes as another.</div>
<h4>Insert and delete</h4>
<pre><code>db.movies.insertOne({"title" : "Stand by Me"})
db.movies.insertMany([ {"title":"Ghostbusters"}, {"title":"E.T."}, {"title":"Blade Runner"} ])
db.movies.deleteOne({"_id" : 4})
db.movies.deleteMany({"year" : 1984})</code></pre>
<p>No <code>_id</code>? it is added. <code>insertMany</code> stops at the first error unless <code>{ordered:false}</code>. <div class="warn">⚠️ <code>deleteMany({})</code> removes every document; to empty a big collection use <code>drop()</code>.</div></p>
<h4>find(filter, projection)</h4>
<pre><code>db.users.find({"age" : 27})
db.users.find({"username":"joe", "age":27})            // AND
db.users.find({"age":27}, {"username":1, "_id":0})     // projection</code></pre>
<table class="tbl"><tr><th>SQL</th><th>MongoDB</th></tr><tr><td>SELECT *</td><td>find({})</td></tr><tr><td>WHERE a=1 AND b=2</td><td>{a:1, b:2}</td></tr><tr><td>SELECT username</td><td>{username:1, _id:0}</td></tr><tr><td>ORDER BY age DESC</td><td>.sort({age:-1})</td></tr><tr><td>LIMIT 10 OFFSET 20</td><td>.skip(20).limit(10)</td></tr><tr><td>COUNT(*)</td><td>countDocuments({...})</td></tr></table>
<h4>Query criteria</h4>
<p>Compare: <code>$lt $lte $gt $gte $ne</code>. OR: <code>$in</code> on one key, <code>$or</code> across keys. <code>$not</code> negates any criterion.</p>
<pre><code>db.users.find({"age" : {"$gte" : 18, "$lte" : 30}})
db.users.find({"ticket_no" : {"$in" : [725, 542, 390]}})
db.inventory.find({ "$or" : [ {"status":"A"}, {"qty":{"$lt":30}} ] })
db.users.find({"age" : {"$not" : {"$gt" : 30}}})</code></pre>
<div class="warn">⚠️ <code>$not: {$gt:30}</code> also returns documents <b>without</b> an age field; <code>{age:{$lte:30}}</code> does not.</div>
<h4>Arrays and embedded documents</h4>
<pre><code>db.food.insertOne({"fruit" : ["apple","banana","peach"]})
db.food.find({"fruit" : "banana"})                       // any element matches
db.food.find({"fruit" : {"$all" : ["apple","banana"]}})
db.food.find({"fruit" : {"$size" : 3}})
db.people.find({"name.first":"Joe", "name.last":"Schmoe"})  // dot notation</code></pre>
<div class="warn">⚠️ <code>find({"name": {"first":"Joe","last":"Schmoe"}})</code> matches the <i>whole</i> sub-document: an extra field or another field order makes it fail. Use dot notation.</div>
<h4>Update: filter + modifier</h4>
<pre><code>db.users.updateOne({"name":"joe"}, {"$set":{"favorite book":"Green Eggs and Ham"}})
db.users.updateOne({"name":"joe"}, {"$unset":{"favorite book":1}})
db.users.updateOne({"name":"joe"}, {"$inc":{"visits":1}, "$push":{"tags":"nosql"}})
db.users.updateOne({"name":"ann"}, {"$set":{"age":27}}, {"upsert":true})   // insert if no match</code></pre>
<p><code>updateOne/updateMany</code> need modifier operators; to swap the whole document use <code>replaceOne</code>. <code>$addToSet</code> adds only if absent (safe to run twice), <code>$push</code> always appends.</p>`},
{title:'Aggregation pipeline',emoji:'🚰',slides:[39,40],body:`
<div class="eli5"><b>🧸 ELI5:</b> A factory conveyor belt. Documents ride along; station 1 throws away the ones you do not want ($match), station 2 sorts them into bins and weighs each bin ($group), station 3 lines the bins up ($sort).</div>
<table class="tbl"><tr><th>SQL clause</th><th>Pipeline stage</th></tr><tr><td>WHERE</td><td>$match</td></tr><tr><td>GROUP BY</td><td>$group</td></tr><tr><td>HAVING</td><td>$match after $group</td></tr><tr><td>SELECT list</td><td>$project, $addFields</td></tr><tr><td>ORDER BY</td><td>$sort</td></tr><tr><td>LIMIT</td><td>$limit</td></tr><tr><td>JOIN</td><td>$lookup</td></tr><tr><td>unnest an array</td><td>$unwind</td></tr></table>
<pre><code>db.train.aggregate([
  {$match: {class: "first"}},
  {$group: {_id: "$id", total: {$sum: "$fare"}}}
])</code></pre>
<p>In the slide four tickets flow in: (181, first, 1200), (181, second, 1000), (167, first, 1200), (181, first, 1000). $match keeps class "first" (the second-class one is filtered out); $group by id gives (181, total 2200) and (167, total 1200). Accumulators: <code>$sum</code> (<code>{$sum:1}</code> counts), <code>$avg $min $max $first $last $push $addToSet</code>.</p>
<div class="tip">💡 Put <code>$match</code> first: like WHERE, it can use indexes and shrinks the stream.</div>
<h4>Per-genre example (practical 25)</h4>
<pre><code>db.movies.aggregate([
  {$unwind: "$genres"},                      // one doc per genre
  {$group: {_id: "$genres", n: {$sum: 1}, avgRating: {$avg: "$rating"}}},
  {$match: {n: {$gte: 2}}},                  // HAVING n >= 2
  {$sort: {avgRating: -1}} ])</code></pre>
<p>For 1980s only, add <code>{$match: {year: {$gte:1980, $lte:1989}}}</code> as the <b>first</b> stage (before $unwind).</p>`},
{title:'Indexes in MongoDB',emoji:'🔎',slides:[42],body:`
<pre><code>db.users.createIndex({"username" : 1})
db.users.createIndex({"age" : 1, "username" : 1})
db.users.find({"username":"user101"}).explain("executionStats")
// "stage":"IXSCAN"  -> index used
// "stage":"COLLSCAN" -> full collection scan</code></pre>
<p>Same B-trees as L03. A compound index obeys the <b>leftmost-prefix rule</b>: index <code>{year:1, rating:1}</code> serves <code>find({year:1982})</code> but not <code>find({rating:8.1})</code>. <code>_id</code> is always indexed. Special kinds: <b>multikey</b> (arrays), text, 2dsphere, hashed, <b>TTL</b> (expiring sessions).</p>
<div class="eli5"><b>🧸 ELI5:</b> A phone book sorted by (last name, first name) finds "Nguyen" fast, but finding all "Anh" first names means reading every page.</div>`},
{title:'Sharding',emoji:'🧩',slides:[43,44,45,46,47,48],body:`
<p><span class="term">Sharding</span> = partitioning a collection over machines (cf. L03). Reasons: more data, more load; more RAM and disk; less load per server; more throughput than a single <code>mongod</code>. The slide: 1 TB split over four shards of 256 GB.</p>
<h4>Cluster parts</h4>
<ul><li><b>mongos</b>: router, looks like one server to the application;</li><li><b>config servers</b>: store which chunk lives where;</li><li><b>shards</b>: each is a <b>replica set</b> (L04);</li><li><b>balancer</b>: moves chunks to even out shards.</li></ul>
<pre><code>sh.enableSharding("accounts")
db.users.createIndex({username: 1})        // shard key must be indexed
sh.shardCollection("accounts.users", {username: 1})
sh.status()</code></pre>
<p>A <b>chunk</b> is a range of shard-key values. (Update to the old demo: <code>insert()</code> and <code>count()</code> are deprecated; use <code>insertOne()</code>, <code>countDocuments()</code>.)</p>
<h4>Choosing a shard key - the highest-impact choice</h4>
<p>Good key: <b>high cardinality, even frequency, non-monotonic</b>. Goal: balanced writes, reads routed to one shard.</p>
<table class="tbl"><tr><th>Key kind</th><th>Effect</th></tr>
<tr><td>Ascending (date, ObjectId)</td><td>every insert goes to the last chunk: one hot shard</td></tr>
<tr><td>Random (UUID, e-mail)</td><td>even writes, but range queries hit all shards</td></tr>
<tr><td>Hashed</td><td>makes any field random; no targeted range queries</td></tr>
<tr><td>Location-based</td><td>keeps related data together, near its users</td></tr>
<tr><td>Few discrete values</td><td>chunks cannot be split: very bad</td></tr></table>
<pre><code>db.users.createIndex({"username" : "hashed"})
sh.shardCollection("app.users", {"username" : "hashed"})</code></pre>
<p>With a hashed key, consecutive values (25, 26, 27) land in scattered chunks: balanced inserts; trade-off: <code>x &gt; 25</code> must ask <b>every</b> shard.</p>
<p><b>Two data centres:</b> each shard is a 3-member replica set: 2 members (priority 1) in the primary data centre and 1 (priority 0, never becomes primary) in the secondary one; 3 config servers spread over both sites.</p>
<h4>Consistent hashing (the idea behind rings and balanced shards)</h4>
<p>Place nodes at positions on a circle; a key goes to the first node clockwise from its hash. Adding or removing a node moves only its neighbour's keys - much better than <code>hash MOD n</code>, which reshuffles almost everything.</p>`},
{title:'Summary and what to remember',emoji:'🎯',slides:[50],body:`
<ol><li>RDBMSs scale up; NoSQL stores are built to scale out.</li><li>CAP: during a partition choose C or A; many NoSQL stores are BASE.</li><li>Four models: key-value, column family, graph, document.</li><li>MongoDB: BSON documents in collections; read together => store together.</li><li>CRUD: insertOne, find, updateOne, deleteOne; analytics: aggregate.</li><li>Sharding: chunks over replica sets; the shard key decides balance and routing.</li></ol>
<div class="eli5"><b>🧸 ELI5:</b> Tables are tidy shelves; NoSQL is a set of different boxes (coat-check, wide drawers, string-and-pins map, folders) - pick the box that matches how you will fetch things.</div>
<div class="tip">💡 You can practise the same ideas in SQLite: JSON1 functions (<code>json_extract</code>, <code>json_each</code>, <code>json_group_array</code>) emulate documents, and Python dicts emulate a document store in the lab below.</div>`}
],
walkthrough:[
W([1],'Title slide','Advanced Databases - NoSQL and MongoDB, HUYNH Vinh Nam, ICTLab, USTH, Hanoi 2026-2027. Lecture 06.','Lecture 6 title slide. Today we leave the relational world and look at NoSQL stores and MongoDB.'),
W([2],'Course syllabus','Table of 7 classes: 1 Relational DBs & advanced queries; 2 Views, procedures, triggers; 3 Indexing & partitioning; 4 Transactions & replication; 5 Complex data types & programming; 6 NoSQL and MongoDB (key-value, column, graph, document; CAP, BASE; MongoDB CRUD, aggregation, sharding); 7 Big Data & data analysis.','This is where today fits: lecture 6 of 7, after JSON/programming and before Big Data.','A table with columns Class, Module, Time (3h each), Type (Lecture) and Topic bullets; row 6 is highlighted as today.'),
W([3],'Labwork','Lab table: Lab 1 Queries, Views and Triggers (L01-L02); Lab 2 Indexing and Partitioning (L03); Lab 3 MySQL Replication (L04); Lab 4 JSON and Application Programming (L05).','Labs are hands-on sessions for earlier lectures; the practical works in this lecture (22-26) are done in mongosh.','A four-row table of labs with the practised lectures, time and tasks.'),
W([4],'Table of contents','1 Why NoSQL? 2 NoSQL Data Models 3 MongoDB: Documents and CRUD 4 MongoDB: Aggregation, Indexes and Sharding.','The roadmap: why, the four models, CRUD, then aggregation/indexes/sharding.'),
W([5],'Section: Why NoSQL?','Why NoSQL? (section divider)','Divider slide for part 1.'),
W([6],'Motivation','Relational databases: solid theory, SQL, ACID, many tools. L05: even JSON is stored inside a relational engine. Today: stores built around keys, documents, columns, graphs. They give up joins, transactions, a fixed schema ... to scale out across many machines.','Relational systems are great, but today we meet stores that give up some of their comforts to spread over many machines.','A picture of the "SQL Databases" cylinder logo next to the bullets.'),
W([7],'Limits of relational databases','Not built for distributed applications; joins expensive at web scale; hard to scale horizontally; expensive (licences, hardware, maintenance); rigid schema: ALTER TABLE on a big table is a project. "Show my feed" = a 6-table join, for millions of users, every second.','Fetching a social feed touches many tables; doing that join millions of times per second on one server is too heavy. A fixed schema also makes changes slow.','A diagram of tables linked in a chain: user - friend - post - comment - commenter - like - liker, showing the many joins needed for a feed.'),
W([8],'Scale up or scale out?','The dataset is just too big; an RDBMS is built for one machine. Scale up (vertical): faster CPU, more memory, bigger machine - hard limit, expensive. Scale out (horizontal): add commodity machines. NoSQL is designed to scale out: more commodity machines, data is partitioned.','Scale up = buy a bigger computer. Scale out = buy many cheap ones and split the data.','Two arrows: a small server growing into a big one (scale up) versus one server multiplying into a row of servers (scale out).'),
W([9],'NoSQL = Not Only SQL','Any store that does not follow RDBMS principles. Non-relational, distributed, open-source. Runs on clusters: scales out, huge data. Schema-less: fast, frequent changes. Simple API, not a full query language. Often BASE, not ACID. Database history: NoSQL since 2009.','NoSQL does not mean "no SQL"; it means "not only SQL". Typical traits: clusters, no fixed schema, simple API, BASE.','A timeline graphic of database history showing NoSQL appearing around 2009.'),
W([10],'CAP theorem: two out of three','Consistency: every read sees the latest write. Availability: every request gets a (non-error) answer. Partition tolerance: keeps working when the network splits. "Two out of three" needs care. Partitions will happen. During a partition: choose C or A.','You cannot have all three when the network splits. Since splits happen, the practical choice is C vs A.','A triangle with vertices C, A and P, with at most two properties selectable.','Exam trap: it is not "pick any 2 of 3"; P is not optional, so the real choice is C or A during a partition.'),
W([11],'ACID vs BASE','Table: Consistency strong/immediate vs eventual; Availability may refuse vs basically available; State always consistent vs soft state; Scaling mostly vertical vs horizontal; Typical data orders/payments/stock vs sessions/feeds/logs/catalogues. When not to use NoSQL (2009 view): financial, strict-ACID data. But MongoDB has multi-document ACID transactions since 4.0 (2018).','BASE systems accept temporary inconsistency in exchange for being always up. Money still prefers ACID, but MongoDB now offers transactions too.','A two-column comparison table ACID versus BASE.'),
W([12],'Section: NoSQL Data Models','NoSQL Data Models (divider)','Divider for part 2.'),
W([13],'Four NoSQL data models','NoSQL databases are classified in four major data models: Key-value, Column family (wide column), Document, Graph.','Four families; the next slides take them one by one.','Four labelled boxes/icons: key-value, column family, document, graph.'),
W([14],'Key-value stores: a big hash table','The simplest NoSQL model. A string key gives a value; the value has no required format. put(key,value), get(key), delete(key). O(1) average access. Redis, DynamoDB, Riak, Memcached. Example: Name -> Jon The Boss; Birthday -> 11-12-1985; Hobbies -> archery, conquering the world.','Like a coat-check: ticket in, coat out. Super fast, but you can only search by the key.','A two-column table Key/Value with the three Jon rows.'),
W([15],'Redis: sessions, carts, caches','Sessions: login to logout or time-out. Carts: many updates per second. Caches in front of an RDBMS. Only the key is indexed. redis-cli commands: SET session:8f3a ... EX 1800; GET; TTL; HSET cart:42 ...; HINCRBY; HGETALL; INCR page:home:views.','Redis offers key-value plus hashes and counters. EX makes keys expire, HSET stores a mini-table per key, INCR is an atomic counter.'),
W([16],'Column family (wide column) stores','A row = key/value pairs (columns) under a row key; rows sorted by row key; each row has its own large, dynamic set of columns. Cassandra, HBase, Google Bigtable.','Rows can have different columns: row key 1 has columns 1-3, row key 2 has columns 1 and 4 ("row 2 has other columns").','A grid: Row Key 1 with Column 1/2/3 cells and values; Row Key 2 with Column 1 and Column 4 only.'),
W([17],'A shopping cart in one wide row (Cassandra)','CQL: CREATE TABLE shopping_cart (username text, cart_id timeuuid, item text, qty int, PRIMARY KEY ((username), cart_id, item)); SELECT cart_id, item, qty FROM shopping_cart WHERE username = joe. (username): partition key - which node stores the row. cart_id, item: clustering columns - sort order inside it.','The partition key chooses the machine; the clustering columns order the data inside it, so Joe\'s whole cart is one fast read.'),
W([18],'Cassandra: a masterless ring','Facebook (2008), now Apache. Amazon Dynamo: cluster, replication. Google Bigtable: column data model. Masterless: any node reads and writes. Partition key -> hash token -> node. Replicas on the next N nodes of the ring.','Cassandra = Dynamo\'s distribution + Bigtable\'s data model. No master to fail: every node is equal.','Left: logos Amazon Dynamo and Google Bigtable pointing to a Facebook logo and the Cassandra name. Right: a circle of green nodes labelled as a 1000-node cluster.'),
W([19],'Cassandra at Facebook (2008)','Inbox Search (Lakshman & Malik, 2008), >50 GB: MySQL writes avg ~300 ms, reads ~350 ms; Cassandra writes 0.12 ms, reads 15 ms. Read these numbers carefully: one workload, 2008 hardware. Writes are fast because they are appended, not updated in place.','Cassandra wrote about 2500 times faster there. The reason is the append-only write path - but one benchmark is not a law.','A two-row comparison table MySQL vs Cassandra.'),
W([20],'Graph databases','Nodes: the objects to track. Edges: typed, directed relationships. Properties on nodes and edges. No JOINs: edges stored with the nodes. Built for traversal: recommendations, fraud rings. Neo4j, Amazon Neptune, ArangoDB.','Think of a map of dots (nodes) and arrows (edges). Walking along arrows is cheap because they are stored directly.','A small node-and-edge diagram with labelled nodes, edges and properties.'),
W([21],'Querying a graph: Cypher vs SQL','Cypher: MATCH (me:Person {name:Dan})-[:KNOWS]->(f)-[:KNOWS]->(fof) WHERE fof <> me AND NOT (me)-[:KNOWS]->(fof) RETURN DISTINCT fof.name. SQL: two self-joins (L01) person p1 JOIN knows k1 ... JOIN knows k2 ... JOIN person p3 ...','"Friends of friends": Cypher draws the pattern as arrows; SQL needs a join per hop, which gets worse for longer paths.','Two code panels side by side, Cypher on the left (5 lines) and SQL on the right (7 lines).'),
W([22],'Document stores','Documents: JSON, BSON, XML. Found by a unique key, read as a whole. Grouped into collections. Self-describing, flexible schema. Independent units: easy to distribute. MongoDB, CouchDB.','A document is a whole folder you fetch in one go; since it is self-contained it can live on any machine.','A picture of document icons inside a collection.'),
W([23],'Same collection, different fields','Two JSON documents: tomjohnson with department as an array ["Finance","Accounting"] and socialMediaAccounts (facebook tom_j, twitter @tomj); sammyshark with department "Finance" and no socialMediaAccounts.','Same collection, different shapes: no ALTER TABLE needed. The app must cope with the variations.','Two JSON listings, with callouts: "department: an array there, a string here" and "No socialMediaAccounts here".'),
W([24],'Choosing a data store','Table of Model / Good fit / Poor fit (see theory). Polyglot persistence: combine stores: MySQL for orders, Redis for sessions, Elasticsearch for search.','No single winner; choose by access pattern, and mix several stores in one system.','A five-row table: relational, key-value, column family, graph, document with good and poor fits.'),
W([25],'Section: MongoDB: Documents and CRUD','MongoDB: Documents and CRUD (divider)','Divider for part 3.'),
W([26],'From SQL terms to MongoDB terms','Database=Database; Table=Collection (dynamic typing, no fixed schema); Row=Document (think JSON, stored as BSON); Column=Field (primitive types + arrays + embedded documents); Index=Index (B-tree, Lecture 03); Primary key=_id (mandatory, unique); Join=embedding, or $lookup.','Translate your SQL vocabulary: tables become collections, rows documents, joins become embedding.','A three-column vocabulary table.'),
W([27],'Anatomy of a MongoDB document','Collection people; document with _id ObjectId, name embedded document {first Alan, last Turing}, birth/death Date, contribs array, views NumberLong. ObjectId = 4-byte timestamp + 5-byte random + 3-byte counter. Made by the driver if _id is omitted; .getTimestamp() gives its creation time.','One document shows every element type. The ObjectId hides the creation time in its first 4 bytes.','Left: the document with callouts (primary key, embedded document, Date, array of strings, NumberLong). Bottom: a three-segment bar 5099803d / f3f4948bd2 / f98391 labelled 4-byte timestamp, 5-byte random, 3-byte counter.'),
W([28],'BSON data types','Table: Null, Boolean, Number (64-bit float by default; NumberInt, NumberLong, NumberDecimal - money!), String (UTF-8), Date (ms since epoch, no time zone), Array (mixed types allowed), Embedded doc, ObjectId (12-byte). Stored as BSON (binary JSON), max document size 16 MB.','BSON adds types JSON lacks (Date, NumberLong...). Use NumberDecimal for money to avoid float errors.','A table of Type / Example / Meaning.'),
W([29],'Store together what is read together','Embedded documents, arrays: fewer joins. Dynamic schema. Document = application object (no ORM mismatch, L05). Embed: one-to-few data read with the parent. Reference: large or shared data. A classicmodels order as one document (_id 10100, orderDate, status, customer {number 363, name Online Diecast}, items [S18_1749 x30, S18_2248 x50]).','Instead of orders + orderdetails tables, one document holds the order and its lines.'),
W([30],'Insert and delete','insertOne, insertMany (3 movies), deleteOne({_id:4}), deleteMany({year:1984}). No _id? insertOne adds one. insertMany stops at the first error unless {ordered:false}. deleteMany({}) removes every document; to empty a large collection, drop() it.','Delete takes a filter document; an empty filter matches all.','',"deleteMany({}) is a classic disaster - drop() is faster for emptying."),
W([31],'Practical Work 22: Insert movies','Start mongosh, use lab. No server? docker run -d --name mongo mongo, then docker exec -it mongo mongosh. insertOne Blade Runner (1982); insertMany 5 more; fields title, year, genres (array), rating; 2 movies also get director {name, country}; print the creation time of Blade Runner\'s _id. 10 mins.','Do this in your own mongosh. The solution is in slide 52.'),
W([32],'Read: find(filter, projection)','find({age:27}); find({username:joe, age:27}) // AND; find({age:27},{username:1,_id:0}) // projection. Table SQL -> MongoDB: SELECT * = find({}); WHERE a=1 AND b=2 = {a:1,b:2}; SELECT username = {username:1,_id:0}; ORDER BY age DESC = .sort({age:-1}); LIMIT 10 OFFSET 20 = .skip(20).limit(10); COUNT(*) = countDocuments().','The first argument filters (WHERE), the second picks fields (SELECT). Several fields in the filter are ANDed.','A code panel plus a SQL/MongoDB comparison table.'),
W([33],'Query criteria','Compare: $lt $lte $gt $gte $ne. OR: $in on one key, $or across several keys. $not negates any criterion. Examples with age between 18 and 30, ticket_no in [725,542,390], $or status A or qty<30, age not greater than 30. $not vs $lte: $not also returns documents without an age field.','Operators start with $. $not is broader than $lte because missing fields also "are not greater than 30".','','$not:{$gt:30} includes documents with no age at all.'),
W([34],'Querying arrays and embedded documents','Array: a scalar condition matches if any element matches. Embedded document: dot notation. food {fruit:[apple,banana,peach]}: find({fruit:banana}) matches; $all [apple,banana]; $size 3. people: find({name.first:Joe, name.last:Schmoe}). find({name:{first:Joe,last:Schmoe}}) matches the whole sub-document: an added field or another field order fails.','Use dot notation to reach inside; plain equality on an array searches its elements.','','Matching a sub-document by equality is exact - including field order.'),
W([35],'Practical Work 23: Query movies','Movies of the 1980s: show only title and year; Sci-Fi movies whose director is from the USA; movies both Sci-Fi and Action; the 3 best-rated movies, best first; count the movies rated 8 or more. 15 mins. Hint: $gte, $lte, dot notation, $all, sort, limit.','Practice with the movies from practical 22. Solution on slide 53.'),
W([36],'Update: filter + modifier','updateOne/updateMany: a filter + a modifier document; replaceOne: a filter + a whole new document. $set, $unset, $inc + $push in one update, upsert:true inserts if no document matches. Note: no operator in the 2nd argument: updateOne rejects it. Use replaceOne.','Updates say "find these, then change these fields". Without operators MongoDB refuses, to avoid accidentally wiping a document.'),
W([37],'Practical Work 24: Update movies','Add "Classic" to the genres of every movie before 1985; run it twice: Classic must appear only once; $inc views of E.T.; $set the director of The Matrix {The Wachowskis, USA}; upsert Alien: 1979, rating 8.5, genres Sci-Fi and Horror; try updateOne without an operator. 15 mins.','The "only once" requirement points to $addToSet. Solution on slide 54.'),
W([38],'Section: Aggregation, Indexes and Sharding','MongoDB: Aggregation, Indexes and Sharding (divider)','Divider for part 4.'),
W([39],'aggregate(): stages like SQL clauses','Documents flow through a pipeline; each stage transforms the stream and passes it on. db.train.aggregate([{$match:{class:first}},{$group:{_id:$id, total:{$sum:$fare}}}]). Table: WHERE=$match, GROUP BY=$group, HAVING=$match after $group, SELECT list=$project/$addFields, ORDER BY=$sort, LIMIT=$limit, JOIN=$lookup, unnest an array=$unwind. Note: put $match first.','Each stage is a mini-SQL clause. Matching first is cheaper and can use an index.','A code panel on the left and a SQL-to-stage table on the right.'),
W([40],'The pipeline at work','Four input documents (181 first 1200; 181 second 1000; 167 first 1200; 181 first 1000) -> $match keeps three (second-class filtered out) -> $group gives {_id:181,total:2200} and {_id:167,total:1200}. Accumulators: $sum ({$sum:1} counts), $avg, $min, $max, $first, $last, $push, $addToSet.','181 total: 1200+1000 = 2200 (the second-class ticket was dropped, so only the two first-class tickets of 181 are summed).','A flow diagram: four document boxes at top, an arrow labelled $match with one crossed-out "filtered out", then three boxes, an arrow $group, and two result boxes.'),
W([41],'Practical Work 25: Aggregation pipeline','Per genre: number of movies and average rating (hint: $unwind genres, then $group); sort by average rating, best first; keep only genres with at least 2 movies (HAVING); same for the 1980s movies only: where does $match go? 15 mins.','$match for the year goes first, before $unwind. Solution on slide 55.'),
W([42],'Indexes in MongoDB','createIndex({username:1}); createIndex({age:1, username:1}); find({username:user101}).explain(executionStats): stage IXSCAN -> index used, COLLSCAN -> full scan. B-trees as in L03: compound indexes follow the leftmost-prefix rule; _id is always indexed. Special: multikey (arrays), text, 2dsphere, hashed, TTL (expiring sessions).','Same index theory as before. explain() tells you whether an index was used.'),
W([43],'Sharding: split data across machines','Sharding = partitioning over machines (cf. L03). More data, more load. When to shard: more RAM, more disk space; less load on one server; more throughput than one mongod.','One 1 TB collection is split across four 256 GB machines.','One big bar "collection 1 TB" splitting into four boxes Shard A to D with 256 GB each.'),
W([44],'A MongoDB sharded cluster','mongos: router, looks like one server. config servers: which chunk is where. shards: each a replica set (L04). balancer: moves chunks to even shards.','The app talks to mongos only; mongos asks the config servers where data is and forwards to the right shard.','A mongos box on top connected to a config-server replica set (primary + two secondaries) at the right, and below three shards (shard001-003), each a replica set with a primary and two secondaries.'),
W([45],'Sharding a collection','mongosh connected to mongos: use accounts; insert 10000 users; countDocuments() = 10000; sh.enableSharding("accounts"); db.users.createIndex({username:1}); sh.shardCollection("accounts.users", {username:1}); sh.status(). Same commands as on one server; the shard key must be indexed; chunks: ranges of shard-key values; the balancer spreads them. Update: insert(), count() are deprecated.','Enable sharding on the database, index the key, shard the collection.'),
W([46],'Choosing a shard key','The highest-impact choice, made per collection. Good key: high cardinality, even frequency, non-monotonic. Goal: balanced writes, reads routed to one shard. Ascending (date, ObjectId): every insert goes to the last chunk, one hot shard. Random (UUID, e-mail): writes spread evenly; range queries hit all shards. Hashed: makes any field random; no targeted range queries. Location-based: keeps related data together. Few discrete values: chunks cannot be split, very bad.','Think "spread evenly but still findable". Monotonic keys pile up on one shard.','A table of Kind of key / Effect.'),
W([47],'Hashed shard key','Consecutive values (25, 26, 27) land in scattered chunks: balanced inserts. Trade-off: a range query (x > 25) asks every shard. createIndex({username:hashed}); shardCollection("app.users",{username:hashed}).','Hashing destroys order: neighbours are separated, so inserts are balanced but ranges are scattered.','A line of chunks with values 25, 26, 27 pointing to three different scattered chunks.'),
W([48],'Example: two data centres','Each shard: a 3-member replica set. 2 members in the primary data centre (priority 1), 1 in the secondary (priority 0: never becomes primary). 3 config servers over both sites.','If the primary site dies the remote copy still has the data; priority 0 prevents it from becoming primary automatically.','Two big boxes, Primary Data Center and Secondary Data Center. Shards 1, 2, 3 each have two priority-1 members on the left and one priority-0 member on the right; config servers 1-3 at the bottom.'),
W([49],'Practical Work 26: Indexes and a shard key','explain executionStats on find({title:E.T.}): read the stage; createIndex({title:1}) and explain again; createIndex({year:1,rating:1}): can find({year:1982}) use it? find({rating:8.1})? createIndex({title:hashed}); shard key for movies: year, _id or hashed title? Why? 15 mins.','Leftmost prefix and shard-key reasoning, solution on slide 56.'),
W([50],'Summary','1 RDBMSs scale up; NoSQL stores are built to scale out. 2 CAP: during a partition, choose C or A; many NoSQL stores are BASE. 3 Four models. 4 MongoDB: BSON documents in collections; read together => store together. 5 CRUD and aggregate. 6 Sharding: chunks over replica sets; the shard key decides balance and routing. Next lecture: Big Data.','Six take-home messages, same as the theory summary.'),
W([51],'Thank you','Thank you for listening!','End of the lecture; appendix with solutions follows.'),
W([52],'Solution to practical 22','use lab; insertOne Blade Runner {year 1982, rating 8.1, genres [Sci-Fi, Thriller], director {Ridley Scott, UK}}; insertMany E.T. (1982, 7.9), Ghostbusters (1984, 7.8), Stand by Me (1986, 8.1), The Matrix (1999, 8.7), Spirited Away (2001, 8.6); findOne({title:Blade Runner})._id.getTimestamp().','These six movies are the data used by the exercises in the code lab.'),
W([53],'Solution to practical 23','find({year:{$gte:1980,$lte:1989}},{title:1,year:1,_id:0}); find({genres:Sci-Fi, director.country:USA}); find({genres:{$all:[Sci-Fi,Action]}}); find().sort({rating:-1}).limit(3); countDocuments({rating:{$gte:8}}).','Results on our data: 1980s = Blade Runner, E.T., Ghostbusters, Stand by Me; Sci-Fi from USA = E.T.; Sci-Fi and Action = The Matrix; top 3 = The Matrix 8.7, Spirited Away 8.6, then an 8.1 tie; rating >= 8 gives 4.'),
W([54],'Solution to practical 24','updateMany({year:{$lt:1985}},{$addToSet:{genres:Classic}}); updateOne E.T. {$inc:{views:1}}; updateOne Matrix {$set:{director:{...}}}; upsert Alien; updateOne without operator is rejected. $addToSet (not $push) does not add Classic twice when run again.','$addToSet makes the update idempotent.'),
W([55],'Solution to practical 25','aggregate([{$unwind:$genres},{$group:{_id:$genres,n:{$sum:1},avgRating:{$avg:$rating}}},{$match:{n:{$gte:2}}},{$sort:{avgRating:-1}}]); for the 1980s: $match on year first, before $unwind.','Second $match = HAVING. On our data genres with n>=2: Sci-Fi (3 movies, avg 8.23) and Fantasy (2, avg 8.2).'),
W([56],'Solution to practical 26','explain on E.T. shows COLLSCAN, after createIndex({title:1}) IXSCAN. {year:1,rating:1}: find({year:1982}) uses it (prefix), find({rating:8.1}) cannot. Hashed title as shard key: many distinct values, even writes. Not year: few values, new movies always go to the last chunk. Not _id alone: an ObjectId grows, one hot shard.','The answer to the shard-key question: hashed title.')
],
flashcards:[
{front:'Scale up vs scale out',back:'Up: bigger single machine (limit, costly). Out: add commodity machines and partition data.'},
{front:'CAP theorem',back:'Consistency, Availability, Partition tolerance - during a partition choose C or A.'},
{front:'BASE',back:'Basically Available, Soft state, Eventually consistent.'},
{front:'Key-value store API',back:'put(key,value), get(key), delete(key); O(1); only the key is indexed (Redis, DynamoDB).'},
{front:'Wide-column store',back:'Row key + a dynamic set of columns per row (Cassandra, HBase, Bigtable).'},
{front:'Partition key vs clustering column (Cassandra)',back:'Partition key picks the node; clustering columns sort rows inside the partition.'},
{front:'Graph database strengths',back:'Traversal of typed edges without joins: recommendations, fraud rings (Neo4j).'},
{front:'ObjectId structure',back:'12 bytes: 4-byte timestamp + 5-byte random + 3-byte counter.'},
{front:'Embed or reference?',back:'Embed one-to-few data read with the parent; reference large or shared data.'},
{front:'$not vs $lte',back:'$not:{$gt:30} also matches docs lacking the field; $lte does not.'},
{front:'$push vs $addToSet',back:'$push always appends; $addToSet only if absent (idempotent).'},
{front:'Pipeline order tip',back:'Put $match first: uses indexes and shrinks the stream.'},
{front:'HAVING in MongoDB',back:'A $match stage placed after $group.'},
{front:'Leftmost-prefix rule',back:'Index {a,b} serves queries on a or on a+b, not on b alone.'},
{front:'Parts of a sharded cluster',back:'mongos router, config servers, shards (replica sets), balancer.'},
{front:'Bad shard keys',back:'Ascending (ObjectId, date) = hot shard; few distinct values = unsplittable chunks.'},
{front:'Hashed shard key trade-off',back:'Even inserts, but range queries hit all shards.'},
{front:'Quorum consistency rule',back:'R + W > N gives strongly consistent reads.'}
],
mcq:[
{q:'Which statement best describes scaling out?',options:['Buying a faster CPU','Adding more commodity machines and partitioning data','Adding RAM to one server','Removing indexes'],answer:1,why:'Horizontal scaling = more machines, data partitioned.'},
{q:'During a network partition a system answers every read with possibly stale data. It chose:',options:['Consistency','Availability','Neither','Both C and A'],answer:1,why:'Answering with stale data keeps it available but sacrifices consistency.'},
{q:'Which store fits "sessions with a time-to-live"?',options:['Graph','Key-value (Redis)','Column family','Relational only'],answer:1,why:'Redis SET ... EX gives expiring keys.'},
{q:'A document is {name:{first:"Joe",last:"Schmoe"},age:45}. Which query does NOT match it?',options:['find({"name.first":"Joe"})','find({name:{last:"Schmoe",first:"Joe"}})','find({age:45})','find({"name.first":"Joe","name.last":"Schmoe"})'],answer:1,why:'Whole-subdocument equality is order-sensitive; the field order differs.'},
{q:'Documents: A has age 20, B has age 40, C has no age. How many does find({age:{$not:{$gt:30}}}) return?',options:['1','2','3','0'],answer:1,why:'$not also returns docs without the field: A and C.'},
{q:'You run updateOne({t:"E.T."},{$push:{genres:"Classic"}}) twice. genres ends with:',options:['Classic once','Classic twice','An error','Unchanged'],answer:1,why:'$push always appends; $addToSet would add once.'},
{q:'Where should the $match stage go to select only 1980s movies before unwinding genres?',options:['Last','After $group','First','After $sort'],answer:2,why:'Filtering first shrinks the stream and can use an index.'},
{q:'Index {year:1, rating:1}. Which query can use it?',options:['find({rating:8.1})','find({year:1982})','Neither','Both'],answer:1,why:'Leftmost prefix: year is the prefix; rating alone is not.'},
{q:'Which is the WORST shard key for heavy inserts?',options:['hashed title','UUID','Ascending ObjectId/date','Hashed _id'],answer:2,why:'All inserts go to the last chunk: a hot shard.'},
{q:'With a hashed shard key, the query x > 25 is:',options:['Routed to one shard','Sent to all shards','Rejected','Answered by mongos alone'],answer:1,why:'Hashing scatters neighbouring values.'},
{q:'N=3 replicas, R=2, W=2. Reads are:',options:['Strongly consistent (R+W=4>3)','Eventually consistent only','Impossible','Consistent only if R=3'],answer:0,why:'R+W>N means read and write sets overlap.'},
{q:'How many bytes does an ObjectId have?',options:['8','12','16','24'],answer:1,why:'4 + 5 + 3 = 12 bytes.'},
{q:'Ids 25,26,27,28 sharded with id MOD 3 go to shards:',options:['1,2,0,1','0,1,2,0','25,26,27,28','1,1,1,1'],answer:0,why:'25%3=1, 26%3=2, 27%3=0, 28%3=1.'},
{q:'Which command is the right way to empty a huge collection quickly?',options:['deleteMany({})','drop()','deleteOne({})','remove({})'],answer:1,why:'drop() discards the whole collection instead of deleting documents one by one.'},
{q:'In a sharded cluster, which component stores where each chunk lives?',options:['mongos','balancer','config servers','the client driver'],answer:2,why:'Config servers hold the chunk map; mongos reads it to route.'}
],
quiz:[
{type:'tf',q:'NoSQL always means there is no SQL-like language at all.',answer:false,why:'It means "Not Only SQL".'},
{type:'tf',q:'CAP says you can always have all three of C, A and P.',answer:false,why:'During a partition you must pick C or A.'},
{type:'tf',q:'Every MongoDB document must have an _id.',answer:true,why:'It is mandatory and unique; added automatically if missing.'},
{type:'tf',q:'updateOne({a:1},{b:2}) replaces the document with {b:2}.',answer:false,why:'updateOne needs operators; use replaceOne to replace.'},
{type:'tf',q:'Cassandra uses a single master node for all writes.',answer:false,why:'It is masterless.'},
{type:'fill',q:'The MongoDB stage equivalent to SQL WHERE is ___.',answers:['$match','match'],why:'$match filters documents.'},
{type:'fill',q:'The 12-byte identifier generated for _id is called an ___.',answers:['objectid'],why:'ObjectId.'},
{type:'fill',q:'In CAP, the letter P stands for ___ tolerance.',answers:['partition'],why:'Partition tolerance.'},
{type:'match',q:'Match each NoSQL model with an example product',pairs:[['Key-value','Redis'],['Column family','Cassandra'],['Graph','Neo4j'],['Document','MongoDB']]},
{type:'match',q:'Match the SQL clause to the MongoDB pipeline stage',pairs:[['WHERE','$match'],['GROUP BY','$group'],['ORDER BY','$sort'],['JOIN','$lookup'],['unnest array','$unwind']]},
{type:'order',q:'Order the pipeline for "genres with at least 2 movies, best average first"',items:['$unwind genres','$group by genre','$match n >= 2','$sort avgRating desc']},
{type:'order',q:'Order the steps to shard a collection',items:['sh.enableSharding(db)','createIndex on shard key','sh.shardCollection','sh.status()']}
],
code:[
{id:'doc-path',title:'Dot notation on a dict',level:'easy',kind:'implement',lang:'python',
prompt:`<p>MongoDB reaches inside embedded documents with dot notation: <code>"name.first"</code>. Write <code>get_path(doc, path)</code> returning the value at that path, or <code>None</code> if any step is missing. Example: <code>get_path({"name":{"first":"Alan"}}, "name.first")</code> is <code>"Alan"</code>.</p>`,
starter:`def get_path(doc, path):
    # TODO: split path on '.', walk down the dicts
    return None
`,
solution:`def get_path(doc, path):
    cur = doc
    for k in path.split('.'):
        if isinstance(cur, dict) and k in cur:
            cur = cur[k]
        else:
            return None
    return cur
`,
tests:`d = {'name': {'first': 'Alan', 'last': 'Turing'}, 'views': 5}
assert get_path(d, 'views') == 5, 'top-level field failed'
assert get_path(d, 'name.first') == 'Alan', 'name.first should be Alan, got %r' % get_path(d, 'name.first')
assert get_path(d, 'name.middle') is None, 'missing field should give None'
assert get_path(d, 'views.x') is None, 'cannot go inside a number'
`,
hints:['Start with cur = doc and loop over path.split(".").','If cur is not a dict or the key is missing, return None.']},
{id:'doc-match',title:'A tiny find() filter',level:'medium',kind:'fill',lang:'python',
prompt:`<p>Implement MongoDB-style matching. <code>match(doc, flt)</code> returns True when the document satisfies <b>every</b> field of the filter. A filter value is either a plain value (equality; if the document value is a list, any element equal also matches) or a dict of operators <code>$gt $gte $lt $lte $ne $in $all</code>. Field names may use dot notation (<code>get_path</code> is given). Fill the blanks.</p>`,
starter:`def get_path(doc, path):
    cur = doc
    for k in path.split('.'):
        if isinstance(cur, dict) and k in cur:
            cur = cur[k]
        else:
            return None
    return cur

def eq(val, cond):
    return val == cond or (isinstance(val, list) and cond in val)

def op_ok(val, op, arg):
    if op == '$gt':  return val is not None and val > arg
    if op == '$gte': return val is not None and val >= arg
    if op == '$lt':  return val is ___
    if op == '$lte': return val is not None and val <= arg
    if op == '$ne':  return not eq(val, arg)
    if op == '$in':  return any(eq(val, x) for x in arg)
    if op == '$all': return isinstance(val, list) and all(x in val for x in ___)
    raise ValueError(op)

def match(doc, flt):
    for field, cond in flt.items():
        val = get_path(doc, field)
        if isinstance(cond, dict) and any(k.startswith('$') for k in cond):
            if not all(op_ok(val, op, arg) for op, arg in cond.items()):
                return False
        elif not ___(val, cond):
            return False
    return True
`,
solution:`def get_path(doc, path):
    cur = doc
    for k in path.split('.'):
        if isinstance(cur, dict) and k in cur:
            cur = cur[k]
        else:
            return None
    return cur

def eq(val, cond):
    return val == cond or (isinstance(val, list) and cond in val)

def op_ok(val, op, arg):
    if op == '$gt':  return val is not None and val > arg
    if op == '$gte': return val is not None and val >= arg
    if op == '$lt':  return val is not None and val < arg
    if op == '$lte': return val is not None and val <= arg
    if op == '$ne':  return not eq(val, arg)
    if op == '$in':  return any(eq(val, x) for x in arg)
    if op == '$all': return isinstance(val, list) and all(x in val for x in arg)
    raise ValueError(op)

def match(doc, flt):
    for field, cond in flt.items():
        val = get_path(doc, field)
        if isinstance(cond, dict) and any(k.startswith('$') for k in cond):
            if not all(op_ok(val, op, arg) for op, arg in cond.items()):
                return False
        elif not eq(val, cond):
            return False
    return True
`,
tests:PYMOVIES+`
def titles(flt): return sorted(m['title'] for m in MOVIES if match(m, flt))
assert titles({'year': {'$gte': 1980, '$lte': 1989}}) == ['Blade Runner','E.T.','Ghostbusters','Stand by Me'], '1980s wrong: %r' % titles({'year': {'$gte': 1980, '$lte': 1989}})
assert titles({'genres': 'Sci-Fi', 'director.country': 'USA'}) == ['E.T.'], 'Sci-Fi + USA director wrong'
assert titles({'genres': {'$all': ['Sci-Fi','Action']}}) == ['The Matrix'], '$all wrong'
assert titles({'rating': {'$gte': 8}}) == ['Blade Runner','Spirited Away','Stand by Me','The Matrix'], 'rating >= 8 wrong'
assert titles({'year': {'$in': [1984, 2001]}}) == ['Ghostbusters','Spirited Away'], '$in wrong'
assert titles({'year': {'$ne': 1982}, 'genres': 'Fantasy'}) == ['Ghostbusters','Spirited Away'], '$ne wrong'
assert titles({'director.country': {'$lt': 'Z'}}) == ['Blade Runner','E.T.'], 'missing fields must not match $lt'
`,
hints:['A missing field is None, so comparisons need "val is not None".','$all compares against the list given as the operator argument; the last blank is the equality helper defined above.']},
{id:'doc-update',title:'Update operators',level:'medium',kind:'implement',lang:'python',
prompt:`<p>Write <code>apply_update(doc, upd)</code> that modifies <code>doc</code> in place and returns it. Support <code>$set</code> (set fields), <code>$unset</code> (remove fields), <code>$inc</code> (add; a missing field counts as 0), <code>$push</code> (append to a list; create it if missing) and <code>$addToSet</code> (append only if not already present).</p>`,
starter:`def apply_update(doc, upd):
    for op, fields in upd.items():
        if op == '$set':
            doc.update(fields)
        # TODO: $unset, $inc, $push, $addToSet
    return doc
`,
solution:`def apply_update(doc, upd):
    for op, fields in upd.items():
        for k, v in fields.items():
            if op == '$set':
                doc[k] = v
            elif op == '$unset':
                doc.pop(k, None)
            elif op == '$inc':
                doc[k] = doc.get(k, 0) + v
            elif op == '$push':
                doc.setdefault(k, []).append(v)
            elif op == '$addToSet':
                lst = doc.setdefault(k, [])
                if v not in lst:
                    lst.append(v)
            else:
                raise ValueError(op)
    return doc
`,
tests:`d = {'title': 'E.T.', 'genres': ['Sci-Fi'], 'tmp': 1}
apply_update(d, {'$inc': {'views': 1}})
apply_update(d, {'$inc': {'views': 1}})
assert d['views'] == 2, '$inc twice on a missing field should give 2, got %r' % d.get('views')
apply_update(d, {'$addToSet': {'genres': 'Classic'}})
apply_update(d, {'$addToSet': {'genres': 'Classic'}})
assert d['genres'] == ['Sci-Fi', 'Classic'], '$addToSet twice must add once: %r' % d['genres']
apply_update(d, {'$push': {'genres': 'Classic'}})
assert d['genres'].count('Classic') == 2, '$push always appends'
apply_update(d, {'$unset': {'tmp': 1}, '$set': {'rating': 7.9}})
assert 'tmp' not in d and d['rating'] == 7.9, '$unset/$set failed: %r' % d
e = apply_update({}, {'$push': {'tags': 'nosql'}})
assert e == {'tags': ['nosql']}, '$push on a missing list should create it'
`,
hints:['Loop over the fields inside each operator.','dict.setdefault(k, []) returns the list, creating it when missing.']},
{id:'doc-aggregate',title:'Mini aggregation pipeline',level:'hard',kind:'fill',lang:'python',
prompt:`<p>Finish <code>aggregate(docs, pipeline)</code>. <code>$match</code> and <code>$unwind</code> are done. Implement <code>$group</code> with <code>_id</code> given as a field reference like <code>"$genres"</code> and accumulators <code>$sum</code> (either the number 1 or a field reference) and <code>$avg</code>; and <code>$sort</code> with <code>{field: 1 or -1}</code> (one field). Output of $group: <code>{"_id": key, name: value, ...}</code>.</p>`,
starter:`def match(doc, flt):
    return all(doc.get(k) == v or (isinstance(doc.get(k), list) and v in doc[k])
               if not isinstance(v, dict) else
               all({'$gte': lambda a, b: a is not None and a >= b,
                    '$lte': lambda a, b: a is not None and a <= b,
                    '$gt':  lambda a, b: a is not None and a > b,
                    '$lt':  lambda a, b: a is not None and a < b}[o](doc.get(k), x) for o, x in v.items())
               for k, v in flt.items())

def aggregate(docs, pipeline):
    out = list(docs)
    for stage in pipeline:
        (op, arg), = stage.items()
        if op == '$match':
            out = [d for d in out if match(d, arg)]
        elif op == '$unwind':
            f = arg.lstrip('$')
            out = [dict(d, **{f: v}) for d in out for v in d.get(f, [])]
        elif op == '$group':
            pass  # TODO: build groups keyed by the _id field, then apply accumulators
        elif op == '$sort':
            pass  # TODO
    return out
`,
solution:`def match(doc, flt):
    return all(doc.get(k) == v or (isinstance(doc.get(k), list) and v in doc[k])
               if not isinstance(v, dict) else
               all({'$gte': lambda a, b: a is not None and a >= b,
                    '$lte': lambda a, b: a is not None and a <= b,
                    '$gt':  lambda a, b: a is not None and a > b,
                    '$lt':  lambda a, b: a is not None and a < b}[o](doc.get(k), x) for o, x in v.items())
               for k, v in flt.items())

def aggregate(docs, pipeline):
    out = list(docs)
    for stage in pipeline:
        (op, arg), = stage.items()
        if op == '$match':
            out = [d for d in out if match(d, arg)]
        elif op == '$unwind':
            f = arg.lstrip('$')
            out = [dict(d, **{f: v}) for d in out for v in d.get(f, [])]
        elif op == '$group':
            groups = {}
            for d in out:
                groups.setdefault(d.get(arg['_id'].lstrip('$')), []).append(d)
            res = []
            for key, members in groups.items():
                row = {'_id': key}
                for name, acc in arg.items():
                    if name == '_id':
                        continue
                    (aop, aarg), = acc.items()
                    vals = [1 if aarg == 1 else m[aarg.lstrip('$')] for m in members]
                    row[name] = sum(vals) if aop == '$sum' else sum(vals) / len(vals)
                res.append(row)
            out = res
        elif op == '$sort':
            (f, direction), = arg.items()
            out = sorted(out, key=lambda d: d[f], reverse=(direction == -1))
    return out
`,
tests:PYMOVIES+`
res = aggregate(MOVIES, [{'$unwind': '$genres'},
    {'$group': {'_id': '$genres', 'n': {'$sum': 1}, 'avgRating': {'$avg': '$rating'}}},
    {'$match': {'n': {'$gte': 2}}}, {'$sort': {'avgRating': -1}}])
assert [r['_id'] for r in res] == ['Sci-Fi', 'Fantasy'], 'genres with n>=2 best first should be Sci-Fi, Fantasy: %r' % res
assert res[0]['n'] == 3 and abs(res[0]['avgRating'] - 8.2333333) < 1e-4, 'Sci-Fi stats wrong: %r' % res[0]
res = aggregate(MOVIES, [{'$match': {'year': {'$gte': 1980, '$lte': 1989}}}, {'$unwind': '$genres'},
    {'$group': {'_id': '$genres', 'n': {'$sum': 1}}}, {'$sort': {'n': -1}}])
assert res[0] == {'_id': 'Sci-Fi', 'n': 2} or res[0]['n'] == 2, '1980s: Sci-Fi appears in 2 movies: %r' % res
train = [{'id':'181','class':'first','fare':1200},{'id':'181','class':'second','fare':1000},
         {'id':'167','class':'first','fare':1200},{'id':'181','class':'first','fare':1000}]
res = aggregate(train, [{'$match': {'class': 'first'}}, {'$group': {'_id': '$id', 'total': {'$sum': '$fare'}}}, {'$sort': {'total': -1}}])
assert res == [{'_id':'181','total':2200},{'_id':'167','total':1200}], 'slide 40 example wrong: %r' % res
`,
hints:['Group first: dict key -> list of docs.','For $sum with 1 add 1 per doc; with "$fare" add the field values. $avg = sum / count.','sorted(out, key=..., reverse=(direction == -1)).']},
{id:'ring',title:'Consistent hashing ring',level:'hard',kind:'implement',lang:'python',
prompt:`<p>Nodes sit at positions on a circle 0-359: <code>ring = {"A":0,"B":90,"C":200,"D":300}</code>. A key with position <code>pos</code> belongs to the <b>first node clockwise at or after pos</b> (wrapping around). Write <code>owner(ring, pos)</code> and <code>replicas(ring, pos, n)</code> returning the owner followed by the next distinct nodes clockwise (like Cassandra's ring).</p>`,
starter:`def owner(ring, pos):
    # TODO
    return None

def replicas(ring, pos, n):
    # TODO
    return []
`,
solution:`def owner(ring, pos):
    return replicas(ring, pos, 1)[0]

def replicas(ring, pos, n):
    order = sorted(ring, key=lambda k: ring[k])
    start = 0
    for i, node in enumerate(order):
        if ring[node] >= pos:
            start = i
            break
    else:
        start = 0
    return [order[(start + i) % len(order)] for i in range(n)]
`,
tests:`ring = {'A': 0, 'B': 90, 'C': 200, 'D': 300}
assert owner(ring, 100) == 'C', 'pos 100 belongs to C, got %r' % owner(ring, 100)
assert owner(ring, 90) == 'B', 'a node owns its own position'
assert owner(ring, 250) == 'D'
assert owner(ring, 350) == 'A', 'wrap around to the first node, got %r' % owner(ring, 350)
assert replicas(ring, 100, 3) == ['C', 'D', 'A'], 'replicas: %r' % replicas(ring, 100, 3)
assert replicas(ring, 350, 2) == ['A', 'B']
ring2 = dict(ring, E=150)
assert owner(ring2, 100) == 'E', 'adding a node steals only the keys before it'
assert owner(ring2, 250) == 'D' and owner(ring2, 20) == 'B', 'other keys must not move'
`,
hints:['Sort nodes by position.','Find the first index with position >= pos; if none, use index 0.','Replicas = order[(start+i) % len(order)].']},
{id:'quorum',title:'Quorums and CAP choices',level:'easy',kind:'implement',lang:'python',
prompt:`<p>A replicated store has <code>n</code> copies; a write waits for <code>w</code> acknowledgements, a read asks <code>r</code> replicas. Write <code>analyse(n, r, w)</code> returning a dict with: <code>"strong"</code> (True when r + w &gt; n), <code>"read_failures"</code> (how many replicas may be down and reads still work: n - r) and <code>"write_failures"</code> (n - w).</p>`,
starter:`def analyse(n, r, w):
    return {}
`,
solution:`def analyse(n, r, w):
    return {'strong': r + w > n, 'read_failures': n - r, 'write_failures': n - w}
`,
tests:`a = analyse(3, 2, 2)
assert a == {'strong': True, 'read_failures': 1, 'write_failures': 1}, 'N=3,R=2,W=2 wrong: %r' % a
b = analyse(3, 1, 1)
assert b['strong'] is False, 'R+W=2 is not > 3, so only eventual consistency'
c = analyse(5, 1, 5)
assert c == {'strong': True, 'read_failures': 4, 'write_failures': 0}, 'N=5,R=1,W=5: %r' % c
`,
hints:['Strong consistency: read set and write set must overlap.','n - r replicas may fail for reads; n - w for writes.']},
{id:'shard-predict',title:'Where do the ids go? (hash MOD 3)',level:'easy',kind:'predict',lang:'python',
prompt:`<p>Three shards are numbered 0, 1, 2 and a row goes to shard <code>id % 3</code>. Set <code>answer</code> to the list of shard numbers for the ids below, in order. (Run it to check your reasoning - or compute it by hand first!)</p>`,
starter:`ids = [25, 26, 27, 28, 150000]
answer = None   # TODO: a list like [..]
`,
solution:`ids = [25, 26, 27, 28, 150000]
answer = [i % 3 for i in ids]
`,
tests:`assert answer == [1, 2, 0, 1, 0], 'expected [1, 2, 0, 1, 0], got %r' % (answer,)
`,
hints:['25 = 3*8 + 1.','Use the % operator for each id.']},
{id:'json-1980s',title:'JSON documents in SQLite: a find()',level:'easy',kind:'fill',
setup:MOVIES_SQL,
prompt:`<p>The table <code>movies(doc TEXT)</code> holds one JSON document per row (our six movies). SQLite's JSON1 <code>json_extract(doc, '$.field')</code> plays the role of dot notation (MongoDB: <code>db.movies.find({year:{$gte:1980,$lte:1989}},{title:1,year:1,_id:0})</code>). Return <code>title, year</code> of the 1980s movies, ordered by year then title. <i>This practises the MongoDB find via the SQLite JSON equivalent.</i></p>`,
starter:`SELECT json_extract(doc, '$.title') AS title,
       json_extract(doc, '$.___') AS year
FROM movies
WHERE -- TODO: year between 1980 and 1989
ORDER BY year, title;`,
solution:`SELECT json_extract(doc, '$.title') AS title,
       json_extract(doc, '$.year') AS year
FROM movies
WHERE json_extract(doc, '$.year') BETWEEN 1980 AND 1989
ORDER BY year, title;`,
tests:`assert rows == [('Blade Runner',1982),('E.T.',1982),('Ghostbusters',1984),('Stand by Me',1986)], 'got %r' % (rows,)`,
hints:['json_extract(doc, "$.year") gives a number you can compare.','Fill the blank with year and use BETWEEN.']},
{id:'json-genres',title:'$unwind + $group in SQL',level:'medium',kind:'implement',
setup:MOVIES_SQL,
prompt:`<p>Practical 25 in SQLite. <code>json_each(json_extract(doc,'$.genres'))</code> is the equivalent of <code>$unwind</code> (each element is in column <code>value</code>). Return <code>genre, n, avgRating</code> (rounded to 2 decimals) for genres with at least 2 movies, best average first. Mongo: <code>$unwind, $group, $match {n:{$gte:2}}, $sort {avgRating:-1}</code>.</p>`,
starter:`SELECT 1;`,
solution:`SELECT g.value AS genre, COUNT(*) AS n,
       ROUND(AVG(json_extract(m.doc, '$.rating')), 2) AS avgRating
FROM movies m, json_each(json_extract(m.doc, '$.genres')) g
GROUP BY g.value
HAVING COUNT(*) >= 2
ORDER BY AVG(json_extract(m.doc, '$.rating')) DESC;`,
tests:`assert cols == ['genre','n','avgRating'], 'column names should be genre, n, avgRating, got %r' % (cols,)
assert rows == [('Sci-Fi',3,8.23),('Fantasy',2,8.2)], 'got %r' % (rows,)`,
hints:['FROM movies m, json_each(json_extract(m.doc, "$.genres")) g','HAVING plays the role of the second $match.']},
{id:'json-embed',title:'Build an order document',level:'hard',kind:'implement',
prompt:`<p>Embed what is read together! Build, from classicmodels, ONE JSON document per order of customer 107 (orders 10100, 10106, 10109, 10125): columns <code>orderNumber</code> and <code>doc</code>, where doc is <code>{"status":..., "items":[{"product":productCode,"qty":quantityOrdered}, ...]}</code>. Use <code>json_object</code>, <code>json_group_array</code>. Order by orderNumber. (SQLite JSON1 emulating a MongoDB embedded array.)</p>`,
starter:`SELECT o.orderNumber, NULL AS doc
FROM orders o
WHERE o.customerNumber = 107
ORDER BY o.orderNumber;`,
solution:`SELECT o.orderNumber,
       json_object('status', o.status,
                   'items', (SELECT json_group_array(json_object('product', d.productCode, 'qty', d.quantityOrdered))
                             FROM orderdetails d WHERE d.orderNumber = o.orderNumber)) AS doc
FROM orders o
WHERE o.customerNumber = 107
ORDER BY o.orderNumber;`,
tests:`import json
assert [r[0] for r in rows] == [10100,10106,10109,10125], 'expected orders 10100,10106,10109,10125, got %r' % ([r[0] for r in rows],)
d = {r[0]: json.loads(r[1]) for r in rows}
assert d[10100]['status'] == 'Shipped', 'status missing'
assert len(d[10100]['items']) == 3 and len(d[10106]['items']) == 2, 'item counts wrong'
assert sorted((i['product'], i['qty']) for i in d[10109]['items']) == [('S11_1091',42),('S15_1143',44)], 'items of 10109: %r' % d[10109]['items']`,
hints:['Use a correlated subquery that aggregates orderdetails with json_group_array.','json_object(key, value, ...) builds an object; nest the subquery as the value of "items".']}
]
});
})();
