window.LESSONS.push({
  id: 'nlp-intro',
  num: '1b',
  deck: '1b',
  slideCount: 40,
  title: 'Introduction to NLP',
  emoji: '💬',
  color: 'pink',
  minutes: 40,
  summary: 'What natural language processing is, why language is so ambiguous, how the field grew up, and the main NLP tasks from tokenization to chatbots.',
  objectives: [
    'After this lesson you can define NLP and name the three reasons we build NLP systems.',
    'You can explain different kinds of ambiguity (word, syntax, anaphora) with examples such as "I made her duck".',
    'You can tell the story of NLP: machine translation, the ALPAC slump, statistics, machine learning, large language models.',
    'You can describe fundamental tasks: tokenization, word segmentation, POS tagging, NER, parsing, semantic analysis.',
    'You can describe application tasks: IR, IE, QA, summarization, machine translation, dialogue.',
    'You know how to keep learning NLP.'
  ],

  sections: [
    {
      title: 'What is NLP?', emoji: '🗣️', slides: [3, 13],
      body: `
<p><span class="term">Natural Language Processing (NLP)</span> is technology that lets computers handle <b>human language</b> (usually text). The goal is to make computers do <b>useful tasks</b> that involve language.</p>
<div class="eli5"><b>🧸 ELI5:</b> Computers are great with numbers but they do not "understand" sentences. NLP is the teacher that helps a computer read, write and talk a little like us.</div>
<p>The lecturer groups the uses of NLP into three families:</p>
<ul>
<li><b>Aid human-machine communication</b>: question answering, dialogue, code generation.</li>
<li><b>Aid human-human communication</b>: machine translation, spell checking, assisted writing.</li>
<li><b>Analyze / understand language</b>: syntactic analysis, text classification, entity / relation recognition and linking.</li>
</ul>
<p><b>Why do we care?</b> (slide 13) Language is part of almost every human activity; voice user interfaces (remote controls, virtual assistants) are everywhere; and there is a huge amount of textual data to mine, for example biomedical papers.</p>`
    },
    {
      title: 'NLP in everyday life', emoji: '📱', slides: [4, 5, 6, 7, 8, 9, 10, 11, 12],
      body: `
<p>You already use NLP every day. The lecture shows many examples:</p>
<ul>
<li><b>Search engines</b>: Google, Baidu, Yandex, Naver, DuckDuckGo and Cốc Cốc all need to understand the words you type.</li>
<li><b>Machine translation (MT)</b>: <i>fully automatic</i> (Google Translate turning a Vietnamese sentence about ICT students into English) or <i>helping human translators</i> (a tool that suggests the next word while a person translates).</li>
<li><b>Question answering (QA)</b>: IBM's <b>Watson</b> won the TV quiz show <i>Jeopardy!</i> on February 16, 2011. The clue was about William Wilkinson's book on Wallachia and Moldovia that inspired a famous novel, and the answer was <b>Bram Stoker</b> (Dracula). Newer examples: <b>Perplexity.ai</b> (answers with numbered sources) and <b>ChatGPT</b> (answers questions, writes code and poems, suggests essay ideas).</li>
<li><b>Information extraction (IE)</b>: from an e-mail "meeting in Gates 159 tomorrow from 10:00-11:30" the computer fills a calendar entry: Event, Date, Start, End, Where.</li>
<li><b>Sentiment analysis</b>: reading camera reviews and judging attributes (zoom, affordability, size and weight, flash, ease of use) as positive or negative.</li>
<li><b>Text summarization</b>: a tool such as TextCompactor shortens a long text to e.g. 20%.</li>
<li><b>Dialogue systems</b>: Siri (2011), Google Now (2012) / Assistant (2016), Cortana (2014), Alexa / Echo (2014), Google Home (2016), HomePod (2017).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Searching, translating, asking a bot, summarising a long article: all of these are NLP wearing different costumes.</div>`
    },
    {
      title: 'Why is NLP hard? Ambiguity', emoji: '🦆', slides: [14, 15, 16, 17],
      body: `
<p>The same sentence can mean many things. The classic example is <b>"I made her duck"</b>, with five meanings:</p>
<ol>
<li>I cooked waterfowl for her.</li>
<li>I cooked the waterfowl that belongs to her.</li>
<li>I created the (plastic) duck she owns.</li>
<li>I caused her to quickly lower her head or body.</li>
<li>I waved my magic wand and turned her into undifferentiated waterfowl.</li>
</ol>
<p>NLP means <b>resolving (disambiguating)</b> such ambiguities. Different layers of ambiguity:</p>
<ul>
<li><span class="term">Word-level</span>: "duck" is a noun or a verb (ambiguous <b>part of speech</b>); "make" can mean create or cook (ambiguous <b>sense</b>).</li>
<li><span class="term">Syntax-level</span>: "her" can be the direct object or the indirect object of "make". Also "I shot an elephant in my pajamas": did I wear the pajamas, or was the elephant in them? (Slide 16 adds a real Vietnamese news headline as proof that ambiguity is "100% real".)</li>
<li><span class="term">Anaphora resolution</span>: "John persuaded Bill to buy a TV for himself": is <i>himself</i> John or Bill?</li>
<li><span class="term">World knowledge</span>: it is unlikely that an elephant wears pajamas. Resolving ambiguity often needs common sense about the world.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> A word is like a key that fits many locks. People look at the whole room to pick the right lock; computers must learn to do the same.</div>
<div class="tip">💡 Counting readings: if a sentence has 3 ambiguous words with 2, 3 and 2 senses, there can be 2&times;3&times;2 = 12 combinations to rule out.</div>`
    },
    {
      title: 'More reasons NLP is difficult', emoji: '🤯', slides: [18],
      body: `
<p>Besides ambiguity, the lecture lists six extra difficulties:</p>
<table class="tbl">
<tr><th>Difficulty</th><th>Examples from the slide</th></tr>
<tr><td>Non-standard English</td><td>tweets like "SOO PROUD ... U taught us 2 #neversaynever"</td></tr>
<tr><td>Segmentation issues</td><td>"the New York-New Haven Railroad": where do the names split?</td></tr>
<tr><td>Idioms</td><td>dark horse, get cold feet, lose face, throw in the towel</td></tr>
<tr><td>Neologisms (new words)</td><td>unfriend, retweet, bromance</td></tr>
<tr><td>World knowledge</td><td>"Mary and Sue are sisters" vs "Mary and Sue are mothers" (of each other? of a child?)</td></tr>
<tr><td>Tricky entity names</td><td>"A Bug's Life" (a movie), "Let It Be" (a song), "the <i>for</i> gene" (a gene named like a word)</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> Language is alive: people invent words, joke, shorten, and use sayings that do not mean what the words say. Computers must keep up.</div>
<p>The slide ends with a smile: <b>"But that's what makes it fun!"</b></p>`
    },
    {
      title: 'A brief history of NLP', emoji: '📜', slides: [19, 20, 21, 22],
      body: `
<ol>
<li><b>1940s - machine translation needs</b>: NLP began from the wish to translate, especially Russian to English.</li>
<li><b>1966 - the ALPAC report</b>: it said "we do not have useful machine translation and there is no immediate or predictable prospect of useful machine translation". Funding dried up and MT/NLP almost died.</li>
<li><b>From the 1980s</b>: better conditions. Products gave results, for example <b>LUNAR</b> (a QA system, 1978, W. A. Woods). IBM built <b>Statistical Machine Translation (SMT)</b> in the late 1980s and early 1990s.</li>
<li><b>2000 - 2007, rise of machine learning</b>: lots of spoken and written data, more <i>annotated corpora</i>, and statistical models: support vector machines (Vapnik, 1995), multinomial logistic regression / MaxEnt (Berger et al., 1996), Bayesian models (Pearl, 1988).</li>
<li><b>2018 onward, large language models</b>: Transformers, BERT, GPT models, open-source LLMs, multi-modal foundation models.</li>
</ol>
<div class="eli5"><b>🧸 ELI5:</b> First people wrote rules by hand, then they let computers learn from counting examples, and now giant models learn from almost the whole internet.</div>
<div class="tip">💡 Memory trick: 1940s idea &rarr; 1966 slump &rarr; 1980s-90s statistics &rarr; 2000s ML &rarr; 2018+ LLMs.</div>`
    },
    {
      title: 'Tokenization and word segmentation', emoji: '✂️', slides: [23, 24, 25],
      body: `
<p>The lecture divides NLP tasks into <b>fundamental problems</b> (building blocks): tokenization, POS tagging, chunking, NER, syntactic parsing, semantic analysis; and <b>application tasks</b> built on top of them.</p>
<p><span class="term">Tokenization</span> splits text into words and sentences. Example: "Studying text mining is fun" &rarr; studying + text + mining + is + fun. It is not as simple as splitting on spaces: in "There was an earthquake near D.C. I've even felt it in Philadelphia, New York, etc." the dots in "D.C." and "etc." are not sentence ends, and "I've" splits into "I" + "'ve".</p>
<p><span class="term">Word segmentation</span> is needed for languages without spaces between words:</p>
<ul>
<li>Japanese / Chinese: 単語文割を行う &rarr; 単語 / 文割 / を / 行う.</li>
<li>Vietnamese: spaces separate <b>syllables</b>, not words, and a word may have several syllables. "Nhật Bản luôn là thị trường thương mại quan trọng của Việt Nam" becomes Nhật_Bản luôn là thị_trường thương_mại quan_trọng của Việt_Nam.</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Tokenizing is cutting a long ribbon of letters into bite-size pieces the computer can chew.</div>
<div class="warn">⚠️ Splitting on spaces alone fails for punctuation, abbreviations ("D.C."), contractions and languages without spaces.</div>`
    },
    {
      title: 'POS tagging, chunking and NER', emoji: '🏷️', slides: [26, 27],
      body: `
<p><span class="term">Part-of-speech (POS) tagging</span> marks each word with its grammatical category. Example: "A dog is chasing a boy on the playground" &rarr; A/Det dog/Noun is/Aux chasing/Verb a/Det boy/Noun on/Prep the/Det playground/Noun.</p>
<p><span class="term">Chunking</span> groups words into small phrases such as noun phrases ("a boy").</p>
<p><span class="term">Named-entity recognition (NER)</span> finds text spans that are proper names and gives them types. On the slide: "Its initial Board of Visitors included U.S. Presidents Thomas Jefferson, James Madison, and James Monroe." The colours show <b>Organization</b> (Board of Visitors), <b>Location</b> (U.S.) and <b>Person</b> (Jefferson, Madison, Monroe).</p>
<div class="eli5"><b>🧸 ELI5:</b> POS tagging is putting a sticker on every word: "I am a noun!", "I am a verb!". NER is highlighting names with coloured markers: yellow for places, red for organisations, pink for people.</div>
<div class="tip">💡 NER outputs are often written with <b>BIO tags</b>: B-PER (begins a person), I-PER (inside a person), O (outside any entity). "James Madison" = B-PER I-PER. You will code this below.</div>`
    },
    {
      title: 'Parsing and semantic analysis', emoji: '🌳', slides: [28, 29, 30, 31],
      body: `
<p><span class="term">Syntactic parsing</span> performs grammatical analysis and assigns a <b>syntactic structure</b> to a sentence; it is an intermediate step before semantics.</p>
<ul>
<li><b>Constituency tree</b> (slide 28): for "I saw a girl with a telescope", S splits into NP (PRP "I") and VP; VP contains VBD "saw", an NP "a girl" (DT, NN) and a PP "with a telescope" (IN + NP with DT, NN). Here the PP hangs under the VP: I used the telescope to see.</li>
<li><b>Dependency parsing</b> (slide 29): instead of nested phrases, it draws <b>arrows between words</b> showing which word depends on which. It focuses on word-to-word relations.</li>
</ul>
<p>The sentence is itself ambiguous: did I see a girl using a telescope, or a girl who has a telescope? Different trees = different meanings.</p>
<p><span class="term">Semantic analysis</span>: a syntax tree gives no meaning by itself. Semantics deals with <b>meaning representation</b>, translating syntax into it, <b>word-sense disambiguation</b>, and relations between words. In <b>deep semantic analysis</b> the text becomes formal logic. For the Board of Visitors sentence: &exist;x (Is_Person(x) &amp; Is_President_Of(x,'U.S.') &amp; Is_Member_Of(x,'Board of Visitors')), "there is somebody who is a person, a president of the U.S. and a member of the Board".</p>
<div class="eli5"><b>🧸 ELI5:</b> A parse tree is like a family tree of the sentence, showing who belongs to whom. Meaning representation turns the sentence into a tiny math sentence the computer can reason with.</div>`
    },
    {
      title: 'Application: retrieval, QA, summarization', emoji: '🔎', slides: [32, 33, 34, 35, 36],
      body: `
<p>Application tasks (slide 32): Information Retrieval, Information Extraction, Question Answering, Text Summarization, Machine Translation, Chatbot and Dialogue Systems.</p>
<ul>
<li><span class="term">Information Retrieval (IR)</span>: given a query such as "list of good sushi restaurants in Kyoto", return a ranked list of relevant <b>documents</b> (web pages).</li>
<li><span class="term">Question Answering (QA)</span>: automatically return <b>answers</b> to a question by retrieving information from collected documents. Differences from IR: QA gives the <b>exact answer</b> instead of related documents, and needs more complicated semantic analysis.
  <ul><li><b>Factoid</b> QA: who / what / where / when; short phrase answers.</li><li><b>Non-factoid</b> QA: definitions, how / why; answers may span a paragraph.</li></ul></li>
<li><span class="term">Text Summarization</span>: distil the most important information from a text into a shorter version for a particular task or user; useful in the information explosion. Types: <b>single-document vs multi-document</b>, and <b>extractive</b> (pick important sentences from the text) vs <b>abstractive</b> (write new sentences).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> IR hands you a pile of books and says "the answer is in here somewhere". QA reads them and tells you the answer. Summarization tells you the story in 3 sentences.</div>`
    },
    {
      title: 'Dialogue systems and how to learn NLP', emoji: '🎓', slides: [37, 38, 39, 40],
      body: `
<p><span class="term">Chatbots and dialogue systems</span> are NLP systems that communicate with humans in natural language: ChatGPT, Siri, Google Assistant. They have advanced significantly in recent years.</p>
<p><b>How to learn NLP</b></p>
<ul>
<li>Get the background: probability and statistics, basic math (linear algebra, calculus), machine learning, programming. Learn from textbooks and courses.</li>
<li><b>Learning by doing</b>: customize open-source code, re-implement models, compete in Kaggle challenges, and (for future researchers) read papers on the ACL Anthology.</li>
</ul>
<p><b>NLP engineer job</b>: solid NLP / ML background, software development skills (backend, database, front-end), and English or Japanese.</p>
<div class="tip">💡 You are already learning by doing: the code labs in this app are exactly that.</div>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title', says: 'Introduction to NLP. Phạm Quang Nhật Minh. December 13, 2025.', explain: 'Title slide of the first content lecture.' },
    { slides: [2], title: 'Table of contents',
      says: 'What is Natural Language Processing. Why NLP is hard? A Brief History of NLP. NLP Tasks (Fundamental Problems in NLP, NLP Applications). How to learn NLP?',
      explain: 'The agenda: definition, difficulty, history, tasks (building blocks and applications), and learning advice.' },
    { slides: [3], title: 'What is Natural Language Processing?',
      says: 'Technology to handle human language (usually text) using computers. To get computers to perform useful tasks involving human languages. Aid human-machine communication (QA, dialog, code generation). Aid human-human communication (machine translation, spell checking, assisted writing). Analyze/understand language (syntactic analysis, text classification, entity/relation recognition/linking).',
      explain: 'NLP = computers + human language, with three families of purposes: talk with machines, help people talk with each other, and analyse language.' },
    { slides: [4], title: 'Search engines',
      says: 'Search Engines.',
      visual: 'Six search-engine home pages in a grid: Google (search box, "Google Search" and "I\'m Feeling Lucky" buttons), Baidu (Chinese, blue button), Yandex (Russian, with app icons), Naver (Korean, green), DuckDuckGo (duck logo, "search the web without being tracked"), and Cốc Cốc (Vietnamese).',
      explain: 'Search engines from several countries and languages. Each must understand a query typed in natural language, so they are a very common NLP application.' },
    { slides: [5], title: 'Machine translation',
      says: 'Fully automatic. Helping human translators.',
      visual: 'Left: a Google Translate screenshot where a Vietnamese sentence about USTH ICT students is translated into English as "USTH\'s ICT students are very intelligent, creative in learning and social activities." Right: a translation tool with Arabic source text on top and a typing box below that pops up word suggestions (president, suffered, exposed, before, presented, offer...).',
      explain: 'Two modes of MT: the computer translates alone (left), or it assists a human by suggesting words while they translate (right).' },
    { slides: [6], title: 'Question answering: IBM Watson',
      says: 'Won Jeopardy on February 16, 2011! Clue: William Wilkinson\'s "An Account of the Principalities of Wallachia and Moldovia" inspired this author\'s most famous novel. Answer: Bram Stoker.',
      visual: 'A Jeopardy-style clue box with the quoted clue on a blue background, and the answer "Bram Stoker" next to it.',
      explain: 'Watson, a QA system by IBM, beat human champions on the quiz show Jeopardy! in 2011. It had to understand a tricky clue and find the right answer (Bram Stoker wrote Dracula).' },
    { slides: [7], title: 'Question answering: Perplexity.AI',
      says: 'Question Answering: Perplexity.AI (perplexity.ai).',
      visual: 'A screenshot: the query "Why is the sky blue?" and a written answer about Rayleigh scattering of short-wavelength blue light, with small numbered citation marks [1]-[4], thumbs-up/down buttons and a Share button.',
      explain: 'Modern answer engines write an answer in full sentences and cite their sources with numbers.' },
    { slides: [8], title: 'Question answering: ChatGPT',
      says: 'ChatGPT can answer questions, write code, poems, suggest ideas for an essay.',
      visual: 'A chat screenshot: the user asks "What is the best burger recipe?" and the bot answers that it depends on preference, then gives a basic recipe with ingredients (1 pound ground beef, 4 hamburger buns, lettuce, tomato, onion, salt and pepper) and instructions.',
      explain: 'A chatbot as general-purpose QA and generation tool, answering in free-form text.' },
    { slides: [9], title: 'Information extraction',
      says: 'An e-mail: Subject curriculum meeting, Date January 15, 2012, To Dan Jurafsky: "Hi Dan, we\'ve now scheduled the curriculum meeting. It will be in Gates 159 tomorrow from 10:00-11:30. -Chris". Result: Event Curriculum mtg, Date Jan-16-2012, Start 10:00am, End 11:30am, Where Gates 159. Create new Calendar entry.',
      visual: 'On the left an e-mail with the phrase "Gates 159 tomorrow from 10:00-11:30" outlined by a dotted box. On the right a brown calendar bubble with filled-in fields Event, Date, Start, End, Where, and a blue "Create new Calendar entry" button.',
      explain: 'The computer pulls structured facts out of free text. Note that "tomorrow" had to be resolved using the e-mail date (Jan 15) into Jan 16.',
      tip: 'IE turns unstructured text into a table of fields.' },
    { slides: [10], title: 'Information extraction and sentiment analysis',
      says: 'Attributes: zoom, affordability, size and weight, flash, ease of use. Size and weight: "nice and compact to carry!" (tick), "since the camera is small and light, I won\'t need to carry around those heavy, bulky professional cameras either!" (tick), "the camera feels flimsy, is plastic and very light in weight; you have to be very delicate in the handling of this camera" (cross).',
      visual: 'A camera drawing with a list of attributes and a blurred pile of reviews behind it. Below, three review sentences about size and weight, with blue ticks beside the first two (positive) and a red cross beside the third (negative).',
      explain: 'The system finds which attribute each review sentence talks about and whether the opinion is positive or negative. Notice the same property ("light") can be good or bad depending on context.' },
    { slides: [11], title: 'Text summarization',
      says: 'textcompactor.com',
      visual: 'A green web page, "Text Compactor, free online automatic text summarization tool", with three steps: paste text into a box (a long Vietnamese article), drag a slider to choose the percentage of text to keep (set at 20%), and read the shortened summary below.',
      explain: 'You give a long text and a percentage; the tool keeps only the most important sentences.' },
    { slides: [12], title: 'Dialogue systems',
      says: 'Apple Siri (2011), Google Now (2012), Google Assistant (2016), Microsoft Cortana (2014), Amazon Alexa/Echo (2014), Google Home (2016), Apple HomePod (2017).',
      visual: 'Product photos: an iPhone and watch with Siri, the Google Now / Assistant logo and phone, Cortana on a phone and tablet, Echo speakers, a white Google Home speaker, and a black HomePod.',
      explain: 'A timeline of voice assistants. They combine speech recognition, language understanding and dialogue.' },
    { slides: [13], title: 'Why NLP?',
      says: 'Languages involve many human activities. Voice-based user interfaces (remote controls, virtual assistants). Mining big textual data, e.g. biomedical texts.',
      explain: 'Three motivations: language is everywhere, voice control is growing, and there is far too much text for people to read alone.' },
    { slides: [14], title: 'Ambiguity makes NLP hard!',
      says: 'Five different meanings of "I made her duck": 1 I cooked waterfowl for her. 2 I cooked waterfowl belonging to her. 3 I created the (plastic) duck she owns. 4 I caused her to quickly lower her head or body. 5 I waved my magic wand and turned her into undifferentiated waterfowl. NLP is to resolve or disambiguate ambiguities.',
      explain: 'One short sentence, five meanings. The tasks of NLP include picking the right one from context.' },
    { slides: [15], title: 'NLP is highly ambiguous (1)',
      says: 'Word-level ambiguity: "duck" can be a noun or a verb (ambiguous POS); "make" can mean "create" or "cook" (ambiguous sense). Syntax-level ambiguity: "her" can be a direct object or indirect object of the verb "make".',
      explain: 'POS ambiguity: noun or verb. Sense ambiguity: create or cook. Syntax ambiguity: is "her duck" one phrase (her + duck) or two (her, then duck)?' },
    { slides: [16], title: 'NLP is highly ambiguous (2)',
      says: 'Syntactic ambiguity: "Natural language processing"; "I shot an elephant in my pajamas." It is 100% real.',
      visual: 'A cartoon elephant in pajamas on the right, and a screenshot of a Vietnamese news website article whose headline reads about civil servants not using or accepting gifts that are endangered wild animals; a starburst says "It is 100% real".',
      explain: '"Natural language processing" can group as (natural language) processing or natural (language processing). In the elephant sentence "in my pajamas" can attach to "shot" (I wore them) or to "elephant" (the elephant wore them). The news screenshot shows that real texts have such ambiguity too.' },
    { slides: [17], title: 'NLP is highly ambiguous (3)',
      says: 'Anaphora resolution: "John persuaded Bill to buy a TV for himself." (himself = John or Bill?) Natural languages involve reasoning about the world, e.g. it is unlikely that an elephant wears a pajama.',
      explain: 'An anaphor ("himself") refers back to an earlier noun. Deciding which one needs grammar rules and world knowledge.' },
    { slides: [18], title: 'Why else is NLP difficult?',
      says: 'Non-standard English (tweet), segmentation issues (the New York-New Haven Railroad), idioms (dark horse, get cold feet, lose face, throw in the towel), neologisms (unfriend, retweet, bromance), world knowledge (Mary and Sue are sisters / mothers), tricky entity names (A Bug\'s Life, Let It Be, the for gene). But that\'s what makes it fun!',
      visual: 'A grid of six labelled boxes, each with examples; the "segmentation issues" box shows the Railroad phrase twice with different bracketing.',
      explain: 'Six more sources of trouble: informal spelling, unclear boundaries, non-literal sayings, new words, missing common sense and names that look like normal words.' },
    { slides: [19], title: 'Machine translation needs',
      says: 'NLP emerged from the need of Machine Translation in the 1940s (Russian-English). Lousy era during 1966 after a report of ALPAC: "we do not have useful machine translation and there is no immediate or predictable prospect of useful machine translation". MT/NLP almost died.',
      explain: 'The field started with the Cold-War wish to translate Russian. A critical 1966 report (ALPAC) cut the funding.' },
    { slides: [20], title: 'Better condition from the 1980s',
      says: 'MT/NLP products started providing results. LUNAR (QA system) developed in 1978 by W. A. Woods. Statistical Machine Translation (SMT) by IBM in the late 1980s and early 1990s.',
      explain: 'Systems began to work in narrow domains, and IBM showed that translation can be learned from statistics of parallel text.' },
    { slides: [21], title: 'The rise of machine learning 2000 - 2007',
      says: 'Large amounts of spoken and written material become widely available; more annotated NLP corpora. Statistical ML models: support vector machines (Vapnik, 1995), multinomial logistic regression / MaxEnt (Berger et al., 1996), Bayesian models (Pearl, 1988).',
      explain: 'More data plus learning algorithms made NLP systems better than hand-written rules. An annotated corpus is text labelled by humans (e.g. with POS tags) for training.' },
    { slides: [22], title: 'The rise of large language models (2018 ~)',
      says: 'Transformers. BERT. GPT models. Open-source large language models. Multi-modal foundation models.',
      explain: 'The current era: Transformer architecture, BERT, GPT, openly available LLMs, and models that handle text with images and other inputs. The rest of this course leads to these.' },
    { slides: [23], title: 'Fundamental problems in NLP',
      says: 'Tokenization ("Studying text mining is fun" -> "studying" + "text" + "mining" + "is" + "fun"). Part-of-Speech tagging. Chunking. Named entity recognition. Syntactic parsing. Semantic analysis.',
      visual: 'A bulleted list; under POS tagging a small image shows the sentence "Studying text mining is fun!" with tags VBG, NN, NN, VBZ, NN above the words; under syntactic parsing a small dependency diagram with labels such as csubj, dobj, nn, cop.',
      explain: 'The pipeline of building blocks. VBG = verb gerund, NN = noun, VBZ = verb 3rd person present. The mini-diagrams show how tags and dependency arcs annotate the same sentence.' },
    { slides: [24], title: 'Tokenization',
      says: 'Split text into words and sentences. Input: "There was an earthquake near D.C. I\'ve even felt it in Philadelphia, New York, etc." Output: sentence 1 There + was + an + earthquake + near + D.C.; sentence 2 I + \'ve + even + felt + it + in + Philadelphia, + New + York, + etc.',
      visual: 'A text box on top with the input, and two boxes below showing the tokens joined by plus signs, one per sentence.',
      explain: 'The tool must find sentence boundaries ("D.C." does not end the sentence) and split contractions ("I\'ve" = I + \'ve).' },
    { slides: [25], title: 'Word segmentation',
      says: 'Sentences in Japanese or Chinese are written without space; word segmentation adds spaces between words. Vietnamese: a compound word may contain several syllables; spaces only between syllables. Example: Nhật Bản luôn là thị trường thương mại quan trọng của Việt Nam -> Nhật_Bản luôn là thị_trường thương_mại quan_trọng của Việt_Nam.',
      visual: 'A Japanese example 単語文割を行う with an arrow to the spaced version 単語 文割 を 行う, and the Vietnamese sentence before and after, with underscores joining syllables of the same word.',
      explain: 'Segmentation decides which neighbouring syllables / characters form one word. Underscore is a common way to mark a multi-syllable word.' },
    { slides: [26], title: 'Part-of-speech tagging',
      says: 'Marking up a word in a text (corpus) as corresponding to a part of speech. "A dog is chasing a boy on the playground": A Det, dog Noun, is Aux, chasing Verb, a Det, boy Noun, on Prep, the Det, playground Noun.',
      visual: 'The sentence in a row with a coloured tag under each word.',
      explain: 'Each word gets one grammatical label. Context matters: "duck" is a noun in "a duck" and a verb in "to duck".' },
    { slides: [27], title: 'Named-entity recognition',
      says: 'Determine text mapping to proper names. "Its initial Board of Visitors included U.S. Presidents Thomas Jefferson, James Madison, and James Monroe." Labels: Organization, Location, Person.',
      visual: 'Two identical blue boxes with the sentence. In the second one, "Board of Visitors" is red (Organization), "U.S." is yellow (Location) and the three presidents are pink (Person); a coloured legend sits below.',
      explain: 'NER finds the names and tells what kind of thing each is. Colour coding shows the output.' },
    { slides: [28], title: 'Syntactic parsing',
      says: 'Perform grammatical analysis for a given sentence and assign a syntactic structure to it. An important task in NLP with many applications; intermediate state of representation for semantic analysis. Sentence: I saw a girl with a telescope.',
      visual: 'A tree. Root S has two children: NP (over PRP "I") and VP. VP has three children: VBD "saw", NP (DT "a", NN "girl") and PP. PP has IN "with" and NP (DT "a", NN "telescope"). Words are at the bottom.',
      explain: 'Read the tree top-down: a sentence is a noun phrase plus a verb phrase. Here "with a telescope" attaches to the verb phrase (seeing with a telescope).' },
    { slides: [29], title: 'Dependency parsing',
      says: 'Assign a dependency structure to a given sentence. Focuses on relations between words. I saw a girl with a telescope.',
      visual: 'The sentence with curved arrows above the words, each arrow linking a head word to a dependent (for example from "saw" to "I", "girl" and "with"; from "girl" to "a"; from "with" to "telescope").',
      explain: 'No nested phrases here: just one arrow per word showing which other word it hangs on. The verb "saw" is the centre of the sentence.' },
    { slides: [30], title: 'Semantic analysis',
      says: 'Syntax parsing trees give no information about semantics. Semantics considers: meaning representation, translation from syntax into the meaning representation, word meaning disambiguation, relations between words.',
      explain: 'A tree tells how words are grouped, not what they mean. Semantics adds the meaning.' },
    { slides: [31], title: 'Meaning representations',
      says: 'Convert chunks of text into more formal representations. Deep semantic analysis, e.g. first-order logic structures. "Its initial Board of Visitors included U.S. Presidents Thomas Jefferson, James Madison, and James Monroe." becomes: there exists x (Is_Person(x) & Is_President_Of(x, \'U.S.\') & Is_Member_Of(x, \'Board of Visitors\')).',
      visual: 'Two blue boxes: top the colour-coded sentence, bottom the logic formula whose predicates and constants match the highlighted words (U.S. in yellow, Board of Visitors in red).',
      explain: 'The formula says: someone exists who is a person, is a U.S. president and is a member of the Board of Visitors. Logic is precise, so a program can reason with it.' },
    { slides: [32], title: 'Application tasks',
      says: 'Information Retrieval, Information Extraction, Question Answering, Text Summarization, Machine Translation, Chatbot and Dialogue Systems.',
      explain: 'The six application tasks that the next slides detail.' },
    { slides: [33], title: 'Information retrieval',
      says: 'Search query: list of good sushi restaurants in Kyoto.',
      visual: 'A Google result page with four results: Japan Wonder Travel Blog (10 Best Sushi Restaurants in Kyoto), Culture Trip, Japan Web Magazine (7 Best Sushi Restaurants in Kyoto), and Tripadvisor. Each has a title, URL and snippet.',
      explain: 'IR returns a ranked list of documents that match the query. You still have to read them to find your answer.' },
    { slides: [34, 35], title: 'Question answering',
      says: 'A system that automatically returns answers for an input question by retrieving information from collected documents. Differences from IR: its goal is to respond with exact answers instead of documents; it requires more complicated semantic analysis. Factoid QA: Who/What/Where/When, short phrase answers. Non-factoid QA: definition questions, How/Why; answers may span multiple sentences (paragraph).',
      explain: 'Factoid: "Who wrote Dracula?" -> "Bram Stoker". Non-factoid: "Why is the sky blue?" -> a paragraph.' },
    { slides: [36], title: 'Text summarization',
      says: 'Process of distilling the most important information from a text to produce an abridged version for a particular task or user. Useful in the era of information explosion. Types: single-document / multi-document; extractive / abstractive.',
      explain: 'Extractive = copy key sentences. Abstractive = rewrite in new words, like a human.' },
    { slides: [37], title: 'Chatbot and dialogue systems',
      says: 'NLP systems that can communicate with humans in natural languages: ChatGPT, Siri, Google Assistant. Significantly advanced recently.',
      explain: 'Systems that hold a conversation, from voice assistants to LLM chatbots.' },
    { slides: [38], title: 'How to learn NLP (1)',
      says: 'Have background about probability and statistics, basic math (linear algebra, calculus), machine learning, programming. Learn from textbooks or courses.',
      explain: 'The foundations: math, ML and coding. Lesson 1c reviews probability.' },
    { slides: [39], title: 'How to learn NLP (2)',
      says: 'Learning by doing! Build something: customize open-source code, re-implement models. Compete in Kaggle data science challenges. Read papers on the ACL Anthology (for those who want to do research on NLP).',
      explain: 'Practice beats passive reading. Kaggle offers competitions and the ACL Anthology holds NLP research papers.' },
    { slides: [40], title: 'NLP engineer job',
      says: 'Solid NLP/ML background. Software development skills: backend, database, front-end. English or Japanese.',
      explain: 'What employers look for: NLP/ML knowledge, engineering skills and a foreign language.' }
  ],

  flashcards: [
    { front: 'Natural Language Processing (NLP)', back: 'Technology that lets computers handle human language (usually text) to perform useful tasks.' },
    { front: 'Three families of NLP uses', back: 'Human-machine communication, human-human communication, analysing/understanding language.' },
    { front: 'Which system won Jeopardy in 2011?', back: 'IBM Watson (February 16, 2011).' },
    { front: 'Word-level ambiguity', back: 'A word has several POS or senses, e.g. "duck" (noun/verb), "make" (create/cook).' },
    { front: 'Syntactic ambiguity example', back: '"I shot an elephant in my pajamas": who wears the pajamas?' },
    { front: 'Anaphora resolution', back: 'Deciding what a pronoun refers to, e.g. "himself" = John or Bill?' },
    { front: 'ALPAC report (1966)', back: 'Said MT was not useful and had no near prospect; MT/NLP almost died.' },
    { front: 'When did statistical MT by IBM appear?', back: 'Late 1980s and early 1990s.' },
    { front: 'Models of the ML era (2000-2007)', back: 'SVMs, multinomial logistic regression (MaxEnt), Bayesian models.' },
    { front: 'The LLM era (2018 ~)', back: 'Transformers, BERT, GPT, open-source LLMs, multimodal foundation models.' },
    { front: 'Tokenization', back: 'Splitting text into words (tokens) and sentences.' },
    { front: 'Word segmentation', back: 'Adding word boundaries in languages without spaces between words (Chinese, Japanese) or with syllable spacing (Vietnamese).' },
    { front: 'POS tagging', back: 'Labelling each word with its part of speech (noun, verb, determiner...).' },
    { front: 'Named-entity recognition', back: 'Finding proper names in text and typing them: Person, Organization, Location.' },
    { front: 'Constituency parse vs dependency parse', back: 'Constituency: nested phrase tree (S, NP, VP). Dependency: arrows between words.' },
    { front: 'IR vs QA', back: 'IR returns relevant documents; QA returns the exact answer and needs deeper semantics.' },
    { front: 'Factoid vs non-factoid QA', back: 'Factoid: who/what/where/when short answers. Non-factoid: definitions, how/why, paragraph answers.' },
    { front: 'Extractive vs abstractive summarization', back: 'Extractive selects existing sentences; abstractive writes new ones.' }
  ],

  mcq: [
    { q: 'Which is NOT one of the three families of NLP uses on slide 3?', options: ['Aid human-machine communication', 'Aid human-human communication', 'Analyze/understand language', 'Build faster hardware'], answer: 3, why: 'Hardware is not an NLP goal.' },
    { q: 'In "I made her duck", the ambiguity between noun and verb for "duck" is ...', options: ['Syntax ambiguity only', 'POS (word-level) ambiguity', 'Anaphora', 'Segmentation'], answer: 1, why: 'A noun/verb choice is part-of-speech ambiguity.' },
    { q: 'How many different meanings of "I made her duck" does the lecture list?', options: ['2', '3', '5', '8'], answer: 2, why: 'Five meanings.' },
    { q: '"John persuaded Bill to buy a TV for himself." Resolving "himself" is ...', options: ['Tokenization', 'Anaphora resolution', 'NER', 'Summarization'], answer: 1, why: 'A pronoun reference problem.' },
    { q: 'Which report almost killed MT/NLP in 1966?', options: ['LUNAR', 'ALPAC', 'SMT', 'MaxEnt'], answer: 1, why: 'The ALPAC report.' },
    { q: 'Who built Statistical Machine Translation in the late 1980s/early 1990s?', options: ['Google', 'IBM', 'Apple', 'Stanford'], answer: 1, why: 'IBM, per slide 20.' },
    { q: 'A word has 3 senses, another has 2, another has 4. How many sense combinations?', options: ['9', '12', '24', '32'], answer: 2, why: '3*2*4 = 24.' },
    { q: 'Which task finds "Thomas Jefferson" as a PERSON?', options: ['POS tagging', 'NER', 'Parsing', 'Summarization'], answer: 1, why: 'Named-entity recognition.' },
    { q: 'Which language needs word segmentation because it has no spaces?', options: ['English', 'Japanese', 'French', 'German'], answer: 1, why: 'Japanese and Chinese are written without spaces.' },
    { q: 'In Vietnamese, spaces separate ...', options: ['Words', 'Syllables', 'Sentences', 'Entities'], answer: 1, why: 'Spaces separate syllables; a word may contain several.' },
    { q: 'Which output is a dependency parse?', options: ['A nested NP/VP tree', 'Arrows between words', 'A list of POS tags', 'A logic formula'], answer: 1, why: 'Dependency parsing draws word-to-word relations.' },
    { q: '"Who wrote Dracula?" is what kind of question?', options: ['Factoid', 'Non-factoid', 'Retrieval query', 'Summarization request'], answer: 0, why: 'A who-question with a short phrase answer.' },
    { q: 'Which is an advantage of QA over IR?', options: ['Returns exact answers', 'Uses no semantics', 'Returns more documents', 'Needs no data'], answer: 0, why: 'QA gives the answer, not just documents.' },
    { q: 'Extractive summarization ...', options: ['Writes entirely new sentences', 'Selects important sentences from the source', 'Translates the text', 'Tags POS'], answer: 1, why: 'Abstractive writes new sentences.' },
    { q: 'Which model type is from the 2000-2007 ML era?', options: ['GPT', 'BERT', 'Support vector machines', 'Transformers'], answer: 2, why: 'SVM (Vapnik 1995).' },
    { q: 'The BIO tags for "James Madison" as a person are ...', options: ['O O', 'B-PER I-PER', 'I-PER B-PER', 'B-PER B-PER'], answer: 1, why: 'B begins the entity, I continues it.' }
  ],

  quiz: [
    { type: 'tf', q: 'NLP began with the need for machine translation in the 1940s.', answer: true, why: 'Russian-English MT was the early driver.' },
    { type: 'tf', q: 'Splitting text only on spaces is always a correct tokenizer.', answer: false, why: 'Punctuation, abbreviations and languages without spaces break it.' },
    { type: 'tf', q: 'A syntax tree directly gives the meaning of a sentence.', answer: false, why: 'Syntax trees give no information about semantics.' },
    { type: 'tf', q: 'Information retrieval returns exact answers.', answer: false, why: 'IR returns documents; QA gives exact answers.' },
    { type: 'tf', q: 'World knowledge helps decide that an elephant is unlikely to wear pajamas.', answer: true, why: 'Disambiguation uses common sense.' },
    { type: 'fill', q: 'IBM ___ won Jeopardy in 2011.', answers: ['watson'], why: 'IBM Watson.' },
    { type: 'fill', q: 'Deciding what "himself" refers to is called ___ resolution.', answers: ['anaphora'], why: 'Anaphora resolution.' },
    { type: 'fill', q: 'NER stands for named-entity ___.', answers: ['recognition'], why: 'Named-entity recognition.' },
    { type: 'fill', q: 'A summary that writes new sentences is called ___ summarization.', answers: ['abstractive'], why: 'The other kind is extractive.' },
    { type: 'match', q: 'Match the task with its description', pairs: [['Tokenization', 'split text into words and sentences'], ['POS tagging', 'label each word noun/verb/etc.'], ['NER', 'find Person/Organization/Location names'], ['Dependency parsing', 'arrows between related words'], ['Information retrieval', 'return relevant documents for a query']] },
    { type: 'match', q: 'Match the year/period with the event', pairs: [['1940s', 'machine translation need'], ['1966', 'ALPAC report'], ['Late 1980s', 'IBM statistical MT'], ['2018 ~', 'Transformers, BERT, GPT']] },
    { type: 'order', q: 'Order the eras of NLP history', items: ['Machine translation needs (1940s)', 'ALPAC slump (1966)', 'Statistical MT at IBM (late 1980s)', 'Machine learning rise (2000-2007)', 'Large language models (2018 ~)'] }
  ],

  code: [
    { id: 'simple-tokenizer', title: 'A simple tokenizer', level: 'easy', kind: 'fill',
      prompt: `<p>Write a tokenizer that splits text into words and punctuation. Use <code>re.findall</code> with a pattern that matches either a run of letters/digits/apostrophes or a single punctuation character.</p><p>Example: <code>tokenize("Hi, it's fun!")</code> &rarr; <code>['Hi', ',', "it's", 'fun', '!']</code></p>`,
      starter: `import re

def tokenize(text):
    return re.findall(r"___", text)
`,
      solution: `import re

def tokenize(text):
    return re.findall(r"[A-Za-z0-9']+|[^\\sA-Za-z0-9']", text)
`,
      tests: `assert tokenize("Hi, it's fun!") == ['Hi', ',', "it's", 'fun', '!'], 'got %r' % tokenize("Hi, it's fun!")
assert tokenize("a b") == ['a', 'b'], 'spaces are not tokens'`,
      hints: ['A word is [A-Za-z0-9\\x27]+ ; punctuation is any single char that is not a word char or a space.', "Join the two alternatives with |: r\"[A-Za-z0-9']+|[^\\sA-Za-z0-9']\""] },
    { id: 'count-readings', title: 'Count the readings', level: 'easy', kind: 'implement',
      prompt: `<p>If every ambiguous word has several senses, the number of possible readings is the product. Write <code>count_readings(senses)</code> where <code>senses</code> maps word to number of senses. Example: duck 2, made 2, her 2 &rarr; 8.</p>`,
      starter: `def count_readings(senses):
    # TODO
    pass
`,
      solution: `def count_readings(senses):
    total = 1
    for n in senses.values():
        total *= n
    return total
`,
      tests: `assert count_readings({"duck":2,"made":2,"her":2}) == 8, 'expected 8'
assert count_readings({"bank":3,"saw":4}) == 12
assert count_readings({}) == 1, 'empty product is 1'`,
      hints: ['Start with total = 1.', 'Multiply by each value.'] },
    { id: 'pos-lookup', title: 'Dictionary POS tagger', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>tag(sentence, lexicon)</code> that returns a list of (word, tag) pairs, using the lexicon dict (lowercased word &rarr; tag) and <code>'UNK'</code> for unknown words.</p>`,
      starter: `def tag(sentence, lexicon):
    # TODO
    pass
`,
      solution: `def tag(sentence, lexicon):
    return [(w, lexicon.get(w.lower(), 'UNK')) for w in sentence.split()]
`,
      tests: `lex = {"a":"Det","dog":"Noun","is":"Aux","chasing":"Verb","boy":"Noun"}
assert tag("A dog is chasing a boy", lex) == [("A","Det"),("dog","Noun"),("is","Aux"),("chasing","Verb"),("a","Det"),("boy","Noun")], 'wrong tags'
assert tag("A cat", lex) == [("A","Det"),("cat","UNK")], 'unknown words should be UNK'`,
      hints: ['dict.get(key, default).', 'Lowercase the word before lookup but keep the original in the pair.'] },
    { id: 'bio-decode', title: 'Decode BIO tags', level: 'medium', kind: 'implement',
      prompt: `<p>NER output is often written with BIO tags. Write <code>decode_bio(tokens, tags)</code> returning a list of (entity_text, type). Example: tokens <code>["James","Madison","visited","U.S."]</code>, tags <code>["B-PER","I-PER","O","B-LOC"]</code> &rarr; <code>[("James Madison","PER"), ("U.S.","LOC")]</code>.</p>`,
      starter: `def decode_bio(tokens, tags):
    entities = []
    # TODO
    return entities
`,
      solution: `def decode_bio(tokens, tags):
    entities = []
    cur, typ = [], None
    for tok, tag in zip(tokens, tags):
        if tag.startswith('B-'):
            if cur:
                entities.append((' '.join(cur), typ))
            cur, typ = [tok], tag[2:]
        elif tag.startswith('I-') and cur:
            cur.append(tok)
        else:
            if cur:
                entities.append((' '.join(cur), typ))
            cur, typ = [], None
    if cur:
        entities.append((' '.join(cur), typ))
    return entities
`,
      tests: `r = decode_bio(["James","Madison","visited","U.S."], ["B-PER","I-PER","O","B-LOC"])
assert r == [("James Madison","PER"),("U.S.","LOC")], 'got %r' % r
r = decode_bio(["Thomas","Jefferson","James","Monroe"], ["B-PER","I-PER","B-PER","I-PER"])
assert r == [("Thomas Jefferson","PER"),("James Monroe","PER")], 'two adjacent entities should be separate: %r' % r
assert decode_bio(["hello"], ["O"]) == [], 'no entities'`,
      hints: ['Keep a "current entity" list; B- starts a new one, I- extends it, O closes it.', 'Do not forget to flush the current entity at the end of the loop.'] },
    { id: 'max-match', title: 'Maximum-matching word segmentation', level: 'medium', kind: 'implement',
      prompt: `<p>Segment text without spaces using greedy <b>maximum matching</b>: at each position take the longest dictionary word; if none matches, take one character. Write <code>segment(text, vocab)</code> returning a list of words. Example: vocab <code>{"new","york","new york"}</code> style is not needed; try <code>segment("ilovenlp", {"i","love","nlp","lo"})</code> &rarr; <code>["i","love","nlp"]</code>.</p>`,
      starter: `def segment(text, vocab):
    words = []
    i = 0
    while i < len(text):
        # TODO: find the longest match starting at i
        i += 1
    return words
`,
      solution: `def segment(text, vocab):
    words = []
    i = 0
    while i < len(text):
        best = text[i]
        for j in range(len(text), i, -1):
            if text[i:j] in vocab:
                best = text[i:j]
                break
        words.append(best)
        i += len(best)
    return words
`,
      tests: `assert segment("ilovenlp", {"i","love","nlp","lo"}) == ["i","love","nlp"], 'got %r' % segment("ilovenlp", {"i","love","nlp","lo"})
assert segment("xyab", {"ab"}) == ["x","y","ab"], 'unknown characters become single tokens'
assert segment("", {"a"}) == []`,
      hints: ['Try end positions from the longest possible down to i+1.', 'Advance i by the length of the chosen word.'] },
    { id: 'extractive-summary', title: 'Tiny extractive summarizer', level: 'medium', kind: 'implement',
      prompt: `<p>Score each sentence by the sum of word frequencies in the whole text (lowercase words). Return the top-scoring sentence. Sentences are separated by ". " (ignore the final dot). Write <code>summarize(text)</code>.</p>`,
      starter: `from collections import Counter

def summarize(text):
    sentences = [s for s in text.split(". ") if s]
    # TODO
    pass
`,
      solution: `from collections import Counter

def summarize(text):
    sentences = [s.strip('.') for s in text.split(". ") if s]
    freq = Counter(text.lower().replace('.', '').split())
    def score(s):
        return sum(freq[w] for w in s.lower().split())
    return max(sentences, key=score)
`,
      tests: `t = "NLP is fun. NLP helps computers read text. Cats sleep a lot."
r = summarize(t)
assert r == "NLP helps computers read text", 'got %r' % r`,
      hints: ['Count words with Counter first.', 'max(sentences, key=score) picks the best sentence; strip the trailing dot.'] },
    { id: 'sentiment-lexicon', title: 'Lexicon sentiment (IE)', level: 'hard', kind: 'debug',
      prompt: `<p>This function should label a review sentence "pos", "neg" or "neutral" by summing word scores from a lexicon, but it has two bugs (it ignores case and crashes on unknown words). Fix it.</p>`,
      starter: `LEX = {"nice": 1, "compact": 1, "flimsy": -1, "delicate": -1}

def sentiment(sentence):
    score = 0
    for w in sentence.split():
        score += LEX[w]
    if score > 0:
        return "pos"
    if score < 0:
        return "neg"
    return "neutral"
`,
      solution: `LEX = {"nice": 1, "compact": 1, "flimsy": -1, "delicate": -1}

def sentiment(sentence):
    score = 0
    for w in sentence.split():
        score += LEX.get(w.lower().strip('!.,'), 0)
    if score > 0:
        return "pos"
    if score < 0:
        return "neg"
    return "neutral"
`,
      tests: `assert sentiment("Nice and compact to carry!") == "pos", 'should be pos'
assert sentiment("the camera feels flimsy") == "neg", 'should be neg'
assert sentiment("it is a camera") == "neutral", 'unknown words score 0'`,
      hints: ['dict.get with a default avoids KeyError.', 'Lowercase each word and strip punctuation like "!".'] }
  ]
});
