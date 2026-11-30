# Paper-exam practice spec (ADB)
The ADB final is a **handwritten paper exam** (write SQL / procedures / triggers / Mongo queries / calculations by hand, no computer). The "✍️ Paper" tab gives practice in that format: the learner reads the question, writes the answer on real paper (or in a box), reveals the model answer, then ticks marking-scheme points and gets a score.

File: `subjects/adb/paper/<lessonId>.js`:
```js
window.PAPER = window.PAPER || [];
window.PAPER.push({ lesson: 'sql-queries', items: [ ...items... ] });
```
Template literals are fine; NEVER put a backtick or `${` inside content. Everything in **English** (short, exam-style wording, like a real university exam). Tone: neutral and clear, no emoji spam.

## Item
```js
{ id:'q1-join', title:'Customers and their sales rep', type:'write', marks:4, level:'easy', minutes:5,
  lang:'sql',            // syntax label shown above the answer: sql | mysql | mongo | python | text
  prompt:`HTML. Give the full context a student needs on paper: restate the relevant tables/columns (e.g. <code>customers(customerNumber, customerName, salesRepEmployeeNumber)</code>) or a small sample table. Say exactly what to write.`,
  answer:`the model answer exactly as a student would write it on paper (code, or a table/calculation in plain text). Must be correct.`,
  explain:`HTML: step-by-step reasoning, why each clause, alternative accepted answers, the common wrong answer.`,
  rubric:['1: joins customers to employees on salesRepEmployeeNumber','1: selects the two columns','1: ...'],   // marking scheme; points sum EXACTLY to marks; start each with "N:" (marks)
  pitfalls:['Typical mistake examiners deduct for'],   // optional, 1-3
  run:true, expectRows:12   // OPTIONAL: for SQL on classicmodels (SQLite) -> the learner gets a "Run on sample DB" button, answer must run with no error on SQLite; expectRows = number of rows returned by the LAST select. Omit for MySQL-only syntax (procedures, triggers MySQL-style, etc.)
}
```
`type` (use all that fit the lesson, >= 5 different): `write` (write query/code from scratch), `complete` (fill the blanks/finish partial code), `trace` (what does this query/code return / output? show the result table), `debug` (find and fix the error(s) – answer shows the fixed code + list of bugs), `explain` (read EXPLAIN output / a plan / a diagram and interpret), `design` (design schema / index / partition / document model / key and justify), `short` (define / compare / list / "why" – 2-5 sentence answer), `calc` (numeric: page reads, key_len, speedup, shuffle volume, probability of anomaly, etc. – show working), `convert` (translate SQL <-> MongoDB, SQL -> window function, subquery -> join, MapReduce -> SQL...).
Levels easy/medium/hard; marks 2–10 per item (exam-realistic: 2-3 short, 4-6 query, 8-10 big multi-part).
Need **>= 14 items per lesson**, mixing levels (~30% easy, 45% medium, 25% hard), covering EVERY topic and syntax form in the lecture (read /tmp/adb_txt/lect_NN.txt fully and the existing lesson `subjects/adb/lessons/*.js` for the lecturer's examples), including the lecturer's own example queries re-asked as exam questions and variants with a twist. Real exams reuse the lecturer's schemas (classicmodels: offices, employees, customers, productlines, products, orders, orderdetails, payments) — use them.
* Multi-part questions: put (a)(b)(c) inside `prompt` and `answer` and split marks in the rubric.
* SQL dialect: the exam is **MySQL** (lecture slides). Write answers in MySQL syntax; where MySQL syntax would not run on SQLite do NOT set `run:true`. Where an answer happens to be portable, set `run:true` and verify with the checker.
* For trace items, compute the real output from the seeded DB (tools/adb_seed.sql, run with tools/sqlrun.py) so your shown output is exact. Seed data is a small deterministic subset of classicmodels – if a question's story uses the full classicmodels, either say "assume the sample rows below" and include them, or use values from the seed.
* Validate: `cd /home/oanh/NLP/app && python3 tools/check_paper.py subjects/adb/paper/<file>.js` (must print OK).
