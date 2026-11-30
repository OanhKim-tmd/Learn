window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'complex-types', items: [

{ id:'q1-nest-vs-norm', title:'Nest or normalise?', type:'short', marks:3, level:'easy', minutes:4, lang:'text',
  prompt:`A table <code>user_profile(user_id, interests)</code> must store the interests of each user (e.g. graphics, databases). Give one rule for choosing between (i) a JSON column <code>interests JSON</code> and (ii) three normalised tables. State which design you choose if the main query is "list all users interested in databases", and which if the profile is always read back as a whole.`,
  answer:`Rule: normalise what you query across rows; nest what you read back whole with its parent.
- Query across users by interest: normalised (user_profile, interest, user_interest) - joins and indexes work on the interest.
- Whole profile read back together: JSON column - one row, one read, no joins, schema can change freely.`,
  explain:`<p>1NF demands one atomic value per cell, but for complex data with a changing schema this can be overkill. The lecturer's summary: <em>normalise what you query, nest what you read back whole</em>.</p>`,
  rubric:['1: normalise when queries run across users by interest','1: nest (JSON) when the profile is read as a whole with its parent','1: both choices matched to the correct scenario'],
  pitfalls:['Saying JSON is always better because it is flexible, or that 1NF can never be relaxed.'] },

{ id:'q2-three-tables', title:'The normalised interests schema', type:'write', marks:5, level:'easy', minutes:6, lang:'sql',
  prompt:`Write the DDL for the normalised version of the interests example: <code>user_profile(user_id)</code>, <code>interest(interest_id, label)</code> with unique labels (VARCHAR(60)), and the link table <code>user_interest</code>. Declare all keys.`,
  answer:`CREATE TABLE user_profile (user_id INT PRIMARY KEY);
CREATE TABLE interest (
  interest_id INT PRIMARY KEY,
  label VARCHAR(60) UNIQUE
);
CREATE TABLE user_interest (
  user_id INT,
  interest_id INT,
  PRIMARY KEY (user_id, interest_id)
);`,
  explain:`<p>The link table of a many-to-many relationship has a composite primary key made of the two foreign keys. FOREIGN KEY clauses to <code>user_profile</code> and <code>interest</code> are welcome extra points of integrity.</p>`,
  rubric:['1: user_profile with PK','2: interest with PK and UNIQUE label','2: user_interest with composite PK (user_id, interest_id)'],
  pitfalls:['Single-column PK on user_interest, which allows only one interest per user.'],
  run:true },

{ id:'q3-json-grammar', title:'Repair the JSON', type:'debug', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`The following text is meant to be a JSON document but is not valid. List the errors and write the corrected document.
<pre>{ name: 'Ann',
  "age": 25,
  "tags": ["db", "nosql",],
  "active": True }</pre>`,
  answer:`Errors:
1. key name is not double-quoted
2. 'Ann' uses single quotes: strings need double quotes
3. trailing comma after "nosql" in the array
4. True must be lower case: true

Fixed:
{ "name": "Ann",
  "age": 25,
  "tags": ["db", "nosql"],
  "active": true }`,
  explain:`<p>JSON keys are always double-quoted strings; values are string, number, object, array, true, false or null. Commas only separate elements, never end a list.</p>`,
  rubric:['1: quoted key','1: double quotes for string value','1: no trailing comma','1: lower-case true'],
  pitfalls:['Also adding quotes to the number 25 or the literal true.'] },

{ id:'q4-json-types', title:'JSON values and structure', type:'short', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`(a) List the seven kinds of value allowed in JSON. (b) What delimiters mark an object and an array? (c) How are relationships expressed in JSON, since there are no object identifiers?`,
  answer:`(a) string, number, object, array, true, false, null.
(b) object: { } with "key": value pairs; array: [ ] with comma-separated values.
(c) Only by nesting: a value may itself be an object or an array.`,
  explain:`<p>The empty object <code>{}</code> and empty array <code>[]</code> are valid. Keys are always strings.</p>`,
  rubric:['1: the value kinds (at least 6 of 7 named)','1: braces for objects, brackets for arrays','1: nesting is the only relationship'],
  pitfalls:['Listing date or comment as JSON types - they do not exist.'] },

{ id:'q5-json-vs-xml', title:'JSON versus XML', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`Compare JSON and XML on four criteria: verbosity, parsing, fit with object-oriented code, extensibility. Name one typical use of each.`,
  answer:`Verbosity: JSON compact, no closing tags; XML verbose (gap nearly vanishes when compressed).
Parsing: JSON simple, native types; XML complex (entities, namespaces, DTD).
OO fit: JSON object = map, array = list; XML needs a binding layer.
Extensibility: JSON weak (no namespaces); XML strong (namespaces, mixed content).
Use: JSON for web/mobile APIs, config, logs; XML for documents, B2B, regulated formats.
In one line: JSON has less syntax and less semantics; preferred for simple data exchange.`,
  explain:`<p>Award the marks for a correct statement on each criterion, one mark per two criteria plus one for the uses.</p>`,
  rubric:['1: verbosity','1: parsing','1: OO fit and extensibility','1: typical uses of both'],
  pitfalls:['Claiming XML is outdated and no longer used.'] },

{ id:'q6-create-json', title:'A JSON column', type:'write', marks:4, level:'easy', minutes:5, lang:'sql',
  prompt:`In classicmodels write (a) the statement that creates <code>customer_profile(customer_id INT primary key, prefs JSON not null)</code> and (b) an INSERT for customer 100 with prefs: channel "email", langs ["fr","en"].`,
  answer:`CREATE TABLE customer_profile (
  customer_id INT PRIMARY KEY,
  prefs JSON NOT NULL
);
INSERT INTO customer_profile VALUES
(100, '{"channel":"email","langs":["fr","en"]}');`,
  explain:`<p>The JSON type is validated on INSERT/UPDATE (invalid text is rejected) and stored parsed. The document is passed as a single-quoted SQL string literal, so the keys keep their JSON double quotes.</p>`,
  rubric:['1: JSON column NOT NULL, PK on customer_id','1: INSERT with a quoted string literal','2: valid JSON document with array langs'],
  pitfalls:['Writing the document with single quotes inside.'],
  run:true },

{ id:'q7-arrow', title:'-> versus ->>', type:'write', marks:4, level:'medium', minutes:5, lang:'mysql',
  prompt:`Table <code>customer_profile(customer_id, prefs)</code> holds the rows below.
<table><tr><th>customer_id</th><th>prefs</th></tr><tr><td>100</td><td>{"channel":"email","langs":["fr","en"]}</td></tr><tr><td>114</td><td>{"channel":"phone","langs":["en"]}</td></tr><tr><td>121</td><td>{"channel":"email","langs":["en","fr"]}</td></tr></table>
Write a query returning customer_id, the channel with quotes (<code>quoted</code>) and the channel as plain text (<code>unquoted</code>). Say what it returns for customer 114.`,
  answer:`SELECT customer_id,
       prefs -> '$.channel'  AS quoted,
       prefs ->> '$.channel' AS unquoted
FROM customer_profile;
-- row for 114:  114 | "phone" | phone`,
  explain:`<p><code>-&gt;</code> returns a JSON value (quotes kept); <code>-&gt;&gt;</code> returns plain text, which is what you want in WHERE, LIKE and CONCAT.</p>`,
  rubric:['1: -> with path $.channel','1: ->> with path $.channel','1: aliases and FROM','1: result for 114 with quotes only in the first column'],
  pitfalls:['Writing the path as .channel or channel without the $ root.'],
  run:true, setup:`CREATE TABLE customer_profile (customer_id INT PRIMARY KEY, prefs JSON NOT NULL);
INSERT INTO customer_profile VALUES (100,'{"channel":"email","langs":["fr","en"]}'),(114,'{"channel":"phone","langs":["en"]}'),(121,'{"channel":"email","langs":["en","fr"]}');`, expectRows:3 },

{ id:'q8-like-trace', title:'LIKE on a JSON value', type:'trace', marks:3, level:'medium', minutes:4, lang:'text',
  prompt:`With the three-row customer_profile of the previous question (channels: email, phone, email), what does this query return? Explain.
<pre>SELECT customer_id,
       prefs -> '$.channel' LIKE 'e%'  AS json_like,
       prefs ->> '$.channel' LIKE 'e%' AS text_like
FROM customer_profile;</pre>`,
  answer:`customer_id | json_like | text_like
100         | 0         | 1
114         | 0         | 0
121         | 0         | 1

-> gives "email" with the double quotes, which starts with a quote character, so LIKE 'e%' is false for every row. ->> gives email without quotes.`,
  explain:`<p>Typical lecture trap: comparing or pattern-matching on the quoted JSON value. Use <code>-&gt;&gt;</code> (or JSON_UNQUOTE) before LIKE or = with a plain string.</p>`,
  rubric:['1: json_like is 0 on all rows','1: text_like 1,0,1','1: reason: quotes are kept by ->'],
  pitfalls:['Giving 1,0,1 for both columns.'] },

{ id:'q9-path', title:'JSON path expressions', type:'trace', marks:6, level:'medium', minutes:7, lang:'text',
  prompt:`<code>@d = '{"channel":"email","langs":["fr","en"],"limit":{"amount":21000,"cur":"EUR"}}'</code>. Give the value returned by each MySQL expression:
(a) <code>@d -&gt; '$.langs[0]'</code> (b) <code>@d -&gt;&gt; '$.langs[1]'</code> (c) <code>@d -&gt;&gt; '$.limit.cur'</code> (d) <code>@d -&gt; '$.langs[*]'</code> (e) <code>JSON_LENGTH(@d, '$.langs')</code> (f) <code>JSON_LENGTH(@d)</code>`,
  answer:`(a) "fr"        (JSON string, quotes kept)
(b) en          (plain text)
(c) EUR         (plain text)
(d) ["fr", "en"] (all array elements, as a JSON array)
(e) 2
(f) 3           (three top-level members: channel, langs, limit)`,
  explain:`<p>Path syntax: <code>$</code> root, <code>$.a.b</code> member of member, <code>$.a[0]</code> first element (0-based), <code>$.a[*]</code> all elements.</p>`,
  rubric:['1: (a) quoted "fr"','1: (b) en','1: (c) EUR','1: (d) the whole array','1: (e) 2','1: (f) 3'],
  pitfalls:['Counting array elements from 1 in JSON paths (XPath counts from 1, JSON paths from 0).'] },

{ id:'q10-json-table', title:'French speakers with JSON_TABLE', type:'write', marks:5, level:'medium', minutes:8, lang:'mysql',
  prompt:`Using <code>customer_profile(customer_id, prefs)</code> (prefs contains an array <code>langs</code>) and <code>customers(customerNumber, customerName, ...)</code>, write a query returning the customerName and language of every customer who speaks "fr". Use JSON_TABLE.`,
  answer:`SELECT c.customerName, l.lang
FROM customer_profile p, customers c,
     JSON_TABLE(p.prefs, '$.langs[*]'
                COLUMNS (lang VARCHAR(5) PATH '$')) AS l
WHERE c.customerNumber = p.customer_id
  AND l.lang = 'fr';`,
  explain:`<p>JSON_TABLE turns each element of <code>$.langs[*]</code> into a row; the column path <code>'$'</code> means the element itself. The result is joined (implicitly, comma join with lateral reference to p.prefs) to the customers table. Without the join on customerNumber = customer_id the query would return a Cartesian product.</p>`,
  rubric:['1: FROM with customer_profile and customers','2: JSON_TABLE(p.prefs, $.langs[*]) with alias','1: COLUMNS (lang ... PATH $)','1: join condition and filter lang = fr'],
  pitfalls:['Forgetting the alias after JSON_TABLE (required).','Using ->> on the array and LIKE %fr%.'] },

{ id:'q11-json-table-count', title:'Customers with several languages', type:'write', marks:4, level:'hard', minutes:6, lang:'mysql',
  prompt:`With the same tables, list customerName and the number of languages (<code>n_langs</code>) of each customer who speaks more than one language. Give two solutions: (a) with JSON_LENGTH, (b) with JSON_TABLE and GROUP BY.`,
  answer:`(a)
SELECT c.customerName, JSON_LENGTH(p.prefs, '$.langs') AS n_langs
FROM customer_profile p
JOIN customers c ON c.customerNumber = p.customer_id
WHERE JSON_LENGTH(p.prefs, '$.langs') > 1;

(b)
SELECT c.customerName, COUNT(*) AS n_langs
FROM customer_profile p
JOIN customers c ON c.customerNumber = p.customer_id,
     JSON_TABLE(p.prefs, '$.langs[*]'
                COLUMNS (lang VARCHAR(5) PATH '$')) AS l
GROUP BY c.customerNumber, c.customerName
HAVING COUNT(*) > 1;`,
  explain:`<p>JSON_LENGTH(doc, path) counts the elements of the array. In (b) one row per language is produced, then counted per customer with HAVING.</p>`,
  rubric:['1: join of profile and customers','1: JSON_LENGTH with path in SELECT and WHERE','1: JSON_TABLE expansion','1: GROUP BY with HAVING COUNT(*) > 1'],
  pitfalls:['Using WHERE COUNT(*) > 1.'] },

{ id:'q12-build-json', title:'Building JSON in SQL', type:'write', marks:4, level:'medium', minutes:6, lang:'sql',
  prompt:`Write a query that returns, for every French customer, one JSON object with the keys <code>id</code> (customerNumber) and <code>name</code> (customerName).`,
  answer:`SELECT JSON_OBJECT('id', customerNumber, 'name', customerName) AS doc
FROM customers
WHERE country = 'France';`,
  explain:`<p>JSON_OBJECT takes alternating key and value arguments. JSON_ARRAY(v1, v2, ...) builds an array. The result has 3 rows with the seed data, e.g. <code>{"id": 100, "name": "Atelier graphique"}</code>.</p>`,
  rubric:['2: JSON_OBJECT with alternating key/value pairs','1: keys quoted as strings, values are columns','1: WHERE country = France'],
  pitfalls:['Writing the keys without quotes.'],
  run:true, expectRows:3 },

{ id:'q13-arrayagg', title:'Rows to one JSON array', type:'write', marks:4, level:'hard', minutes:6, lang:'mysql',
  prompt:`Using <code>customers(customerNumber, customerName, country)</code>, return one row per country with the country and a JSON array of its customer names (column <code>names</code>).`,
  answer:`SELECT country, JSON_ARRAYAGG(customerName) AS names
FROM customers
GROUP BY country;`,
  explain:`<p>JSON_ARRAYAGG is an aggregate that turns the rows of a group into one JSON array. Use JSON_OBJECTAGG for key-value pairs. SQLite would call it json_group_array, so this item is not runnable.</p>`,
  rubric:['2: JSON_ARRAYAGG(customerName)','1: GROUP BY country','1: aliased result'],
  pitfalls:['Using GROUP_CONCAT, which produces text and not JSON.'] },

{ id:'q14-xml-wellformed', title:'Is this XML well-formed?', type:'debug', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`Find all well-formedness errors and give the corrected document.
<pre>&lt;purchase order&gt;
  &lt;identifier&gt; P-101 &lt;/identifier&gt;
  &lt;item id=7&gt;
    &lt;description&gt; Rocket sled
    &lt;quantity&gt; 2 &lt;/description&gt;&lt;/quantity&gt;
  &lt;/item&gt;
  &lt;total cost&gt; 429.85 &lt;/total cost&gt;
&lt;/purchase order&gt;</pre>`,
  answer:`Errors:
1. element names with a space: purchase order, total cost (use purchaseOrder, totalCost)
2. attribute value not quoted: id=7 must be id="7"
3. overlapping elements: <quantity> is opened inside <description> but closed after it

Corrected:
<purchaseOrder>
  <identifier> P-101 </identifier>
  <item id="7">
    <description> Rocket sled </description>
    <quantity> 2 </quantity>
  </item>
  <totalCost> 429.85 </totalCost>
</purchaseOrder>`,
  explain:`<p>Well-formed XML: one root, every tag closed, elements nest and never overlap, attribute values quoted, names without spaces. Here the errors are the spaces in names (root and total cost), the unquoted attribute and the overlapping description/quantity; in the corrected text quantity is a sibling of description.</p>`,
  rubric:['2: names with spaces (purchase order, total cost)','1: unquoted attribute value','1: overlapping description/quantity','1: corrected document is a tree'],
  pitfalls:['Fixing the start tag of the root but not its end tag.'] },

{ id:'q15-wellformed-rules', title:'Well-formed XML', type:'short', marks:3, level:'easy', minutes:3, lang:'text',
  prompt:`State four rules that make an XML document well-formed, and say what data structure a well-formed document always forms.`,
  answer:`1. Exactly one root element.
2. Every start tag has a matching end tag.
3. Elements nest properly and never overlap.
4. Attribute values are quoted; names contain no spaces.
A well-formed document is a tree, which any XML processor can read.`,
  explain:`<p>Attributes carry metadata (ids, units), elements carry the data. Repeating elements (several authors) make XML not 1NF, and not all records need the same elements: irregular data.</p>`,
  rubric:['1: one root and matching tags','1: proper nesting and quoted attributes','1: a tree'],
  pitfalls:['Mixing up well-formed (syntax) with valid (conforms to a DTD or schema).'] },

{ id:'q16-xpath', title:'Write the XPath', type:'write', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`Documents have the structure <code>&lt;bookstore&gt;&lt;book ISBN="..."&gt;&lt;title/&gt;&lt;author/&gt;...&lt;price/&gt;&lt;/book&gt;...&lt;/bookstore&gt;</code>. Write one XPath expression for each: (a) all titles at any depth; (b) the ISBN attribute of every book; (c) books whose price exceeds 20; (d) the title of the first book; (e) books with more than one author.`,
  answer:`(a) //title
(b) //book/@ISBN
(c) //book[price > 20]
(d) //book[1]/title
(e) //book[count(author) > 1]`,
  explain:`<p>XPath selects nodes of the tree. <code>/</code> is a child step, <code>//</code> any depth, <code>@</code> an attribute, <code>[ ]</code> a predicate. Positions count from 1, not 0. (c) may end with /title if titles are wanted.</p>`,
  rubric:['1: (a)','1: (b)','1: (c)','1: (d) position 1','1: (e) count(author) > 1'],
  pitfalls:['Using [0] for the first element in XPath.'] },

{ id:'q17-xpath-trace', title:'Evaluate XPath on a document', type:'trace', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`<pre>&lt;bookstore&gt;
 &lt;book ISBN="0123456001"&gt;&lt;title&gt;Java For Dummies&lt;/title&gt;
   &lt;author&gt;Tan Ah Teck&lt;/author&gt;&lt;price&gt;19.99&lt;/price&gt;&lt;/book&gt;
 &lt;book ISBN="0123456010"&gt;&lt;title&gt;The Complete Guide to Fishing&lt;/title&gt;
   &lt;author&gt;Bill Jones&lt;/author&gt;&lt;author&gt;James Cook&lt;/author&gt;
   &lt;author&gt;Mary Turing&lt;/author&gt;&lt;price&gt;49.99&lt;/price&gt;&lt;/book&gt;
&lt;/bookstore&gt;</pre>
Give the result of: (a) <code>//book[price &gt; 20]/title</code> (b) <code>count(//book[2]/author)</code> (c) <code>//book/@ISBN</code> (d) <code>//book[1]/title</code>`,
  answer:`(a) The Complete Guide to Fishing
(b) 3
(c) 0123456001 and 0123456010
(d) Java For Dummies`,
  explain:`<p>Only the second book costs more than 20 (49.99). MySQL's ExtractValue returns multiple matches as a space-separated string, e.g. <code>0123456001 0123456010</code>.</p>`,
  rubric:['1: (a)','1: (b)','1: (c) both ISBNs','1: (d)'],
  pitfalls:['Answering (a) with Java For Dummies (19.99 is not > 20).'] },

{ id:'q18-extractvalue', title:'XPath in MySQL', type:'write', marks:4, level:'medium', minutes:5, lang:'mysql',
  prompt:`Variable <code>@doc</code> holds the two-book bookstore of the previous question. Write the MySQL statements returning (a) the title of the book with ISBN 0123456010; (b) the number of authors of the second book. What does ExtractValue do if the XML is not well-formed, and how can you see it?`,
  answer:`(a) SELECT ExtractValue(@doc, '//book[@ISBN="0123456010"]/title');
(b) SELECT ExtractValue(@doc, 'count(//book[2]/author)');
Not well-formed XML: ExtractValue returns an empty result/NULL and raises a warning; read it with SHOW WARNINGS.`,
  explain:`<p>ExtractValue(xml_string, xpath_expr) evaluates the XPath. Attribute predicate: <code>[@ISBN="..."]</code>. The lecture used a <code>&lt;purchase order&gt;</code> document to show the warning and then fixed the tag name.</p>`,
  rubric:['1: (a) predicate on @ISBN','1: (b) count() in XPath','2: invalid XML gives warning, shown by SHOW WARNINGS'],
  pitfalls:['Using SQL WHERE syntax inside the XPath.'] },

{ id:'q19-mismatch', title:'Object-relational mismatch', type:'short', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`(a) Name three differences between an object graph and relational tuples (the object-relational impedance mismatch). (b) Name the three ways to integrate objects and databases, with one example product of each.`,
  answer:`(a) Objects: references, inheritance, collections, identity; relations: flat tuples, keys, joins. The type systems do not match, and switching between imperative code and SQL is troublesome.
(b) 1. Extend the database: object-relational DBMS (SQL:1999 structured types, arrays, inheritance) - PostgreSQL, Oracle, DB2.
2. Replace the database: object-oriented DBMS, objects stored directly - ObjectStore, db4o, Versant.
3. Translate in the middle: object-relational mapping, keep the RDBMS and generate SQL - Hibernate, EF Core, SQLAlchemy.`,
  explain:`<p>Example: an order object holds a Customer reference and a List of lines; in the database these are an orders row, a customers row and several orderdetails rows linked by foreign keys.</p>`,
  rubric:['2: three differences of the models (any three)','3: three integration approaches, each with an example'],
  pitfalls:['Listing JDBC as an ORM.'] },

{ id:'q20-pg-types', title:'Richer types in PostgreSQL', type:'write', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`PostgreSQL (object-relational). (a) Create a composite type <code>address(street, city, zip)</code> of text fields. (b) Create <code>supplier(id serial primary key, name text not null, ship address, tags text[])</code>. (c) Return name and the ship city of every supplier tagged 'express'.`,
  answer:`(a) CREATE TYPE address AS (street text, city text, zip text);
(b) CREATE TABLE supplier (
      id serial PRIMARY KEY,
      name text NOT NULL,
      ship address,
      tags text[]);
(c) SELECT name, (ship).city
    FROM supplier
    WHERE 'express' = ANY (tags);`,
  explain:`<p>The attribute <code>ship</code> is a nested record and <code>tags</code> a set-valued attribute: both violate 1NF but are native in an object-relational system. Parentheses around ship are required to access a field.</p>`,
  rubric:['1: CREATE TYPE ... AS (...)','2: table with address column and text[] array','1: (ship).city','1: = ANY (tags)'],
  pitfalls:['Writing ship.city without parentheses.'] },

{ id:'q21-spatial-concepts', title:'Spatial databases', type:'short', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`(a) What three things does a spatial database add to a relational one? (b) Name the four kinds of spatial query and give an example of each.`,
  answer:`(a) Types that hold a shape (point, polygon, ...); predicates over shapes (contains, intersects, within distance); an index over two or more dimensions at once.
(b) Region: customers inside a district (ST_Contains, ST_Overlaps).
Nearness: offices within 5 km of a point (ST_DWithin).
Nearest neighbour: the 5 closest offices (ORDER BY ST_Distance LIMIT 5).
Spatial graph: shortest path over a road network.`,
  explain:`<p>Geographic data: maps, boundaries, points of interest; geometric data: building plans, CAD, IC layouts, 3D meshes.</p>`,
  rubric:['1: shape types','1: spatial predicates','1: multi-dimensional index','2: four query kinds with examples (0.5 each)'],
  pitfalls:['Treating a plain B-tree on x and y as a spatial index.'] },

{ id:'q22-spatial-sql', title:'Spatial queries in PostGIS', type:'write', marks:6, level:'hard', minutes:8, lang:'text',
  prompt:`Tables: <code>customers(name, location)</code>, <code>districts(name, boundary)</code>, <code>office(name, location)</code>. Write PostGIS-style queries for: (a) names of customers located inside the district called 'Cau Giay'; (b) offices within 5000 metres of the point (105.78 21.04); (c) the 5 offices closest to that point.`,
  answer:`(a) SELECT c.name FROM customers c, districts d
    WHERE d.name = 'Cau Giay' AND ST_Contains(d.boundary, c.location);
(b) SELECT name FROM office
    WHERE ST_DWithin(location, ST_GeogFromText('POINT(105.78 21.04)'), 5000);
(c) SELECT name FROM office
    ORDER BY ST_Distance(location, ST_GeogFromText('POINT(105.78 21.04)'))
    LIMIT 5;`,
  explain:`<p>(a) region query, (b) nearness, (c) nearest neighbour. Points are written POINT(lon lat). Distances on a geography type are in metres.</p>`,
  rubric:['2: (a) join with ST_Contains(boundary, location)','2: (b) ST_DWithin with point and distance','2: (c) ORDER BY ST_Distance ... LIMIT 5'],
  pitfalls:['Using ORDER BY without LIMIT for nearest neighbours.'] },

{ id:'q23-geometry', title:'Storing polygons', type:'short', marks:3, level:'hard', minutes:4, lang:'text',
  prompt:`A pentagon is stored in a relational table. Explain how it can be stored with uniform tuples, and how modern engines store it.`,
  answer:`Split it into triangles (3 points each) and give every triangle the same object ID: tuples {(x1,y1),(x2,y2),(x3,y3), ID1} for each triangle, so all tuples have the same width. Modern engines keep the polygon whole in a geometry column, plus a bounding box used by the spatial index.`,
  explain:`<p>A line segment has 2 points and a triangle 3, but a polygon has a variable number of points - hence the triangulation trick in plain relations.</p>`,
  rubric:['1: triangulation into fixed-size tuples','1: shared object ID','1: whole geometry plus bounding box today'],
  pitfalls:['Storing the vertices in a single comma-separated string.'] },

{ id:'q24-mvc-rest', title:'Application architecture and web services', type:'short', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`(a) In the MVC pattern, what are the roles of model, view and controller? Where does the data access layer sit? (b) Compare REST and SOAP web services on payload, contract, strength and weakness.`,
  answer:`(a) Model = business logic (object view of the data, hides the schema); view = display; controller = handles events and actions. The data access layer is below the model and maps the object model onto the relational database.
(b) REST: standard HTTP request to a URL, payload JSON (sometimes XML), contract OpenAPI (optional); simple, cacheable; weak: over-fetching, ad hoc versioning.
SOAP: protocol layer on HTTP, payload XML in request and result, contract WSDL + XSD (mandatory); formal contracts, WS-Security; heavy, verbose.`,
  explain:`<p>Web services are data on the web reached by a remote procedure call.</p>`,
  rubric:['1: roles of M, V, C','1: data access layer maps objects to the database','1: REST payload and contract','1: SOAP payload and contract','1: strengths and weaknesses'],
  pitfalls:['Putting SQL statements in the view.'] },

{ id:'q25-jdbc-query', title:'JDBC query with parameters', type:'write', marks:6, level:'medium', minutes:9, lang:'text',
  prompt:`Write a Java method fragment that, given <code>url</code>, <code>user</code>, <code>password</code>, <code>productLine</code> (String) and <code>minPrice</code> (BigDecimal), prints productName and buyPrice of the products of that line with buyPrice greater than minPrice. Use try-with-resources and a PreparedStatement.`,
  answer:`try (Connection conn = DriverManager.getConnection(url, user, password);
     PreparedStatement ps = conn.prepareStatement(
       "SELECT productName, buyPrice FROM products " +
       "WHERE productLine = ? AND buyPrice > ?")) {
  ps.setString(1, productLine);
  ps.setBigDecimal(2, minPrice);
  try (ResultSet rs = ps.executeQuery()) {
    while (rs.next()) {
      String name = rs.getString("productName");
      BigDecimal p = rs.getBigDecimal("buyPrice");
      System.out.println(name + " " + p);
    }
  }
}`,
  explain:`<p>Steps: connect, prepare, bind (parameters numbered from 1), execute, iterate, close in reverse order, even on exception (try-with-resources). executeQuery returns a ResultSet; executeUpdate returns a row count.</p>`,
  rubric:['1: connection in try-with-resources','1: SQL with two ? placeholders','1: setString(1,..) and setBigDecimal(2,..)','1: executeQuery','1: while (rs.next()) loop','1: getString/getBigDecimal by column name'],
  pitfalls:['Binding the parameters from index 0.','Concatenating productLine into the SQL string.'] },

{ id:'q26-jdbc-insert', title:'PreparedStatement INSERT', type:'complete', marks:4, level:'easy', minutes:5, lang:'text',
  prompt:`Complete the code that inserts the book (3001, "Kumar", "Mahjong 101", 88.88, 88) into <code>books(id, author, title, price, qty)</code> and stores the number of rows affected.
<pre>PreparedStatement ps = conn.prepareStatement(
    "INSERT INTO books VALUES (____)");
ps.____(1, 3001);
ps.setString(2, "Kumar");
ps.____(3, "Mahjong 101");
ps.setBigDecimal(4, new BigDecimal("88.88"));
ps.____(5, 88);
int rowsAffected = ps.____;</pre>`,
  answer:`"INSERT INTO books VALUES (?, ?, ?, ?, ?)"
ps.setInt(1, 3001);
ps.setString(3, "Mahjong 101");
ps.setInt(5, 88);
int rowsAffected = ps.executeUpdate();`,
  explain:`<p>A prepared statement is pre-compiled: parsed once, executed many times; ? marks a parameter and setXxx(position, value) fills it, from 1. Values never become SQL syntax.</p>`,
  rubric:['1: five ? placeholders','1: setInt for id','1: setString for title and setInt for qty','1: executeUpdate()'],
  pitfalls:['Using executeQuery for INSERT.'] },

{ id:'q27-sqli-trace', title:'SQL injection', type:'trace', marks:5, level:'medium', minutes:6, lang:'text',
  prompt:`<pre>String sql = "SELECT customerName, creditLimit FROM customers " +
             "WHERE customerName = '" + name + "'";</pre>
(a) Write the SQL text sent to the database when name is <code>Atelier graphique</code>. (b) Same when name is <code>X' OR 'Y'='Y</code>; what does the query return? (c) Rewrite the Java code so that it is safe, and say why it is safe.`,
  answer:`(a) SELECT customerName, creditLimit FROM customers WHERE customerName = 'Atelier graphique'
(b) SELECT customerName, creditLimit FROM customers WHERE customerName = 'X' OR 'Y'='Y'
    The condition is always true: every customer is returned.
(c) PreparedStatement ps = conn.prepareStatement(
        "SELECT customerName, creditLimit FROM customers WHERE customerName = ?");
    ps.setString(1, name);
    Safe because the value travels separately from the SQL text, so it never becomes syntax (it is not just "escaped").`,
  explain:`<p>With the parameter version, the input X' OR 'Y'='Y is compared as a literal name: 0 rows. A dangerous input like <code>X'; update instructor set salary = salary + 10000; --</code> would even run a second statement.</p>`,
  rubric:['1: (a) literal inserted between quotes','2: (b) OR always true so all rows','1: (c) ? placeholder and setString','1: values are not part of the SQL text'],
  pitfalls:['Saying the fix is to escape quotes manually.'] },

{ id:'q28-sqli-run', title:'The injected query', type:'write', marks:3, level:'easy', minutes:3, lang:'sql',
  prompt:`Write the SQL statement that the concatenated Java code of the previous question sends for name = <code>X' OR 'Y'='Y</code> on classicmodels (the first two columns customerName and creditLimit from customers).`,
  answer:`SELECT customerName, creditLimit FROM customers
WHERE customerName = 'X' OR 'Y'='Y';`,
  explain:`<p>The quote typed by the user closes the literal; the rest becomes SQL. With the seed data it returns all 13 customers.</p>`,
  rubric:['1: correct SELECT and FROM','1: injected OR condition','1: balanced quotes'],
  pitfalls:['Unbalanced quotes.'],
  run:true, expectRows:13 },

{ id:'q29-jdbc-txn-debug', title:'Fix the JDBC transaction', type:'debug', marks:6, level:'hard', minutes:9, lang:'text',
  prompt:`This code from a slide inserts two books in one transaction. Name the problems and rewrite the code correctly.
<pre>Connection conn = null;
Statement stmt = null;
try {
  conn = DriverManager.getConnection(url, user, pw);
  stmt = conn.createStatement();
  conn.setAutoCommit(false);
  stmt.executeUpdate("INSERT INTO books VALUES (5501,'Peter','Mahjong 101',5.5,5)");
  stmt.executeUpdate("INSERT INTO books VALUES (5501,'Peter','More Mahjong',6.6,6)");
  conn.commit();
} catch (SQLException ex) {
  System.out.println("-- Rolling back changes --");
  conn.rollback();
  ex.printStackTrace();
} finally {
  if (stmt != null) stmt.close();
  if (conn != null) conn.close();
}</pre>`,
  answer:`Problems:
1. rollback() and close() throw SQLException too: inside catch/finally this does not compile unless handled.
2. Resources are closed by hand; try-with-resources closes them in reverse order in every case.
3. The exception is only printed (swallowed): the caller does not know the work was undone.
4. The second INSERT has the same primary key 5501: duplicate key error (here intended as demo) - and values are concatenated, a PreparedStatement should be used.

Fixed:
try (Connection conn = DriverManager.getConnection(url, user, pw)) {
  conn.setAutoCommit(false);
  try (PreparedStatement ps = conn.prepareStatement(
         "INSERT INTO books VALUES (?, ?, ?, ?, ?)")) {
    ps.setInt(1, 5501); ps.setString(2, "Peter"); ps.setString(3, "Mahjong 101");
    ps.setBigDecimal(4, new BigDecimal("5.5")); ps.setInt(5, 5); ps.executeUpdate();
    ps.setString(3, "More Mahjong");
    ps.setBigDecimal(4, new BigDecimal("6.6")); ps.setInt(5, 6); ps.executeUpdate();
    conn.commit();
  } catch (SQLException ex) {
    try { conn.rollback(); } catch (SQLException rb) { ex.addSuppressed(rb); }
    throw ex;
  }
}`,
  explain:`<p>Right idea in the slide: autocommit off, one commit at the end, rollback on failure. The three fixes: handle the checked exceptions of rollback/close, use try-with-resources, rethrow.</p>`,
  rubric:['1: rollback/close throw SQLException','1: try-with-resources','1: exception rethrown','1: setAutoCommit(false) and a single commit at the end','1: PreparedStatement with ?','1: rollback in catch with addSuppressed for the rollback error'],
  pitfalls:['Calling commit() inside the loop after each statement.'] },

{ id:'q30-txn-method', title:'Write insertBooks', type:'write', marks:8, level:'hard', minutes:12, lang:'text',
  prompt:`Write the Java method <code>void insertBooks(List&lt;Book&gt; books) throws SQLException</code> that inserts all books (<code>b.id(), b.author(), b.title(), b.price(), b.qty()</code>) into <code>books(id, author, title, price, qty)</code> as ONE transaction: all or nothing. Use try-with-resources and a PreparedStatement; on failure roll back and rethrow.`,
  answer:`void insertBooks(List<Book> books) throws SQLException {
  try (Connection conn = DriverManager.getConnection(url, user, password)) {
    conn.setAutoCommit(false);
    try (PreparedStatement ps = conn.prepareStatement(
           "INSERT INTO books VALUES (?, ?, ?, ?, ?)")) {
      for (Book b : books) {
        ps.setInt(1, b.id()); ps.setString(2, b.author());
        ps.setString(3, b.title()); ps.setBigDecimal(4, b.price());
        ps.setInt(5, b.qty()); ps.executeUpdate();
      }
      conn.commit();
    } catch (SQLException ex) {
      try { conn.rollback(); }
      catch (SQLException rb) { ex.addSuppressed(rb); }
      throw ex;
    }
  }
}`,
  explain:`<p>The connection and the statement are closed in every case by try-with-resources. The commit is placed after the loop: all or nothing. The rollback is in the catch, the original exception is rethrown (never swallowed) and the caller decides.</p>`,
  rubric:['1: connection in try-with-resources','1: setAutoCommit(false)','1: PreparedStatement with 5 ?','2: loop with the five setters and executeUpdate','1: commit once after the loop','1: rollback in catch','1: rethrow'],
  pitfalls:['Committing inside the loop.','Swallowing the exception.'] },

{ id:'q31-sql-txn', title:'A transaction that fails half-way', type:'trace', marks:3, level:'medium', minutes:4, lang:'mysql',
  prompt:`<code>productLine</code> is the primary key of <code>productlines</code>. What happens, line by line?
<pre>START TRANSACTION;
INSERT INTO productlines (productLine) VALUES ('Drones');
INSERT INTO productlines (productLine) VALUES ('Drones');
SELECT productLine FROM productlines;
ROLLBACK;
SELECT productLine FROM productlines;</pre>`,
  answer:`Line 2 succeeds. Line 3 fails with error 1062 (duplicate entry); only that statement is undone, the transaction stays open. The first SELECT still shows 'Drones' once (the first insert is still pending in the transaction). ROLLBACK undoes the first insert, so the last SELECT no longer shows 'Drones'.`,
  explain:`<p>In MySQL a failed statement does not abort the whole transaction automatically. That is why the application must decide: commit or roll back. This is the same reasoning as the JDBC code that owns the transaction.</p>`,
  rubric:['1: second INSERT fails (duplicate key)','1: first SELECT still shows Drones','1: after ROLLBACK it is gone'],
  pitfalls:['Saying the first insert is lost automatically after the error.'] },

{ id:'q32-orm', title:'Object-relational mapping', type:'short', marks:4, level:'medium', minutes:5, lang:'text',
  prompt:`(a) What does an ORM do? (b) Give one benefit and one cost. (c) What is meant by "declarative, not procedural" for annotations like @Entity and @Column?`,
  answer:`(a) It maps classes to relations and attributes to columns (the designer gives the mapping); code works on objects, the ORM generates the SQL; one object may span several tuples; queries return the objects satisfying a predicate.
(b) Benefit: no hand-written mapping code. Cost: a layer between the query you meant and the SQL that runs (hidden queries, performance surprises).
(c) The annotations only describe the mapping; the ORM derives the SQL from them.`,
  explain:`<p>Examples: Hibernate (Java), EF Core (.NET), SQLAlchemy (Python).</p>`,
  rubric:['1: classes to tables, attributes to columns','1: SQL generated by the ORM','1: benefit and cost','1: declarative explanation'],
  pitfalls:['Claiming an ORM removes the need for a relational database.'] },

{ id:'q33-hibernate', title:'Map an entity and query it', type:'complete', marks:5, level:'medium', minutes:7, lang:'text',
  prompt:`Complete the Hibernate/JPA code: class <code>Customer</code> maps to table <code>customers</code>, field <code>id</code> to the primary key column <code>customerNumber</code>, <code>creditLimit</code> to the column of the same name, and it holds the set of its <code>Order</code> objects (the Order class has a field <code>customer</code>). Then write the query returning the customers whose creditLimit exceeds a parameter <code>:limit</code> = 50000.
<pre>@____ @Table(name = "____") public class Customer {
  @Id @Column(name = "____") private Integer id;
  @Column(name = "creditLimit") private BigDecimal creditLimit;
  @____(mappedBy = "customer") private Set&lt;Order&gt; orders;
}
List&lt;Customer&gt; vip = em.createQuery(____, Customer.class)
     .____("limit", new BigDecimal("50000")).getResultList();</pre>`,
  answer:`@Entity @Table(name = "customers") public class Customer {
  @Id @Column(name = "customerNumber") private Integer id;
  @Column(name = "creditLimit") private BigDecimal creditLimit;
  @OneToMany(mappedBy = "customer") private Set<Order> orders;
}
em.createQuery("SELECT c FROM Customer c WHERE c.creditLimit > :limit", Customer.class)
  .setParameter("limit", new BigDecimal("50000")).getResultList();`,
  explain:`<p>The query language works over classes and fields (Customer, c.creditLimit), not tables and columns, and the relationship is mapped to a collection. The named parameter is bound with setParameter, so this is also injection-safe.</p>`,
  rubric:['1: @Entity and table name','1: column name customerNumber','1: @OneToMany','1: query over class Customer with :limit','1: setParameter'],
  pitfalls:['Writing the query over the table name customers.'] }

]});
