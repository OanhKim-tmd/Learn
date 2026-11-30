(function(){
var PROFILE_SETUP = `CREATE TABLE customer_profile(customer_id INT PRIMARY KEY, prefs TEXT NOT NULL CHECK(json_valid(prefs)));
INSERT INTO customer_profile VALUES
 (100, '{"channel":"email","langs":["fr","en"],"limit":{"amount":21000,"cur":"EUR"}}'),
 (107, '{"channel":"phone","langs":["en"]}'),
 (114, '{"channel":"email","langs":["en","fr"]}'),
 (121, '{"channel":"sms","langs":["fr"]}'),
 (163, '{"channel":"email","langs":["ja","en"]}');`;

window.LESSONS.push({
  id: 'complex-types',
  num: '5',
  deck: '5',
  slideCount: 44,
  title: 'Complex Data Types & Programming with Databases',
  emoji: '🧩',
  color: 'lavender',
  minutes: 60,
  summary: 'JSON, XML and spatial data inside a database, and how application code talks to it safely: JDBC, prepared statements, transactions and ORM.',
  objectives: [
    'After this lesson you can decide when to nest data (JSON) and when to normalise it.',
    'You can read JSON and well-formed XML, and write simple JSON-path and XPath queries.',
    'You can explain why objects and relations do not match and name the three ways to bridge them.',
    'You can write a JDBC-style query with a PreparedStatement and explain how it stops SQL injection.',
    'You can write a transaction in application code: autocommit off, one commit, rollback on error, rethrow.',
    'You can explain what an ORM like Hibernate maps and what it costs.'
  ],

  sections: [
    {
      title: 'When atomicity is overkill: nested data',
      emoji: '🪆', slides: [6, 7],
      body: `
<p>First normal form (1NF) says "one atomic value per cell". But for complex data whose shape changes often, that can be overkill. Compare two designs for "a user's interests":</p>
<div class="cols"><div>
<b>Normalised: 3 tables</b>
<pre><code>CREATE TABLE user_profile (
  user_id INT PRIMARY KEY);
CREATE TABLE interest (
  interest_id INT PRIMARY KEY,
  label VARCHAR(60) UNIQUE);
CREATE TABLE user_interest (
  user_id INT, interest_id INT,
  PRIMARY KEY (user_id, interest_id));</code></pre>
</div><div>
<b>Nested: 1 table</b>
<pre><code>CREATE TABLE user_profile (
  user_id   INT PRIMARY KEY,
  interests JSON
);
-- ["graphics","databases"]</code></pre>
</div></div>
<div class="tip">💡 <b>Rule of thumb:</b> query <i>across</i> users by interest? <b>Normalise.</b> Read it back <i>whole</i> with the profile? <b>Nest.</b></div>
<div class="eli5"><b>🧸 ELI5:</b> Normalised is a card catalogue with one card per fact. Nested is a lunchbox with everything for one child already packed inside. The catalogue is great when you ask "who likes graphics?"; the lunchbox is great when you just need "everything about Mia".</div>
<h3>Semi-structured data</h3>
<p>Data that <b>describes itself</b>: keys or tags are inside the data; records are <b>irregular</b> (they need not share fields); values may be <b>nested</b> objects or lists. It is made for <b>data exchange</b> between applications, for example between a back end (SQL database) and a front end (browser/mobile app) through a REST web service. Two notations: <b>JSON</b> (today's main one) and <b>XML</b> (earlier, still common).</p>`
    },
    {
      title: 'JSON: grammar, example, JSON vs XML',
      emoji: '🧱', slides: [8, 9, 10],
      body: `
<p>JSON in one example (the lecturer's):</p>
<pre><code>{ "firstName": "John",
  "lastName": "Smith",
  "age": 25,
  "address": { "streetAdr": "21 2nd Street", "city": "New York",
               "state": "NY", "zip": "10021" },
  "phoneNumber": [ { "type": "home", "number": "212 555-1234" },
                   { "type": "fax",  "number": "646 555-4567" } ] }</code></pre>
<ul>
<li>One object, five key-value pairs. Objects in <code>{ }</code>, arrays in <code>[ ]</code>.</li>
<li>Keys are strings, <b>always double-quoted</b>.</li>
<li>Values: string, number, object, array, <code>true</code>, <code>false</code>, <code>null</code>.</li>
<li>There are <b>no object identifiers</b>: nesting is the only relationship.</li>
</ul>
<p><b>The grammar is tiny.</b> A railway diagram: <i>object</i> = <code>{</code> string <code>:</code> value (<code>,</code> repeat) <code>}</code>; <i>array</i> = <code>[</code> value (<code>,</code> repeat) <code>]</code>. The "upper bypass" allows the empty object <code>{}</code> and empty array <code>[]</code>; the "lower loop" through the comma gives repetition.</p>
<table class="tbl"><tr><th></th><th>JSON</th><th>XML</th></tr>
<tr><td>Verbosity</td><td>compact, no closing tags</td><td>verbose; gap nearly vanishes when compressed</td></tr>
<tr><td>Parsing</td><td>simple, native types</td><td>complex: entities, namespaces, DTD</td></tr>
<tr><td>Fit to OO code</td><td>object = map, array = list</td><td>needs a binding layer</td></tr>
<tr><td>Extensibility</td><td>weak: no namespaces</td><td>strong: namespaces, mixed content</td></tr>
<tr><td>Typical use</td><td>web/mobile APIs, config, logs</td><td>documents, B2B, regulated formats</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> JSON is a sticky note; XML is a formal letter with envelope and stamps. For a quick message the sticky note wins.</div>
<p><b>In one line:</b> JSON has less syntax and less semantics, so it is preferred for simple data exchange.</p>`
    },
    {
      title: 'JSON inside MySQL (and SQLite)',
      emoji: '🗃️', slides: [11, 12],
      body: `
<pre><code>CREATE TABLE customer_profile (
  customer_id INT PRIMARY KEY,
  prefs       JSON NOT NULL          -- validated on INSERT/UPDATE
);
INSERT INTO customer_profile VALUES
  (103, '{"channel":"email","langs":["fr","en"],
           "limit":{"amount":21000,"cur":"EUR"}}');
SELECT customer_id,
       prefs -&gt; '$.channel'   AS quoted,     -- "email"
       prefs -&gt;&gt; '$.channel' AS unquoted,    -- email
       JSON_LENGTH(prefs, '$.langs') AS n_langs
FROM   customer_profile;</code></pre>
<ul>
<li>The <b>JSON type</b> is checked on write and stored parsed (binary).</li>
<li><code>-&gt;</code> returns a JSON value, <b>quotes kept</b>. <code>-&gt;&gt;</code> returns plain text: use it for <code>WHERE</code>, <code>LIKE</code>, <code>CONCAT</code>.</li>
</ul>
<div class="warn">⚠️ <b>Classic trap:</b> <code>prefs -&gt; '$.channel' LIKE 'e%'</code> is false because the text is <code>"email"</code> with a leading double quote. Use <code>-&gt;&gt;</code>.</div>
<h3>JSON paths</h3>
<table class="tbl"><tr><th>Path</th><th>Meaning</th></tr>
<tr><td><code>$</code></td><td>the document root</td></tr>
<tr><td><code>$.a.b</code></td><td>member b of member a</td></tr>
<tr><td><code>$.a[0]</code></td><td>first element of array a</td></tr>
<tr><td><code>$.a[*]</code></td><td>all elements</td></tr></table>
<h3>JSON_TABLE: from a document to rows</h3>
<pre><code>SELECT p.customer_id, l.lang
FROM   customer_profile p,
       JSON_TABLE(p.prefs, '$.langs[*]'
                  COLUMNS (lang VARCHAR(5) PATH '$')) AS l
WHERE  l.lang = 'fr';</code></pre>
<p>Each array element becomes a row, so the normal SQL machinery (WHERE, GROUP BY, JOIN) works. Build JSON from rows with <code>JSON_OBJECT('k', v, ...)</code>, <code>JSON_ARRAY(v1, v2, ...)</code> and, rows to array, <code>JSON_ARRAYAGG</code>.</p>
<div class="warn">⚠️ <b>SQLite equivalents (used in the lab):</b> <code>-&gt;</code> and <code>-&gt;&gt;</code> exist with the same meaning; <code>json_extract</code>, <code>json_array_length</code> (for JSON_LENGTH), <code>json_each(doc, '$.langs')</code> (for JSON_TABLE), <code>json_object</code>, <code>json_array</code>, <code>json_group_array</code> (for JSON_ARRAYAGG) and <code>json_insert / json_set</code>. SQLite has no real JSON type: JSON lives in a TEXT column, so add <code>CHECK(json_valid(prefs))</code> to get validation on write.</div>`
    },
    {
      title: 'XML and XPath',
      emoji: '🌳', slides: [15, 16, 17, 18],
      body: `
<p>The lecturer's bookstore document: a root <code>&lt;bookstore&gt;</code> with <code>&lt;book ISBN="..."&gt;</code> children, each containing <code>&lt;title&gt;</code>, <code>&lt;author&gt;</code>, <code>&lt;category&gt;</code>, <code>&lt;year&gt;</code>, <code>&lt;edition&gt;</code>, <code>&lt;price&gt;</code>. Observations:</p>
<ul>
<li><code>author</code> and <code>category</code> repeat: a <b>repeating group</b>, not 1NF.</li>
<li><code>language</code> and <code>edition</code> appear on some books only: <b>irregular</b>.</li>
<li><b>Attributes</b> carry metadata (ids, units); <b>elements</b> carry the data.</li>
</ul>
<h3>Well-formed XML is a tree</h3>
<p>Well-formed means: <b>one root</b>, every tag closed, elements nest and never overlap, attribute values quoted. Then any XML processor can read it as a tree: root element, children elements, attributes and text leaves (<code>"2009"</code>, <code>"7"</code>, <code>"19.99"</code>).</p>
<div class="warn">⚠️ <b>"Is this XML?"</b> The purchase-order example is <i>not even well-formed</i>: <code>&lt;purchase order&gt;</code> and <code>&lt;total cost&gt;</code> contain a space, and a name cannot. Fix: <code>purchaseOrder</code>, <code>purchase_order</code> or <code>purchase-order</code>. Also <code>&lt;quantity&gt; 2 &lt;/quantity&gt;</code> holds the text " 2 ", not the number 2.</div>
<h3>XPath: select nodes by path</h3>
<table class="tbl"><tr><th>Expression</th><th>Meaning</th></tr>
<tr><td><code>/bookstore/book</code></td><td>book children of the root bookstore</td></tr>
<tr><td><code>//title</code></td><td>every title, at any depth</td></tr>
<tr><td><code>//book/@ISBN</code></td><td>the ISBN attribute of every book</td></tr>
<tr><td><code>//book[price &gt; 20]</code></td><td>books whose price exceeds 20</td></tr>
<tr><td><code>//book[1]/title</code></td><td>title of the first book (counts from 1)</td></tr>
<tr><td><code>//book[count(author) &gt; 1]</code></td><td>books with several authors</td></tr></table>
<pre><code>-- MySQL: XPath over an XML string
SELECT ExtractValue(@doc, '//book[price &gt; 20]/title');
SELECT ExtractValue(@doc, '//book/@ISBN');      -- all ISBNs</code></pre>
<div class="eli5"><b>🧸 ELI5:</b> XML is a family tree. XPath is giving directions: "go to the root, then the second child, then its title".</div>`
    },
    {
      title: 'Objects vs relations; object-relational ideas',
      emoji: '🧬', slides: [20, 21],
      body: `
<p>Applications are written in object-oriented languages: an <code>Order</code> object has a <code>Customer</code> reference and a <code>List&lt;Line&gt;</code>. The database has flat tuples, keys and joins (<code>orders</code>, <code>customers</code>, <code>orderdetails</code> linked by foreign keys). This is the <span class="term">object-relational impedance mismatch</span>:</p>
<ul><li>type systems do not match (inheritance, identity, collections);</li>
<li>switching between imperative code and SQL is troublesome.</li></ul>
<h3>Three ways to bridge</h3>
<ol>
<li><b>Extend the database</b>: object-relational DBMS (SQL:1999 structured types, arrays, inheritance): PostgreSQL, Oracle, DB2.</li>
<li><b>Replace the database</b>: object-oriented DBMS storing objects directly, persistence by reachability: ObjectStore, db4o, Versant.</li>
<li><b>Translate in the middle</b>: object-relational mapping (ORM): keep the RDBMS, generate the SQL: Hibernate, EF Core, SQLAlchemy.</li>
</ol>
<pre><code>CREATE TYPE address AS (street text, city text, zip text);
CREATE TABLE supplier (
  id serial PRIMARY KEY, name text NOT NULL,
  ship address,                 -- nested record
  tags text[]);                 -- set-valued attribute
SELECT name, (ship).city FROM supplier WHERE 'express' = ANY (tags);</code></pre>
<div class="eli5"><b>🧸 ELI5:</b> Your toys are LEGO models (objects), but the toy box only holds loose bricks (rows). You can (1) buy a bigger box that fits models, (2) buy a model-only shelf, or (3) hire a helper who takes the models apart and rebuilds them for you (ORM).</div>`
    },
    {
      title: 'Spatial data',
      emoji: '🗺️', slides: [22, 23, 24],
      body: `
<p><b>Geographic data</b>: road maps, land use, elevation, boundaries, points of interest, GPS traces. <b>Geometric data</b>: building plans, aircraft designs, IC layouts, CAD, 3D meshes. Shapes live in 2D or 3D Euclidean space with <code>(x, y)</code> or <code>(x, y, z)</code> coordinates.</p>
<p>A spatial database adds: (1) <b>types</b> that hold a shape, (2) <b>predicates</b> over shapes (contains, intersects, within distance), (3) an <b>index over two or more dimensions</b> at once (R-tree).</p>
<h3>Representing shapes</h3>
<table class="tbl"><tr><th>Object</th><th>Representation</th></tr>
<tr><td>line segment</td><td>{(x1,y1), (x2,y2)}</td></tr>
<tr><td>triangle</td><td>{(x1,y1), (x2,y2), (x3,y3)}</td></tr>
<tr><td>polygon (5 corners)</td><td>{(x1,y1), ..., (x5,y5)}</td></tr>
<tr><td>polygon cut into triangles</td><td>{(x1,y1),(x2,y2),(x3,y3), ID1}, {(x1,y1),(x3,y3),(x4,y4), ID1}, {(x1,y1),(x4,y4),(x5,y5), ID1}</td></tr></table>
<p>The last row: triangles that share an object ID give <b>uniform tuples</b> (fixed width, so they fit 1NF). Modern engines keep the polygon whole, plus a <b>bounding box</b> (a cheap rectangle test first, the exact test second).</p>
<h3>Spatial queries</h3>
<ul><li><b>Region</b>: objects partly or fully inside a region (<code>ST_Contains</code>, <code>ST_Overlaps</code>).</li>
<li><b>Nearness</b>: objects near a location (<code>ST_DWithin</code>).</li>
<li><b>Nearest neighbour</b>: the closest objects meeting a condition (<code>ORDER BY ST_Distance ... LIMIT 5</code>).</li>
<li><b>Spatial graph</b>: e.g. shortest path over a road network.</li></ul>
<pre><code>-- region (PostGIS): customers inside a district
SELECT c.name FROM customers c, districts d
WHERE d.name = 'Cau Giay' AND ST_Contains(d.boundary, c.location);
-- nearness: offices within 5 km of a point
SELECT name FROM office
WHERE ST_DWithin(location, ST_GeogFromText('POINT(105.78 21.04)'), 5000);
-- nearest neighbours: the 5 closest offices
SELECT name FROM office
ORDER BY ST_Distance(location, ST_GeogFromText('POINT(105.78 21.04)'))
LIMIT 5;</code></pre>
<div class="eli5"><b>🧸 ELI5:</b> A normal index is an alphabetical phone book (one direction). A spatial index is a map divided into squares: to find "ice cream near me" you only look in the squares around you.</div>`
    },
    {
      title: 'Databases in application code: architecture, web services, JDBC',
      emoji: '☕', slides: [26, 27, 28, 29],
      body: `
<p><b>Application architecture</b> (the figure): web browser, over the Internet, to a <b>Controller</b> in a web/application server; the controller talks to the <b>Model</b> and chooses a <b>View</b>; the Model uses the <b>Data Access Layer</b> to reach the <b>DB</b>. Numbers 1-8 trace the request and the response.</p>
<ul><li><b>Presentation (MVC)</b>: model = business logic, view = display, controller = events and actions.</li>
<li><b>Business logic</b>: an object view of data and actions; hides the schema.</li>
<li><b>Data access</b>: maps the object model onto the relational database.</li></ul>
<h3>Web services</h3>
<table class="tbl"><tr><th></th><th>REST</th><th>Big Web Services (SOAP)</th></tr>
<tr><td>Idea</td><td>a standard HTTP request to a URL returns data</td><td>a protocol layer on top of HTTP</td></tr>
<tr><td>Payload</td><td>JSON, sometimes XML</td><td>XML, request and result</td></tr>
<tr><td>Contract</td><td>OpenAPI (optional)</td><td>WSDL + XSD (mandatory)</td></tr>
<tr><td>Strength</td><td>simple, cacheable, everywhere</td><td>formal contracts, WS-Security</td></tr>
<tr><td>Weakness</td><td>over-fetching; ad hoc versioning</td><td>heavy, verbose</td></tr></table>
<h3>JDBC: a query from Java</h3>
<pre><code>try (Connection conn = DriverManager.getConnection(url, user, password);   // 1 connect
     PreparedStatement ps = conn.prepareStatement(                         // 2 prepare
         "SELECT productName, buyPrice FROM products " +
         "WHERE productLine = ? AND buyPrice &gt; ?")) {
  ps.setString(1, productLine);                    // 3 bind, 1-based!
  ps.setBigDecimal(2, minPrice);
  try (ResultSet rs = ps.executeQuery()) {         // 4 execute
    while (rs.next()) {                            // 5 iterate
      String name = rs.getString("productName");
      BigDecimal p = rs.getBigDecimal("buyPrice");
    }
  }
}   // 6 resources closed in reverse order, even on exception</code></pre>
<p><code>executeQuery()</code> gives a ResultSet; <code>executeUpdate()</code> gives a row count. <b>try-with-resources</b> closes everything, even on error.</p>
<h3>PreparedStatement</h3>
<pre><code>PreparedStatement ps = conn.prepareStatement(
    "INSERT INTO books VALUES (?, ?, ?, ?, ?)");   // 5 parameters, 1..5
ps.setInt(1, 3001);  ps.setString(2, "Kumar");  ps.setString(3, "Mahjong 101");
ps.setBigDecimal(4, new BigDecimal("88.88"));  ps.setInt(5, 88);
int rowsAffected = ps.executeUpdate();</code></pre>
<p><b>Pre-compiled</b>: parsed once, executed many times. <code>?</code> is a placeholder; <code>setXxx(position, value)</code> fills it, counting from <b>1</b>. Values never become SQL, which prevents SQL injection.</p>
<div class="warn">⚠️ <b>SQLite/Python equivalent:</b> <code>conn.execute("... WHERE name = ?", (name,))</code>. Placeholder positions are 0-based in the tuple but the idea is the same.</div>`
    },
    {
      title: 'SQL injection',
      emoji: '💉', slides: [30, 31],
      body: `
<p>Building SQL by <b>concatenating</b> user input is dangerous:</p>
<pre><code>String sql = "select * from instructor where name = '" + name + "'";</code></pre>
<p>If the user types <code>X' or 'Y'='Y</code> as the name, the database receives</p>
<pre><code>select * from instructor where name = 'X' or 'Y'='Y'</code></pre>
<p>and <b>every row</b> comes back, because <code>'Y'='Y'</code> is always true. Worse: <code>X'; update instructor set salary = salary + 10000; --</code> runs a second statement and comments out the rest.</p>
<div class="eli5"><b>🧸 ELI5:</b> You tell a robot "bring the box labelled ___". If a prankster writes "Mia's box AND everyone else's boxes" on the label and the robot reads the label as <i>instructions</i>, you lose. A prepared statement tells the robot "the blank is only ever a label, never an instruction".</div>
<p><b>The fix:</b> always pass user input as a <b>parameter</b>:</p>
<pre><code>PreparedStatement ps = conn.prepareStatement(
    "select * from instructor where name = ?");
ps.setString(1, name);</code></pre>
<div class="tip">💡 <b>Correction on the slide:</b> a prepared statement does not <i>escape</i> the input; values travel <b>apart from the SQL text</b>, so they never become syntax.</div>
<h3>Practical Work 20</h3>
<p>The Java method builds <code>SELECT customerName, creditLimit FROM customers WHERE customerName = '</code> + name + <code>'</code>. With <code>Atelier graphique</code> you get one row; with <code>X' OR 'Y'='Y</code> you get <b>all customers</b> (122 in the full classicmodels, 13 in our mini copy). In MySQL you can check the fix with <code>PREPARE q FROM '... WHERE customerName = ?'; SET @n = 'X'' OR ''Y''=''Y'; EXECUTE q USING @n;</code>: 0 rows, since nobody has that name. Doubling the quote (<code>''</code>) inside a SQL literal is how a quote is written in SQL; it only appears in the <code>SET</code> because that is a literal. The parameter itself needs no escaping.</p>`
    },
    {
      title: 'Transactions in code and ORM',
      emoji: '🧯', slides: [33, 34, 35, 36, 37, 38],
      body: `
<h3>A JDBC transaction</h3>
<p>The original slide: <code>conn.setAutoCommit(false)</code>, two inserts (the second has a duplicate primary key and throws <code>SQLException</code>), <code>conn.commit()</code> only if all succeed; <code>catch</code> prints "Rolling back" and calls <code>conn.rollback()</code>; <code>finally</code> closes.</p>
<div class="warn">⚠️ <b>Correction:</b> right idea (autocommit off, one commit, rollback on failure), but <code>rollback()</code> and <code>close()</code> throw <code>SQLException</code> too, so the original does not compile.</div>
<h3>Handling errors with exceptions</h3>
<pre><code>void insertBooks(List&lt;Book&gt; books) throws SQLException {
  try (Connection conn = DriverManager.getConnection(url, user, password)) {
    conn.setAutoCommit(false);
    try (PreparedStatement ps = conn.prepareStatement(
             "INSERT INTO books VALUES (?, ?, ?, ?, ?)")) {
      for (Book b : books) { /* set 5 params */ ps.executeUpdate(); }
      conn.commit();                                  // all or nothing
    } catch (SQLException ex) {
      try { conn.rollback(); }                        // undo the partial work
      catch (SQLException rb) { ex.addSuppressed(rb); }   // keep the cause
      throw ex;                                       // never swallow it
    }
  }                                                   // closed in every case
}</code></pre>
<p>Recipe: <b>autocommit off, commit once at the end, roll back in catch, rethrow</b> so the caller decides. try-with-resources replaces <code>finally</code>.</p>
<div class="eli5"><b>🧸 ELI5:</b> You carry a tray of cups. If you trip, you do not leave half the cups on the floor and pretend all is fine: you put the whole tray down (rollback) and tell someone (rethrow).</div>
<h3>Object-relational mapping (ORM)</h3>
<ul><li>Code works on an <b>object model</b>; data stays in a relational database.</li>
<li>The designer gives a <b>mapping</b>: class <code>Student</code> to relation <code>student</code>, attribute to column.</li>
<li>One object may span several tuples in several relations.</li>
<li>Queries return the objects that satisfy a predicate.</li></ul>
<p><b>What it buys:</b> no hand-written mapping code. <b>What it costs:</b> a layer between the query you meant and the SQL that runs (watch for slow generated queries).</p>
<pre><code>@Entity(name="STUDENT")
public class Student {
  @Id @Column(name = "ID")       private Long studentId;
  @Column(name = "FNAME")        private String firstName;
  @Column(name = "LNAME")        private String lastName;
  @Column(name = "CONTACT_NO")   private String contactNo;
}
-- table student(ID INT(11), FNAME VARCHAR(45), LNAME VARCHAR(45),
--               CONTACT_NO VARCHAR(45), PRIMARY KEY (ID))</code></pre>
<p><b>Declarative, not procedural:</b> annotations describe the mapping; the ORM derives the SQL. <b>Hibernate</b> is the Java ORM: open source, many databases, a query language with joins translated into SQL, and relationships mapped to collections (a customer's orders):</p>
<pre><code>@Entity @Table(name = "customers") public class Customer {
  @Id @Column(name = "customerNumber") private Integer id;
  @Column(name = "creditLimit")        private BigDecimal creditLimit;
  @OneToMany(mappedBy = "customer")    private Set&lt;Order&gt; orders;
}
List&lt;Customer&gt; vip = em.createQuery(
    "SELECT c FROM Customer c WHERE c.creditLimit &gt; :limit", Customer.class)
  .setParameter("limit", new BigDecimal("50000")).getResultList();</code></pre>
<p>Note the query is over <b>classes</b> (<code>Customer</code>, <code>c.creditLimit</code>), not tables, and uses a named parameter <code>:limit</code>: still no concatenation.</p>`
    },
    {
      title: 'Take-aways',
      emoji: '🎀', slides: [39],
      body: `
<ol>
<li>Semi-structured data describes itself; it is made for exchange.</li>
<li>Normalise what you query, nest what you read back whole.</li>
<li>JSON: small grammar; in MySQL a JSON column, <code>-&gt;&gt;</code>, <code>JSON_TABLE</code>.</li>
<li>XML: well-formed means a tree; XPath walks it.</li>
<li>Objects and shapes need richer types than flat relations.</li>
<li>Keep SQL in a data access layer; user input only as parameters.</li>
<li>Own the transaction: commit once, roll back on error, rethrow.</li>
</ol>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title: Complex Data Types & Programming with Databases', says: 'Advanced Databases. Complex Data Types & Programming with Databases. HUYNH Vinh Nam, ICTLab, USTH. Hanoi, 2026-2027. Lecture 05.', explain: 'Title slide. Today: data that is not flat rows (JSON, XML, shapes) and how programs talk to databases (JDBC, injection, transactions, ORM).' },
    { slides: [2, 3, 4], title: 'Syllabus, labwork and table of contents', says: 'Course syllabus, labwork (Lab 4: JSON and Application Programming: JSON columns and JSON files, prepared statements, transactions, SQL injection demonstrated and fixed). Table of contents: 1 Semi-structured Data and JSON; 2 XML, Object and Spatial Types; 3 Databases in Application Code; 4 Transactions in Code and ORM.', visual: 'The syllabus and lab tables; lecture 5 and lab 4 are the relevant rows. The TOC lists four parts.', explain: 'Housekeeping. Four parts: JSON, other complex types, application code, transactions and ORM.' },
    { slides: [5], title: 'Section: Semi-structured Data and JSON', says: 'Semi-structured Data and JSON', explain: 'Section divider for part 1.' },
    { slides: [6], title: 'When atomicity is overkill', says: 'Complex data whose schema changes often: 1NF, one atomic value per cell, can be overkill. Normalised: 3 tables (user_profile, interest, user_interest). Nested: 1 table (user_profile with interests JSON). Query across users by interest? Normalise. Read back whole with the profile? Nest.', visual: 'Two code panels side by side. Left: three CREATE TABLEs with a composite primary key on user_interest. Right: a single CREATE TABLE with an interests JSON column and a comment showing ["graphics","databases"].', explain: 'The same information in two designs. The 3-table design lets you ask "which users like graphics?" efficiently; the JSON design gives you the whole profile in one read with no joins.' },
    { slides: [7], title: 'Semi-structured data', says: 'Diagram: back end (SQL database), web service (REST endpoint), JSON or XML, front end (browser / mobile). The data describes itself: self-describing, irregular, nested. Made for data exchange between applications, back end to front end. Two notations: JSON (today), XML (earlier, still common).', visual: 'Three boxes in a row: back end (SQL database) to web service REST endpoint (labelled "JSON or XML") to front end (browser / mobile). Below, two bullet columns.', explain: 'JSON/XML are the envelopes in which data travels between the server and the app.' },
    { slides: [8], title: 'JSON in one example', says: 'John Smith object with firstName, lastName, age, address (nested object), phoneNumber (array of two objects). One object, five key-value pairs. Objects in { }, arrays in [ ]. Keys are strings, always double-quoted. Values: string, number, object, array, true, false, null. No object identifiers: nesting is the only relationship.', visual: 'A JSON listing on the left and a bullet list on the right.', explain: 'Count the top-level pairs: firstName, lastName, age, address, phoneNumber = 5. The address is a nested object, phoneNumber an array of objects.', tip: 'Single quotes are NOT valid JSON keys/strings.' },
    { slides: [9], title: 'The JSON grammar is small', says: 'Railway diagrams for object and array. Value: string, number, object, array, true, false, null. Upper bypass: the empty object {} and array []. Lower loop through the comma: repetition.', visual: 'Two syntax (railroad) diagrams: object = { then string : value, with a loop back via comma, then }; array = [ then value with comma loop, then ]. A bypass line skips the content for empty containers.', explain: 'Follow the lines like a train: you may skip the middle (empty) or go around the loop once more for each extra item separated by a comma.' },
    { slides: [10], title: 'JSON vs XML', says: 'Table: verbosity, parsing, fit to OO code, extensibility, typical use. In one line: JSON less syntax, less semantics; preferred for simple data exchange.', visual: 'A comparison table with JSON and XML columns.', explain: 'JSON wins on simplicity and mapping to code (object = map, array = list); XML wins on extensibility (namespaces, mixed content) and regulated document formats.' },
    { slides: [11], title: 'A JSON column in MySQL', says: 'CREATE TABLE customer_profile (customer_id INT PRIMARY KEY, prefs JSON NOT NULL); INSERT of customer 103 with a channel, langs array and limit object; SELECT prefs -> $.channel (quoted), prefs ->> $.channel (unquoted), JSON_LENGTH(prefs, $.langs). JSON type: checked on write, stored parsed. -> a JSON value, quotes kept. ->> plain text, for WHERE, LIKE, CONCAT.', explain: 'The first select column shows "email" with quotes, the second email without. n_langs is 2. Always use ->> when you compare to ordinary strings.', tip: 'Exam trap: -> LIKE \'e%\' fails because of the leading quote.' },
    { slides: [12], title: 'JSON_TABLE: from a document to rows', says: 'SELECT p.customer_id, l.lang FROM customer_profile p, JSON_TABLE(p.prefs, $.langs[*] COLUMNS (lang VARCHAR(5) PATH $)) AS l WHERE l.lang = fr. Path syntax: $ root; $.a.b; $.a[0]; $.a[*]. Building JSON in SQL: JSON_OBJECT, JSON_ARRAY, JSON_ARRAYAGG.', visual: 'A query on the left; a path-syntax table and a list of builder functions on the right.', explain: 'JSON_TABLE unnests the langs array: one output row per language per customer, which you then filter. SQLite spells it json_each.' },
    { slides: [13], title: 'Practical Work 18: A JSON column and JSON_TABLE', says: 'Create customer_profile, add customers 103, 112, 114 each with channel and langs, list channel with ->>, compare -> and ->> with LIKE e%, JSON_TABLE to list customerName of every French speaker. 15 mins.', explain: 'The solution is on slide 41. The code lab here repeats it with SQLite JSON functions.' },
    { slides: [14], title: 'Section: XML, Object and Spatial Types', says: 'XML, Object and Spatial Types', explain: 'Section divider for part 2.' },
    { slides: [15], title: 'XML by example', says: 'bookstore.xml with two books. Notes: author, category repeat (a repeating group, not 1NF); language, edition on some books only: irregular; ISBN is an attribute, the rest are elements. Attributes: metadata; elements: the data.', visual: 'An XML listing: a bookstore root with a first book (Java For Dummies, one author, category Programming, year 2009, edition 7, price 19.99) and a second (The Complete Guide to Fishing, three authors, two categories, language French, year 2000, price 49.99). Notes on the right.', explain: 'The second book has repeated authors and an extra language element: exactly why this does not fit one flat table row.' },
    { slides: [16], title: 'Well-formed XML is a tree', says: 'Root element bookstore; child elements book with attribute ISBN; elements title, author, category, year, edition, price with text. Well-formed: one root, every tag closed, elements nest and never overlap, attribute values quoted. Well-formed implies a tree that any XML processor can read.', visual: 'A tree diagram: Root <bookstore> at top; below, an Element <book> with an Attribute ISBN node; under it six leaf elements (title, author, category, year, edition, price) each with a Text leaf such as "2009", "7", "19.99".', explain: 'Elements are branches, attributes and text are leaves. Overlapping tags like <a><b></a></b> break the tree and are therefore not well-formed.' },
    { slides: [17], title: 'Is this XML?', says: 'A purchase order document with <purchase order>, identifier, purchaser, supplier, itemlist, item, <total cost>. Not even well-formed: <purchase order>, <total cost>: a name cannot contain a space. Fix: purchaseOrder, purchase_order or purchase-order. <quantity> 2 </quantity> is the text " 2 ", not 2.', visual: 'A long XML listing on the left with the problem tags; red notes on the right.', explain: 'Spot: tag names with spaces. Also note that whitespace inside an element is part of its text content.' },
    { slides: [18], title: 'Querying XML with XPath', says: 'Table: /bookstore/book; //title; //book/@ISBN; //book[price > 20]; //book[1]/title (counts from 1); //book[count(author) > 1]. MySQL: SELECT ExtractValue(@doc, //book[price > 20]/title); ExtractValue(@doc, //book/@ISBN).', explain: '/ steps down one level, // searches at any depth, @ picks attributes, [..] filters. For our two books //book[price > 20]/title returns only "The Complete Guide to Fishing" (49.99).', tip: 'XPath counts positions from 1, not 0.' },
    { slides: [19], title: 'Practical Work 19: XPath in MySQL', says: 'Copy a two-book bookstore into SET @doc. ExtractValue: title of the first book; title of the book with ISBN 0123456010; number of authors of the second book with count(); try ExtractValue on a purchase order, SHOW WARNINGS; fix the name. 15 mins.', explain: 'Solution on slide 42. Our Python lab does the same with ElementTree.' },
    { slides: [20], title: 'Objects and relations: the mismatch', says: 'Object graph (Order with id, date, status; Customer; List<Line> product, qty) vs relations (orders, customers, orderdetails with foreign keys). Applications are written in OO languages. Type systems do not match: inheritance, identity, collections. Switching between imperative code and SQL is troublesome.', visual: 'Left: an object graph with an Order box linked to a Customer box and a List<Line> box. Right: three tables orders, customers, orderdetails joined by FK arrows. A "mismatch" arrow sits in the middle.', explain: 'One Order object holds a list inside it; in the database the lines are a separate table pointing back with a foreign key. Translating costs effort and code.' },
    { slides: [21], title: 'Three ways to integrate objects and databases', says: '1 Extend the database: object-relational DBMS (SQL:1999 structured types, arrays, inheritance; PostgreSQL, Oracle, DB2). 2 Replace the database: object-oriented DBMS (ObjectStore, db4o, Versant). 3 Translate in the middle: ORM (Hibernate, EF Core, SQLAlchemy). Option 1 example in PostgreSQL: CREATE TYPE address, supplier table with ship address and tags text[], query with (ship).city and ANY(tags).', visual: 'Three boxes in a row (1, 2, 3) with descriptions, and below a PostgreSQL code listing.', explain: 'Most real projects pick option 3. The PostgreSQL snippet shows a nested record type and an array column inside a table.' },
    { slides: [22], title: 'Spatial databases', says: 'Geographic data (road maps, land use, elevation, boundaries, points of interest, GPS traces). Geometric data (building plans, aircraft designs, IC layouts, CAD, 3D meshes). Shapes in 2D or 3D Euclidean space. A spatial database adds: types that hold a shape; predicates (contains, intersects, within distance); an index over two or more dimensions.', explain: 'Plain tables cannot answer "what is inside this area" efficiently. Spatial types, predicates and multi-dimensional indexes (R-trees) fix that.' },
    { slides: [23], title: 'Representation of geometric constructs', says: 'Line segment {(x1,y1),(x2,y2)}; triangle {3 points}; polygon {5 points}; polygon split into triangles with a shared ID1. Last row: triangles sharing an object ID give uniform tuples. Modern engines keep the polygon whole, plus a bounding box.', visual: 'A two-column table (object, representation) with small drawings: a segment with endpoints 1 and 2; a triangle with corners 1,2,3; a pentagon with corners 1-5; the same pentagon cut by diagonals from corner 1 into three triangles.', explain: 'A polygon has a variable number of corners, which does not fit a fixed-width row. Cutting it into triangles tagged with the same ID gives fixed-width tuples. Modern systems store the whole polygon and a bounding rectangle for quick filtering.' },
    { slides: [24], title: 'Spatial queries', says: 'Region (ST_Contains, ST_Overlaps), nearness, nearest neighbour, spatial graph (shortest path). PostGIS examples: ST_Contains(d.boundary, c.location); ST_DWithin(location, ST_GeogFromText(POINT(105.78 21.04)), 5000); ORDER BY ST_Distance(...) LIMIT 5.', explain: 'Three query styles: inside a region, within a distance (5000 metres), and the k closest. Nearest neighbour = ORDER BY distance LIMIT k.' },
    { slides: [25], title: 'Section: Databases in Application Code', says: 'Databases in Application Code', explain: 'Section divider for part 3.' },
    { slides: [26], title: 'Application architecture', says: 'Presentation (MVC): model = business logic, view = display, controller = events and actions. Business logic: an object view of data and actions; hides the schema. Data access: maps the object model onto the relational database.', visual: 'A web browser connects through the Internet (arrow 1 and back arrow 8) to a Controller inside a box "Web / Application Server". The controller (2, 5) talks to the Model; the Model (3, 4) reaches the Data Access Layer, which connects to the DB cylinder. The controller (6, 7) also drives the View, which returns the page.', explain: 'Follow the numbers: request in (1), controller asks model (2), model reads via data access layer (3, 4), result back (5), the view renders (6, 7), response to browser (8). SQL stays inside the data access layer.' },
    { slides: [27], title: 'Web services', says: 'REST vs Big Web Services (SOAP): idea, payload, contract, strength, weakness.', visual: 'A comparison table with two columns REST and SOAP.', explain: 'REST: simple HTTP and JSON. SOAP: XML, formal WSDL/XSD contracts, heavy.' },
    { slides: [28], title: 'JDBC: a query from Java', says: 'try-with-resources: getConnection (1 connect); prepareStatement with ? placeholders (2 prepare); setString(1,..), setBigDecimal(2,..) (3 bind, 1-based!); executeQuery (4 execute); while rs.next() (5 iterate); resources closed in reverse order (6). executeQuery(): a ResultSet; executeUpdate(): a row count.', visual: 'A numbered Java listing 1-6 with comments naming each step.', explain: 'Six steps: connect, prepare, bind, execute, iterate, close. Parameters are numbered from 1.', tip: 'Binding index starts at 1 in JDBC, not 0.' },
    { slides: [29], title: 'PreparedStatement in JDBC', says: 'Insert one book: books(id, author, title, price, qty) with 5 ? placeholders; setInt, setString, setBigDecimal; executeUpdate returns rowsAffected. Pre-compiled: parsed once, executed many times. Values never become SQL: prevents SQL injection.', explain: 'Prepared once, run many times with different values: faster and safe.' },
    { slides: [30], title: 'SQL injection', says: 'Built by concatenation: "select * from instructor where name = \'" + name + "\'". User types X\' or \'Y\'=\'Y: every row. Or X\'; update instructor set salary = salary + 10000; --. Fix: PreparedStatement with ? and setString. Correction: a prepared statement does not escape the input; values travel apart from the SQL text.', explain: 'The attacker closes the quote early and adds SQL. With ? the whole input stays a value.', tip: 'Exam: always answer "use parameters (prepared statements), never string concatenation".' },
    { slides: [31], title: 'Practical Work 20: Spot and fix an SQL injection', says: 'Java builds SELECT customerName, creditLimit FROM customers WHERE customerName = \' + name + \'. Write the SQL for Atelier graphique; do the same for X\' OR \'Y\'=\'Y: how many rows? Rewrite with PreparedStatement; check in MySQL with PREPARE ... ? and EXECUTE ... USING @n. 15 mins.', explain: 'Solution on slide 43. Our Python lab runs the unsafe and safe versions with sqlite3.' },
    { slides: [32], title: 'Section: Transactions in Code and ORM', says: 'Transactions in Code and ORM', explain: 'Section divider for part 4.' },
    { slides: [33], title: 'A JDBC transaction, as in the original slides', says: 'setAutoCommit(false); two executeUpdate inserts into books (the second repeats key 5501); conn.commit(); catch SQLException prints "Rolling back changes" and conn.rollback(); finally closes stmt and conn. Correction: right idea, but rollback() and close() throw SQLException too: it does not compile.', explain: 'The pattern is right: switch autocommit off, commit once at the end, roll back on exception. The red box warns that this particular listing has compile errors.' },
    { slides: [34], title: 'Handling errors with exceptions', says: 'insertBooks(List<Book>) throws SQLException: try-with-resources connection; setAutoCommit(false); inner try-with-resources PreparedStatement; loop of setX and executeUpdate; commit; catch: try rollback, catch addSuppressed; throw ex. try-with-resources replaces finally; rollback in catch; rethrow: the caller decides.', explain: 'Recover and leave the database consistent: roll back, free resources, report. Rethrowing means a failure is never hidden. addSuppressed keeps a secondary rollback failure attached to the first error.' },
    { slides: [35], title: 'Object-relational mapping (ORM)', says: 'Code works on an object model; data stays in a relational database. The designer gives a mapping: class Student to relation student, attribute to column. One object may span several tuples in several relations. Queries return the objects that satisfy a predicate. What it buys, what it costs.', explain: 'You write objects; the ORM writes the SQL. Convenient, but one more layer to debug.' },
    { slides: [36], title: 'The mapping, concretely', says: '@Entity(name="STUDENT") class Student with @Id @Column(name="ID") studentId, FNAME, LNAME, CONTACT_NO; ORM implementation e.g. Hibernate; table student(ID INT(11), FNAME VARCHAR(45), LNAME VARCHAR(45), CONTACT_NO VARCHAR(45), PRIMARY KEY (ID)). Declarative, not procedural.', visual: 'Left: the annotated Java class. Right: a table box student with four columns. A large arrow labelled "ORM implementation, e.g. Hibernate" connects them.', explain: 'Each annotation links a field to a column. Nothing says how to run SQL: the ORM derives it.' },
    { slides: [37], title: 'Hibernate', says: 'Java ORM, open source, runs on many database systems. A query language with joins, translated into SQL. Relationships mapped to collections: a customer\'s orders. Customer entity with @OneToMany Set<Order>; JPQL "SELECT c FROM Customer c WHERE c.creditLimit > :limit" with setParameter.', explain: 'The query talks about classes and fields, and the :limit named parameter keeps it injection-safe. @OneToMany turns the foreign-key relationship into a Java collection.' },
    { slides: [38], title: 'Practical Work 21: A transaction that fails half-way', says: 'START TRANSACTION; insert product line Drones twice; after the error is the first Drones row still there? ROLLBACK and look again. On paper: rewrite the JDBC transaction with try-with-resources, PreparedStatement, rollback in catch and rethrow. 20 mins.', explain: 'Key point: the failed statement does not undo the earlier one. The first Drones row is still there inside the open transaction until you ROLLBACK. Solution on slide 44.' },
    { slides: [39], title: 'What to take away', says: '1 Semi-structured data describes itself. 2 Normalise what you query, nest what you read back whole. 3 JSON: JSON column, ->>, JSON_TABLE. 4 XML: well-formed = tree; XPath. 5 Objects and shapes need richer types. 6 SQL in a data access layer; user input only as parameters. 7 Own the transaction: commit once, roll back on error, rethrow.', explain: 'The seven messages of the lecture.' },
    { slides: [40], title: 'Thank you', says: 'Thank you for listening!', explain: 'Closing slide.' },
    { slides: [41], title: 'Solution to Practical Work 18', says: 'CREATE TABLE customer_profile; INSERT 103, 112, 114 with channels and langs; SELECT prefs ->> channel; -> LIKE e% gives 0 (quotes), ->> LIKE e% gives 1 for email; JOIN customers with JSON_TABLE where lang = fr.', explain: 'The comments show the key finding: the LIKE on -> is 0 because of the quote characters; on ->> it is 1 for email. The last query joins the profile to customers to print names.' },
    { slides: [42], title: 'Solution to Practical Work 19', says: 'SET @doc to a two-book XML; ExtractValue //book[1]/title; //book[@ISBN="0123456010"]/title; count(//book[2]/author); then a malformed <purchase order> with SHOW WARNINGS; fix to purchaseOrder.', explain: 'Answers: Java For Dummies; The Complete Guide to Fishing; 3. The bad document yields a warning and an empty result; the fixed one returns P-101.' },
    { slides: [43], title: 'Solution to Practical Work 20', says: 'name = Atelier graphique: WHERE customerName = \'Atelier graphique\'. name = X\' OR \'Y\'=\'Y: always true, all 122 customers. PREPARE q FROM ... ?; SET @n = X\'\' OR \'\'Y\'\'=\'\'Y; EXECUTE q USING @n gives 0 rows. Java: PreparedStatement with ? and ps.setString(1, name).', explain: 'The injected input returns every customer when concatenated, and none when bound as a parameter.' },
    { slides: [44], title: 'Solution to Practical Work 21', says: 'START TRANSACTION; INSERT Drones; INSERT Drones again (error 1062); SELECT shows Drones still there; ROLLBACK; SELECT: gone. Java solution with try-with-resources, setAutoCommit(false), PreparedStatement, two executes with same id 5501, commit, catch with rollback and addSuppressed, throw ex.', explain: 'In MySQL a failing statement only fails that statement; the transaction stays open with the first insert pending, so you must roll back explicitly. The Java version shows the full pattern from slide 34.' }
  ],

  flashcards: [
    { front: 'When nest (JSON) vs normalise?', back: 'Normalise what you query across rows; nest what you always read back whole with its parent.' },
    { front: 'Semi-structured data', back: 'Self-describing, irregular, nested data made for exchange (JSON, XML).' },
    { front: 'JSON value types', back: 'string, number, object, array, true, false, null. Keys are double-quoted strings.' },
    { front: '-> vs ->> in MySQL JSON', back: '-> returns JSON (quotes kept); ->> returns plain text, for WHERE/LIKE/CONCAT.' },
    { front: 'JSON path $.langs[*]', back: 'All elements of the array member langs of the document root.' },
    { front: 'JSON_TABLE', back: 'Turns a JSON array into rows (SQLite: json_each).' },
    { front: 'Well-formed XML', back: 'One root, every tag closed, proper nesting, quoted attribute values: a tree.' },
    { front: 'XPath //book[price > 20]/title', back: 'Titles of every book (at any depth) whose price exceeds 20.' },
    { front: 'Attribute vs element', back: 'Attributes carry metadata (ids, units); elements carry the data.' },
    { front: 'Impedance mismatch', back: 'Objects (graphs, inheritance, collections) do not match relations (flat tuples, keys).' },
    { front: 'Three ways to bridge objects and relations', back: 'Extend the DB (object-relational), replace it (OODBMS), translate in the middle (ORM).' },
    { front: 'What a spatial DB adds', back: 'Shape types, spatial predicates (contains, intersects, within distance), multi-dimensional index.' },
    { front: 'REST vs SOAP', back: 'REST: HTTP + JSON, simple. SOAP: XML, WSDL contracts, heavy.' },
    { front: 'JDBC steps', back: 'Connect, prepare, bind (1-based), execute, iterate ResultSet, close (try-with-resources).' },
    { front: 'executeQuery vs executeUpdate', back: 'executeQuery returns a ResultSet; executeUpdate returns a row count.' },
    { front: 'SQL injection fix', back: 'Pass input as a parameter (PreparedStatement ?). Values travel apart from the SQL text.' },
    { front: 'Transaction in code: recipe', back: 'Autocommit off, commit once at the end, rollback in catch, rethrow.' },
    { front: 'ORM', back: 'Maps classes to tables and generates SQL (Hibernate, EF Core, SQLAlchemy). Buys less code, costs an extra layer.' }
  ],

  mcq: [
    { q: 'You mainly ask "which users like graphics?" across all users. Best design?', options: ['One JSON column per user', 'Normalised user_interest table', 'A TEXT column with comma-separated values', 'XML column'], answer: 1, why: 'Queries across rows over a multi-valued attribute: normalise.' },
    { q: 'Which is valid JSON?', options: ['{name: "Ann"}', "{'name': 'Ann'}", '{"name": "Ann"}', '{"name": "Ann",}'], answer: 2, why: 'Keys and strings must be double-quoted and no trailing comma is allowed.' },
    { q: 'In MySQL, prefs -> \'$.channel\' returns:', options: ['The text email', 'The JSON value "email" with quotes', 'NULL', 'The whole document'], answer: 1, why: '-> keeps JSON quotes; ->> unquotes.' },
    { q: 'What does prefs -> \'$.channel\' LIKE \'e%\' give when the channel is email?', options: ['True', 'False, because the text starts with a double quote', 'An error', 'NULL'], answer: 1, why: 'The JSON text is "email" including the leading quote, so it does not start with e.' },
    { q: 'JSON path $.a[0] means:', options: ['all elements of a', 'the first element of array a', 'the last element of a', 'the key named 0'], answer: 1, why: 'JSON arrays are 0-based in paths ($.a[*] is all).' },
    { q: 'Which makes this XML NOT well-formed? <a><b>text</a></b>', options: ['Missing root', 'Overlapping elements', 'Attributes', 'Text content'], answer: 1, why: 'Elements must nest properly: b must close before a.' },
    { q: 'XPath //book[1]/title selects:', options: ['title of the 0th book', 'title of the first book', 'all titles', 'the first title of every book'], answer: 1, why: 'XPath positions start at 1; //book[1] is the first book.' },
    { q: 'Which XML element name is legal?', options: ['<total cost>', '<purchase-order>', '<1stItem>', '<a b="1" c>'], answer: 1, why: 'Names cannot contain spaces or start with a digit; hyphens are fine inside.' },
    { q: 'Option 3 for objects and relations (translate in the middle) is called:', options: ['OODBMS', 'ORM', 'ETL', 'REST'], answer: 1, why: 'Object-relational mapping: Hibernate, EF Core, SQLAlchemy.' },
    { q: 'In JDBC, ps.setString(1, name) binds the:', options: ['second ?', 'first ?', 'column named 1', 'whole statement'], answer: 1, why: 'JDBC parameter indexes start at 1.' },
    { q: 'User types X\' OR \'Y\'=\'Y into a concatenated query WHERE name = \'...\'. What happens?', options: ['0 rows', 'Syntax error always', 'All rows are returned', 'Only the row named X'], answer: 2, why: 'The condition becomes name=\'X\' OR \'Y\'=\'Y\', always true.' },
    { q: 'Why does a PreparedStatement stop SQL injection?', options: ['It escapes quotes with a regex', 'Values are sent apart from the SQL text and never parsed as syntax', 'It encrypts the input', 'It limits the string length'], answer: 1, why: 'The slide corrects the myth that it escapes input.' },
    { q: 'What is wrong with: catch (SQLException e) { e.printStackTrace(); } after a failed insert in a manual transaction?', options: ['Nothing', 'No rollback, and the error is swallowed', 'It commits twice', 'It closes the connection twice'], answer: 1, why: 'You must roll back and rethrow so that the caller knows.' },
    { q: 'A query SELECT c FROM Customer c WHERE c.creditLimit > :limit is:', options: ['Plain SQL on a table', 'A Hibernate query over classes with a named parameter', 'XPath', 'JSON path'], answer: 1, why: 'It is over the Customer class and uses a named parameter.' },
    { q: 'Spatial: "the 5 closest offices to a point" is a:', options: ['Region query', 'Nearest-neighbour query (ORDER BY distance LIMIT 5)', 'Spatial join only', 'Nearness query with a radius'], answer: 1, why: 'k nearest = ORDER BY ST_Distance ... LIMIT k.' }
  ],

  quiz: [
    { type: 'tf', q: 'JSON keys may be written with single quotes.', answer: false, why: 'Keys are double-quoted strings.' },
    { type: 'tf', q: 'XML attribute values must be quoted.', answer: true, why: 'It is part of well-formedness.' },
    { type: 'tf', q: 'A prepared statement works by escaping dangerous characters in the input.', answer: false, why: 'Values travel apart from the SQL text; nothing is escaped into the statement.' },
    { type: 'tf', q: 'Because JSON has no object identifiers, nesting is the only relationship.', answer: true, why: 'There are no foreign keys in JSON itself.' },
    { type: 'tf', q: 'Modern spatial engines store a polygon whole plus a bounding box.', answer: true, why: 'The bounding box gives a cheap first filter.' },
    { type: 'fill', q: 'The ___ operator in MySQL returns a JSON path value as plain unquoted text.', answers: ['->>', '->> ', 'double arrow'], why: '->> unquotes.' },
    { type: 'fill', q: 'XML that follows the syntax rules (one root, closed tags) is called ___ XML.', answers: ['well-formed', 'well formed', 'wellformed'], why: 'Well-formed means it parses as a tree.' },
    { type: 'fill', q: 'To stop SQL injection pass user input as a ___ instead of concatenating it.', answers: ['parameter', 'parameters', 'placeholder', 'bind variable'], why: 'Use ? placeholders.' },
    { type: 'fill', q: 'In JDBC a transaction needs setAutoCommit(___).', answers: ['false'], why: 'Autocommit off, then commit() manually.' },
    { type: 'match', q: 'Match the technology to its role', pairs: [['JDBC', 'Java API to run SQL'], ['XPath', 'selects nodes of an XML tree'], ['Hibernate', 'Java ORM'], ['REST', 'HTTP + JSON web service style']] },
    { type: 'match', q: 'Match the XPath to its meaning', pairs: [['//title', 'every title at any depth'], ['//book/@ISBN', 'ISBN attribute of every book'], ['//book[1]/title', 'title of the first book'], ['//book[price > 20]', 'books costing more than 20']] },
    { type: 'order', q: 'Order the steps of a JDBC query', items: ['Connect', 'Prepare the statement', 'Bind the parameters', 'Execute', 'Iterate the ResultSet', 'Close resources'] },
    { type: 'order', q: 'Order the transaction-in-code recipe', items: ['Turn autocommit off', 'Execute the statements', 'Commit once at the end', 'On exception: rollback', 'Rethrow the exception'] }
  ],

  code: [
    {
      id: 'json-channel', title: '-> versus ->>', level: 'easy', kind: 'fill',
      setup: PROFILE_SETUP,
      prompt: `<p>Practical Work 18 in SQLite. The table <code>customer_profile(customer_id, prefs)</code> already holds JSON documents like <code>{"channel":"email","langs":["fr","en"]}</code> (customers 100, 107, 114, 121, 163). List each customer's id and <code>channel</code> as <b>plain text</b>, ordered by id. In MySQL and SQLite <code>-&gt;</code> keeps the JSON quotes, <code>-&gt;&gt;</code> gives plain text.</p>`,
      starter: `SELECT customer_id, prefs -> '$.channel' AS channel   -- TODO: this keeps the quotes
FROM customer_profile
ORDER BY customer_id;`,
      solution: `SELECT customer_id, prefs ->> '$.channel' AS channel
FROM customer_profile
ORDER BY customer_id;`,
      tests: `assert rows == [(100,'email'),(107,'phone'),(114,'email'),(121,'sms'),(163,'email')], 'Expected unquoted channels, got %r' % (rows,)`,
      hints: ['The operator with two arrows returns plain text.', 'prefs ->> \'$.channel\'']
    },
    {
      id: 'json-like', title: 'The LIKE trap', level: 'medium', kind: 'debug',
      setup: PROFILE_SETUP,
      prompt: `<p>We want the <code>customerName</code> of every customer whose channel <b>starts with "e"</b>, joining <code>customer_profile</code> to <code>customers</code>. This query returns nothing. Why? Fix it.</p>`,
      starter: `SELECT c.customerName
FROM customer_profile p JOIN customers c ON c.customerNumber = p.customer_id
WHERE p.prefs -> '$.channel' LIKE 'e%'
ORDER BY c.customerName;`,
      solution: `SELECT c.customerName
FROM customer_profile p JOIN customers c ON c.customerNumber = p.customer_id
WHERE p.prefs ->> '$.channel' LIKE 'e%'
ORDER BY c.customerName;`,
      tests: `assert rows == [('Atelier graphique',), ('Australian Collectors',), ('Tokyo Collectables',)], 'Got %r' % (rows,)`,
      hints: ['With -> the text is "email" including a leading double quote.', 'Use ->> in the WHERE clause.']
    },
    {
      id: 'json-each', title: 'French speakers with json_each', level: 'medium', kind: 'implement',
      setup: PROFILE_SETUP,
      prompt: `<p>The lecture's JSON_TABLE query, with SQLite's table-valued function <code>json_each(doc, path)</code> (it returns one row per array element, the element is in column <code>value</code>). Return the <code>customerName</code> of <b>every French speaker</b> (<code>"fr"</code> in <code>$.langs</code>), ordered by name.</p>`,
      starter: `-- MySQL: JSON_TABLE(p.prefs, '$.langs[*]' COLUMNS (lang VARCHAR(5) PATH '$')) AS l
-- SQLite: json_each(p.prefs, '$.langs') AS l   (value is in l.value)
SELECT 'TODO' AS customerName;`,
      solution: `SELECT c.customerName
FROM customer_profile p
JOIN customers c ON c.customerNumber = p.customer_id,
     json_each(p.prefs, '$.langs') AS l
WHERE l.value = 'fr'
ORDER BY c.customerName;`,
      tests: `assert rows == [('Atelier graphique',), ('Australian Collectors',), ('La Rochelle Gifts',)], 'Got %r' % (rows,)
assert 'json_each' in code.lower(), 'Use json_each'`,
      hints: ['FROM customer_profile p, json_each(p.prefs, \'$.langs\') AS l', 'Filter with l.value = \'fr\' and join customers on customerNumber = customer_id.']
    },
    {
      id: 'json-lang-count', title: 'Customers per language', level: 'medium', kind: 'implement',
      setup: PROFILE_SETUP,
      prompt: `<p>Nested data can be turned into rows and aggregated. Count how many profiles list each language. Return two columns <code>lang</code> and <code>n</code>, ordered by <code>lang</code>. (Expected: en 4, fr 3, ja 1.)</p>`,
      starter: `SELECT 'TODO' AS lang, 0 AS n;`,
      solution: `SELECT l.value AS lang, COUNT(*) AS n
FROM customer_profile p, json_each(p.prefs, '$.langs') AS l
GROUP BY l.value
ORDER BY lang;`,
      tests: `assert cols == ['lang','n'], 'Name the columns lang and n'
assert rows == [('en',4),('fr',3),('ja',1)], 'Got %r' % (rows,)`,
      hints: ['json_each gives one row per language.', 'GROUP BY the element value and COUNT(*).']
    },
    {
      id: 'json-agg', title: 'Build JSON: JSON_ARRAYAGG', level: 'medium', kind: 'implement',
      prompt: `<p>The reverse direction: rows to JSON. For each <code>country</code> of <code>customers</code> return the country and a JSON array of its customer names in column <code>names</code> (MySQL <code>JSON_ARRAYAGG</code>, SQLite <code>json_group_array</code>).</p>`,
      starter: `SELECT country, 'TODO' AS names
FROM customers
GROUP BY country;`,
      solution: `SELECT country, json_group_array(customerName) AS names
FROM customers
GROUP BY country;`,
      tests: `import json
d = {c: json.loads(n) for c, n in rows}
assert cols == ['country','names'], 'Columns must be country, names'
assert sorted(d['France']) == ['Atelier graphique','Auto Canal Petit','La Rochelle Gifts'], 'France: %r' % (d.get('France'),)
assert d['Japan'] == ['Tokyo Collectables']
assert len(d) == 7, 'one row per country'`,
      hints: ['json_group_array(expr) is an aggregate function.', 'GROUP BY country is already there.']
    },
    {
      id: 'json-update', title: 'Add a language to a document', level: 'hard', kind: 'implement',
      setup: PROFILE_SETUP,
      prompt: `<p>Customer 107 now also speaks German. Append <code>"de"</code> to the end of the <code>langs</code> array of customer 107's document with an <code>UPDATE</code> (SQLite: <code>json_insert(doc, '$.langs[#]', 'de')</code>, where <code>[#]</code> means "after the last element"; MySQL: <code>JSON_ARRAY_APPEND</code>). Then select <code>json_array_length(prefs, '$.langs')</code> for 107 (should be 2).</p>`,
      starter: `-- TODO: UPDATE customer_profile ... WHERE customer_id = 107;

SELECT json_array_length(prefs, '$.langs') AS n_langs FROM customer_profile WHERE customer_id = 107;`,
      solution: `UPDATE customer_profile
SET prefs = json_insert(prefs, '$.langs[#]', 'de')
WHERE customer_id = 107;

SELECT json_array_length(prefs, '$.langs') AS n_langs FROM customer_profile WHERE customer_id = 107;`,
      tests: `import json
assert rows == [(2,)], 'n_langs should be 2, got %r' % (rows,)
doc = json.loads(db.execute('select prefs from customer_profile where customer_id=107').fetchone()[0])
assert doc['langs'] == ['en','de'], 'langs should be [en, de], got %r' % (doc['langs'],)
assert doc['channel'] == 'phone', 'other keys must be kept'
other = json.loads(db.execute('select prefs from customer_profile where customer_id=100').fetchone()[0])
assert other['langs'] == ['fr','en'], 'only customer 107 may change'`,
      hints: ['SET prefs = json_insert(prefs, path, value)', 'The path for "append to langs" is \'$.langs[#]\'.']
    },
    {
      id: 'inj-safe', title: 'Parameterised query', level: 'easy', kind: 'fill', lang: 'python',
      prompt: `<p>Practical Work 20 in Python's <code>sqlite3</code>. Complete <code>find_customer</code> so that the name is passed as a <b>parameter</b> (a <code>?</code> placeholder and a one-element tuple), never concatenated. It must return the list of <code>(customerName, creditLimit)</code> rows.</p>`,
      starter: `import sqlite3

def find_customer(conn, name):
    sql = "SELECT customerName, creditLimit FROM customers WHERE customerName = '___'"
    return conn.execute(sql).fetchall()`,
      solution: `import sqlite3

def find_customer(conn, name):
    sql = "SELECT customerName, creditLimit FROM customers WHERE customerName = ?"
    return conn.execute(sql, (name,)).fetchall()`,
      tests: `import sqlite3
conn = sqlite3.connect(':memory:')
conn.execute('create table customers(customerName text, creditLimit real)')
conn.executemany('insert into customers values (?,?)', [('Atelier graphique', 71800.0), ('Tokyo Collectables', 114200.0), ('Mini Gifts', 21000.0)])
assert find_customer(conn, 'Atelier graphique') == [('Atelier graphique', 71800.0)], 'normal lookup should return one row'
bad = "X' OR 'Y'='Y"
assert find_customer(conn, bad) == [], 'the injection string must return 0 rows with a parameter, got %r' % (find_customer(conn, bad),)`,
      hints: ['Replace the quoted blank by a bare ?', 'conn.execute(sql, (name,)) , remember the comma to make a tuple.']
    },
    {
      id: 'inj-predict', title: 'How many rows does the injection return?', level: 'medium', kind: 'predict', lang: 'python',
      prompt: `<p>Read the <b>unsafe</b> code. The attacker sends <code>X' OR 'Y'='Y</code>. Work out the SQL string that is built, then set <code>answer</code> to the number of rows returned. (Run the code to check yourself: the lecture got 122 on the full database; this copy has fewer customers.)</p>`,
      starter: `import sqlite3
conn = sqlite3.connect(':memory:')
conn.execute('create table customers(customerName text, creditLimit real)')
conn.executemany('insert into customers values (?,?)',
    [('Atelier graphique', 71800.0), ('Tokyo Collectables', 114200.0),
     ('Mini Gifts', 21000.0), ('Auto Canal Petit', 21000.0)])

def unsafe(name):
    sql = "SELECT customerName FROM customers WHERE customerName = '" + name + "'"
    return conn.execute(sql).fetchall()

print(unsafe("Atelier graphique"))
answer = 0   # TODO: how many rows for  X' OR 'Y'='Y ?`,
      solution: `import sqlite3
conn = sqlite3.connect(':memory:')
conn.execute('create table customers(customerName text, creditLimit real)')
conn.executemany('insert into customers values (?,?)',
    [('Atelier graphique', 71800.0), ('Tokyo Collectables', 114200.0),
     ('Mini Gifts', 21000.0), ('Auto Canal Petit', 21000.0)])

def unsafe(name):
    sql = "SELECT customerName FROM customers WHERE customerName = '" + name + "'"
    return conn.execute(sql).fetchall()

print(unsafe("Atelier graphique"))
answer = len(unsafe("X' OR 'Y'='Y"))`,
      tests: `assert answer == 4, 'The WHERE becomes name = X OR "Y"="Y" (always true), so every row matches. Expected 4, got %r' % (answer,)`,
      hints: ['The built SQL is: ... WHERE customerName = \'X\' OR \'Y\'=\'Y\'', '\'Y\'=\'Y\' is always true, so every customer matches.']
    },
    {
      id: 'inj-escape', title: 'Quote a literal correctly', level: 'medium', kind: 'implement', lang: 'python',
      prompt: `<p>When you really must build a SQL literal as text (like the <code>SET @n = 'X'' OR ''Y''=''Y'</code> line of the solution) a single quote is written <b>twice</b>. Implement <code>sql_quote(value)</code> returning the value wrapped in single quotes with every inner <code>'</code> doubled. Example: <code>sql_quote("X' OR 'Y'='Y")</code> gives <code>'X'' OR ''Y''=''Y'</code>. (Placeholders are still the better tool: this is why the lecture says values must never become syntax.)</p>`,
      starter: `def sql_quote(value):
    # TODO
    return value`,
      solution: `def sql_quote(value):
    return "'" + value.replace("'", "''") + "'"`,
      tests: `assert sql_quote("abc") == "'abc'", 'plain text just gets wrapped in quotes'
assert sql_quote("X' OR 'Y'='Y") == "'X'' OR ''Y''=''Y'", 'inner quotes must be doubled, got %r' % sql_quote("X' OR 'Y'='Y")
import sqlite3
c = sqlite3.connect(':memory:')
c.execute('create table t(n text)'); c.execute("insert into t values ('Ann'), ('Bob')")
q = 'select n from t where n = ' + sql_quote("X' OR 'Y'='Y")
assert c.execute(q).fetchall() == [], 'quoted injection string must match nothing'
assert c.execute('select n from t where n = ' + sql_quote("Ann")).fetchall() == [('Ann',)]`,
      hints: ['str.replace swaps every occurrence.', 'value.replace("\'", "\'\'")']
    },
    {
      id: 'tx-code', title: 'Transaction in code: rollback and rethrow', level: 'hard', kind: 'implement', lang: 'python',
      prompt: `<p>Python version of slide 34. Write <code>insert_books(conn, books)</code>: insert every <code>(id, author, title, price, qty)</code> tuple with a <b>prepared statement</b> (<code>?</code>), <code>commit</code> once at the end, and if any <code>sqlite3.Error</code> occurs <b>roll back</b> and <b>re-raise</b> it. After a failure no book of that call may remain.</p>`,
      starter: `import sqlite3

def insert_books(conn, books):
    for b in books:
        conn.execute("INSERT INTO books VALUES (?, ?, ?, ?, ?)", b)
    conn.commit()
    # TODO: roll back and re-raise if an insert fails`,
      solution: `import sqlite3

def insert_books(conn, books):
    try:
        for b in books:
            conn.execute("INSERT INTO books VALUES (?, ?, ?, ?, ?)", b)
        conn.commit()
    except sqlite3.Error:
        conn.rollback()
        raise`,
      tests: `import sqlite3
conn = sqlite3.connect(':memory:')
conn.execute('create table books(id integer primary key, author text, title text, price real, qty int)')
insert_books(conn, [(3001, 'Kumar', 'Mahjong 101', 88.88, 88)])
assert conn.execute('select count(*) from books').fetchone()[0] == 1, 'good batch should be stored'
bad = [(5501, 'Peter', 'Mahjong 101', 5.5, 5), (5501, 'Peter', 'More Mahjong', 6.6, 6)]
try:
    insert_books(conn, bad)
    raised = False
except sqlite3.IntegrityError:
    raised = True
assert raised, 'the duplicate key error must be re-raised, not swallowed'
n = conn.execute('select count(*) from books').fetchone()[0]
assert n == 1, 'after the failure the first 5501 row must be rolled back; %d rows found' % n
assert not conn.in_transaction, 'no transaction should stay open'`,
      hints: ['Wrap the loop and the commit in try/except sqlite3.Error.', 'In the except block call conn.rollback() and then a bare raise.']
    },
    {
      id: 'xml-xpath', title: 'XPath with ElementTree', level: 'medium', kind: 'implement', lang: 'python',
      prompt: `<p>Practical Work 19 in Python. With <code>xml.etree.ElementTree</code> (limited XPath, no numeric comparison): write <code>titles_over(xml_text, limit)</code> returning the titles of books whose <code>price</code> exceeds <code>limit</code> (like <code>//book[price &gt; 20]/title</code>) and <code>author_count(xml_text, isbn)</code> returning the number of authors of the book with that ISBN attribute (like <code>count(//book[@ISBN=...]/author)</code>).</p>`,
      starter: `import xml.etree.ElementTree as ET

def titles_over(xml_text, limit):
    root = ET.fromstring(xml_text)
    # TODO
    return []

def author_count(xml_text, isbn):
    root = ET.fromstring(xml_text)
    # TODO
    return 0`,
      solution: `import xml.etree.ElementTree as ET

def titles_over(xml_text, limit):
    root = ET.fromstring(xml_text)
    return [b.findtext('title') for b in root.findall('.//book')
            if float(b.findtext('price')) > limit]

def author_count(xml_text, isbn):
    root = ET.fromstring(xml_text)
    for b in root.findall('.//book'):
        if b.get('ISBN') == isbn:
            return len(b.findall('author'))
    return 0`,
      tests: `doc = '''<bookstore>
  <book ISBN="0123456001"><title>Java For Dummies</title>
    <author>Tan Ah Teck</author><price>19.99</price></book>
  <book ISBN="0123456010"><title>The Complete Guide to Fishing</title>
    <author>Bill Jones</author><author>James Cook</author>
    <author>Mary Turing</author><price>49.99</price></book>
</bookstore>'''
assert titles_over(doc, 20) == ['The Complete Guide to Fishing'], 'only the 49.99 book exceeds 20, got %r' % (titles_over(doc, 20),)
assert titles_over(doc, 10) == ['Java For Dummies', 'The Complete Guide to Fishing']
assert titles_over(doc, 100) == []
assert author_count(doc, '0123456010') == 3, 'the fishing book has 3 authors'
assert author_count(doc, '0123456001') == 1
assert author_count(doc, 'nope') == 0`,
      hints: ['root.findall(".//book") gives every book element; b.findtext("price") gives its text.', 'Convert price with float(...) before comparing. Attributes: b.get("ISBN").']
    },
    {
      id: 'spatial-nearest', title: 'Nearest neighbours', level: 'easy', kind: 'implement', lang: 'python',
      prompt: `<p>The spatial query <code>ORDER BY ST_Distance(...) LIMIT k</code> in plain Python. <code>points</code> is a dict <code>name -&gt; (x, y)</code>. Return the names of the <code>k</code> points nearest to <code>q = (x, y)</code> (Euclidean distance), closest first.</p>`,
      starter: `def nearest(points, q, k):
    # TODO: sort by distance to q, keep the first k names
    return []`,
      solution: `def nearest(points, q, k):
    def dist(name):
        x, y = points[name]
        return ((x - q[0]) ** 2 + (y - q[1]) ** 2) ** 0.5
    return sorted(points, key=dist)[:k]`,
      tests: `pts = {'Paris': (0, 0), 'Tokyo': (10, 10), 'Boston': (3, 4), 'SF': (6, 8)}
assert nearest(pts, (0, 0), 2) == ['Paris', 'Boston'], 'got %r' % (nearest(pts, (0, 0), 2),)
assert nearest(pts, (10, 9), 1) == ['Tokyo']
assert nearest(pts, (0, 0), 4) == ['Paris', 'Boston', 'SF', 'Tokyo']`,
      hints: ['Distance is sqrt((x-qx)^2 + (y-qy)^2).', 'sorted(points, key=...) then slice [:k].']
    }
  ]
});

})();
