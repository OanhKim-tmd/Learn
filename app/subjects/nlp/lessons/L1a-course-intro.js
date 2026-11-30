window.LESSONS.push({
  id: 'course-intro',
  num: '1a',
  deck: '1a',
  slideCount: 12,
  title: 'Welcome to the NLP Course',
  emoji: '🎒',
  color: 'butter',
  minutes: 15,
  summary: 'Meet the course: what you will learn, how you are graded, which topics come next and how the minor project works.',
  objectives: [
    'After this lesson you can explain the goals of the course and the prerequisites you need.',
    'You can compute your final grade from attendance, the minor project and the final exam.',
    'You can list the 10 topics of the course in order.',
    'You can describe the rules and timeline of the minor project (group size, deadlines, report types).'
  ],

  sections: [
    {
      title: 'Who, what and why', emoji: '👋', slides: [1, 2, 3],
      body: `
<p>This first lecture is just a friendly map of the whole course. The course is called <b>Introduction to NLP</b> (Natural Language Processing), taught by <b>Phạm Quang Nhật Minh</b>, with a teaching assistant (TA), <b>Trịnh Quang Minh</b>, who helps with code and data demos.</p>
<div class="eli5"><b>🧸 ELI5:</b> Think of this course like a road trip. Today we only look at the map: where we start, where we stop on the way, and how you get a good score at the end.</div>
<p>The <span class="term">course objectives</span> are three things:</p>
<ol>
<li>Give you a <b>big picture</b> of the NLP field.</li>
<li>Help you understand the <b>essential knowledge and techniques</b> for building NLP models, such as POS tagging, text classification and language models.</li>
<li>Let you <b>implement</b> some NLP models yourself with Python and NLP / machine learning frameworks.</li>
</ol>
<div class="tip">💡 Notice the verbs: "big picture", "understand", "implement". You will both think and code in this course.</div>`
    },
    {
      title: 'Books and what you should already know', emoji: '📚', slides: [4, 5],
      body: `
<p>Study material comes from three places:</p>
<ul>
<li>The <b>lecture slides</b>.</li>
<li>The textbook <b>SLP3</b>: Jurafsky and Martin, <i>Speech and Language Processing</i> (3rd edition draft), free online at web.stanford.edu/~jurafsky/slp3.</li>
<li>Online blogs, tutorials, GitHub and Kaggle.</li>
</ul>
<p>The <span class="term">prerequisites</span> (things you should know before starting) are:</p>
<ul>
<li><b>Programming proficiency</b> (we use Python).</li>
<li><b>Simple linear algebra</b>: vectors and matrices.</li>
<li><b>Basic probability theory</b>. Do not panic: the next lesson (1c) reviews it from zero.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Prerequisites are like knowing how to ride a bike before joining a cycling trip. You do not need to be a champion, just comfortable.</div>`
    },
    {
      title: 'Grading', emoji: '🏆', slides: [6],
      body: `
<p>Your final score is a weighted mix of three parts:</p>
<table class="tbl"><tr><th>Part</th><th>Weight</th></tr>
<tr><td>Attendance</td><td>10%</td></tr>
<tr><td>Minor Project Report</td><td>40%</td></tr>
<tr><td>Final exam (paper-based, multiple-choice)</td><td>50%</td></tr></table>
<div class="formula">final = 0.10 &middot; attendance + 0.40 &middot; project + 0.50 &middot; exam</div>
<div class="example"><b>Example</b> attendance 100, project 80, exam 70 (each out of 100): 0.1&middot;100 + 0.4&middot;80 + 0.5&middot;70 = 10 + 32 + 35 = <b>77</b>.</div>
<div class="tip">💡 The exam is half of the grade and it is multiple-choice, so practising MCQs (like the ones in this app!) is a great idea.</div>`
    },
    {
      title: 'Logistics and class format', emoji: '🗓️', slides: [7, 9],
      body: `
<p><b>When and where to find things:</b></p>
<ul>
<li>Lecture time: <b>13:00 - 15:45 on Saturdays</b>.</li>
<li>Course information is on a Google Doc (short link on the slide).</li>
<li>Use <b>Google Classroom</b> for announcements and report submission (join with a personal Google account; the class code is on slide 7).</li>
</ul>
<p><b>Each class has three phases:</b></p>
<ol>
<li><b>Before class</b>: for some classes, do the recommended reading.</li>
<li><b>During class</b>: lecture and discussion, plus <i>code / data walks</i> where the TA or instructor demonstrates code, data or model predictions.</li>
<li><b>After class</b>: do a quiz about the class or the reading material.</li>
</ol>
<div class="eli5"><b>🧸 ELI5:</b> Read a little, listen and play, then check what stuck. The same rhythm works for this app: theory, flashcards, quiz, code.</div>`
    },
    {
      title: 'The 10 topics', emoji: '🗺️', slides: [8],
      body: `
<p>This is the roadmap of the whole course:</p>
<ol>
<li><b>N-gram Language Models</b> - predicting the next word by counting.</li>
<li><b>Linear Text Classification</b> - sorting texts into classes (e.g. spam / not spam).</li>
<li><b>Word Semantics</b> - how to represent word meaning as numbers.</li>
<li><b>Neural Networks</b> - the learning machines behind modern NLP.</li>
<li><b>Language and Sequence Modeling</b> - handling word sequences (RNNs etc.).</li>
<li><b>Attention and Transformers</b> - the architecture of today's models.</li>
<li><b>Pre-trained Language Models</b> - learn once on huge text, reuse everywhere.</li>
<li><b>Masked Language Models (BERT)</b> - learning by filling in blanks.</li>
<li><b>Fine-tuning Language Models</b> - adapting a model to your own task.</li>
<li><b>Applications of LLMs</b> - what large language models are used for.</li>
</ol>
<div class="tip">💡 Notice the story: counting words (1) &rarr; numbers for words (3) &rarr; neural nets (4-6) &rarr; pre-trained giants (7-10).</div>`
    },
    {
      title: 'The minor project', emoji: '🧪', slides: [10, 11],
      body: `
<p>The minor project is 40% of your grade. You have two kinds of choices:</p>
<ul>
<li><b>Build an NLP app</b>, e.g. text summarization, question answering, information extraction.</li>
<li><b>Write a survey or technical report</b>: review a research topic, recent NLP papers, or an NLP tool / framework.</li>
</ul>
<p><b>Rules:</b></p>
<ul>
<li>Work in <b>groups of 3 to 6 members</b>.</li>
<li>Groups that build an app must also submit a <b>short technical report</b>.</li>
<li>Topics must <b>not be duplicated</b> between groups (especially for survey projects).</li>
</ul>
<p>The slide shows a five-step pipeline: Group Forming &rarr; Topic Submission &rarr; Reviewed by the Lecturer &rarr; Report Submission &rarr; Report Evaluation.</p>
<div class="warn">⚠️ Groups of 2 or 7 people are not allowed. Check your headcount before submitting.</div>`
    },
    {
      title: 'Project timeline', emoji: '⏰', slides: [12],
      body: `
<table class="tbl"><tr><th>#</th><th>Task</th><th>Deadline</th></tr>
<tr><td>1</td><td>Groups submit their member list</td><td>December 27, 2025</td></tr>
<tr><td>2</td><td>Project proposal submission</td><td>January 3, 2026</td></tr>
<tr><td>3</td><td>Lecturers evaluate proposals; groups change if necessary</td><td>January 10, 2026</td></tr>
<tr><td>4</td><td>Project report submission</td><td>Lecture 9 (February 7, 2026)</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> First find your team, then say what you want to build, get feedback, and finally hand in the finished work.</div>
<div class="tip">💡 The order of the four steps is a classic exam-style question. Use the "order" quiz in this lesson to practise.</div>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide',
      says: 'Introduction to NLP Course. Phạm Quang Nhật Minh, minhpham0902@gmail.com, Dec 13, 2025.',
      explain: 'Just the title slide: the course name, the lecturer and the date of the first lecture.' },
    { slides: [2], title: 'Lecturers',
      says: 'Lecturer: Phạm Quang Nhật Minh. TA: Trịnh Quang Minh (with e-mail addresses).',
      explain: 'Two people run the course. The lecturer teaches; the TA (teaching assistant) supports, for example with code demos. E-mail them for questions.' },
    { slides: [3], title: 'Course objectives',
      says: 'Provide to students a big picture of NLP field. Students understand essential knowledge and techniques in building NLP models such as POS tagging, text classification, language models, etc. Students can implement some NLP models using Python and NLP/Machine Learning frameworks.',
      explain: 'Three goals: see the whole field, understand the core techniques, and be able to code them. POS tagging = labeling each word as noun, verb... A language model = a model that predicts text.' },
    { slides: [4], title: 'Syllabus',
      says: 'Lecture slides. Textbooks: (SLP3) Jurafsky and Martin, Speech and Language Processing (Vol. 3), Pearson. Online version at web.stanford.edu/~jurafsky/slp3. Online blogs, tutorials, github, kaggle.',
      explain: 'Your study material: the slides, the free online textbook SLP3, and online resources such as blogs, GitHub code and Kaggle notebooks.' },
    { slides: [5], title: 'Prerequisites',
      says: 'Programming proficiency. Simple linear algebra (vectors, matrices). Basic probability theory.',
      explain: 'You need to code, to know what a vector and a matrix are, and to know basic probability. The next lesson (1c) refreshes probability.' },
    { slides: [6], title: 'Grading policy',
      says: 'Attendance: 10%. Minor Project Report: 40%. Final exam (paper-based test): 50%, multiple-choice questions.',
      explain: 'Weights add up to 100%. Example: 100 attendance, 80 project, 70 exam gives 10 + 32 + 35 = 77.',
      tip: 'The final exam is the biggest part (50%) and is paper-based multiple choice.' },
    { slides: [7], title: 'Lecture logistics',
      says: 'Lecture time: 13:00 - 15:45 on Saturday. Course information on Google docs (tinyurl link). Use Google Classroom for announcements and report submission; class code and join with a personal Google account.',
      explain: 'Classes are on Saturday afternoon. Information lives in a Google Doc and announcements and report submission go through Google Classroom.' },
    { slides: [8], title: 'Topics covered in the course',
      says: '1. N-gram Language Models 2. Linear Text Classification 3. Word Semantics 4. Neural Networks 5. Language and Sequence Modeling 6. Attention and Transformers 7. Pre-trained Language Models 8. Masked Language Models (BERT) 9. Fine-tuning Language Models 10. Applications of LLMs.',
      explain: 'A numbered list of ten topics, going from simple counting models toward modern large language models. Each topic is roughly one lecture.' },
    { slides: [9], title: 'Class format',
      says: 'Before class: for some classes, do recommended reading. During class: lecture/discussion, and code/data walk by the TAs (or instructor). After class: do quiz about class or reading material.',
      explain: 'A three-phase rhythm: prepare, attend and discuss (with live code demos), then review with a quiz.' },
    { slides: [10], title: 'Types of minor projects',
      says: 'You can build NLP apps, such as text summarization, question answering, information extraction, etc. Or you can write a survey on a research topic, recent NLP papers, or a technical report about an NLP tool or framework.',
      explain: 'Two paths: practical (build an app) or reading-based (survey / technical report). Both are fine.' },
    { slides: [11], title: 'Requirements for minor projects',
      says: 'Do minor projects in groups. Each group has at least 3 and at most 6 members. Groups building NLP apps also submit a short technical report. Groups cannot do duplicated topics, especially technical surveys.',
      visual: 'At the bottom is a flow of five boxes in a row: Group Forming, Topic Submission, Reviewed by the Lecturer, Report Submission, Report Evaluation. It shows the order of the project life cycle.',
      explain: 'Team size is 3-6. Apps need a report too. Topics must be unique. The flow diagram shows what happens in order.' },
    { slides: [12], title: 'Timeline for minor projects',
      says: 'Table: 1 Groups submit member list - Dec 27, 2025. 2 Project proposal submission - Jan 3, 2026. 3 Lecturers evaluate proposals and groups change if necessary - Jan 10, 2026. 4 Project report submission - on Lecture 9 (Feb 7, 2026).',
      visual: 'A four-row table with columns number, task and deadline, listing the dates above.',
      explain: 'Four deadlines in order: members, proposal, evaluation and changes, final report. Put them in your calendar!' }
  ],

  flashcards: [
    { front: 'NLP stands for ...', back: 'Natural Language Processing: getting computers to handle human language.' },
    { front: 'Name the course textbook (short name)', back: 'SLP3: Jurafsky and Martin, Speech and Language Processing, 3rd edition draft (free online).' },
    { front: 'Three prerequisites of the course', back: 'Programming, simple linear algebra (vectors, matrices), basic probability theory.' },
    { front: 'Grading weights', back: 'Attendance 10%, minor project report 40%, final exam 50%.' },
    { front: 'Format of the final exam', back: 'Paper-based, multiple-choice questions.' },
    { front: 'Group size for the minor project', back: 'At least 3 and at most 6 members.' },
    { front: 'Topic 1 of the course', back: 'N-gram Language Models.' },
    { front: 'Topic 8 of the course', back: 'Masked Language Models (BERT).' },
    { front: 'Last topic of the course', back: 'Applications of LLMs.' },
    { front: 'Three phases of a class', back: 'Before (reading), during (lecture/discussion + code/data walk), after (quiz).' },
    { front: 'Deadline for the member list', back: 'December 27, 2025.' },
    { front: 'When is the project report due?', back: 'On Lecture 9 (February 7, 2026).' },
    { front: 'Examples of minor-project apps', back: 'Text summarization, question answering, information extraction.' }
  ],

  mcq: [
    { q: 'What percentage of the final grade is the minor project report?', options: ['10%', '40%', '50%', '60%'], answer: 1, why: 'Attendance 10%, project 40%, exam 50%.' },
    { q: 'Which is NOT listed as a prerequisite?', options: ['Programming proficiency', 'Simple linear algebra', 'Basic probability theory', 'Prior knowledge of deep learning'], answer: 3, why: 'Deep learning is taught in the course itself.' },
    { q: 'Attendance 100, project 80, exam 70. What is the final grade?', options: ['70', '77', '80', '83'], answer: 1, why: '0.1*100 + 0.4*80 + 0.5*70 = 10 + 32 + 35 = 77.' },
    { q: 'The final exam is ...', options: ['Oral', 'Paper-based, multiple choice', 'Online coding', 'A group presentation'], answer: 1, why: 'Slide 6: paper-based test with multiple-choice questions.' },
    { q: 'Which group size is allowed for the minor project?', options: ['2', '3', '7', '10'], answer: 1, why: 'Groups must have 3 to 6 members.' },
    { q: 'What do groups that build an NLP app also have to submit?', options: ['A video', 'A short technical report', 'Nothing more', 'A poster'], answer: 1, why: 'Slide 11 says app groups also submit a short technical report.' },
    { q: 'Which topic comes right after "Neural Networks"?', options: ['Word Semantics', 'Attention and Transformers', 'Language and Sequence Modeling', 'BERT'], answer: 2, why: 'Order: 4 Neural Networks, 5 Language and Sequence Modeling, 6 Attention and Transformers.' },
    { q: 'Which is the first task of the project timeline?', options: ['Report submission', 'Proposal submission', 'Groups submit member list', 'Lecturer evaluation'], answer: 2, why: 'Member list first (Dec 27), then proposal (Jan 3).' },
    { q: 'When do lectures take place?', options: ['Friday morning', 'Saturday 13:00-15:45', 'Sunday evening', 'Monday 09:00'], answer: 1, why: 'Slide 7.' },
    { q: 'What is a "code/data walk"?', options: ['A sports activity', 'TAs/instructor walk through demo code, data or model predictions', 'A final exam type', 'A reading assignment'], answer: 1, why: 'It is a demonstration during class.' },
    { q: 'Which is NOT an allowed kind of minor project?', options: ['Build a QA app', 'Survey of recent NLP papers', 'Technical report about an NLP tool', 'Copy a topic another group already chose'], answer: 3, why: 'Duplicated topics are not allowed.' },
    { q: 'How many topics does the course cover?', options: ['6', '8', '10', '12'], answer: 2, why: 'Ten topics from N-gram LMs to Applications of LLMs.' },
    { q: 'Which pair of dates is in the correct order?', options: ['Report (Feb 7) before proposal (Jan 3)', 'Proposal (Jan 3) before evaluation (Jan 10)', 'Evaluation (Jan 10) before member list (Dec 27)', 'Report (Feb 7) before evaluation (Jan 10)'], answer: 1, why: 'The proposal is submitted January 3, evaluated by January 10.' }
  ],

  quiz: [
    { type: 'tf', q: 'The final exam makes up 50% of the grade.', answer: true, why: 'Yes: attendance 10, project 40, exam 50.' },
    { type: 'tf', q: 'A group of 8 students may do a minor project.', answer: false, why: 'The maximum is 6 members.' },
    { type: 'tf', q: 'Two groups may choose the same survey topic.', answer: false, why: 'Duplicated topics are not allowed, especially surveys.' },
    { type: 'tf', q: 'You may write a survey instead of building an app.', answer: true, why: 'Surveys and technical reports are allowed.' },
    { type: 'fill', q: 'The textbook is called Speech and Language ___ (3rd edition).', answers: ['processing'], why: 'SLP3 = Speech and Language Processing.' },
    { type: 'fill', q: 'Attendance is worth ___ percent of the grade (number).', answers: ['10'], why: '10%.' },
    { type: 'fill', q: 'Groups of at most ___ members (number).', answers: ['6', 'six'], why: '3 to 6 members.' },
    { type: 'fill', q: 'The report is submitted on Lecture ___ (number).', answers: ['9', 'nine'], why: 'Lecture 9, February 7, 2026.' },
    { type: 'match', q: 'Match each part of the grade with its weight', pairs: [['Attendance', '10%'], ['Minor project report', '40%'], ['Final exam', '50%']] },
    { type: 'match', q: 'Match the topic with its number', pairs: [['N-gram Language Models', '1'], ['Word Semantics', '3'], ['Attention and Transformers', '6'], ['Applications of LLMs', '10']] },
    { type: 'order', q: 'Put the project timeline in order', items: ['Groups submit member list', 'Project proposal submission', 'Lecturers evaluate proposals', 'Project report submission'] },
    { type: 'order', q: 'Put the course topics in order', items: ['N-gram Language Models', 'Linear Text Classification', 'Word Semantics', 'Neural Networks', 'Attention and Transformers', 'Pre-trained Language Models'] }
  ],

  code: [
    { id: 'final-grade', title: 'Compute the final grade', level: 'easy', kind: 'fill',
      prompt: `<p>Final grade = 10% attendance + 40% project + 50% exam. Fill in the weights.</p><p>Example: <code>final_grade(100, 80, 70)</code> is <code>77.0</code>.</p>`,
      starter: `def final_grade(attendance, project, exam):
    return ___ * attendance + ___ * project + ___ * exam
`,
      solution: `def final_grade(attendance, project, exam):
    return 0.1 * attendance + 0.4 * project + 0.5 * exam
`,
      tests: `assert abs(final_grade(100, 80, 70) - 77) < 1e-6, 'final_grade(100,80,70) should be 77 but got %r' % final_grade(100, 80, 70)
assert abs(final_grade(0, 0, 100) - 50) < 1e-6, 'exam alone should give 50'`,
      hints: ['The three weights are 0.1, 0.4 and 0.5.', 'Order matches the arguments: attendance, project, exam.'] },
    { id: 'valid-group', title: 'Is the group size valid?', level: 'easy', kind: 'implement',
      prompt: `<p>A project group needs 3 to 6 members. Write <code>valid_group(n)</code> returning <code>True</code> or <code>False</code>.</p>`,
      starter: `def valid_group(n):
    # TODO
    pass
`,
      solution: `def valid_group(n):
    return 3 <= n <= 6
`,
      tests: `assert valid_group(3) is True, '3 members is valid'
assert valid_group(6) is True, '6 members is valid'
assert valid_group(2) is False, '2 members is too few'
assert valid_group(7) is False, '7 members is too many'`,
      hints: ['Use a chained comparison.', 'return 3 <= n <= 6'] },
    { id: 'topic-lookup', title: 'Which topic number?', level: 'easy', kind: 'implement',
      prompt: `<p>Given the list of the ten course topics, write <code>topic_number(name)</code> that returns its 1-based position (e.g. "Word Semantics" is 3).</p>`,
      starter: `TOPICS = ["N-gram Language Models", "Linear Text Classification", "Word Semantics",
          "Neural Networks", "Language and Sequence Modeling", "Attention and Transformers",
          "Pre-trained Language Models", "Masked Language Models (BERT)",
          "Fine-tuning Language Models", "Applications of LLMs"]

def topic_number(name):
    # TODO
    pass
`,
      solution: `TOPICS = ["N-gram Language Models", "Linear Text Classification", "Word Semantics",
          "Neural Networks", "Language and Sequence Modeling", "Attention and Transformers",
          "Pre-trained Language Models", "Masked Language Models (BERT)",
          "Fine-tuning Language Models", "Applications of LLMs"]

def topic_number(name):
    return TOPICS.index(name) + 1
`,
      tests: `assert topic_number("Word Semantics") == 3, 'Word Semantics is topic 3'
assert topic_number("Applications of LLMs") == 10, 'last topic is 10'
assert topic_number("N-gram Language Models") == 1`,
      hints: ['list.index gives a 0-based position.', 'Add 1.'] },
    { id: 'days-left', title: 'Days between deadlines', level: 'medium', kind: 'implement',
      prompt: `<p>Use the <code>datetime</code> module. Write <code>days_between(d1, d2)</code> that takes two (year, month, day) tuples and returns how many days pass from d1 to d2. Check: member list (2025,12,27) to proposal (2026,1,3) is 7 days.</p>`,
      starter: `from datetime import date

def days_between(d1, d2):
    # TODO
    pass
`,
      solution: `from datetime import date

def days_between(d1, d2):
    return (date(*d2) - date(*d1)).days
`,
      tests: `assert days_between((2025,12,27),(2026,1,3)) == 7, 'should be 7 days'
assert days_between((2026,1,10),(2026,2,7)) == 28, 'Jan 10 to Feb 7 is 28 days'`,
      hints: ['Subtracting two date objects gives a timedelta.', 'date(*d1) unpacks the tuple.'] },
    { id: 'predict-grade', title: 'Predict the grade', level: 'medium', kind: 'predict',
      prompt: `<p>Read the code and set <code>answer</code> to the value printed (as a number).</p>
<pre>scores = {"attendance": 90, "project": 85, "exam": 60}
w = {"attendance": 0.1, "project": 0.4, "exam": 0.5}
total = sum(scores[k] * w[k] for k in scores)</pre>
<p>Set <code>answer = total</code>'s value by hand.</p>`,
      starter: `scores = {"attendance": 90, "project": 85, "exam": 60}
w = {"attendance": 0.1, "project": 0.4, "exam": 0.5}
total = sum(scores[k] * w[k] for k in scores)
answer = 0  # replace with the number you computed by hand
`,
      solution: `scores = {"attendance": 90, "project": 85, "exam": 60}
w = {"attendance": 0.1, "project": 0.4, "exam": 0.5}
total = sum(scores[k] * w[k] for k in scores)
answer = 73
`,
      tests: `assert abs(answer - 73) < 1e-6, 'compute 9 + 34 + 30 by hand; got %r' % answer`,
      hints: ['0.1*90 = 9, 0.4*85 = 34.', '0.5*60 = 30. Add them.'] },
    { id: 'debug-timeline', title: 'Fix the timeline checker', level: 'hard', kind: 'debug',
      prompt: `<p><code>in_order(dates)</code> should return True if the list of (year, month, day) tuples is in increasing order (non-decreasing is fine), but there is a bug. Fix it.</p>`,
      starter: `def in_order(dates):
    for i in range(len(dates)):
        if dates[i] > dates[i + 1]:
            return False
    return True
`,
      solution: `def in_order(dates):
    for i in range(len(dates) - 1):
        if dates[i] > dates[i + 1]:
            return False
    return True
`,
      tests: `tl = [(2025,12,27),(2026,1,3),(2026,1,10),(2026,2,7)]
assert in_order(tl) is True, 'the real timeline is in order'
assert in_order([(2026,1,3),(2025,12,27)]) is False, 'reversed list is not in order'
assert in_order([]) is True and in_order([(2026,1,1)]) is True, 'short lists are fine'`,
      hints: ['What happens at the last index with i + 1?', 'Loop to len(dates) - 1.'] }
  ]
});
