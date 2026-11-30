window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'nosql', items: [

{ id:'q1-why-nosql', title:'Why NoSQL?', type:'short', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`(a) Give three limits of relational databases that motivated NoSQL stores. (b) Explain the difference between scaling up and scaling out, and which one NoSQL targets.`,
  answer:`(a) Not built for distributed applications; joins are expensive at web scale (e.g. a 6-table join for a social feed); hard to scale horizontally; expensive (licences, high-end hardware); rigid schema (ALTER TABLE on a big table is a project).
(b) Scale up (vertical): a faster CPU, more memory - one bigger machine, hard limit, expensive. Scale out (horizontal): add commodity machines and partition the data. NoSQL stores are designed to scale out.`,
  explain:`<p>NoSQL = "Not Only SQL": non-relational, distributed, open-source, schema-less, simple API, often BASE rather than ACID. The price: they give up joins, transactions and a fixed schema.</p>`,
  rubric:['2: three limits of RDBMS','1: scale up = bigger machine','1: scale out = more machines, data partitioned; NoSQL scales out'],
  pitfalls:['Saying NoSQL means "no SQL at all".'] },

{ id:'q2-cap', title:'The CAP theorem', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`(a) Define the three properties of the CAP theorem. (b) Why is "two out of three" misleading? (c) A network partition splits a replicated store in two halves. What are the two possible behaviours?`,
  answer:`(a) Consistency: every read sees the latest write. Availability: every request gets a (non-error) answer. Partition tolerance: the system keeps working when the network splits.
(b) Partitions will happen in a distributed system, so P is not optional: the real choice is only made during a partition.
(c) Choose C: refuse (error/wait) some requests so replicas stay consistent. Choose A: answer from the local replica, possibly with stale data (eventual consistency).`,
  explain:`<p>CP-style systems favour consistency (e.g. MongoDB primary reads), AP-style favour availability (e.g. Cassandra). Many NoSQL stores are BASE.</p>`,
  rubric:['1: C and A defined','1: P defined','1: partitions inevitable, choose C or A during a partition','1: the two behaviours described'],
  pitfalls:['Treating CAP as "pick any two" permanently.'] },

{ id:'q3-acid-base', title:'ACID versus BASE', type:'short', marks:4, level:'easy', minutes:4, lang:'text',
  prompt:`(a) What does BASE stand for in the lecture's vocabulary? (b) Compare ACID and BASE on consistency, availability, scaling and typical data. (c) Is it true that MongoDB has no transactions?`,
  answer:`(a) Basically Available, Soft state, Eventually consistent.
(b) ACID: strong, immediate consistency; may refuse requests during failures; mostly vertical scaling; orders, payments, stock. BASE: eventual consistency (replicas converge); basically available; horizontal scaling; sessions, feeds, logs, catalogues.
(c) False: MongoDB supports multi-document ACID transactions since version 4.0 (2018).`,
  explain:`<p>Soft state: the state may change over time even without input, while replicas converge.</p>`,
  rubric:['1: BASE expanded','2: comparison on at least 3 criteria','1: multi-document transactions since 4.0'],
  pitfalls:['Saying NoSQL can never be used for money.'] },

{ id:'q4-choose-store', title:'Choose the data model', type:'design', marks:6, level:'medium', minutes:8, lang:'text',
  prompt:`For each application choose the best model among relational, key-value, column family, document, graph, and justify in one sentence: (a) web sessions and shopping carts; (b) IoT sensor events, millions of writes per second; (c) friend recommendations and fraud rings; (d) a product catalogue whose items have very different attributes; (e) bank transfers; (f) which product would you use for each of (a)-(d)?`,
  answer:`(a) Key-value: lookup by one key, expiry; Redis.
(b) Column family: huge write volume, known queries; Cassandra / HBase.
(c) Graph: traversal over relationships, no joins; Neo4j.
(d) Document: self-describing, flexible schema, read as a whole; MongoDB.
(e) Relational: ACID transactions, structured data, ad hoc queries.
(f) Redis, Cassandra, Neo4j, MongoDB.`,
  explain:`<p>Polyglot persistence: combine stores, e.g. MySQL for orders, Redis for sessions, Elasticsearch for search. Poor fits: key-value for queries on the value's content, column family for ad hoc joins, graph for bulk scans, document for many-to-many data.</p>`,
  rubric:['1: (a)','1: (b)','1: (c)','1: (d)','1: (e)','1: (f) products'],
  pitfalls:['Choosing MongoDB for everything.'] },

{ id:'q5-redis', title:'Redis commands', type:'write', marks:6, level:'medium', minutes:7, lang:'text',
  prompt:`Write the redis-cli commands to: (a) store session 8f3a with value {"user":42} that expires after 1800 seconds; (b) read it; (c) see its remaining life; (d) create the cart of user 42 with 2 units of S10_1678 and 1 unit of S12_1099 (one hash per user); (e) add one more S10_1678; (f) read the whole cart; (g) count a visit of the home page.`,
  answer:`(a) SET session:8f3a "{\\"user\\":42}" EX 1800
(b) GET session:8f3a
(c) TTL session:8f3a
(d) HSET cart:42 S10_1678 2 S12_1099 1
(e) HINCRBY cart:42 S10_1678 1
(f) HGETALL cart:42
(g) INCR page:home:views`,
  explain:`<p>Only the key is indexed in a key-value store: you cannot search sessions by user value. Hash fields give one-update-per-item carts.</p>`,
  rubric:['1: (a) SET with EX','1: (b) GET','1: (c) TTL','1: (d) HSET with two fields','1: (e) HINCRBY','1: (f) and (g) HGETALL, INCR'],
  pitfalls:['Using SET to modify one field of the cart and overwriting the rest.'] },

{ id:'q6-cassandra-design', title:'Wide-row design in Cassandra', type:'design', marks:5, level:'hard', minutes:8, lang:'text',
  prompt:`The shopping cart table is <code>CREATE TABLE shopping_cart (username text, cart_id timeuuid, item text, qty int, PRIMARY KEY ((username), cart_id, item));</code>
(a) Which column is the partition key and what does it decide? What are cart_id and item? (b) Write the query for the cart rows of user 'joe'. (c) Design a table <code>sensor_reading</code> to answer "the 10 latest readings of sensor s1" (columns sensor_id text, ts timestamp, value double) and write that query.`,
  answer:`(a) username is the partition key: it decides which node stores the row (hash token). cart_id and item are clustering columns: they define the sort order inside the partition.
(b) SELECT cart_id, item, qty FROM shopping_cart WHERE username = 'joe';
(c) CREATE TABLE sensor_reading (
      sensor_id text, ts timestamp, value double,
      PRIMARY KEY ((sensor_id), ts)
    ) WITH CLUSTERING ORDER BY (ts DESC);
    SELECT ts, value FROM sensor_reading WHERE sensor_id = 's1' LIMIT 10;`,
  explain:`<p>Wide-column design is query-first: the partition key must appear in the WHERE clause, the clustering order gives the sorted rows. Writes are appended, not updated in place, hence fast.</p>`,
  rubric:['1: partition key and its role','1: clustering columns and their role','1: query (b)','1: sensor_id partition, ts clustering (descending)','1: LIMIT 10 query with equality on sensor_id'],
  pitfalls:['Putting ts as the partition key (the query could not target one sensor).'] },

{ id:'q7-cassandra-ring', title:'Masterless ring', type:'short', marks:3, level:'medium', minutes:4, lang:'text',
  prompt:`Explain how Cassandra decides which node stores a row, what "masterless" means, and why its writes are fast.`,
  answer:`The partition key is hashed into a token; the token's position on the ring gives the node, and replicas go on the next N nodes of the ring. Masterless: every node can accept reads and writes, there is no single primary. Writes are fast because they are appended, not updated in place.`,
  explain:`<p>Cassandra was created at Facebook (2008) combining Amazon Dynamo (replication, ring) and Google Bigtable (column data model).</p>`,
  rubric:['1: partition key hashed to a token to a node, replicas on next nodes','1: any node can read and write','1: appended writes'],
  pitfalls:['Describing a leader election in Cassandra.'] },

{ id:'q8-graph-cypher', title:'SQL self-joins to Cypher', type:'convert', marks:5, level:'hard', minutes:8, lang:'text',
  prompt:`Table <code>person(id, name)</code> and <code>knows(src, dst)</code> (a directed edge). The SQL query
<pre>SELECT DISTINCT p3.name
FROM person p1
JOIN knows k1 ON k1.src = p1.id
JOIN knows k2 ON k2.src = k1.dst
JOIN person p3 ON p3.id = k2.dst
WHERE p1.name = 'Dan' AND p3.id &lt;&gt; p1.id;</pre>
returns the friends of friends of Dan. (a) Write the same query in Cypher. (b) Add the condition that Dan does not already know them. (c) Why does a graph database handle this better?`,
  answer:`(a) MATCH (me:Person {name:'Dan'})-[:KNOWS]->(f)-[:KNOWS]->(fof)
    WHERE fof <> me
    RETURN DISTINCT fof.name;
(b) add: AND NOT (me)-[:KNOWS]->(fof)
(c) Edges are stored with the nodes: no JOINs, traversal follows pointers, and the pattern grows by one hop instead of one more self-join.`,
  explain:`<p>Nodes = objects, edges = typed directed relationships, both with properties. Used for recommendations and fraud rings (Neo4j, Neptune, ArangoDB).</p>`,
  rubric:['2: MATCH pattern with two KNOWS hops from Dan','1: fof <> me and RETURN DISTINCT','1: NOT pattern for (b)','1: no joins, edges stored with nodes'],
  pitfalls:['Forgetting DISTINCT: the same fof may be reached through several friends.'] },

{ id:'q9-order-doc', title:'An order as a document', type:'design', marks:6, level:'medium', minutes:9, lang:'mongo',
  prompt:`classicmodels has orders(orderNumber, orderDate, status, customerNumber), orderdetails(orderNumber, productCode, quantityOrdered) and customers(customerNumber, customerName). Design a MongoDB document for order 10100 with two lines (S18_1749 x 30, S18_2248 x 50), status Shipped, date 2003-01-06, customer 363 named Online Diecast. Justify what you embed and what you reference.`,
  answer:`{ _id: 10100,
  orderDate: "2003-01-06",
  status: "Shipped",
  customer: { number: 363, name: "Online Diecast" },
  items: [
    { product: "S18_1749", qty: 30 },
    { product: "S18_2248", qty: 50 } ] }

Embedded: the order lines (one-to-few, always read with the order, no join) and a small copy of the customer name for display. Referenced: the customer by number (shared, large, changing data) and the product by code (catalogue shared by many orders).`,
  explain:`<p>"Store together what is read together." An order document equals the application object (no ORM mismatch). Limit: 16 MB per document, so never embed an unbounded list.</p>`,
  rubric:['1: _id and scalar fields','2: items as an embedded array of sub-documents','1: customer reference/number (and optional copy of the name)','2: justification embed vs reference'],
  pitfalls:['Embedding the complete customer with all of its orders inside each order.'] },

{ id:'q10-sql-mongo-terms', title:'Vocabulary SQL to MongoDB', type:'short', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`Give the MongoDB equivalent of: table, row, column, primary key, join, index. What does a MongoDB collection not impose?`,
  answer:`table = collection; row = document; column = field; primary key = the mandatory unique _id field; join = embedding, or $lookup; index = index (B-tree). A collection imposes no fixed schema: documents may have different fields (dynamic typing).`,
  explain:`<p>Documents are stored as BSON (binary JSON) with primitive types, arrays and embedded documents.</p>`,
  rubric:['1: table/row/column','1: primary key and join','1: no fixed schema'],
  pitfalls:['Calling the _id a foreign key.'] },

{ id:'q11-bson', title:'BSON and ObjectId', type:'short', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`(a) What are the three parts of a 12-byte ObjectId and who creates it? (b) Which numeric type should store money? (c) What is the maximum size of a document?`,
  answer:`(a) 4-byte timestamp (seconds), 5-byte random value, 3-byte counter; created by the driver if _id is omitted (getTimestamp() gives the creation time).
(b) NumberDecimal (the default number is a 64-bit float).
(c) 16 MB.`,
  explain:`<p>Dates are stored as ms since the Unix epoch without time zone.</p>`,
  rubric:['1: timestamp + random + counter','1: NumberDecimal','1: 16 MB'],
  pitfalls:['Using the default float for amounts of money.'] },

{ id:'q12-insert', title:'Insert movies', type:'write', marks:4, level:'easy', minutes:5, lang:'mongo',
  prompt:`In the database <code>lab</code>, collection <code>movies</code>: (a) insert Blade Runner (1982, rating 8.1, genres Sci-Fi and Thriller, director Ridley Scott from the UK as an embedded document); (b) insert in one command E.T. (1982, 7.9, genres Sci-Fi, Family) and Stand by Me (1986, 8.1, genres Drama); (c) print the creation time of Blade Runner's _id.`,
  answer:`use lab
db.movies.insertOne({title: "Blade Runner", year: 1982, rating: 8.1,
  genres: ["Sci-Fi", "Thriller"],
  director: {name: "Ridley Scott", country: "UK"}})
db.movies.insertMany([
  {title: "E.T.", year: 1982, rating: 7.9, genres: ["Sci-Fi", "Family"]},
  {title: "Stand by Me", year: 1986, rating: 8.1, genres: ["Drama"]}
])
db.movies.findOne({title: "Blade Runner"})._id.getTimestamp()`,
  explain:`<p>No _id supplied: the driver creates an ObjectId. insertMany takes an array and stops at the first error unless <code>{ordered: false}</code>.</p>`,
  rubric:['1: insertOne with embedded director document','1: genres as array','1: insertMany with an array of documents','1: getTimestamp on the _id'],
  pitfalls:['Passing documents to insertMany without the surrounding array.'] },

{ id:'q13-find-basic', title:'Query movies', type:'write', marks:5, level:'easy', minutes:6, lang:'mongo',
  prompt:`Collection <code>movies</code> has fields title, year, rating, genres (array), director {name, country}. Write the queries: (a) movies of the 1980s, showing only title and year; (b) Sci-Fi movies whose director is from the USA; (c) movies that are both Sci-Fi and Action; (d) the 3 best-rated movies, best first; (e) the number of movies rated 8 or more.`,
  answer:`(a) db.movies.find({year: {$gte: 1980, $lte: 1989}}, {title: 1, year: 1, _id: 0})
(b) db.movies.find({genres: "Sci-Fi", "director.country": "USA"})
(c) db.movies.find({genres: {$all: ["Sci-Fi", "Action"]}})
(d) db.movies.find().sort({rating: -1}).limit(3)
(e) db.movies.countDocuments({rating: {$gte: 8}})`,
  explain:`<p>A scalar condition on an array matches if any element matches. Dot notation reaches into embedded documents. Projection: 1 includes, 0 excludes; _id is included unless excluded.</p>`,
  rubric:['1: (a) range and projection with _id:0','1: (b) array match and dot notation','1: (c) $all','1: (d) sort -1 and limit','1: (e) countDocuments with $gte'],
  pitfalls:['Writing find({genres: ["Sci-Fi","Action"]}) which needs the exact array.'] },

{ id:'q14-operators', title:'Query operators', type:'write', marks:6, level:'medium', minutes:8, lang:'mongo',
  prompt:`Collection <code>products(productCode, productName, productLine, buyPrice, quantityInStock)</code>. Write mongosh queries for: (a) lines Planes or Ships with buyPrice from 50 to 100 inclusive; (b) productName starts with "1969"; (c) quantityInStock below 100 or buyPrice above 90, returning only productName; (d) productName contains both "19" at the start and "Truck" (use $and); (e) products whose buyPrice is not greater than 30.`,
  answer:`(a) db.products.find({productLine: {$in: ["Planes", "Ships"]}, buyPrice: {$gte: 50, $lte: 100}})
(b) db.products.find({productName: {$regex: "^1969"}})
(c) db.products.find({$or: [{quantityInStock: {$lt: 100}}, {buyPrice: {$gt: 90}}]}, {productName: 1, _id: 0})
(d) db.products.find({$and: [{productName: {$regex: "^19"}}, {productName: {$regex: "Truck"}}]})
(e) db.products.find({buyPrice: {$not: {$gt: 30}}})`,
  explain:`<p>$in tests one key against a list; $or combines conditions on several keys. The implicit AND of a filter document cannot repeat the same key, hence the explicit $and in (d). (e) also returns documents without buyPrice.</p>`,
  rubric:['1: (a) $in and a range on the same key','1: (b) $regex with ^','1: (c) $or with projection','2: (d) $and with two conditions on productName','1: (e) $not'],
  pitfalls:['Repeating the key productName twice in one filter document (the last one wins).'] },

{ id:'q15-not-trace', title:'$not, $lte and $ne', type:'trace', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`Collection <code>users</code>: <pre>{_id: 1, user: "a", age: 25}
{_id: 2, user: "b", age: 30}
{_id: 3, user: "c", age: 40}
{_id: 4, user: "d"}</pre>Give the _id values returned by: (a) <code>find({age: {$not: {$gt: 30}}})</code>; (b) <code>find({age: {$lte: 30}})</code>; (c) <code>find({age: {$ne: 30}})</code>; (d) <code>find({age: {$in: [25, 40]}})</code>.`,
  answer:`(a) 1, 2, 4   ($not also returns the document without age)
(b) 1, 2
(c) 1, 3, 4   ($ne also matches the missing field)
(d) 1, 3`,
  explain:`<p>A missing field does not satisfy any positive comparison but satisfies the negations $not and $ne.</p>`,
  rubric:['1: (a)','1: (b)','1: (c)','1: (d)'],
  pitfalls:['Forgetting document 4 in (a) and (c).'] },

{ id:'q16-array-embedded-trace', title:'Arrays and embedded documents', type:'trace', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`Collection <code>people</code>:<pre>{_id: 1, name: {first: "Joe", last: "Schmoe"}, fruit: ["apple", "banana", "peach"]}
{_id: 2, name: {last: "Schmoe", first: "Joe"}, fruit: ["banana"]}
{_id: 3, name: {first: "Joe", last: "Schmoe", middle: "X"}, fruit: ["apple", "banana"]}</pre>Give the _id values returned by: (a) <code>find({"name.first": "Joe", "name.last": "Schmoe"})</code>; (b) <code>find({name: {first: "Joe", last: "Schmoe"}})</code>; (c) <code>find({fruit: "banana"})</code>; (d) <code>find({fruit: {$all: ["apple", "banana"]}})</code>; (e) <code>find({fruit: {$size: 3}})</code>.`,
  answer:`(a) 1, 2, 3
(b) 1   (exact sub-document, same fields and same order)
(c) 1, 2, 3
(d) 1, 3
(e) 1`,
  explain:`<p>Matching a whole sub-document is an exact match: another field order (document 2) or an extra field (document 3) fails. Dot notation is the right tool.</p>`,
  rubric:['1: (a)','1: (b) only 1','1: (c)','1: (d)','1: (e)'],
  pitfalls:['Answering 1, 2, 3 for (b).'] },

{ id:'q17-sql-to-find', title:'SQL to find()', type:'convert', marks:5, level:'medium', minutes:6, lang:'mongo',
  prompt:`Translate to mongosh (collection <code>products</code>): (a) <pre>SELECT productName, buyPrice FROM products
WHERE productLine = 'Planes' AND buyPrice &gt; 50
ORDER BY buyPrice DESC LIMIT 10 OFFSET 20;</pre> (b) <code>SELECT COUNT(*) FROM products WHERE productLine = 'Ships';</code> (c) <code>SELECT * FROM products;</code>`,
  answer:`(a) db.products.find({productLine: "Planes", buyPrice: {$gt: 50}},
                    {productName: 1, buyPrice: 1, _id: 0})
      .sort({buyPrice: -1}).skip(20).limit(10)
(b) db.products.countDocuments({productLine: "Ships"})
(c) db.products.find({})`,
  explain:`<p>Mapping: WHERE = first argument, SELECT list = projection, ORDER BY = sort(1/-1), OFFSET = skip, LIMIT = limit, COUNT(*) = countDocuments.</p>`,
  rubric:['1: filter with implicit AND','1: projection hides _id','1: sort descending','1: skip and limit','1: (b) and (c)'],
  pitfalls:['Using sort({buyPrice: "desc"}); the values are 1 and -1.'] },

{ id:'q18-update-ops', title:'Update operators', type:'write', marks:6, level:'medium', minutes:8, lang:'mongo',
  prompt:`Collection <code>users</code> and <code>movies</code>. Write: (a) set the favorite book of joe to "Green Eggs and Ham"; (b) remove that field; (c) in one update add 1 to visits and push "nosql" into tags for joe; (d) set the age of ann to 27, creating ann if she does not exist; (e) remove "nosql" from the tags of joe; (f) add "Classic" to the genres of every movie before 1985 so that running it twice does not duplicate it.`,
  answer:`(a) db.users.updateOne({name: "joe"}, {$set: {"favorite book": "Green Eggs and Ham"}})
(b) db.users.updateOne({name: "joe"}, {$unset: {"favorite book": 1}})
(c) db.users.updateOne({name: "joe"}, {$inc: {visits: 1}, $push: {tags: "nosql"}})
(d) db.users.updateOne({name: "ann"}, {$set: {age: 27}}, {upsert: true})
(e) db.users.updateOne({name: "joe"}, {$pull: {tags: "nosql"}})
(f) db.movies.updateMany({year: {$lt: 1985}}, {$addToSet: {genres: "Classic"}})`,
  explain:`<p>Update = filter + modifier document. $push appends even if the value exists; $addToSet adds only if absent. upsert inserts a document built from the filter equalities and the modifier when nothing matches.</p>`,
  rubric:['1: (a) $set','1: (b) $unset','1: (c) $inc and $push in one document','1: (d) upsert option','1: (e) $pull','1: (f) updateMany with $addToSet'],
  pitfalls:['Using $push in (f): a second run gives "Classic" twice.'] },

{ id:'q19-update-trace', title:'Trace a sequence of updates', type:'trace', marks:6, level:'hard', minutes:8, lang:'text',
  prompt:`Start: <pre>{_id: 1, name: "joe", visits: 5, tags: ["db"]}
{_id: 2, name: "ann", visits: 0}</pre>Run in order:
<pre>1. db.users.updateOne({name: "joe"}, {$inc: {visits: 1}, $push: {tags: "nosql"}})
2. db.users.updateOne({name: "ann"}, {$set: {age: 27}, $unset: {visits: 1}})
3. db.users.updateOne({name: "bob"}, {$set: {age: 30}}, {upsert: true})
4. db.users.updateMany({}, {$addToSet: {tags: "db"}})</pre>Write the final content of the collection (the generated _id of bob may be written as ObjectId).`,
  answer:`{_id: 1, name: "joe", visits: 6, tags: ["db", "nosql"]}
{_id: 2, name: "ann", age: 27, tags: ["db"]}
{_id: ObjectId(...), name: "bob", age: 30, tags: ["db"]}`,
  explain:`<p>Step 3: nothing matches, so the upsert inserts a document made from the filter field (name: "bob") plus $set. Step 4: joe already has "db" (unchanged); ann and bob have no tags field, so $addToSet creates the array.</p>`,
  rubric:['2: joe (visits 6, tags unchanged by step 4)','1: ann without visits, with age','2: bob created by upsert, name from the filter','1: ann and bob get tags ["db"]'],
  pitfalls:['Adding bob without the name field.'] },

{ id:'q20-update-debug', title:'Find the four mistakes', type:'debug', marks:4, level:'medium', minutes:6, lang:'mongo',
  prompt:`Each command has one mistake. Explain it and fix it.
<pre>1. db.users.updateOne({name: "joe"}, {age: 28})
2. db.movies.updateMany({year: {$lt: 1985}}, {$push: {genres: "Classic"}})   // run twice
3. db.movies.find({rating: {$gte: 8}}, {title: 1, year: 0})
4. db.movies.find({director: {country: "USA"}})   // intended: movies by a US director</pre>`,
  answer:`1. updateOne needs update operators: {$set: {age: 28}} (or use replaceOne to replace the whole document).
2. $push duplicates "Classic" on the second run: use $addToSet.
3. A projection cannot mix inclusion and exclusion (except _id): {title: 1, year: 1} or {title: 1, _id: 0}.
4. It matches the whole sub-document exactly: use the dot notation {"director.country": "USA"}.`,
  explain:`<p>Each is a typical error from the practical works.</p>`,
  rubric:['1: operator missing','1: $addToSet','1: projection mixing','1: dot notation'],
  pitfalls:['Fixing 1 with replaceOne but keeping the plain document in updateOne.'] },

{ id:'q21-delete', title:'Delete and insertMany', type:'short', marks:4, level:'easy', minutes:4, lang:'mongo',
  prompt:`(a) Write the command that deletes the movie with _id 4. (b) Delete every movie of 1984. (c) What does <code>db.movies.deleteMany({})</code> do, and what is better to empty a large collection? (d) What happens when one document of an insertMany fails, and how can you change it?`,
  answer:`(a) db.movies.deleteOne({_id: 4})
(b) db.movies.deleteMany({year: 1984})
(c) It removes every document (one by one, keeping the indexes); db.movies.drop() is much faster for a large collection.
(d) insertMany stops at the first error (documents before it stay); with {ordered: false} it continues with the others.`,
  explain:`<p>deleteOne and deleteMany take a filter document.</p>`,
  rubric:['1: (a)','1: (b)','1: (c) all documents, prefer drop()','1: (d) stops, {ordered: false}'],
  pitfalls:['Calling deleteMany() without any filter document (it is rejected).'] },

{ id:'q22-agg-sql-to-mongo', title:'GROUP BY to an aggregation pipeline', type:'convert', marks:6, level:'medium', minutes:8, lang:'mongo',
  prompt:`Collection <code>orders(orderNumber, customerNumber, status, total)</code>. Translate to an aggregation pipeline:
<pre>SELECT customerNumber, SUM(total) AS spent
FROM orders
WHERE status = 'Shipped'
GROUP BY customerNumber
HAVING SUM(total) &gt; 1000
ORDER BY spent DESC
LIMIT 3;</pre>`,
  answer:`db.orders.aggregate([
  {$match: {status: "Shipped"}},
  {$group: {_id: "$customerNumber", spent: {$sum: "$total"}}},
  {$match: {spent: {$gt: 1000}}},
  {$sort: {spent: -1}},
  {$limit: 3}
])`,
  explain:`<p>WHERE = first $match (before grouping, can use an index and shrinks the stream); GROUP BY = $group with _id as the grouping key; HAVING = a $match after $group; ORDER BY = $sort; LIMIT = $limit. Field references inside values are written with a leading $.</p>`,
  rubric:['1: $match first for WHERE','2: $group with _id "$customerNumber" and $sum','1: second $match for HAVING','1: $sort -1','1: $limit'],
  pitfalls:['Putting the HAVING condition before the $group.'] },

{ id:'q23-agg-genre', title:'Movies per genre', type:'write', marks:6, level:'medium', minutes:8, lang:'mongo',
  prompt:`Movies have an array <code>genres</code> and a number <code>rating</code>. Write a pipeline giving, per genre, the number of movies <code>n</code> and the average rating <code>avgRating</code>, only for genres with at least 2 movies, best average first. Then restrict it to the 1980s: where must the new stage go and why?`,
  answer:`db.movies.aggregate([
  {$unwind: "$genres"},
  {$group: {_id: "$genres", n: {$sum: 1}, avgRating: {$avg: "$rating"}}},
  {$match: {n: {$gte: 2}}},
  {$sort: {avgRating: -1}}
])
For the 1980s add {$match: {year: {$gte: 1980, $lte: 1989}}} as the FIRST stage, before $unwind: it filters documents before they multiply and can use an index on year.`,
  explain:`<p>$unwind outputs one document per array element, so a movie with two genres counts once in each group. The second $match plays the role of HAVING. A year condition after $group would fail because year is no longer a field.</p>`,
  rubric:['1: $unwind "$genres"','2: $group with _id "$genres", $sum 1, $avg','1: $match n >= 2 after the group','1: $sort -1','1: year $match placed first, with reason'],
  pitfalls:['Grouping by "genres" without $unwind: the whole array becomes the key.'] },

{ id:'q24-agg-trace', title:'Trace a pipeline', type:'trace', marks:6, level:'hard', minutes:9, lang:'text',
  prompt:`Collection <code>movies</code>:<pre>{title: "A", year: 1982, rating: 8, genres: ["Sci-Fi", "Thriller"]}
{title: "B", year: 1982, rating: 6, genres: ["Sci-Fi", "Family"]}
{title: "C", year: 1999, rating: 9, genres: ["Sci-Fi", "Action"]}
{title: "D", year: 1984, rating: 7, genres: ["Comedy", "Family"]}</pre>
<pre>db.movies.aggregate([
  {$match: {year: {$lt: 1990}}},
  {$unwind: "$genres"},
  {$group: {_id: "$genres", n: {$sum: 1}, avg: {$avg: "$rating"}}},
  {$match: {n: {$gte: 2}}},
  {$sort: {avg: -1}}
])</pre>(a) How many documents leave the first stage and the second stage? (b) What are the groups after $group? (c) Give the final output.`,
  answer:`(a) after $match: 3 documents (A, B, D); after $unwind: 6 documents (two per movie).
(b) Sci-Fi: n 2, avg 7;  Thriller: n 1, avg 8;  Family: n 2, avg 6.5;  Comedy: n 1, avg 7.
(c) {_id: "Sci-Fi", n: 2, avg: 7}
    {_id: "Family", n: 2, avg: 6.5}`,
  explain:`<p>C (1999) is filtered by the first stage. Sci-Fi appears in A and B: (8+6)/2 = 7. Family appears in B and D: (6+7)/2 = 6.5. The second $match removes groups with n < 2, then the sort puts 7 before 6.5.</p>`,
  rubric:['1: 3 documents after $match','1: 6 documents after $unwind','2: four correct groups','2: final output two documents in the right order'],
  pitfalls:['Forgetting that C is removed by the first $match.'] },

{ id:'q25-agg-to-sql', title:'Pipeline to SQL', type:'convert', marks:5, level:'medium', minutes:6, lang:'sql',
  prompt:`Write the equivalent SQL for (table <code>products(productCode, productVendor, productLine, buyPrice)</code>):
<pre>db.products.aggregate([
  {$match: {productLine: "Planes"}},
  {$group: {_id: "$productVendor", n: {$sum: 1}, avgPrice: {$avg: "$buyPrice"}}},
  {$sort: {n: -1}},
  {$limit: 2}
])</pre>`,
  answer:`SELECT productVendor, COUNT(*) AS n, AVG(buyPrice) AS avgPrice
FROM products
WHERE productLine = 'Planes'
GROUP BY productVendor
ORDER BY n DESC
LIMIT 2;`,
  explain:`<p>$match before $group is WHERE; the group _id is the GROUP BY column, {$sum: 1} is COUNT(*), $avg is AVG, $sort -1 is DESC, $limit is LIMIT.</p>`,
  rubric:['1: WHERE productLine','1: COUNT(*) and AVG','1: GROUP BY productVendor','1: ORDER BY n DESC','1: LIMIT 2'],
  pitfalls:['Putting the filter in HAVING.'] },

{ id:'q26-lookup', title:'$lookup as a join', type:'write', marks:5, level:'hard', minutes:8, lang:'mongo',
  prompt:`Collections <code>orders(orderNumber, customerNumber, total)</code> and <code>customers(customerNumber, customerName, country)</code>. Write a pipeline on orders that returns orderNumber and customerName only (no _id) for orders of French customers. Give the SQL equivalent of the join.`,
  answer:`db.orders.aggregate([
  {$lookup: {from: "customers", localField: "customerNumber",
             foreignField: "customerNumber", as: "cust"}},
  {$unwind: "$cust"},
  {$match: {"cust.country": "France"}},
  {$project: {_id: 0, orderNumber: 1, customerName: "$cust.customerName"}}
])
SQL: SELECT o.orderNumber, c.customerName FROM orders o JOIN customers c ON c.customerNumber = o.customerNumber WHERE c.country = 'France';`,
  explain:`<p>$lookup attaches the matching customers as an array <code>cust</code> (left outer join); $unwind turns that one-element array into an object. Embedding the customer name in the order would avoid the lookup.</p>`,
  rubric:['2: $lookup with from, localField, foreignField, as','1: $unwind of the joined array','1: $match on cust.country','1: $project with _id 0 and the renamed field'],
  pitfalls:['Forgetting $unwind and then filtering on cust.country of an array (still works but returns array).'] },

{ id:'q27-pipeline-debug', title:'Fix the pipeline', type:'debug', marks:4, level:'hard', minutes:6, lang:'mongo',
  prompt:`The goal: for movies since 1980, the number of movies per genre. This pipeline returns wrong or empty results. Find the mistakes and fix it.
<pre>db.movies.aggregate([
  {$group: {_id: "$genres", n: {$sum: 1}}},
  {$unwind: "$genres"},
  {$match: {year: {$gte: 1980}}}
])</pre>`,
  answer:`Mistakes:
1. $group before $unwind groups by the whole genres array (one group per distinct array), not per genre.
2. After $group only _id and n exist, so year is gone: the last $match removes everything.
3. The year filter should be the first stage (WHERE before grouping).

Fixed:
db.movies.aggregate([
  {$match: {year: {$gte: 1980}}},
  {$unwind: "$genres"},
  {$group: {_id: "$genres", n: {$sum: 1}}}
])`,
  explain:`<p>The order of stages matters: each stage only sees the output of the previous one. Put $match first so it shrinks the stream and can use an index.</p>`,
  rubric:['1: $unwind before $group','1: year no longer exists after $group','1: $match moved first','1: correct final pipeline'],
  pitfalls:['Only moving the $match to the end of the pipeline.'] },

{ id:'q28-index-explain', title:'Read an explain plan', type:'explain', marks:5, level:'medium', minutes:7, lang:'mongo',
  prompt:`<code>db.users.find({username: "user101"}).explain("executionStats")</code> on 10 000 documents gives: <code>stage: COLLSCAN, totalDocsExamined: 10000, nReturned: 1</code>. (a) Interpret it. (b) Write the command that fixes it. (c) What stage and numbers do you expect afterwards? (d) Is _id indexed?`,
  answer:`(a) COLLSCAN = full collection scan: all 10000 documents were read to return 1.
(b) db.users.createIndex({username: 1})
(c) stage IXSCAN (index used, then FETCH): keysExamined 1, totalDocsExamined 1, nReturned 1.
(d) Yes, _id always has a unique index.`,
  explain:`<p>MongoDB indexes are B-trees as in Lecture 3. Other kinds: multikey (arrays), text, 2dsphere, hashed, TTL (expiring sessions).</p>`,
  rubric:['1: COLLSCAN means full scan','1: ratio 10000 examined versus 1 returned','1: createIndex({username: 1})','1: IXSCAN and about 1 document examined','1: _id always indexed'],
  pitfalls:['Reading COLLSCAN as "index scan".'] },

{ id:'q29-compound-index', title:'Compound index prefix', type:'explain', marks:5, level:'hard', minutes:7, lang:'mongo',
  prompt:`An index <code>db.movies.createIndex({year: 1, rating: 1})</code> exists. For each query say whether the index can be used efficiently: (a) <code>find({year: 1982})</code> (b) <code>find({rating: 8.1})</code> (c) <code>find({rating: {$gt: 8}, year: 1982})</code> (d) <code>find({year: {$gte: 1980}}).sort({year: 1, rating: 1})</code>. State the rule.`,
  answer:`Rule: a compound index follows the leftmost-prefix rule (the query must constrain a leading part of the index keys; the order of the keys in the query document does not matter).
(a) yes (prefix year)
(b) no (rating is not a prefix): COLLSCAN
(c) yes (both keys; year equality first, then range on rating)
(d) yes (range on the prefix year, and the sort follows the index order)`,
  explain:`<p>Same rule as compound B-tree indexes in Lecture 3.</p>`,
  rubric:['1: leftmost-prefix rule','1: (a)','1: (b)','1: (c)','1: (d)'],
  pitfalls:['Saying (c) cannot use the index because the keys are written in the other order.'] },

{ id:'q30-embed-ref', title:'Embed or reference?', type:'design', marks:5, level:'medium', minutes:7, lang:'text',
  prompt:`(a) Give the rule of thumb for embedding versus referencing in MongoDB. (b) Decide for each case and justify: (i) a blog post and its 5 comments shown with it; (ii) a user and 3 addresses; (iii) a product with 2 million reviews; (iv) a customer shared by many orders.`,
  answer:`(a) Embed one-to-few data that is read with the parent (fewer joins, one read); reference large, unbounded or shared data. Store together what is read together.
(b) (i) embed comments in the post (few, always read with the post).
(ii) embed addresses (one-to-few).
(iii) reference: reviews in their own collection with a product id (unbounded, 16 MB limit).
(iv) reference the customer by its number (shared by many orders, changes independently); optionally copy the name into the order.`,
  explain:`<p>A document limit of 16 MB and the cost of updating duplicated data are the two limits of embedding. $lookup performs a join when referencing is chosen.</p>`,
  rubric:['1: rule embed few/read together','1: reference large or shared','1: (i)/(ii) embedded','1: (iii) reference with the reason','1: (iv) reference'],
  pitfalls:['Embedding an unbounded list inside a document.'] },

{ id:'q31-sharding-concepts', title:'Sharded cluster', type:'short', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`(a) What is sharding and when do you shard? (b) Name the four components of a MongoDB sharded cluster and their roles. (c) What is a chunk?`,
  answer:`(a) Sharding = partitioning the data of a collection across several machines; used when one server lacks RAM, disk space or throughput (more data, more load).
(b) mongos: router, looks like one server to the client. Shards: each is a replica set holding part of the data. Config servers: store which chunk is on which shard. Balancer: moves chunks to even the shards.
(c) A chunk is a range of shard-key values; chunks are split and spread over shards by the balancer.`,
  explain:`<p>The shard key must be indexed. Typical example: 3 shards, each a 3-member replica set, 3 config servers over two data centres.</p>`,
  rubric:['1: sharding defined with the reason','1: mongos','1: shards = replica sets','1: config servers and balancer','1: chunk = shard-key range'],
  pitfalls:['Confusing sharding (partition) with replication (copies).'] },

{ id:'q32-shard-commands', title:'Shard a collection', type:'complete', marks:4, level:'medium', minutes:5, lang:'mongo',
  prompt:`Collection <code>accounts.users</code> has the field username. Complete the commands (connected to mongos): (a) shard it by ranges of username; (b) alternatively by a hashed username. Fill in the blanks.
<pre>sh.____("accounts")
db.users.____({username: 1})
sh.____("accounts.users", {username: 1})
// (b)
db.users.createIndex({"username": "____"})
sh.shardCollection("accounts.users", {"username": "____"})</pre>`,
  answer:`sh.enableSharding("accounts")
db.users.createIndex({username: 1})
sh.shardCollection("accounts.users", {username: 1})
// (b)
db.users.createIndex({"username": "hashed"})
sh.shardCollection("accounts.users", {"username": "hashed"})`,
  explain:`<p>The shard key must be indexed, and the database must have sharding enabled first. sh.status() shows the result.</p>`,
  rubric:['1: enableSharding','1: createIndex','1: shardCollection','1: hashed twice'],
  pitfalls:['Calling shardCollection without an index on the key.'] },

{ id:'q33-shard-key', title:'Choose a shard key', type:'design', marks:6, level:'hard', minutes:9, lang:'text',
  prompt:`Collection <code>movies</code> (title, year, rating, genres, _id as ObjectId). Candidates: year, _id, a hashed title. (a) State the three qualities of a good shard key. (b) Evaluate each candidate. (c) State the effect of an ascending key, a random key and a hashed key on inserts and range queries.`,
  answer:`(a) High cardinality, even frequency of values, non-monotonic (not ever increasing).
(b) year: few distinct values and new movies always go to the last chunk: chunks cannot split enough - bad. _id (ObjectId): grows with time, so every insert hits the last chunk: one hot shard. Hashed title: many distinct values, writes spread evenly - best choice.
(c) Ascending key (date, ObjectId): all inserts go to one hot shard. Random key (UUID, e-mail): writes spread evenly but range queries hit all shards. Hashed: consecutive values scatter over chunks, balanced inserts; a range query asks every shard (no targeted range queries).`,
  explain:`<p>A good key balances writes and routes reads to one shard. Location-based keys keep related data together near its users. Few discrete values make chunks unsplittable: very bad.</p>`,
  rubric:['1: three qualities','1: year rejected with reason','1: _id rejected with reason','1: hashed title chosen','2: ascending/random/hashed effects'],
  pitfalls:['Choosing the timestamp as a shard key for an insert-heavy collection.'] },

{ id:'q34-hashed-vs-range', title:'Hashed versus ranged shard key', type:'short', marks:4, level:'hard', minutes:5, lang:'text',
  prompt:`Users are inserted with usernames user0, user1, user2, ... and queried by <code>find({username: {$gte: "user100", $lte: "user199"}})</code> and <code>find({username: "user5"})</code>. Compare the ranged key {username: 1} and the hashed key {username: "hashed"} for (a) the insert distribution, (b) the range query, (c) the point query.`,
  answer:`(a) Ranged: ordered names fill one chunk after another, so new inserts concentrate on one shard (hot shard until chunks are split and moved); hashed: consecutive values are scattered over chunks, inserts balanced.
(b) Ranged: the range falls in one or few chunks, so mongos targets few shards. Hashed: neighbouring values are on different shards, so the query is sent to every shard (scatter-gather).
(c) Both: equality on the shard key is routed to exactly one shard.`,
  explain:`<p>Trade-off: hashed gives balanced writes, ranged gives efficient range queries. If you will not run range queries, hashed is a good option.</p>`,
  rubric:['1: ranged inserts concentrate on one chunk','1: hashed inserts balanced','1: range query targeted (ranged) versus all shards (hashed)','1: point query targeted in both'],
  pitfalls:['Claiming that a hashed key supports efficient range queries.'] },

{ id:'q35-replica-set', title:'Replica sets and election', type:'short', marks:5, level:'hard', minutes:7, lang:'text',
  prompt:`Each shard is a replica set of 3 members: two in the primary data centre (priority 1) and one in a secondary data centre (priority 0). (a) What are the roles of the primary and the secondaries? (b) What happens when the primary fails? (c) Why is the remote member given priority 0? (d) How many member failures can a 3-member set tolerate while still electing a primary?`,
  answer:`(a) The primary receives all writes and replicates them (oplog) to the secondaries, which hold copies and can serve reads.
(b) The remaining members hold an election; a member that gets a majority of the votes becomes the new primary.
(c) Priority 0: the remote member can vote and keep a copy but never becomes primary, so the primary stays in the main data centre next to the application.
(d) One: a majority (2 of 3) must be reachable.`,
  explain:`<p>Replication gives availability and redundancy (copies of the same data); sharding gives capacity (different data on each shard). A real cluster has both: each shard is a replica set.</p>`,
  rubric:['1: primary writes, secondaries copies','1: election by majority vote','1: priority 0 never primary','1: reason (primary in the main data centre)','1: majority 2 of 3, one failure'],
  pitfalls:['Thinking a minority partition can elect its own primary.'] }

]});
