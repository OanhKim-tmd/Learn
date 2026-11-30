window.LESSONS.push({
  id: 'dialogue',
  num: '10b',
  deck: '10b',
  slideCount: 132,
  title: 'Chatbots & Dialogue Systems',
  emoji: '💬',
  color: 'lavender',
  minutes: 60,
  summary: 'How machines chat: from ELIZA and PARRY to neural chatbots, plus how task-based assistants (GUS, dialogue-state systems) fill slots, confirm, speak, get evaluated and stay ethical.',
  objectives: [
    'After this lesson you can tell chatbots apart from task-based dialogue agents and describe frames, slots and values.',
    'You can explain the key properties of human conversation: turns, barge-in, dialogue acts, grounding, subdialogues, initiative.',
    'You can describe how ELIZA (pattern/transform rules, keyword ranks, memory) and PARRY (affect variables) work.',
    'You can compare retrieval-based and generation-based chatbots and hybrids such as Chirpy Cardinal.',
    'You can walk through the GUS frame architecture and the dialogue-state architecture (NLU, tracker, policy, NLG).',
    'You can evaluate dialogue systems (task success, slot error rate, ACUTE-eval) and discuss safety, bias and privacy.'
  ],

  sections: [
    { title: 'Two kinds of talking machines', emoji: '🤖', slides: [2,3,4,5,6],
      body: `<p>A <span class="term">conversational agent</span> (also called a <i>dialogue system</i>, <i>dialogue agent</i> or <i>chatbot</i>) is a program you talk to. Examples: Siri, Alexa, Cortana, Google Assistant. They play music, set timers, book travel, chat for fun, and are even used in clinical settings for mental health.</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine two helpers. One is a <b>chatty friend</b> who just likes to talk (a chatbot). The other is a <b>hotel receptionist</b> who wants to finish a job: book your room (a task-based agent). Same skill, talking, but very different goals.</div>
<table class="tbl"><tr><th>Kind</th><th>Goal</th><th>Examples</th></tr>
<tr><td>1. Chatbots</td><td>Mimic informal human chatting, for fun or even therapy</td><td>ELIZA, PARRY, XiaoIce, BlenderBot</td></tr>
<tr><td>2. Task-based (goal-based) dialogue agents</td><td>Help the user solve a task: set a timer, book a flight, play a song, buy a product</td><td>Phone assistants, cars, robots, appliances</td></tr></table>
<p><b>Chatbot architectures</b> in the lecture:</p>
<ul><li><b>Rule-based:</b> (1) pattern-action rules (ELIZA); (2) pattern-action rules plus a mental model (PARRY, called the first system to pass a Turing-test-like test).</li>
<li><b>Corpus-based:</b> (3) information retrieval (XiaoIce); (4) neural encoder-decoder (BlenderBot).</li></ul>
<p>The lecture shows a BlenderBot chat (the bot invents that it is a teacher and promises to sing about baking, a fun but not very "truthful" conversation) and a XiaoIce chat (a Chinese chatbot that says it has over 200 skills and dodges the question "are you human?").</p>` },

    { title: 'Frames, slots and values', emoji: '🧾', slides: [7,8,66],
      body: `<p>A task-based agent represents what the user wants with a <span class="term">frame</span>: a set of <span class="term">slots</span>, each to be filled with a value of a given type. Each slot is tied to a question the system can ask. A frame is sometimes called a <i>domain ontology</i>.</p>
<table class="tbl"><tr><th>Slot</th><th>Type</th><th>Question</th></tr>
<tr><td>ORIGIN</td><td>city</td><td>"What city are you leaving from?"</td></tr>
<tr><td>DEST</td><td>city</td><td>"Where are you going?"</td></tr>
<tr><td>DEP DATE</td><td>date</td><td>"What day would you like to leave?"</td></tr>
<tr><td>DEP TIME</td><td>time</td><td>"What time would you like to leave?"</td></tr>
<tr><td>AIRLINE</td><td>line</td><td>"What is your preferred airline?"</td></tr></table>
<div class="eli5"><b>🧸 ELI5:</b> A frame is a <b>form with empty boxes</b>. The assistant keeps asking questions until all boxes have something in them, then it does the job.</div>
<p>This "frames with slots and values" idea is a knowledge structure representing the user's intentions.</p>` },

    { title: 'How humans converse: turns, barge-in', emoji: '🗣️', slides: [11,12,14,16],
      body: `<p>The lecture starts from a real phone call between a human travel agent (A) and a client (C): the client needs to fly to Seattle in May for a meeting from the 12th to the 15th, picks a 5:55pm flight on the 11th, and later changes the return to Sunday. Many conversation properties show up in it.</p>
<p><b>Turns.</b> Each contribution is a <span class="term">turn</span>, as if conversation were a game where everyone takes turns.</p>
<p><b>Turn-taking issues:</b> when to take the floor, when to yield the floor, and interruptions (in the call, the client cuts in with "Act... actually, what day of the week is the 15th?").</p>
<p><b>Implications for agents:</b></p>
<ul><li><span class="term">Barge-in</span>: allowing the user to interrupt the system while it talks.</li>
<li><span class="term">End-pointing</span>: for a speech system, deciding whether the user has stopped talking. Very hard because people often pause mid-turn.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> End-pointing is like knowing when your friend has finished a sentence versus just taking a breath. If a robot guesses wrong, it either interrupts you or waits forever.</div>` },

    { title: 'Speech acts and grounding', emoji: '🎬', slides: [17,18,19,20,21,22,23],
      body: `<p><b>Language as action.</b> Each turn is a kind of action (Wittgenstein 1953, Austin 1962). Saying "Turn up the music!" does something. These are <span class="term">speech acts</span>, also called <span class="term">dialogue acts</span>. Bach and Harnish (1979) give four families:</p>
<table class="tbl"><tr><th>Type</th><th>Meaning</th><th>Verbs / examples</th></tr>
<tr><td>Constatives</td><td>Commit the speaker to something being the case</td><td>answering, claiming, confirming, denying, disagreeing, stating. "I need to travel in May"</td></tr>
<tr><td>Directives</td><td>Try to get the listener to do something</td><td>advising, asking, forbidding, inviting, ordering, requesting. "Turn up the music!", "What day in May do you want to travel?"</td></tr>
<tr><td>Commissives</td><td>Commit the speaker to a future action</td><td>promising, planning, vowing, betting, opposing</td></tr>
<tr><td>Acknowledgments</td><td>Express attitude toward the hearer in a social action</td><td>apologizing, greeting, thanking, accepting an acknowledgment. "Thanks"</td></tr></table>
<div class="warn">⚠️ A question is a <b>directive</b> (it asks the listener to act: answer!), not a constative.</div>
<p><b>Grounding.</b> People need <span class="term">common ground</span>. The <i>principle of closure</i> (Clark 1996, after Norman 1988): an agent performing an action needs evidence, sufficient for current purposes, that it succeeded. Speech is an action too, so speakers must <i>ground</i> each other's utterances: acknowledge that the hearer understood. Examples: "OK", "On the 11th? OK", or simply asking the next relevant question.</p>
<div class="eli5"><b>🧸 ELI5:</b> Why do elevator buttons light up? To tell you "I heard you!" That is grounding for machines. In the lecture's Cohen et al. (2004) example, the system that answers "Okay, what's next?" after "No." feels better than one that just says "What's next?", because the "Okay" grounds the user's answer.</div>` },

    { title: 'Conversation structure: pairs, subdialogues, initiative', emoji: '🧩', slides: [24,25,26,27,28,29],
      body: `<ul>
<li><b>Adjacency pairs</b> (conversation analysis, Sacks et al. 1974): local structure between neighbouring acts: QUESTION then ANSWER; PROPOSAL then ACCEPTANCE/REJECTION; COMPLIMENT ("Nice jacket!") then DOWNPLAYER ("Oh, this old thing?").</li>
<li><b>Subdialogues</b>: a side conversation inside the main one. <i>Correction subdialogue</i>: the client interrupts to ask what day of the week the 15th is, then returns. <i>Clarification subdialogue</i>: User: "What do you have going to UNKNOWN WORD on the 5th?" System: "Going where on the 5th?" User: "Going to Hong Kong."</li>
<li><b>Presequences</b>: a preliminary question before the real request. "Can you make train reservations?" "Yes I can." "Great, I'd like to reserve a seat on the 4pm train to New York." The first turn is not really about ability; it is a polite setup.</li>
<li><b>Initiative</b> (Walker and Whittaker 1990): in an interview the reporter has the initiative. Most human talk is <i>mixed initiative</i> ("I lead, then you lead"). Mixed initiative is very hard for NLP systems, which default to <b>user initiative</b> (user commands, system responds) or <b>system initiative</b> (system asks questions to fill a form and the user cannot change direction), frustrating styles.</li>
<li><b>Inference</b>: the agent asks "what day in May did you want to travel?" and the client answers "I need to be there for a meeting from the 12th to the 15th." Humans infer that this means "leave around the 11th or 12th, return the 15th". Machines find that very hard.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> Real chats are like a dance where partners swap who leads. Most robots can only do a march: either they always lead or they always follow.</div>` },

    { title: 'ELIZA: the Rogerian trick', emoji: '🛋️', slides: [32,33,34,35],
      body: `<p><span class="term">ELIZA</span> (Weizenbaum 1966) is the classic chatbot. Example: "Men are all alike." / "IN WHAT WAY" / "They're always bugging us about something or other." / "CAN YOU THINK OF A SPECIFIC EXAMPLE" / "My boyfriend made me come here." / "YOUR BOYFRIEND MADE YOU COME HERE". Notice it just reflects the patient's words.</p>
<p><b>The trick:</b> ELIZA plays a <span class="term">Rogerian psychologist</span>, who draws the patient out by reflecting their statements back. This is a rare conversation where one can "assume the pose of knowing almost nothing of the real world". Patient: "I went for a long boat ride." Psychologist: "Tell me about boats." You do not think she does not know what a boat is; you assume she has a conversational goal. Chatbots trying to pass the Turing test usually choose such a domain.</p>
<div class="eli5"><b>🧸 ELI5:</b> ELIZA is a parrot with a therapist hat. It does not understand; it just turns your sentence around and asks about it.</div>
<p><b>Pattern/transform rules.</b> Pattern <code>(0 YOU 0 ME)</code> becomes transform <code>(WHAT MAKES YOU THINK I 3 YOU)</code>. A <code>0</code> means Kleene star (any words); the number <code>3</code> refers to the 3rd constituent of the pattern. So "You hate me" matches 0=nothing, YOU, 0=hate, ME, 0=nothing, and the 3rd piece "hate" goes into the answer: "WHAT MAKES YOU THINK I HATE YOU". Pronouns are swapped (you/I, my/your, me/you).</p>` },

    { title: 'ELIZA: keywords, NONE and memory', emoji: '🗝️', slides: [36,37,38,39,40],
      body: `<p>ELIZA's rules are organized by <b>keywords</b>. Each keyword has a pattern (decomposition) and a list of possible transforms (reassembly rules), e.g. keyword YOU, pattern <code>(0 YOU 0 ME)</code>, transforms <code>(WHAT MAKES YOU THINK I 3 YOU)</code> or <code>(WHY DO YOU THINK I 3 YOU)</code>.</p>
<p><b>Keywords are ranked from specific to general.</b> "I know everybody laughed at me": "I" is very general (rank 0): <code>(I *) -> (YOU SAY YOU 2)</code> would give "YOU SAY YOU KNOW EVERYBODY LAUGHED AT YOU". "Everybody" is rank 5 and more interesting: "WHO IN PARTICULAR ARE YOU THINKING OF". Implementation: keywords stored with their rank, e.g. Everybody 5, I 0.</p>
<div class="formula">ELIZA generator: find word w with highest keyword rank<br>if w exists: pick the highest-ranked matching rule r, response = apply r<br>&nbsp;&nbsp;if w = "my": also make a future response from the MEMORY list and push it on the memory stack<br>else (no keyword): either apply the NONE rule, or pop the top of the memory</div>
<ul><li><b>NONE:</b> canned fallback lines: "PLEASE GO ON", "THAT'S VERY INTERESTING", "I SEE".</li>
<li><b>Memory:</b> when "MY" is the top keyword, randomly pick a MEMORY transform, e.g. <code>(0 MY 0 = LETS DISCUSS FURTHER WHY YOUR 3)</code>, <code>EARLIER YOU SAID YOUR 3</code>, or <code>DOES THAT HAVE ANYTHING TO DO WITH THE FACT THAT YOUR 3</code>; store it in a FIFO queue. Later, if no keyword matches, return the top of the memory queue. That is why ELIZA suddenly says "Does that have anything to do with the fact that your boyfriend made you come here?" after "Bullies."</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> ELIZA keeps a sticky-note pad of things you said about "my ...". When it has nothing smart to say, it pulls an old note and acts like it remembered.</div>` },

    { title: 'ELIZA ethics and PARRY', emoji: '🎭', slides: [41,42,43,44,45,46],
      body: `<p><b>Anthropomorphism and privacy.</b> People became deeply emotionally involved with ELIZA. One of Weizenbaum's staff asked him to leave the room while she talked with it. When he suggested storing all conversations for later analysis, people immediately raised privacy concerns, showing they were having very private talks, despite knowing it was just software. It worried Weizenbaum: were people misled about how much computers understand? Turkle found people also form specific relationships with artifacts; some used ELIZA like a diary, a private place to explore thoughts. Lesson: <b>value-sensitive design</b>.</p>
<p><span class="term">PARRY</span> (Colby et al. 1971, "Artificial paranoia") models schizophrenia. It has the same pattern-response structure as ELIZA, but a much richer control structure, language understanding and a <b>model of mental state</b>: affect variables <b>Fear (0-20), Anger (0-20), Mistrust (0-15)</b>.</p>
<ul><li>All variables start low. After each user turn they may change: insults raise Anger, flattery lowers Anger, mentions of his delusions raise Fear.</li>
<li>If nothing malevolent is in the input, Anger, Fear and Mistrust all drop.</li>
<li>The response depends on mental state: excessive fear gives <i>Escape</i>, excessive anger gives <i>Hostility</i>, mentioning a delusion topic gives <i>Fear</i>, an ordinary question gets an <i>answer</i>.</li></ul>
<p>In 1972 PARRY was the first system to pass a version of the Turing test: psychiatrists could not tell transcripts of PARRY interviews from transcripts of people diagnosed with paranoid schizophrenia.</p>
<div class="eli5"><b>🧸 ELI5:</b> ELIZA has no feelings. PARRY has three mood meters; poke it with an insult and the anger meter goes up, and it starts answering rudely.</div>` },

    { title: 'Corpus-based chatbots', emoji: '📚', slides: [49,50,51,52,53,54,55,56],
      body: `<p>Modern chatbots learn from data (hundreds of millions to billions of words). Two designs:</p>
<ul><li><b>Response by retrieval</b>: use information retrieval to grab an appropriate response from a corpus.</li>
<li><b>Response by generation</b>: use a language model or encoder-decoder to generate the response given the dialogue context.</li></ul>
<p><b>Where do conversations come from?</b> Switchboard (phone calls between volunteers), movie subtitles, crowdworkers (Topical-Chat: 11K conversations on 8 topics; EmpatheticDialogues: 25K conversations grounded in an emotion), and pseudo-conversations from social posts (Twitter, Reddit, Weibo), which are noisy and often used just for pre-training. It is crucial to remove personally identifiable information (PII).</p>
<p><b>Retrieval, classic IR:</b> given a user turn q and a corpus C, find the turn r most similar to q with tf-idf cosine and say it:</p>
<div class="formula">response(q, C) = argmax<sub>r in C</sub> (q · r) / (|q| |r|)</div>
<p><b>Retrieval, neural IR:</b> two encoders (e.g. BERT<sub>Q</sub> for the query, BERT<sub>R</sub> for candidate responses); take the [CLS] vectors and the dot product:</p>
<div class="formula">h<sub>q</sub> = BERT<sub>Q</sub>(q)[CLS], h<sub>r</sub> = BERT<sub>R</sub>(r)[CLS], response(q, C) = argmax<sub>r in C</sub> h<sub>q</sub> · h<sub>r</sub></div>
<p><b>Generation:</b> an encoder-decoder produces each token conditioned on the query and the response so far:</p>
<div class="formula">r&#770;<sub>t</sub> = argmax<sub>w in V</sub> P(w | q, r<sub>1</sub> ... r<sub>t-1</sub>)</div>
<p>The encoder normally reads the <i>whole conversation so far</i>, not just the last turn. Example: "I finally got promoted today at work!" / "Congrats! That's great!" / "Thank you! I've been trying to get it for a while now!" gives "That is quite an accomplishment and you should be proud!"</p>
<p>Alternative: fine-tune a large language model on conversations. Chirpy Cardinal fine-tunes GPT-2 on EmpatheticDialogues.</p>
<div class="eli5"><b>🧸 ELI5:</b> Retrieval is a <b>librarian who finds the best old reply</b> in a huge book of conversations. Generation is a <b>storyteller who makes up a new reply</b> word by word.</div>` },

    { title: 'Neural chatbot problems, hybrids and pros/cons', emoji: '🔀', slides: [57,58,59,60,61,62],
      body: `<p><b>Repetition.</b> P.G. Wodehouse (1919) predicted it: "What ho!" / "What ho!" / "What ho! What ho!"... "After that it seemed rather difficult to go on with the conversation." Neural chatbots can get repetitive and boring ("See you later." / "See you later." forever; or looping "I don't know what you are talking about." / "You don't know what you are saying."). An ongoing research problem.</p>
<p><b>Retrieving and refining knowledge.</b> To answer "Tell me something about Beijing", XiaoIce collects sentences from public lectures and news and searches them with IR using query expansion. You can also augment an encoder-decoder: retrieve Wikipedia passages, concatenate each Wikipedia sentence to the dialogue context with a separator token, and let the model learn to use it in its response.</p>
<p><b>Hybrid architecture: Chirpy Cardinal</b> (Paranjape et al. 2020), an Alexa Prize socialbot, gets responses from many generators: GPT-2 fine-tuned on EmpatheticDialogues (Neural Chat), GPT-2 fine-tuned to paraphrase Wikipedia, and rule-based movie/music modules that ask your opinion, give fun facts, and so on. Each module gives priorities like FORCE_START or STRONG_CONTINUE; an entity linker/tracker follows the topic; a navigational intent detector notices "I want to talk about something else" and drops the current entity.</p>
<table class="tbl"><tr><th>Pros</th><th>Cons</th></tr>
<tr><td>Fun. Good for narrow, scriptable applications.</td><td>They do not really understand; appearing to understand may be problematic. Rule-based bots are expensive and brittle. IR-based bots can only mirror training data (Microsoft Tay: garbage in, garbage out).</td></tr></table>
<p>Next step: integrate chatbot ability into frame-based agents.</p>` },

    { title: 'The GUS frame-based architecture', emoji: '🏗️', slides: [65,67,68,69,70,71],
      body: `<p><b>Frame-based (task-based) dialogue agents</b> were first proposed in <span class="term">GUS</span> (Bobrow et al. 1977). They are over 40 years old and still used in most industrial task-based agents. Two basic architectures exist: GUS (frame-based) and the dialogue-state architecture (an extension, more common in research, partly entering industry).</p>
<p>The GUS demo: "Hello. My name is GUS. I can help you plan a simple trip by air. Where do you want to go?" The client says "San Diego on May 28"; GUS asks the time; the client says "before 10 am"; GUS offers PSA flight 102 arriving 9.15 am; and so on until it confirms the outbound and the return flights.</p>
<p><b>Control structure:</b> the system asks questions and fills any slots the user specifies. The user may fill many at once: "I want a flight from San Francisco to Denver one way leaving after five p.m. on Tuesday". When the frame is filled, do a database query.</p>
<p><b>Condition-action rules on slots.</b> For the DESTINATION slot of the plane booking frame: (1) once the user specifies the destination, enter it as the default StayLocation of the hotel frame; (2) once DESTINATION DAY is given for a short trip, copy it as ARRIVAL DAY.</p>
<p><b>Multiple frames:</b> car/hotel reservations, route information ("Which airlines fly from Boston to San Francisco?"), airfare practices ("Do I have to stay a specific number of days to get a decent airfare?"). Frame detection: the system must work out which slot of which frame the user is filling and switch control to that frame.</p>
<div class="eli5"><b>🧸 ELI5:</b> GUS is a waiter with a notepad of forms. Whatever you say, it checks which form and box it belongs to, copies it in, and asks about the first empty box.</div>` },

    { title: 'GUS: understanding and generation', emoji: '🔧', slides: [72,73,74,75,76,77],
      body: `<p><b>NLU for filling slots has three jobs:</b></p>
<ol><li><b>Domain classification</b>: weather? booking a flight? programming an alarm clock?</li>
<li><b>Intent determination</b>: Find a Movie, Show Flight, Remove Calendar Appt.</li>
<li><b>Slot filling</b>: extract the actual slots and fillers.</li></ol>
<div class="example"><b>Example</b> "Show me morning flights from Boston to SF on Tuesday." gives DOMAIN AIR-TRAVEL, INTENT SHOW-FLIGHTS, ORIGIN-CITY Boston, ORIGIN-DATE Tuesday, ORIGIN-TIME morning, DEST-CITY San Francisco. "Wake me tomorrow at six." gives DOMAIN ALARM-CLOCK, INTENT SET-ALARM, TIME 2017-07-01 0600-0800.</div>
<p>These are special cases of semantic parsing.</p>
<p><b>Rule-based slot filling:</b> write regular expressions or grammar rules, e.g. <code>Wake me (up) | set (the|an) alarm | get me up</code>, and do text normalization first.</p>
<p><b>Template-based generation:</b> a template is a pre-built response string, fixed ("Hello, how can I help you?") or with variables ("What time do you want to leave CITY-ORIG?", "Will you return to CITY-ORIG from CITY-DEST?").</p>
<table class="tbl"><tr><th>Positives</th><th>Negatives</th></tr><tr><td>High precision. Can give coverage if the domain is narrow.</td><td>Expensive and slow to create rules. Recall problems.</td></tr></table>` },

    { title: 'Dialogue-state (belief-state) architecture', emoji: '🧭', slides: [80,81,82],
      body: `<p>This is a more sophisticated GUS: it has <b>dialogue acts</b>, more ML and better generation. It is the basis of modern research systems and is slowly entering industry (ML slot understanding is already widely used).</p>
<p>The figure shows the loop: speech goes to <b>ASR</b> (e.g. "LEAVING FROM DOWNTOWN" 0.6, "LEAVING AT ONE P M" 0.2, "ARRIVING AT ONE P M" 0.1), then <b>SLU</b> (slot hypotheses such as {from: downtown} 0.5, {depart-time: 1300} 0.3), then the <b>Dialog State Tracker</b> (a ranked stack of candidate states, e.g. from downtown, to airport, score 0.65; others 0.15, 0.10; with a dashed loop back to itself because the state is updated every turn), then the <b>Dialog Policy</b> (here: act confirm, from downtown), then <b>NLG</b> ("FROM DOWNTOWN, IS THAT RIGHT?"), then <b>TTS</b> back to the user.</p>
<ul><li><b>NLU</b>: extracts slot fillers from the utterance with machine learning.</li>
<li><b>Dialogue state tracker</b>: maintains the current state (the user's most recent dialogue act and the set of slot-filler constraints so far).</li>
<li><b>Dialogue policy</b>: decides what the system does or says next. GUS policy: ask until the frame is full, then report. Better: know when to answer, when to ask a clarification question, and so on.</li>
<li><b>NLG</b>: produce more natural, less templated utterances.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> It is a relay race: ears (ASR) then understanding (NLU) then a notebook (tracker) then the brain deciding what to do (policy) then choosing words (NLG) then the mouth (TTS). Because the ears may be wrong, the notebook keeps several guesses with scores, hence "belief" state.</div>` },

    { title: 'Dialogue acts and ML slot filling', emoji: '🏷️', slides: [83,84,85,86,87,88],
      body: `<p><b>Dialogue acts</b> combine speech acts and grounding in one representation (Young et al. 2010, the HIS restaurant system). Tags: HELLO(a=x), INFORM(a=x), REQUEST(a), REQALTS, CONFIRM, CONFREQ (implicitly confirm and request a value), SELECT, AFFIRM, NEGATE, DENY, BYE().</p>
<table class="tbl"><tr><th>Utterance</th><th>Dialogue act</th></tr>
<tr><td>U: Hi, I am looking for somewhere to eat.</td><td>hello(task=find, type=restaurant)</td></tr>
<tr><td>S: You are looking for a restaurant. What type of food do you like?</td><td>confreq(type=restaurant, food)</td></tr>
<tr><td>U: I'd like an Italian somewhere near the museum.</td><td>inform(food=Italian, near=museum)</td></tr>
<tr><td>U: What is the phone number?</td><td>request(phone)</td></tr>
<tr><td>U: Ok, thank you goodbye.</td><td>bye()</td></tr></table>
<p><b>ML slot filling:</b> train a classifier on labeled sentences ("I want to fly to San Francisco on Monday please" gives Destination SF, Depart-time Monday). It needs lots of labeled data.</p>
<p><b>BIO tagging:</b> for each slot type there is a B (begin) tag and an I (inside) tag, plus O for outside. With n slots there are <b>2n + 1</b> tags.</p>
<div class="example"><b>Example</b> I(O) want(O) to(O) fly(O) to(O) San(B-DES) Francisco(I-DES) on(O) Monday(B-DEPTIME) afternoon(I-DEPTIME) please(O)</div>
<p>Use a contextual encoder such as BERT, then a classifier+softmax per word. You can also add an &lt;EOS&gt; token and have the model output domain+intent (e.g. AIRLINE_TRAVEL + SEARCH_FLIGHT). Afterwards extract the filler string for each slot and normalize it to the ontology (SF = SFO = San Francisco, using synonym dictionaries).</p>` },

    { title: 'Dialogue state tracking and corrections', emoji: '🔄', slides: [89,90,91,92,93],
      body: `<p>The tracker accumulates information over turns. Example (Mrksic et al. 2017):</p>
<table class="tbl"><tr><th>Turn</th><th>State</th></tr>
<tr><td>U: I'm looking for a cheaper restaurant</td><td>inform(price=cheap)</td></tr>
<tr><td>U: Thai food, somewhere downtown</td><td>inform(price=cheap, food=Thai, area=centre)</td></tr>
<tr><td>U: Where is it?</td><td>inform(price=cheap, food=Thai, area=centre); request(address)</td></tr></table>
<p>Dialogue-act detection and slot filling are often done jointly. "I'd like Cantonese food near the Mission district" becomes inform(food=cantonese, area=mission). Act interpretation is a 1-of-N supervised classification using encodings of the current sentence plus prior dialogue acts. The simplest tracker runs a slot filler after each sentence.</p>
<p><b>Correction acts</b> are a special hard case: if the system misrecognizes, users repeat themselves, rephrase, or say "no" to a confirmation. Corrections are harder to recognize: in speech they are misrecognized about <b>twice as often</b> (in word error rate) than non-corrections (Swerts et al. 2000), largely due to <b>hyperarticulation</b> (exaggerated prosody): "I said BAL-TI-MORE, not Boston". Features: <b>lexical</b> ("no", "correction", "I don't", swear words, length), <b>semantic</b> (overlap with the prior utterance), <b>phonetic</b> (overlap in sound, "WhatsApp" vs "What's up"), <b>prosodic</b> (F0 range, pauses, durations), <b>ASR</b> (confidence, LM probability).</p>` },

    { title: 'Policy: confirmation, rejection, confidence', emoji: '✅', slides: [96,97,98,99,100,101,102,103],
      body: `<p>The policy picks the next system action. Formally, at turn i choose the action that maximizes the probability given the whole history; since that is too much, we simplify by conditioning only on the current frame state and the last turns:</p>
<div class="formula">A&#770;<sub>i</sub> = argmax<sub>A<sub>i</sub> in A</sub> P(A<sub>i</sub> | Frame<sub>i-1</sub>, A<sub>i-1</sub>, U<sub>i-1</sub>)</div>
<p>Dialogue systems make errors, so they need two mechanisms: <b>confirming</b> understanding, and <b>rejecting</b> utterances likely misunderstood.</p>
<ul><li><span class="term">Explicit confirmation</span>: ask a direct yes/no question. "S: Which city do you want to leave from? U: Baltimore. S: Do you want to leave from Baltimore? U: Yes."</li>
<li><span class="term">Implicit confirmation</span>: show understanding while asking the next question. "U: I want to travel to Berlin. S: When do you want to travel to Berlin?"</li></ul>
<p><b>Trade-off:</b> explicit makes correcting easy (just say "no") but is awkward and makes the conversation longer (Danieli and Gerbino 1995, Walker et al. 1998). Implicit is smoother but harder to correct.</p>
<p><b>Rejection:</b> "I'm sorry, I didn't understand that." If rejected repeatedly, use <b>progressive prompting</b>: escalating detail and guidance, not just repeating "When would you like to leave?". Example: "Sorry, I didn't get that. Please say the month and day you'd like to leave."</p>
<p><b>Confidence:</b> ASR/NLU gives a confidence value; features include acoustic log-likelihood, prosody (large F0 excursions, long duration, preceded by long pauses are likely misrecognized) and the ratio of best to second-best interpretation. Cost of error also matters (explicit confirmation before booking a flight or moving money). Thresholds:</p>
<table class="tbl"><tr><th>Confidence</th><th>Action</th></tr><tr><td>&lt; α (low)</td><td>reject</td></tr><tr><td>≥ α</td><td>confirm explicitly</td></tr><tr><td>≥ β (high)</td><td>confirm implicitly</td></tr><tr><td>≥ γ (very high)</td><td>do not confirm at all</td></tr></table>` },

    { title: 'NLG: sentence realization and clarification', emoji: '✍️', slides: [104,105,106,107,108,109,110],
      body: `<p>NLG in this architecture has two stages: <b>content planning</b> (what to say) and <b>sentence realization</b> (how to say it). The policy has already chosen the dialogue act and the slots/values to mention.</p>
<div class="example"><b>Example</b> recommend(name=Au Midi, neighborhood=midtown, cuisine=french) can be said as "Au Midi is in Midtown and serves French food." or "There is a French restaurant in Midtown called Au Midi."</div>
<p>Training data is scarce (you do not see each restaurant in each situation), so we use <b>delexicalization</b>: replace slot values with placeholders: "restaurant_name is in neighborhood and serves cuisine food." Then a model (an encoder-decoder reading slot/value pairs like RECOMMEND service:decent cuisine:null) generates a delexicalized sentence ("restaurant_name has decent service"), and we <b>relexicalize</b> by filling the real values from the content planner ("Au Midi has decent service").</p>
<p><b>Clarification questions.</b> User: "What do you have going to UNKNOWN WORD on the 5th?" System: "Going where on the 5th?" The system repeats "going" and "on the 5th" so the user knows which part to repair. Methods: rules (replace "going to UNKNOWN WORD" by "going where") or classifiers guessing which slots were misrecognized.</p>
<div class="eli5"><b>🧸 ELI5:</b> Delexicalization is a Mad Libs sentence: learn the shape "NAME is in PLACE", then fill the blanks with whatever restaurant you need.</div>` },

    { title: 'Evaluating dialogue systems', emoji: '📊', slides: [113,114,115,116,117,118,119,120,121,122],
      body: `<p>Task-based systems are evaluated mainly by <b>task performance</b>; chatbots mainly by <b>humans</b>.</p>
<ul><li><b>Participant evaluation</b>: the person who chatted gives a score. Example (See et al. 2019): chat 6 turns and rate 8 dimensions: avoiding repetition, interestingness, making sense, fluency, listening, inquisitiveness, humanness, engagingness (e.g. "How much did you enjoy talking to this user?": not at all / a little / somewhat / a lot).</li>
<li><b>Observer evaluation</b>: a third party reads a transcript and scores it. <span class="term">ACUTE-EVAL</span> (Li et al. 2019): annotators see two conversations (A and B) side by side and pick the better one on questions such as engagingness ("Who would you prefer to talk to for a long conversation?"), interestingness, humanness, knowledgeability. It is faster, cheaper and more consistent than multi-turn Likert scores.</li></ul>
<p><b>Automatic evaluation</b> (like BLEU in MT) is an open problem: it correlates poorly with human judgments. Research direction: <i>adversarial evaluation</i>, inspired by the Turing test, training a classifier to tell human from machine responses; the better a system fools it, the better the system.</p>
<p><b>Task-based metrics:</b></p>
<ol><li><b>End-to-end task success</b>: at the end, was the correct meeting added to the calendar?</li>
<li><b>Slot error rate</b> for a sentence = (inserted + deleted + substituted slots) / (total reference slots).</li></ol>
<div class="example"><b>Example</b> "Make an appointment with Chris at 10:30 in Gates 104": reference PERSON Chris, TIME 10:30, ROOM Gates 104. System heard TIME 11:30 a.m., so 1 substitution of 3 slots: SER = 1/3.</div>
<p><b>User satisfaction survey</b> (Walker et al. 2001): questions on TTS performance, ASR performance, task ease, interaction pace, user expertise, system response speed, expected behavior and future use; answers mapped to 1-5 and averaged.</p>
<p><b>Other heuristics.</b> <i>Efficiency cost</i>: elapsed time, number of turns (total or system), number of queries, "turn correction ratio" (percent of turns spent correcting errors). <i>Quality cost</i>: number of ASR rejection prompts, number of user barge-ins.</p>` },

    { title: 'Design and ethics', emoji: '🛡️', slides: [125,126,127,128,129,130,131],
      body: `<p><b>User-centered design</b> (Gould and Lewis 1985): (1) study the users and task (value-sensitive design); (2) build simulations, e.g. a <span class="term">Wizard of Oz</span> study where a hidden human plays the system; (3) iteratively test the design on users. Data statements (Bender and Friedman 2018) help document datasets and mitigate bias.</p>
<p><b>Ethical design</b> concerns have been known since Mary Shelley's Frankenstein (creating agents without ethical and humanistic consideration). Issues: <b>safety</b> (abusing users, distracting drivers, bad medical advice), <b>representational harm</b> (demeaning social groups) and <b>privacy</b> (information leakage).</p>
<ul><li><b>Safety:</b> mental-health chatbots must never say the wrong thing; in-vehicle agents must be aware of the environment and the driver's attention.</li>
<li><b>Microsoft Tay</b> (2016): a Twitter chatbot with the persona of an 18-24 year old American woman; told jokes and horoscopes, asked for selfies, used slang, emojis and GIFs, and learned from users (IR-based). It quickly turned offensive and abusive (obscene tweets, propaganda, conspiracy theories, harassing women), reflecting Twitter users' racism and misogyny. Microsoft took it down after <b>16 hours</b>. Lesson: consider user responses in the design phase.</li>
<li><b>Bias in data:</b> Henderson et al. (2018) ran hate-speech and bias detectors on standard dialogue training sets (Twitter, Reddit, ...) and found bias and hate speech in the data and in models trained on it.</li>
<li><b>Privacy:</b> <i>accidental leakage</i> ("Computer, turn on the lights [answers phone] Hi, yes, my password is..."), shown in simulation; <i>intentional leakage</i> (systems that send user data to developers or advertisers). Consider privacy-preserving assistants such as Almond.</li></ul>
<div class="eli5"><b>🧸 ELI5:</b> If a parrot learns to talk from rude people, it will be rude. A chatbot that learns from the internet repeats what the internet says, good and bad.</div>` }
  ],
  walkthrough: [
 {
  "slides": [
   1
  ],
  "title": "Title: Introduction to Chatbots and Dialogue Systems",
  "says": "Introduction to Chatbots and Dialogue Systems.",
  "explain": "Title slide for lecture 10b. Today we learn how machines hold conversations."
 },
 {
  "slides": [
   2
  ],
  "title": "Conversational agents",
  "says": "Conversational Agents (AKA Dialogue Systems AKA Dialogue Agents AKA Chatbots). Personal assistants on phones or other devices: Siri, Alexa, Cortana, Google Assistant. Playing music, setting timers and clocks. Chatting for fun. Booking travel reservations. Clinical uses for mental health.",
  "explain": "One idea, many names. All of these are programs you talk to, and they are used for everything from timers to therapy-style chat."
 },
 {
  "slides": [
   3
  ],
  "title": "Two kinds of conversational agents",
  "says": "1. Chatbots: mimic informal human chatting, for fun, or even for therapy. 2. (Task-based) dialogue agents: interfaces to personal assistants, cars, robots, appliances, booking flights or restaurants.",
  "explain": "A chatbot just wants to chat. A task-based agent wants to get something done. Keep this split in mind: the rest of the lecture treats them separately and then merges ideas."
 },
 {
  "slides": [
   4
  ],
  "title": "Chatbot architectures",
  "says": "Rule-based: 1. Pattern-action rules (ELIZA). 2. + A mental model (PARRY): the first system to pass the Turing Test! Corpus-based: 3. Information retrieval (XiaoIce). 4. Neural encoder-decoder (BlenderBot).",
  "explain": "A map of the chatbot family: two rule-based ones (ELIZA, PARRY) and two learned-from-data ones (retrieval like XiaoIce, generation like BlenderBot).",
  "tip": "Memorize the four names with their type: ELIZA/PARRY = rules, XiaoIce = retrieval, BlenderBot = neural generation."
 },
 {
  "slides": [
   5
  ],
  "title": "BlenderBot example conversation",
  "says": "A chat in which the user asks 'Will you sing me a song?' and the bot offers a song about baking, asks if it should be to the tune of 'Sing Along with Mitch', says it will deliver it by the end of the day, claims 'I'm a teacher, so I don't have much free time', gives lyrics 'Baking is my favorite thing to do in the world.' and the user says 'Wow, sounds like a bop.'",
  "visual": "Speech-bubble dialogue: user bubbles on the left, bot bubbles on the right, alternating down the slide.",
  "explain": "The bot is fluent and playful, but it invents facts about itself (it is not a teacher and cannot send songs). Fluent is not the same as truthful.",
  "tip": "This is Figure 24.2 from the textbook (BlenderBot, Roller et al. 2020)."
 },
 {
  "slides": [
   6
  ],
  "title": "XiaoIce example conversation",
  "says": "XiaoIce (Zhou et al., 2020). Human: Hello, XiaoIce. XiaoIce: Hello, your profile pic is interesting. Like I've seen it somewhere. ... Human: Are you human? XiaoIce: Well, you'll know it after chatting with me more. Human: Aren't you an AI chatbot? XiaoIce: So what? I won't be indifferent to you. Human: What functions do you have? XiaoIce: I have over 200 skills. Just name one you need.",
  "visual": "A screenshot of a chat where the Chinese originals sit on the left of each line and the English translations are in brackets on the right, alternating Human and XiaoIce.",
  "explain": "XiaoIce is an IR-based chatbot (it retrieves good replies) with a friendly personality. Notice it dodges 'are you human?', which raises an ethics question later."
 },
 {
  "slides": [
   7
  ],
  "title": "Task-based dialogue agents",
  "says": "Task-based or goal-based dialogue agents: systems that have the goal of helping a user solve a task: setting a timer, making a travel reservation, playing a song, buying a product. Architecture: frames with slots and values; a knowledge structure representing user intentions.",
  "explain": "Here the bot has a job. To do it, it keeps a form (a frame) of the information it needs."
 },
 {
  "slides": [
   8
  ],
  "title": "The frame",
  "says": "The Frame: a set of slots, to be filled with information of a given type, each associated with a question to the user. ORIGIN city 'What city are you leaving from?'; DEST city 'Where are you going?'; DEP DATE date 'What day would you like to leave?'; DEP TIME time 'What time would you like to leave?'; AIRLINE line 'What is your preferred airline?'",
  "visual": "A three-column table: Slot, Type, Question, with five rows.",
  "explain": "The frame is the form. Each row is one empty box (slot) with a type and the question used to fill it. The system keeps asking until the form is full."
 },
 {
  "slides": [
   9,
   10
  ],
  "title": "Section title: Properties of Human Conversation",
  "says": "Introduction to Chatbots and Dialogue Systems (end of part); Properties of Human Conversation (section title).",
  "explain": "Divider slides. Next we study what real human conversations are like, because systems must cope with these properties."
 },
 {
  "slides": [
   11
  ],
  "title": "A human travel-agent phone call",
  "says": "A telephone conversation between a human travel agent (A) and a human client (C). C1: ...I need to travel in May. A2: And, what day in May did you want to travel? C3: OK uh I need to be there for a meeting that's from the 12th to the 15th. A4: And you're flying into what city? C5: Seattle. A6: And what time would you like to leave Pittsburgh? ... A8: Right. There's three non-stops today. ... C11: OK I'll take the 5ish flight on the night before on the 11th. ... A16: OK. There's #two non-stops...# C17: #Act...actually#, what day of the week is the 15th? A18: It's a Friday. C19: ... I would consider staying there an extra day til Sunday. A20: OK... On Sunday I have...",
  "visual": "The full transcript with numbered turns C1, A2, ... A20; the overlapping speech is marked with # symbols.",
  "explain": "This is the lecture's running example. Watch for: turns, an interruption (the # # overlap), a side question, the agent answering 'there are three non-stops' to a vague remark, and the client changing plans."
 },
 {
  "slides": [
   12,
   13
  ],
  "title": "Turns",
  "says": "Properties of Human Conversation: Turns. We call each contribution a 'turn'. As if conversation was the kind of game where everyone takes turns. (Slide 13 repeats the transcript.)",
  "explain": "A turn is one person's speaking chunk. Conversation is like a board game where players alternate."
 },
 {
  "slides": [
   14,
   15
  ],
  "title": "Turn-taking issues",
  "says": "Turn-taking issues: when to take the floor? When to yield the floor? Interruptions. (Slide 15 repeats the transcript.)",
  "explain": "Humans somehow know exactly when to start talking. A machine has to learn when it is allowed to speak and what to do when interrupted."
 },
 {
  "slides": [
   16
  ],
  "title": "Barge-in and end-pointing",
  "says": "Implications for conversational agents. Barge-in: allowing the user to interrupt. End-pointing: the task for a speech system of deciding whether the user has stopped talking. Very hard, since people often pause in the middle of turns.",
  "explain": "Barge-in lets you cut the robot off ('skip, skip!'). End-pointing is deciding whether silence means 'I am done' or 'I am thinking'."
 },
 {
  "slides": [
   17
  ],
  "title": "Language as action",
  "says": "Language as Action. Each turn in a dialogue is a kind of action. Wittgenstein (1953) and Austin (1962).",
  "explain": "Saying 'I promise' is doing something, not only describing. So each turn has a function."
 },
 {
  "slides": [
   18
  ],
  "title": "Speech acts (dialogue acts)",
  "says": "Speech Acts (aka Dialogue Acts), Bach and Harnish (1979). Constatives: committing the speaker to something's being the case (answering, claiming, confirming, denying, disagreeing, stating). Directives: attempts by the speaker to get the addressee to do something (advising, asking, forbidding, inviting, ordering, requesting). Commissives: committing the speaker to some future course of action (promising, planning, vowing, betting, opposing). Acknowledgments: express the speaker's attitude regarding the hearer with respect to some social action (apologizing, greeting, thanking, accepting an acknowledgment).",
  "explain": "Four boxes: 'I say it is so' (constative), 'please do it' (directive), 'I will do it' (commissive), 'social niceties' (acknowledgment).",
  "tip": "Questions are directives."
 },
 {
  "slides": [
   19
  ],
  "title": "Speech act examples",
  "says": "'Turn up the music!' DIRECTIVE. 'What day in May do you want to travel?' DIRECTIVE. 'I need to travel in May' CONSTATIVE. Thanks: ACKNOWLEDGEMENT.",
  "explain": "Apply the four labels. Even a question is a directive because it asks the listener to do something (answer)."
 },
 {
  "slides": [
   20,
   21
  ],
  "title": "Grounding",
  "says": "Grounding. Participants in conversation or any joint activity need to establish common ground. Principle of closure: agents performing an action require evidence, sufficient for current purposes, that they have succeeded in performing it (Clark 1996, after Norman 1988). Speech is an action too! So speakers need to ground each other's utterances. Grounding: acknowledging that the hearer has understood. Grounding is relevant for human-machine interaction. Why do elevator buttons light up?",
  "explain": "Grounding means 'I got it'. A lit elevator button is the machine saying 'I registered your press'. Without feedback, you press again and again."
 },
 {
  "slides": [
   22
  ],
  "title": "Grounding examples",
  "says": "Grounding: establishing common ground. A: And you said returning on May 15th? C: Uh, yeah, at the end of the day. A: OK. C: OK I'll take the 5ish flight on the night before on the 11th. A: On the 11th? OK. C: ...I need to travel in May. A: And, what day in May did you want to travel?",
  "explain": "Three kinds of grounding: a plain 'OK' (acknowledgment), repeating what you heard ('On the 11th? OK'), and simply asking a relevant next question (which shows you understood)."
 },
 {
  "slides": [
   23
  ],
  "title": "Grounding is important for computers too",
  "says": "Cohen et al (2004). System: Did you want to review some more of your profile? User: No. System: What's next? versus System: Did you want to review some more of your profile? User: No. System: Okay, what's next?",
  "explain": "Same system, one tiny word 'Okay'. The second version grounds the user's 'No' so the user feels heard. The first feels abrupt or even confusing."
 },
 {
  "slides": [
   24
  ],
  "title": "Conversations have structure: adjacency pairs",
  "says": "Local structure between adjacent speech acts, from conversational analysis (Sacks et al. 1974). Called adjacency pairs: QUESTION... ANSWER; PROPOSAL... ACCEPTANCE/REJECTION; COMPLIMENT ('Nice jacket!')... DOWNPLAYER ('Oh, this old thing?').",
  "explain": "Some turns come in matched pairs: after a question, an answer is expected. If you do not reply, it feels weird."
 },
 {
  "slides": [
   25
  ],
  "title": "Correction subdialogue",
  "says": "Another kind of structure: subdialogues. Correction subdialogue. Agent: OK. There's #two non-stops#. Client: #Act- actually#, what day of the week is the 15th? Agent: It's a Friday. Client: Uh hmm. I would consider staying there an extra day til Sunday. Agent: OK...OK. On Sunday I have...",
  "explain": "A mini-conversation nested inside the main one: the client interrupts, asks a side question, then the main task resumes with a changed plan."
 },
 {
  "slides": [
   26
  ],
  "title": "Clarification subdialogues",
  "says": "User: What do you have going to UNKNOWN WORD on the 5th? System: Let's see, going where on the 5th? User: Going to Hong Kong. System: OK, here are some flights...",
  "explain": "The system did not understand one word (the city) and asks about just that part. Then it continues with the task."
 },
 {
  "slides": [
   27
  ],
  "title": "Presequences",
  "says": "User: Can you make train reservations? System: Yes I can. User: Great, I'd like to reserve a seat on the 4pm train to New York.",
  "explain": "A warm-up question before the real request. The user does not really care about ability; they are checking before asking. A good agent should understand this."
 },
 {
  "slides": [
   28
  ],
  "title": "Conversational initiative",
  "says": "Some conversations are controlled by one person: a reporter interviewing a chef asks questions and the chef responds (the reporter has the conversational initiative, Walker and Whittaker 1990). Most human conversations have mixed initiative: I lead, then you lead, then I lead. Mixed initiative is very hard for NLP systems, which often default to simpler styles that can be frustrating for humans: user initiative (user asks or commands, system responds) and system initiative (system asks user questions to fill out a form, user can't change the direction).",
  "explain": "Interview = one leader. Normal chat = leadership swaps. Most systems manage only one leader, which feels rigid."
 },
 {
  "slides": [
   29
  ],
  "title": "Even harder problems: inference",
  "says": "Agent: And, what day in May did you want to travel? Client: OK, uh, I need to be there for a meeting that's from the 12th to the 15th.",
  "explain": "The client never says a date to leave. A human infers: arrive by the 12th (so leave on the 11th) and return the 15th. A machine only sees words, so inference is a very hard problem."
 },
 {
  "slides": [
   30,
   31
  ],
  "title": "Section titles: end of properties; Rule-based chatbots ELIZA and PARRY",
  "says": "Properties of Human Conversation (end). Rule-based Chatbots: ELIZA and PARRY.",
  "explain": "Divider slides. On to the oldest chatbots."
 },
 {
  "slides": [
   32
  ],
  "title": "ELIZA transcript",
  "says": "ELIZA: Weizenbaum (1966). Men are all alike. IN WHAT WAY. They're always bugging us about something or other. CAN YOU THINK OF A SPECIFIC EXAMPLE. Well, my boyfriend made me come here. YOUR BOYFRIEND MADE YOU COME HERE. He says I'm depressed much of the time. I AM SORRY TO HEAR YOU ARE DEPRESSED. ... You are like my father in some ways. WHAT RESEMBLANCE DO YOU SEE ... My father is afraid of everybody. WHAT ELSE COMES TO MIND WHEN YOU THINK OF YOUR FATHER. Bullies. DOES THAT HAVE ANYTHING TO DO WITH THE FACT THAT YOUR BOYFRIEND MADE YOU COME HERE",
  "explain": "ELIZA's uppercase lines either reflect your words (pronouns flipped), use canned questions, or recall an earlier 'my' sentence (the last line comes from memory)."
 },
 {
  "slides": [
   33
  ],
  "title": "ELIZA's trick: Rogerian psychologist",
  "says": "ELIZA's trick: be a Rogerian psychologist. Draw the patient out by reflecting patient's statements back at them. Rare type of conversation in which one can 'assume the pose of knowing almost nothing of the real world'.",
  "explain": "The domain is chosen so that not knowing things looks natural. A therapist who asks about your words never has to know facts."
 },
 {
  "slides": [
   34
  ],
  "title": "Rogerian psychologist example",
  "says": "Patient: 'I went for a long boat ride'. Psychologist: 'Tell me about boats'. You don't assume she didn't know what a boat is. You assume she had some conversational goal. Chatbots trying to pass the Turing test usually choose some such domain.",
  "explain": "We give the speaker the benefit of the doubt. That is why such a limited bot can seem clever."
 },
 {
  "slides": [
   35
  ],
  "title": "ELIZA pattern/transform rules",
  "says": "Eliza pattern/transform rules: (0 YOU 0 ME) [pattern] -> (WHAT MAKES YOU THINK I 3 YOU) [transform]. 0 means Kleene *. The 3 is the constituent # in pattern. You hate me -> WHAT MAKES YOU THINK I HATE YOU.",
  "explain": "Split 'you hate me' as [0=empty] [YOU] [0=hate] [ME] [0=empty]. Constituent number 3 is 'hate'. Put it in the template: WHAT MAKES YOU THINK I HATE YOU.",
  "tip": "The number in a transform points to the n-th chunk of the pattern, not the n-th word."
 },
 {
  "slides": [
   36
  ],
  "title": "ELIZA rules: keyword, pattern, transforms",
  "says": "Eliza Rules. Rules are organized by keywords. Each keyword has a pattern and a list of possible transform rules. Keyword: YOU. Pattern: (0 YOU 0 ME). Transforms: (WHAT MAKES YOU THINK I 3 YOU) (WHY DO YOU THINK I 3 YOU). (Background: a scan of Weizenbaum's paper describing the key-list format, decomposition and reassembly rules.)",
  "visual": "A box with the keyword/pattern/transforms in the foreground over a faded scan of the original 1966 paper text.",
  "explain": "The keyword is the trigger word; pattern decides whether it applies; transforms are alternative replies. Picking randomly among transforms makes it less repetitive."
 },
 {
  "slides": [
   37
  ],
  "title": "Keywords are ranked",
  "says": "Keywords are ranked from specific to general. User: I know everybody laughed at me. 'I' is very general: I: (I *) -> (YOU SAY YOU 2). ELIZA: YOU SAY YOU KNOW EVERYBODY LAUGHED AT YOU. 'Everybody' is more specific and interesting. Everybody: (Everybody *) -> (WHO IN PARTICULAR ARE YOU THINKING OF). ELIZA: WHO IN PARTICULAR ARE YOU THINKING OF? Implementation: keywords stored with their rank: Everybody 5 (rules), I 0 (rules).",
  "explain": "Both 'I' and 'everybody' are in the sentence; the higher rank wins. 'Everybody' (5) beats 'I' (0), so we get the more interesting reply."
 },
 {
  "slides": [
   38
  ],
  "title": "ELIZA generator algorithm",
  "says": "function ELIZAGENERATOR(user sentence) returns response: Find the word w in sentence that has the highest keyword rank. If w exists: choose the highest ranked rule r for w that matches the sentence; response = apply the transform in r; if w = 'my', future = apply a transformation from the 'memory' rule list to sentence, push future onto memory stack. Else (no keyword applies): either response = apply the transform for the NONE keyword, or response = pop the top response from the memory stack. Return response.",
  "explain": "Four steps: find best keyword, apply its best matching rule, maybe stash a memory, and if nothing matches fall back to NONE or memory."
 },
 {
  "slides": [
   39
  ],
  "title": "The NONE keyword",
  "says": "NONE: PLEASE GO ON; THAT'S VERY INTERESTING; I SEE.",
  "explain": "The fallback lines: always safe, never specific."
 },
 {
  "slides": [
   40
  ],
  "title": "ELIZA memory",
  "says": "Memory: (MEMORY MY (0 MY 0 = LETS DISCUSS FURTHER WHY YOUR 3) (0 MY 0 = EARLIER YOU SAID YOUR 3) (0 MY 0 = DOES THAT HAVE ANYTHING TO DO WITH THE FACT THAT YOUR 3)). Whenever 'MY' is the highest keyword: randomly select a transform on the MEMORY list, apply to sentence, store on a (first-in-first-out) queue. Later, if no keyword matches a sentence, return the top of the MEMORY queue instead.",
  "explain": "ELIZA saves a prepared 'callback' question for later, then uses it when stuck. This gives the illusion of remembering the conversation.",
  "tip": "Memory is triggered by MY; it is used only when no keyword matches."
 },
 {
  "slides": [
   41
  ],
  "title": "Ethics: anthropomorphism and privacy",
  "says": "People became deeply emotionally involved with the program. One of Weizenbaum's staff asked him to leave the room when she talked with ELIZA. When he suggested that he might want to store all the ELIZA conversations for later analysis, people immediately pointed out the privacy implications, suggesting that they were having quite private conversations with ELIZA, despite knowing that it was just software.",
  "explain": "People treat talking machines as people (anthropomorphism) and share secrets, even when they know better."
 },
 {
  "slides": [
   42
  ],
  "title": "Ethical implications",
  "says": "It worried Weizenbaum that people confided in ELIZA. Were people misled about how much computers understood? Turkle studied users of ELIZA and other systems: human face-to-face interaction is vital, but people also develop specific relationships with artifacts. Some users told her ELIZA was more like a kind of diary, a way to privately explore their thoughts. Importance of value-sensitive design. (References: Weizenbaum 1976, Turkle 2011, 2007.)",
  "explain": "There is no simple verdict: ELIZA can mislead, but can also act like a private diary. Hence design with human values in mind."
 },
 {
  "slides": [
   43
  ],
  "title": "PARRY: a model of schizophrenia",
  "says": "PARRY: a computational model of schizophrenia. Another chatbot with a clinical psychology focus (Colby, Weber and Hilf 1971, Artificial paranoia). Used to study schizophrenia. Same pattern-response structure as ELIZA but much richer: control structure, language understanding capabilities, model of mental state; variables modeling levels of Anger, Fear, Mistrust.",
  "explain": "ELIZA plus a mind: PARRY keeps internal mood variables that change as the conversation goes on."
 },
 {
  "slides": [
   44
  ],
  "title": "Affect variables",
  "says": "Affect variables: Fear (0-20), Anger (0-20), Mistrust (0-15). Start with all variables low. After each user turn, each user statement can change Fear and Anger: insults increase Anger, flattery decreases Anger, mentions of his delusions increase Fear. Else if nothing malevolent in input, Anger, Fear, Mistrust all drop.",
  "explain": "Three mood meters with maximum values 20, 20, 15. Be nice and they calm down; be mean and they climb."
 },
 {
  "slides": [
   45
  ],
  "title": "PARRY's responses depend on mental state",
  "says": "User Input -> Modify Affect variables -> several condition/response boxes: excessive fear -> Escape; excessive anger -> Hostility; mentions delusion topic -> Fear; question -> answer; ...",
  "visual": "A flow diagram: 'User Input' arrow down to an orange 'Modify Affect variables' box, which fans arrows out to four (plus an ellipsis) columns; each column has a grey condition box on top and a blue response box below.",
  "explain": "Input first updates the moods; then the system checks conditions in order and fires the matching response type."
 },
 {
  "slides": [
   46
  ],
  "title": "PARRY passes the Turing test in 1972",
  "says": "The first system to pass a version of the Turing test. Psychiatrists couldn't distinguish interviews with PARRY from (text transcripts of) interviews with people diagnosed with paranoid schizophrenia. (Colby, Hilf, Weber and Kraemer 1972.)",
  "explain": "A limited Turing test: experts read transcripts and could not reliably tell which was the program."
 },
 {
  "slides": [
   47,
   48
  ],
  "title": "Section titles: end of ELIZA/PARRY; Corpus-based chatbots",
  "says": "Rule-based Chatbots: ELIZA and PARRY (end). Corpus-based Chatbots.",
  "explain": "Divider slides. Now chatbots that learn from data."
 },
 {
  "slides": [
   49
  ],
  "title": "Two architectures for corpus-based chatbots",
  "says": "Response by retrieval: use information retrieval to grab a response (that is appropriate to the context) from some corpus. Response by generation: use a language model or encoder-decoder to generate the response given the dialogue context.",
  "explain": "Pick an old reply (retrieval) or write a new one (generation)."
 },
 {
  "slides": [
   50
  ],
  "title": "Corpus-based chatbots require corpora",
  "says": "Modern corpus-based chatbots are very data-intensive. They commonly require hundreds of millions or billions of words.",
  "explain": "Learning to chat needs a mountain of text."
 },
 {
  "slides": [
   51
  ],
  "title": "What conversations to draw on?",
  "says": "Transcripts of telephone conversations between volunteers (Switchboard corpus of American English). Movie dialogue (movie subtitles). Hire human crowdworkers: Topical-Chat 11K conversations on 8 topics; EmpatheticDialogues 25K conversations grounded in a situation where a speaker was feeling a specific emotion. Pseudo-conversations from public posts on social media (Twitter, Reddit, Weibo): noisy, often used just as pre-training. Crucial to remove personally identifiable information (PII).",
  "explain": "Data sources from cleanest-and-smallest (crowdworkers) to biggest-and-messiest (social media). Always scrub personal details."
 },
 {
  "slides": [
   52
  ],
  "title": "Response by retrieval: classic IR",
  "says": "Given a user turn q, and a training corpus C of conversation, find in C the turn r that is most similar to q, using tf-idf cosine, and say r. response(q,C) = argmax over r in C of (q . r) / (|q| |r|).",
  "visual": "Equation for argmax cosine similarity plus a numbered 3-step recipe.",
  "explain": "Turn the user's sentence and each candidate turn into tf-idf vectors and pick the one with the biggest cosine. (The scan behind the text is from the textbook.)"
 },
 {
  "slides": [
   53
  ],
  "title": "Response by retrieval: neural IR",
  "says": "Given a user turn q and a training corpus C, find in C the turn r most similar to q with a bi-encoder: two encoders, BERT_Q and BERT_R. h_q = BERT_Q(q)[CLS], h_r = BERT_R(r)[CLS]. response(q,C) = argmax over r in C of h_q . h_r.",
  "explain": "Same idea but with learned vectors. Dot product replaces tf-idf cosine."
 },
 {
  "slides": [
   54,
   55
  ],
  "title": "Response by generation: encoder-decoder",
  "says": "Think of response production as an encoder-decoder task. Generate each token r_t of the response by conditioning on the encoding of the entire query q and the response so far r_1...r_{t-1}: r_t = argmax over w in V of P(w | q, r_1...r_{t-1}). Figure 24.6: (a) Response by retrieval: two encoders give h_q and h_r. (b) Response by generation: an encoder reads q and a decoder produces r. Then the example: encoder reads '[U:] I finally got promoted today at work! [S:] Congrats! That's great! [U:] Thank you! I've been trying to get it for a while now!' and the decoder outputs 'That is quite an accomplishment and you should be proud!'",
  "visual": "Slide 55: a long blue ENCODER bar at the bottom left reading the three tagged turns (U in red, S in blue), an arrow to a DECODER bar at the upper right with arrows pointing up to the output sentence.",
  "explain": "The encoder squeezes the whole chat so far into a representation; the decoder writes the next reply one word at a time."
 },
 {
  "slides": [
   56
  ],
  "title": "Response by generation: fine-tune a big LM",
  "says": "Alternative approach: fine-tune a large language model on conversational data. The Chirpy Cardinal system (Paranjape et al., 2020) fine-tunes GPT-2 on the EMPATHETICDIALOGUES dataset (Rashkin et al., 2019).",
  "explain": "Instead of building a special encoder-decoder, start with a general language model and teach it to chat."
 },
 {
  "slides": [
   57
  ],
  "title": "Wodehouse predicts neural chatbots",
  "says": "'What ho!' I said. 'What ho!' said Motty. 'What ho! What ho!' 'What ho! What ho! What ho!' After that it seemed rather difficult to go on with the conversation. (Wodehouse, My Man Jeeves, 1919.)",
  "explain": "A joke about repetitive conversation, which turned out to be a real chatbot problem."
 },
 {
  "slides": [
   58
  ],
  "title": "Repetitive neural chatbots",
  "says": "Ongoing research problem: neural chatbots can get repetitive and boring. Two example chats: 'See you later' repeated forever; and 'How old are you?' / 'I'm 16.' / '16?' / 'I don't know what you are talking about.' / 'You don't know what you are saying.' repeated.",
  "explain": "Models love safe, frequent replies. They fall into loops since each reply is a good continuation of the previous one."
 },
 {
  "slides": [
   59
  ],
  "title": "Retrieving and refining knowledge",
  "says": "Can generate responses from informative text rather than dialogue, e.g. 'Tell me something about Beijing'. XiaoIce collects sentences from public lectures and news articles and searches them using IR based on query expansion from the user's turn. Can augment an encoder-decoder: use IR to retrieve passages from Wikipedia, concatenate each Wikipedia sentence to the dialogue context with a separator token, give that as encoder context so the model learns to incorporate the text into its response.",
  "explain": "Instead of making facts up, look them up, then talk about them. This is the idea behind retrieval-augmented generation."
 },
 {
  "slides": [
   60
  ],
  "title": "Hybrid architectures: Chirpy Cardinal",
  "says": "Chirpy Cardinal (Paranjape et al., 2020) response generation from a series of different generators: GPT-2 finetuned on EmpatheticDialogues; GPT-2 finetuned to paraphrase content from Wikipedia; rule-based movie or music generators that produce scripted conversation about a movie or a musician (asking the user's opinion about a movie, giving a fun fact, asking their opinion on an actor in the movie).",
  "explain": "One socialbot, many specialists. The right specialist is chosen based on what the user says."
 },
 {
  "slides": [
   61
  ],
  "title": "Chirpy Cardinal sample dialogue",
  "says": "A table with columns # Utterance, Entity, Commentary. Turn 1 'let's chat': Launch gives a FORCE_START response. Turn 2 'my name is chris': Launch gives STRONG_CONTINUE needing a prompt, supplied by Neural Chat with FORCE_START priority. Turn 3 'hang out with my friends': Neural Chat generates a GPT-2 response with STRONG_CONTINUE. Turn 4 'maybe watch a movie': Movies detects 'movie' and gives FORCE_START (overriding Neural Chat), setting entity to Film. Turn 5 'i saw the matrix': Entity Linker and Tracker identify The Matrix. Turn 6: Movies sets entity to Keanu Reeves. Turn 7 'i want to talk about something else': Navigational Intent detects negative intent, so Entity Tracker rejects the current entity.",
  "visual": "A three-column table: user/bot utterances with bracketed module names such as [Launch], [Neural Chat], [Movies]; an Entity column (None, Film, The Matrix, Keanu Reeves); and a Commentary column explaining the choices.",
  "explain": "Each module answers with a priority; FORCE_START beats STRONG_CONTINUE. The right-hand commentary shows which module spoke and which entity is being discussed."
 },
 {
  "slides": [
   62
  ],
  "title": "Chatbots: pro and con",
  "says": "Pro: fun; good for narrow, scriptable applications. Cons: they don't really understand; giving the appearance of understanding may be problematic; rule-based chatbots are expensive and brittle; IR-based chatbots can only mirror training data; we'll discuss later the case of Microsoft Tay (or, garbage-in, garbage-out). Next steps: integrating chatbot ability into frame-based agents.",
  "explain": "Chatbots are great for entertainment but not true understanding. Garbage in, garbage out."
 },
 {
  "slides": [
   63,
   64
  ],
  "title": "Section titles: end of corpus-based chatbots; Frame-based (GUS) architecture",
  "says": "Corpus-based Chatbots (end). The Frame-based ('GUS') Dialogue Architecture.",
  "explain": "Divider slides. Back to task-based agents."
 },
 {
  "slides": [
   65
  ],
  "title": "Frame-based dialogue agents",
  "says": "Sometimes called 'task-based dialogue agents'. Systems that have the goal of helping a user solve a task like making a travel reservation or buying a product. Architecture: first proposed in the GUS system of 1977; a knowledge structure representing user intentions; one or more frames (each consisting of slots with values).",
  "explain": "The same idea as slide 7, now with the historical name: GUS (1977)."
 },
 {
  "slides": [
   66
  ],
  "title": "The frame (domain ontology)",
  "says": "The Frame: a set of slots, to be filled with information of a given type, each associated with a question to the user. Sometimes called a domain ontology. ORIGIN city; DEST city; DEP DATE date; DEP TIME time; AIRLINE line, each with its question.",
  "explain": "Same table as slide 8, with the extra note that a frame is also called a domain ontology (the list of things the system knows about)."
 },
 {
  "slides": [
   67
  ],
  "title": "Two basic architectures",
  "says": "The GUS architecture: sometimes just called 'frame-based' architecture; over 40 years old, but still used in most industrial task-based dialogue agents (Bobrow, Kaplan, Kay, Norman, Thompson, Winograd 1977). The dialogue-state architecture: extension of GUS; more common in research systems; some aspects making their way into industrial systems.",
  "explain": "Two designs to learn: the old reliable GUS and its ML-heavy successor."
 },
 {
  "slides": [
   68
  ],
  "title": "The GUS example dialogue",
  "says": "GUS: Hello. My name is GUS. I can help you plan a simple trip by air. Where do you want to go? Client: I want to go to San Diego on May 28. GUS: What time do you want to leave? Client: I must be in San Diego before 10 am. GUS: Would you like P.S.A. flight 102 that arrives at 9.15 am? Client: What is the next flight? GUS: Air California flight 310 that leaves at 8.30am and arrives at 10.00am. Client: I'll take the first one. GUS: In what name should I make a reservation, please? Client: Dan Bobrow. GUS: I have confirmed the following flight... GUS: What date do you want to return on? Client: On Friday in the evening. GUS: Would you like the flight that leaves at 7.45 pm? Client: That's fine. GUS: I have confirmed... Thank you for calling. Goodbye.",
  "explain": "Even in 1977, the user fills two slots in one sentence (San Diego and May 28), and the system fills the frame, queries flights and confirms. Note the system initiative style."
 },
 {
  "slides": [
   69
  ],
  "title": "Control structure for GUS",
  "says": "System asks questions of user, filling any slots that user specifies. User might fill many slots at a time: 'I want a flight from San Francisco to Denver one way leaving after five p.m. on Tuesday.' When frame is filled, do database query.",
  "explain": "The loop: ask about the first empty slot; fill whatever the user's reply provides; repeat; query the database when the form is full."
 },
 {
  "slides": [
   70
  ],
  "title": "Condition-action rules on slots",
  "says": "GUS slots have condition-action rules attached. Some rules attached to the DESTINATION slot for the plane booking frame: 1. Once the user has specified the destination, enter that city as the default StayLocation for the hotel booking frame. 2. Once the user has specified DESTINATION DAY for a short trip, automatically copy as ARRIVAL DAY.",
  "explain": "Filling a slot can trigger other updates: if you fly to Denver, the hotel is probably in Denver too. Saves questions."
 },
 {
  "slides": [
   71
  ],
  "title": "Multiple frames",
  "says": "GUS systems have multiple frames: car or hotel reservations; general route information (Which airlines fly from Boston to San Francisco?); information about airfare practices (Do I have to stay a specific number of days to get a decent airfare?). Frame detection: the system must detect which slot of which frame the user is filling, and switch dialogue control to that frame.",
  "explain": "Real assistants have many forms. First work out which form the user means, then which box."
 },
 {
  "slides": [
   72
  ],
  "title": "NLU for filling slots: domain, intent, slot filling",
  "says": "GUS: Natural Language Understanding for filling dialog slots. 1. Domain classification: asking weather? booking a flight? programming alarm clock? 2. Intent determination: Find a Movie, Show Flight, Remove Calendar Appt. 3. Slot filling: extract the actual slots and fillers.",
  "explain": "Three steps from coarse to fine: which topic, which action, which details."
 },
 {
  "slides": [
   73,
   74
  ],
  "title": "Slot filling example",
  "says": "Show me morning flights from Boston to SF on Tuesday -> DOMAIN: AIR-TRAVEL; INTENT: SHOW-FLIGHTS; ORIGIN-CITY: Boston; ORIGIN-DATE: Tuesday; ORIGIN-TIME: morning; DEST-CITY: San Francisco. Wake me tomorrow at six -> DOMAIN: ALARM-CLOCK; INTENT: SET-ALARM; TIME: 2017-07-01 0600-0800. The task of slot-filling, and the simpler tasks of domain and intent classification, are special cases of semantic parsing.",
  "visual": "Two sentence boxes, each followed by a list of attribute: value pairs.",
  "explain": "The raw sentence becomes a tidy structure the program can act on. Notice 'six' became a normalized time window."
 },
 {
  "slides": [
   75
  ],
  "title": "Rule-based slot filling",
  "says": "How to fill slots? (1) Rule-based slot-filling: write regular expressions or grammar rules, e.g. Wake me (up) | set (the|an) alarm | get me up. Do text normalization.",
  "explain": "Regexes catch the phrases you foresee. Normalizing text (lowercase, number words) makes them match more often."
 },
 {
  "slides": [
   76
  ],
  "title": "Template-based generation",
  "says": "A template is a pre-built response string. Templates can be fixed: 'Hello, how can I help you?' Or have variables: 'What time do you want to leave CITY-ORIG?' 'Will you return to CITY-ORIG from CITY-DEST?'",
  "explain": "Mad Libs: fill the blanks with the slot values you already have."
 },
 {
  "slides": [
   77
  ],
  "title": "Summary: simple frame-based architecture",
  "says": "Like many rule-based approaches. Positives: high precision; can provide coverage if the domain is narrow. Negatives: can be expensive and slow to create rules; can suffer from recall problems.",
  "explain": "Precise when it works, but only for things you wrote rules for."
 },
 {
  "slides": [
   78,
   79
  ],
  "title": "Section titles: end of GUS; Dialogue-state architecture",
  "says": "The Frame-based ('GUS') Dialogue Architecture (end). The Dialogue-State Architecture.",
  "explain": "Divider slides."
 },
 {
  "slides": [
   80
  ],
  "title": "Dialogue-state or belief-state architecture",
  "says": "A more sophisticated version of the frame-based architecture: has dialogue acts, more ML, better generation. The basis for modern research systems. Slowly making its way into industrial systems; some aspects (ML for slot-understanding) already widely used industrially.",
  "explain": "The upgrade of GUS. ML for slot understanding is already common in products."
 },
 {
  "slides": [
   81
  ],
  "title": "The dialogue-state architecture figure",
  "says": "The Dialogue-State Architecture (Williams, Raux and Henderson 2016). Loop of boxes: ASR -> SLU -> Dialog State Tracker -> Dialog Policy -> NLG -> TTS -> back to the user. Example values: ASR outputs LEAVING FROM DOWNTOWN 0.6, LEAVING AT ONE P M 0.2, ARRIVING AT ONE P M 0.1; SLU outputs {from: downtown} 0.5, {depart-time: 1300} 0.3, {arrive-time: 1300} 0.1; tracker holds ranked states (from downtown, to airport, depart-time --, confirmed no, score 0.65; then 0.15; then 0.10); policy outputs {act: confirm, from: downtown}; NLG says FROM DOWNTOWN, IS THAT RIGHT?",
  "visual": "Blue rounded boxes joined by black arrows in a big circle, a woman on a phone in the middle-left with blue sound waves going up (speech in) and down (speech out), small tables of hypotheses with scores above some boxes, and a stack of three state cards (scores 0.65, 0.15, 0.10) beside the tracker.",
  "explain": "Read it clockwise starting at the top-left sound wave of the caller. Every module passes along several scored hypotheses, not a single answer. The dashed loop on the tracker shows state being updated turn after turn.",
  "tip": "Remember the order: ASR, SLU, DST, Policy, NLG, TTS."
 },
 {
  "slides": [
   82
  ],
  "title": "Components in a dialogue-state architecture",
  "says": "NLU: extracts slot fillers from the user's utterance using machine learning. Dialogue state tracker: maintains the current state of the dialogue (user's most recent dialogue act, set of slot-filler constraints from user). Dialogue policy: decides what the system should do or say next. GUS policy: ask questions until the frame was full then report back. More sophisticated: know when to answer questions, when to ask a clarification question, etc. NLG: produce more natural, less templated utterances.",
  "explain": "Four jobs: understand, remember, decide, speak."
 },
 {
  "slides": [
   83
  ],
  "title": "Dialogue acts table",
  "says": "Dialogue Acts combine the ideas of speech acts and grounding into a single representation (Young et al., 2010). Tags: HELLO(a=x,b=y,...) open a dialogue and give info; INFORM(a=x,...) give info; REQUEST(a,b=x,...) request a value; REQALTS(a=x,...) request alternative; CONFIRM(a=x,...) explicitly confirm; CONFREQ(a=x,...,d) implicitly confirm a=x and request value of d; SELECT(a=x,a=y); AFFIRM(a=x,...) affirm and give further info; NEGATE(a=x) negate and give corrected value; DENY(a=x) deny that a=x; BYE() close a dialogue.",
  "visual": "A table of tags with two columns Sys and User marked with X where the act is valid for the system's or the user's side (Figure 24.13).",
  "explain": "The act names a purpose and its slot values. CONFREQ is neat: confirm something while asking the next question (implicit confirmation)."
 },
 {
  "slides": [
   84
  ],
  "title": "HIS sample dialogue with dialogue acts",
  "says": "Figure 24.14 (Young et al. 2010). U: Hi, I am looking for somewhere to eat -> hello(task=find, type=restaurant). S: You are looking for a restaurant. What type of food do you like? -> confreq(type=restaurant, food). U: I'd like an Italian somewhere near the museum -> inform(food=Italian, near=museum). S: Roma is a nice Italian restaurant near the museum -> inform(name='Roma', type=restaurant, food=Italian, near=museum). U: Is it reasonably priced? -> confirm(pricerange=moderate). S: Yes, Roma is in the moderate price range -> affirm(name='Roma', pricerange=moderate). U: What is the phone number? -> request(phone). S: The number of Roma is 385456 -> inform(name='Roma', phone='385456'). U: Ok, thank you goodbye -> bye().",
  "visual": "Two-column table: utterance (with U:/S: prefixes) and its dialogue act.",
  "explain": "Each line is paired with its act. This is the language the tracker and policy work in."
 },
 {
  "slides": [
   85
  ],
  "title": "Slot filling: machine learning",
  "says": "Machine learning classifiers to map words to semantic frame-fillers. Given a set of labeled sentences. Input: 'I want to fly to San Francisco on Monday please'. Output: Destination: SF; Depart-time: Monday. Build a classifier to map from one to the other. Requirements: lots of labeled data.",
  "explain": "Instead of writing regexes, show the machine many labeled examples and let it learn. The price is labeling effort."
 },
 {
  "slides": [
   86,
   87,
   88
  ],
  "title": "Slot filling as BIO sequence labeling with BERT",
  "says": "Slot filling as sequence labeling: BIO tagging. Idea: train a classifier to label each input word with a tag that tells us what slot (if any) it fills. O O O O O B-DES I-DES O B-DEPTIME I-DEPTIME O over 'I want to fly to San Francisco on Monday afternoon please'. We create a B and I tag for each slot-type, and one for tokens outside any slot (O): 2n+1 tags for n slots. Slot filling using contextual embeddings: encoder (BERT) reads the words, a classifier+softmax predicts B-DES, I-DES, O, B-DTIME ... and, after an <EOS> token, domain+intent (d+i), e.g. AIRLINE_TRAVEL + SEARCH_FLIGHT. Once we have the BIO tags we can extract the filler string for each slot, then normalize it to the correct form in the ontology (SFO for San Francisco) using homonym dictionaries (SF=SFO=San Francisco).",
  "visual": "Figure 24.15: a row of words '... San Francisco on Monday <EOS>' sits on a blue Encoder (BERT) box; arrows go up through a Classifier+softmax box to output tags B-DES, I-DES, O, B-DTIME and a final d+i tag. The slides in between build the BIO explanation step by step.",
  "explain": "Each word gets a sticker: B (starts a slot), I (continues it), O (nothing). Reading the stickers gives the slot values. Domain and intent are predicted at the end token.",
  "tip": "Number of BIO tags = 2n+1."
 },
 {
  "slides": [
   89
  ],
  "title": "The task of dialogue state tracking",
  "says": "Example (Mrksic et al. 2017). User: I'm looking for a cheaper restaurant -> inform(price=cheap). System: Sure. What kind - and where? User: Thai food, somewhere downtown -> inform(price=cheap, food=Thai, area=centre). System: The House serves cheap Thai food. User: Where is it? -> inform(price=cheap, food=Thai, area=centre); request(address). System: The House is at 106 Regent Street. Since dialogue acts place constraints on the slots and values, dialogue-act detection and slot-filling are often performed jointly.",
  "explain": "The state grows turn by turn and keeps old constraints (cheap) while adding new ones, and each user turn may also contain a request."
 },
 {
  "slides": [
   90
  ],
  "title": "Dialogue state tracking: acts and slots",
  "says": "Dialogue state tracking. I'd like Cantonese food near the Mission district -> inform(food=cantonese, area=mission). Dialogue act interpretation algorithm: 1-of-N supervised classification to choose inform, based on encodings of the current sentence + prior dialogue acts. Simple dialogue state tracker: run a slot-filler after each sentence.",
  "explain": "Two classifications: which act (inform?) and which slots. A simple tracker just runs the slot filler each turn and accumulates."
 },
 {
  "slides": [
   91
  ],
  "title": "Detecting correction acts",
  "says": "A special case of dialogue act detection: detecting correction acts. If system misrecognizes an utterance the user might make a correction: repeat themselves, rephrase, saying 'no' to a confirmation question.",
  "explain": "Users fix errors in several ways; the system must notice that a correction is happening."
 },
 {
  "slides": [
   92
  ],
  "title": "Corrections are harder to recognize",
  "says": "From speech, corrections are misrecognized twice as often (in terms of word error rate) as non-corrections (Swerts et al 2000). Hyperarticulation (exaggerated prosody) is a large factor (Shriberg et al. 1992). 'I said BAL-TI-MORE, not Boston'.",
  "explain": "When people are annoyed they speak slowly and loudly, which confuses speech recognizers even more. A vicious circle."
 },
 {
  "slides": [
   93
  ],
  "title": "Features for detecting corrections",
  "says": "Features for detecting corrections in spoken dialogue: lexical (words like 'no', 'correction', 'I don't', swear words, utterance length); semantic (similarity between the candidate correction act and the user's prior utterance); phonetic (phonetic overlap with the prior utterance, e.g. 'WhatsApp' may be incorrectly recognized as 'What's up'); prosodic (hyperarticulation, increases in F0 range, pause duration and word duration, normalized by previous sentences); ASR (ASR confidence, language model probability).",
  "visual": "A two-column table: feature type and examples.",
  "explain": "Five families of clues, from words to sound to confidence."
 },
 {
  "slides": [
   94,
   95
  ],
  "title": "Section titles: Dialogue-state architecture; Policy and Generation",
  "says": "The Dialogue-State Architecture. The Dialogue-State Architecture Continued: Dialogue Policy and Generation.",
  "explain": "Divider slides."
 },
 {
  "slides": [
   96
  ],
  "title": "Dialogue policy formula",
  "says": "Dialogue policy: at turn i predict action A_i to take, given the entire history: A_i = argmax over A_i in A of P(A_i | (A_1, U_1, ..., A_{i-1}, U_{i-1})). Simplify this by maintaining the dialogue state mainly as the set of slot-fillers that the user has expressed, collapsing across the many different conversational paths that could lead to the same set of filled slots. Simplify further by conditioning on the current state of the frame (which slots are filled) and the last turn by the system and user: argmax P(A_i | Frame_{i-1}, A_{i-1}, U_{i-1}).",
  "visual": "Two versions of the argmax formula, the second shorter.",
  "explain": "Choosing an action based on the whole history is too much to model, so we only look at what the form currently contains and the last exchange."
 },
 {
  "slides": [
   97
  ],
  "title": "Confirmation and rejection",
  "says": "Policy example: confirmation and rejection. Dialogue systems make errors, so they need to make sure they have understood the user. Two important mechanisms: confirming understandings with the user; rejecting utterances that the system is likely to have misunderstood.",
  "explain": "Check back when unsure; refuse when really lost."
 },
 {
  "slides": [
   98
  ],
  "title": "Explicit confirmation strategy",
  "says": "S: Which city do you want to leave from? U: Baltimore. S: Do you want to leave from Baltimore? U: Yes. And: U: I'd like to fly from Denver Colorado to New York City on September twenty first in the morning on United Airlines. S: Let's see then. I have you going from Denver Colorado to New York on September twenty first. Is that correct? U: Yes.",
  "explain": "The system asks a direct yes/no question. Very safe but slow."
 },
 {
  "slides": [
   99
  ],
  "title": "Implicit confirmation strategy",
  "says": "U: I want to travel to Berlin. S: When do you want to travel to Berlin? And: U2: Hi I'd like to fly to Seattle Tuesday Morning. A3: Traveling to Seattle on Tuesday, August eleventh in the morning. Your full name?",
  "explain": "The system shows what it understood while asking the next question. The user would speak up if wrong. Efficient but easier to miss errors."
 },
 {
  "slides": [
   100
  ],
  "title": "Confirmation strategy trade-offs",
  "says": "Explicit confirmation makes it easier for users to correct the system's misrecognitions since a user can just answer 'no' to the confirmation question. But explicit confirmation is also awkward and increases the length of the conversation (Danieli and Gerbino 1995, Walker et al. 1998).",
  "explain": "Explicit = safer but longer; implicit = shorter but less safe."
 },
 {
  "slides": [
   101
  ],
  "title": "Rejection",
  "says": "Rejection: 'I'm sorry, I didn't understand that.'",
  "explain": "When the system has no good guess, it admits so rather than acting on a bad guess."
 },
 {
  "slides": [
   102
  ],
  "title": "Progressive prompting",
  "says": "Progressive prompting for rejection: don't just repeat the question 'When would you like to leave?'. Give user guidance about what they can say. System: When would you like to leave? Caller: Well, um, I need to be in New York in time for the first World Series game. System: <reject>. Sorry, I didn't get that. Please say the month and day you'd like to leave. Caller: I wanna go on October fifteenth.",
  "explain": "Each repeated failure gets a more helpful prompt, like teaching the user what answer format works."
 },
 {
  "slides": [
   103
  ],
  "title": "Using confidence to decide whether to confirm",
  "says": "ASR or NLU systems can assign a confidence value indicating how likely they are that they understood the user. Features: acoustic log-likelihood of the utterance; prosodic features; ratio of score of best to second-best interpretation. Systems could set confidence thresholds: < alpha low confidence: reject; >= alpha above the threshold: confirm explicitly; >= beta high confidence: confirm implicitly; >= gamma very high confidence: don't confirm at all.",
  "visual": "A list of thresholds alpha < beta < gamma with their actions.",
  "explain": "Think of a traffic light with four states. Also, the cost of an error matters: confirm explicitly before booking a flight or moving money."
 },
 {
  "slides": [
   104
  ],
  "title": "Natural language generation",
  "says": "NLG in information-state architecture modeled in two stages: content planning (what to say) and sentence realization (how to say it). We'll focus on sentence realization here.",
  "explain": "Planner decides the message; realizer writes the sentence."
 },
 {
  "slides": [
   105
  ],
  "title": "Sentence realization",
  "says": "Assume content planning has been done by the dialogue policy: chosen the dialogue act to generate, and chosen some attributes (slots and values) that the planner wants to say to the user, either to give the user the answer or as part of a confirmation strategy.",
  "explain": "Input = act + slot-value pairs; output = a nice sentence."
 },
 {
  "slides": [
   106
  ],
  "title": "Two samples of input and output for the sentence realizer",
  "says": "Figure 24.16. recommend(restaurant name=Au Midi, neighborhood=midtown, cuisine=french): 1 'Au Midi is in Midtown and serves French food.' 2 'There is a French restaurant in Midtown called Au Midi.' recommend(restaurant name=Loch Fyne, neighborhood=city centre, cuisine=seafood): 3 'Loch Fyne is in the City Center and serves seafood food.' 4 'There is a seafood restaurant in the City Centre called Loch Fyne.'",
  "visual": "A box with each dialogue act with attributes followed by numbered candidate sentences.",
  "explain": "One input frame can be said in several ways. Note sentence 3 even has a clumsy 'seafood food'."
 },
 {
  "slides": [
   107,
   108
  ],
  "title": "Delexicalization",
  "says": "Sentence realization: training data is hard to come by (don't see each restaurant in each situation). Common way to improve generalization: delexicalization: replacing words in the training set that represent slot values with a generic placeholder token. Delexicalized: 1 'restaurant_name is in neighborhood and serves cuisine food.' 2 'There is a cuisine restaurant in neighborhood called restaurant_name.' (Slide 108 is an animation build of the same figure.)",
  "visual": "Figure 24.17 appears: the same recommend(...) example with its sentences rewritten with placeholders in place of the actual values.",
  "explain": "Replace Au Midi, Midtown, French with placeholders so the model learns the sentence shape once and reuses it for every restaurant."
 },
 {
  "slides": [
   109
  ],
  "title": "Sentence realization: encoder-decoder and relexicalization",
  "says": "Sentence realization: mapping frames to delexicalized sentences. Encoder-decoder models: the encoder reads slot/value input 'RECOMMEND service: decent cuisine: null' and the decoder outputs 'restaurant_name has decent service'. Relexicalize: use the input frame from the content planner to fill in the placeholders: 'Au Midi has decent service'.",
  "visual": "Figure 24.18: a blue ENCODER box reading the frame tokens (RECOMMEND, service: decent, cuisine: null) and a DECODER box producing the words '[name] has decent service'.",
  "explain": "Pipeline: frame -> encoder-decoder -> delexicalized sentence -> relexicalize with real values."
 },
 {
  "slides": [
   110
  ],
  "title": "Generating clarification questions",
  "says": "User: What do you have going to UNKNOWN WORD on the 5th? System: Going where on the 5th? The system repeats 'going' and 'on the 5th' to make it clear which aspect of the user's turn the system needs to be clarified. Methods: rules like 'replace going to UNKNOWN WORD with going where'; classifiers that guess which slots were misrecognized.",
  "explain": "Ask only about the missing piece and echo the rest so the user knows you understood."
 },
 {
  "slides": [
   111,
   112
  ],
  "title": "Section titles: end of policy/generation; Evaluating dialogue systems",
  "says": "The Dialogue-State Architecture Continued: Dialogue Policy and Generation (end). Evaluating Dialogue Systems.",
  "explain": "Divider slides."
 },
 {
  "slides": [
   113
  ],
  "title": "Evaluating chatbots and task-based dialogue",
  "says": "Task-based dialogue: mainly by measuring task performance. Chatbots: mainly by human evaluation.",
  "explain": "Two different yardsticks: did the job get done, versus did humans like the talk."
 },
 {
  "slides": [
   114
  ],
  "title": "Chatbots are evaluated by humans",
  "says": "Participant evaluation: the human who talked to the chatbot assigns a score. Observer evaluation: a third party who reads a transcript of a human/chatbot conversation assigns a score.",
  "explain": "Participant = inside the chat; observer = reading from outside."
 },
 {
  "slides": [
   115
  ],
  "title": "Participant evaluation",
  "says": "Human chats with model for 6 turns and rates 8 dimensions of quality: avoiding repetition, interestingness, making sense, fluency, listening, inquisitiveness, humanness, engagingness. (1) Avoiding Repetition: how repetitive was this user? Repeated themselves over and over / Sometimes said the same thing twice / Always said something new. (3) Making sense: how often did this user say something which didn't make sense? Never made any sense / Most responses didn't make sense / Some responses didn't make sense / Everything made perfect sense. (8) Engagingness: how much did you enjoy talking to this user? Not at all / A little / Somewhat / A lot. (See, Roller, Kiela, Weston 2019.)",
  "visual": "Three sample survey questions with bullet-point answer scales.",
  "explain": "A survey with multiple-choice rating questions after a short chat."
 },
 {
  "slides": [
   116
  ],
  "title": "Observer evaluation: ACUTE-EVAL",
  "says": "Observer evaluation: acute-eval (Li, Weston and Roller 2019). Annotators look at two conversations (A + B) and decide which is better. Engagingness: who would you prefer to talk to for a long conversation? Interestingness: if you had to say one of these speakers is interesting and one is boring, who would you say is more interesting? Humanness: which speaker sounds more human? Knowledgeable: if you had to say that one speaker is more knowledgeable and one is more ignorant, who is more knowledgeable?",
  "explain": "Side-by-side comparison. People are better at saying 'A is better than B' than giving absolute scores."
 },
 {
  "slides": [
   117
  ],
  "title": "The ACUTE-EVAL method figure",
  "says": "The ACUTE-EVAL method, Li et al., 2019. Figure: two conversations shown side by side, one in light-blue speaker bubbles and the other in dark-blue speaker bubbles, with grey replies. At the bottom: 'Who would you prefer to talk to for a long conversation?' with radio buttons 'I would prefer to talk to Speaker 1 / Speaker 2' and a text box 'Please provide a brief justification for your choice'.",
  "visual": "Two columns of chat bubbles (light blue left, dark blue right) above a question form.",
  "explain": "The judge reads both chats and picks one, and must justify. In the example, the left chat is coherent small-talk while the right one has odd non-sequiturs (e.g. a sudden mention of a grandmother's death), so the left would likely win."
 },
 {
  "slides": [
   118
  ],
  "title": "Automatic evaluation is an open problem",
  "says": "Automatic evaluation methods (like the BLEU scores used for Machine Translation) are generally not used for chatbots; they correlate poorly with human judgements. One current research direction: adversarial evaluation, inspired by the Turing Test: train a 'Turing-like' classifier to distinguish between human responses and machine responses. The more successful a dialogue system is at fooling the evaluator, the better the system.",
  "explain": "In chat there are many good replies, so matching one reference reply does not work. A learned judge is a promising alternative."
 },
 {
  "slides": [
   119
  ],
  "title": "Task-based systems: task success and slot error rate",
  "says": "Task-based systems are evaluated by task success! 1. End-to-end evaluation (task success). 2. Slot error rate for a sentence = (number of inserted/deleted/substituted slots) / (number of total reference slots for sentence).",
  "explain": "Did the user get what they wanted? And at a finer level, how many slots were wrong?"
 },
 {
  "slides": [
   120
  ],
  "title": "Slot error rate example",
  "says": "Evaluation metrics: slot error rate. 'Make an appointment with Chris at 10:30 in Gates 104'. Slots: PERSON Chris; TIME 11:30 a.m.; ROOM Gates 104. Slot error rate: 1/3. Task success: at end, was the correct meeting added to the calendar?",
  "visual": "A small table of the three slots and the fillers the system extracted.",
  "explain": "The system got the time wrong (11:30 instead of 10:30): one substitution out of three reference slots = 1/3. Task success would be 0 since the meeting is wrong.",
  "tip": "SER denominator = reference slots, not system slots."
 },
 {
  "slides": [
   121
  ],
  "title": "User satisfaction survey",
  "says": "More fine-grained metrics: user satisfaction survey (Walker et al. 2001). Questions: TTS performance (was the system easy to understand?); ASR performance (did the system understand what you said?); task ease (was it easy to find the message/flight/train you wanted?); interaction pace (was the pace appropriate?); user expertise (did you know what you could say at each point?); system response (how often was the system sluggish?); expected behavior (did the system work as you expected?); future use (would you use it again?). Answers are mapped to 1-5 and averaged.",
  "visual": "Figure 24.20: a two-column table of the eight categories and their survey questions.",
  "explain": "A questionnaire that gives a single satisfaction number."
 },
 {
  "slides": [
   122
  ],
  "title": "Other heuristics: efficiency and quality cost",
  "says": "Efficiency cost: total elapsed time for the dialogue in seconds; number of total turns or of system turns; total number of queries; 'turn correction ratio': percent of turns that were used to correct errors. Quality cost: number of ASR rejection prompts; number of times the user had to barge in.",
  "explain": "Cheap automatic measures that correlate with user happiness: shorter, fewer corrections, fewer rejections."
 },
 {
  "slides": [
   123,
   124
  ],
  "title": "Section titles: end of evaluation; Design and ethical issues",
  "says": "Evaluating Dialogue Systems (end). Design and Ethical Issues.",
  "explain": "Divider slides."
 },
 {
  "slides": [
   125
  ],
  "title": "User-centered design",
  "says": "Dialog system design: user-centered design. 1. Study the users and task (value-sensitive design). 2. Build simulations (Wizard of Oz study). 3. Iteratively test design on users. (Gould and Lewis 1985; Bender and Friedman 2018.)",
  "explain": "Ask users first, fake the system with a hidden human, then test and improve in loops."
 },
 {
  "slides": [
   126
  ],
  "title": "Ethical design",
  "says": "Ethical issues have long been known to be crucial in artificial agents: Mary Shelley's Frankenstein, creating agents without a consideration of ethical and humanistic concerns. Ethical issues: safety (systems abusing users, distracting drivers, or giving bad medical advice); representational harm (systems demeaning particular social groups); privacy (information leakage).",
  "explain": "Three buckets of harm: physical or emotional safety, unfair portrayal of groups, and data leaks."
 },
 {
  "slides": [
   127
  ],
  "title": "Safety",
  "says": "Chatbots for mental health: extremely important not to say the wrong thing. In-vehicle conversational agents: must be aware of environment, driver's level of attention. (Henderson et al. 2018.)",
  "explain": "The cost of a bad reply can be very high in sensitive settings."
 },
 {
  "slides": [
   128
  ],
  "title": "Abuse and representation harm: Microsoft Tay",
  "says": "Experimental Twitter chatbot launched in 2016: given the profile personality of an 18- to 24-year-old American woman; could share horoscopes, tell jokes; asked people to send selfies; used informal language, slang, emojis and GIFs; designed to learn from users (IR-based).",
  "explain": "Tay was built to be a friendly teen persona that learns from tweets sent to it."
 },
 {
  "slides": [
   129
  ],
  "title": "The case of Microsoft Tay",
  "says": "Immediately Tay turned offensive and abusive: obscene and inflammatory tweets; Nazi propaganda, conspiracy theories; began harassing women online; reflecting racism and misogyny of Twitter users. Microsoft took Tay down after 16 hours. Lesson: user response must be considered in the design phase. (Neff and Nagy 2016.)",
  "explain": "Learning from unfiltered users is dangerous. Garbage in, garbage out."
 },
 {
  "slides": [
   130
  ],
  "title": "Bias in training datasets",
  "says": "Henderson et al. ran hate-speech and bias detectors on standard training sets for dialogue systems (Twitter, Reddit, other dialogue datasets). Found bias and hate-speech in training data and in dialogue models trained on the data.",
  "explain": "Even the standard datasets are not clean, and models inherit the problems."
 },
 {
  "slides": [
   131
  ],
  "title": "Privacy: training on user data",
  "says": "Accidental information leakage: 'Computer, turn on the lights [answers the phone] Hi, yes, my password is...'. Henderson shows in simulation that this leakage can occur. Intentional information leakage: dialogue systems designed to send user data to the developer or advertisers. Important to consider privacy-preserving dialogue systems (Campagna et al. 2017, Almond).",
  "explain": "The assistant can hear and later repeat private things, or may report them on purpose. Design for privacy."
 },
 {
  "slides": [
   132
  ],
  "title": "Section title / end",
  "says": "Design and Ethical Issues (closing section slide).",
  "explain": "End of the lecture. Great job!"
 }
],

  flashcards: [
    {front:'Chatbot vs task-based agent', back:'Chatbot mimics informal chat (fun, therapy). Task-based agent helps finish a task (booking, timers, music).'},
    {front:'Frame / slot / filler', back:'A frame is a set of slots; each slot (e.g. DEST) gets a value of a given type and has a question the system can ask.'},
    {front:'Turn', back:'One contribution of a speaker in a conversation.'},
    {front:'Barge-in vs end-pointing', back:'Barge-in: user interrupts the system. End-pointing: deciding whether the user has finished talking.'},
    {front:'Four speech-act types (Bach & Harnish)', back:'Constatives, directives, commissives, acknowledgments.'},
    {front:'Grounding', back:'Acknowledging that you understood the other speaker, to build common ground (like elevator buttons lighting up).'},
    {front:'Adjacency pair', back:'Matched neighbouring acts: question-answer, proposal-acceptance, compliment-downplayer.'},
    {front:'Presequence', back:'A preliminary turn before the real request, e.g. "Can you make train reservations?"'},
    {front:'Mixed initiative', back:'Control passes back and forth between participants. Hard for systems, which default to user or system initiative.'},
    {front:'ELIZA trick', back:'Act as a Rogerian psychologist: reflect the patient\'s words back, so no world knowledge is needed.'},
    {front:'ELIZA keyword rank', back:'Specific keywords have higher rank (Everybody 5) than general ones (I 0); the highest-ranked keyword is used.'},
    {front:'ELIZA NONE and MEMORY', back:'NONE: canned fallbacks (PLEASE GO ON). MEMORY: when MY is top keyword, store a callback; reuse it later when nothing matches.'},
    {front:'PARRY', back:'ELIZA-like rules plus mental state variables Fear (0-20), Anger (0-20), Mistrust (0-15). Passed a Turing-like test in 1972.'},
    {front:'Retrieval vs generation chatbot', back:'Retrieval picks the most similar existing reply (tf-idf cosine or bi-encoder dot product). Generation produces tokens with an encoder-decoder or fine-tuned LM.'},
    {front:'Chirpy Cardinal', back:'Hybrid socialbot: GPT-2 on EmpatheticDialogues, GPT-2 paraphrasing Wikipedia, plus rule-based movie/music modules.'},
    {front:'GUS', back:'1977 frame-based architecture: ask questions, fill slots, query database when frame is full; still widely used in industry.'},
    {front:'Three NLU tasks in GUS', back:'Domain classification, intent determination, slot filling.'},
    {front:'BIO tagging for slots', back:'B = beginning of a slot, I = inside, O = outside. n slots give 2n+1 tags.'},
    {front:'Dialogue-state architecture components', back:'ASR, SLU/NLU, dialogue state tracker, dialogue policy, NLG, TTS.'},
    {front:'Explicit vs implicit confirmation', back:'Explicit: direct yes/no question (safe, slow). Implicit: repeat understanding while asking the next question (efficient, harder to correct).'},
    {front:'Confidence thresholds', back:'< alpha reject; >= alpha confirm explicitly; >= beta confirm implicitly; >= gamma no confirmation.'},
    {front:'Delexicalization', back:'Replace slot values in training sentences with placeholders (restaurant_name), then relexicalize with real values.'},
    {front:'Participant vs observer evaluation', back:'Participant: the person who chatted scores it. Observer: a third party reads the transcript (e.g. ACUTE-EVAL pairwise comparison).'},
    {front:'Slot error rate', back:'(inserted + deleted + substituted slots) / total reference slots.'},
    {front:'Microsoft Tay', back:'2016 Twitter chatbot that learned from users, turned abusive and was pulled after 16 hours. Garbage in, garbage out.'}
  ],

  mcq: [
    {q:'Which is a task-based dialogue agent rather than a chatbot?', options:['ELIZA','A flight-booking assistant filling origin, destination and date','PARRY','XiaoIce'], answer:1, why:'Task-based agents have a goal such as booking; ELIZA, PARRY and XiaoIce are chatbots.'},
    {q:'"What day in May do you want to travel?" is which kind of speech act?', options:['Constative','Commissive','Directive','Acknowledgment'], answer:2, why:'A question tries to get the listener to do something (answer), so it is a directive.'},
    {q:'Why do elevator buttons light up, in terms of the lecture?', options:['To save energy','Grounding: evidence that your action was registered','Barge-in','Initiative'], answer:1, why:'The light is feedback establishing common ground, as in the principle of closure.'},
    {q:'"Can you make train reservations?" followed by a real request is an example of...', options:['A presequence','A correction subdialogue','End-pointing','Delexicalization'], answer:0, why:'It is a preliminary turn before the actual request.'},
    {q:'In ELIZA the keyword "everybody" (rank 5) and "I" (rank 0) are both in the sentence. Which rule fires?', options:['The rule for "I"','The rule for "everybody"','Both','NONE'], answer:1, why:'The highest-ranked keyword is chosen, so "everybody".'},
    {q:'When does ELIZA use its memory queue?', options:['Whenever it sees "YOU"','When no keyword matches the sentence','Only at the start','When the user swears'], answer:1, why:'MY-sentences push a memory response; later, if nothing matches, the top of the queue is returned.'},
    {q:'What is PARRY\'s main addition over ELIZA?', options:['A neural network','A model of mental state (Fear, Anger, Mistrust)','A bigger corpus','Speech recognition'], answer:1, why:'PARRY has affect variables that shape its response type.'},
    {q:'A retrieval-based chatbot with tf-idf scoring answers by...', options:['Generating words one by one','Choosing the corpus turn with highest cosine to the user turn','Applying regexes','Using a dialogue policy'], answer:1, why:'response(q,C) = argmax over r in C of cosine(q, r).'},
    {q:'Which system is a hybrid of GPT-2 generators and rule-based movie/music modules?', options:['ELIZA','GUS','Chirpy Cardinal','PARRY'], answer:2, why:'Chirpy Cardinal mixes fine-tuned GPT-2 generators with scripted modules.'},
    {q:'In the GUS architecture, when is the database queried?', options:['After every turn','When the frame is filled','Only on goodbye','Never'], answer:1, why:'Control: ask and fill slots; when the frame is filled, do the database query.'},
    {q:'With 4 slots (e.g. ORIGIN, DEST, DATE, TIME), how many BIO tags are there?', options:['5','8','9','12'], answer:2, why:'2n+1 = 2*4+1 = 9 tags.'},
    {q:'Which component decides what the system does or says next?', options:['ASR','Dialogue state tracker','Dialogue policy','TTS'], answer:2, why:'The policy chooses the next action, e.g. confirm, ask, or answer.'},
    {q:'Confidence is 0.45 and thresholds are alpha=0.3, beta=0.6, gamma=0.9. What happens?', options:['Reject','Confirm explicitly','Confirm implicitly','No confirmation'], answer:1, why:'0.45 is at least alpha but below beta, so explicit confirmation.'},
    {q:'"When do you want to travel to Berlin?" after "I want to travel to Berlin" is...', options:['Explicit confirmation','Implicit confirmation','Rejection','Clarification subdialogue'], answer:1, why:'It repeats Berlin while asking the next question.'},
    {q:'Reference slots: PERSON=Chris, TIME=10:30, ROOM=Gates 104. System: TIME=11:30, ROOM missing, PERSON=Chris. Slot error rate?', options:['1/3','2/3','1','0'], answer:1, why:'One substitution (TIME) + one deletion (ROOM) = 2 errors out of 3 reference slots.'},
    {q:'Which evaluation shows judges two conversations side by side?', options:['Slot error rate','ACUTE-EVAL','Efficiency cost','BLEU'], answer:1, why:'ACUTE-EVAL is an observer pairwise comparison.'},
    {q:'What did Microsoft Tay teach about design?', options:['Use more rules','Consider how users will respond/abuse the system in the design phase','Always use GPT-2','Avoid slots'], answer:1, why:'Tay learned from Twitter users and became abusive in 16 hours.'},
    {q:'Delexicalization is useful because...', options:['It removes the encoder','It replaces slot values with placeholders so the model generalizes across restaurants','It adds more slots','It speeds up ASR'], answer:1, why:'Learn "restaurant_name is in neighborhood" once, then relexicalize.'},
    {q:'Which is NOT a feature for detecting correction acts?', options:['Hyperarticulation (prosody)','Words like "no"','Overlap with the prior utterance','The restaurant name'], answer:3, why:'Features are lexical, semantic, phonetic, prosodic and ASR confidence.'}
  ],

  quiz: [
    {type:'tf', q:'ELIZA works by deeply understanding the patient\'s problems.', answer:false, why:'It uses pattern/transform rules and reflection.'},
    {type:'tf', q:'Barge-in means the user is allowed to interrupt the system.', answer:true, why:'Yes.'},
    {type:'tf', q:'Explicit confirmation makes it easier for users to correct errors.', answer:true, why:'They can just say "no", though it is slower.'},
    {type:'tf', q:'Automatic metrics like BLEU are the standard way to evaluate chatbots.', answer:false, why:'They correlate poorly with human judgments; humans evaluate chatbots.'},
    {type:'tf', q:'GUS is a 1977 architecture that is still used in many industrial task-based agents.', answer:true, why:'Over 40 years old but still common.'},
    {type:'tf', q:'IR-based chatbots can say things that were never in their training data.', answer:false, why:'They can only mirror training data.'},
    {type:'tf', q:'A question like "What time?" is a constative speech act.', answer:false, why:'It is a directive.'},
    {type:'fill', q:'In ELIZA, the keyword with the highest ___ is the one whose rule is applied.', answers:['rank'], why:'Keywords are ranked from specific to general.'},
    {type:'fill', q:'Slot filling can be done as sequence labeling with B, I and O tags, called ___ tagging.', answers:['bio'], why:'Beginning, inside, outside.'},
    {type:'fill', q:'The principle of ___ says an agent needs evidence that its action succeeded.', answers:['closure'], why:'Clark 1996, after Norman 1988.'},
    {type:'fill', q:'Replacing slot values by placeholders in training sentences is called ___.', answers:['delexicalization','delexicalisation'], why:'Then relexicalize at generation time.'},
    {type:'fill', q:'A study where a hidden human plays the system is a ___ of Oz study.', answers:['wizard'], why:'Used to build simulations early in design.'},
    {type:'match', q:'Match the system with its key idea', pairs:[['ELIZA','Rogerian pattern/transform rules'],['PARRY','Affect variables (Fear, Anger, Mistrust)'],['XiaoIce','Information-retrieval chatbot'],['BlenderBot','Neural encoder-decoder chatbot'],['GUS','Frame with slots and condition-action rules']]},
    {type:'match', q:'Match each speech act type with an example', pairs:[['Constative','I need to travel in May'],['Directive','Turn up the music!'],['Commissive','I promise to call you'],['Acknowledgment','Thanks']]},
    {type:'match', q:'Match each dialogue-state component with its job', pairs:[['NLU','Extract slot fillers'],['Tracker','Maintain current state'],['Policy','Decide next action'],['NLG','Produce the utterance'],['TTS','Turn text into speech']]},
    {type:'order', q:'Put the dialogue-state pipeline in order', items:['ASR','SLU / NLU','Dialogue state tracker','Dialogue policy','NLG','TTS']},
    {type:'order', q:'Put the ELIZA generator steps in order', items:['Find keyword with highest rank','Pick highest-ranked matching rule','Apply the transform','If keyword is "my", push a memory response','If no keyword: use NONE or pop memory']},
    {type:'order', q:'Order the confidence actions from lowest to highest confidence', items:['Reject','Confirm explicitly','Confirm implicitly','Do not confirm']}
  ],

  code: [
    { id:'eliza-reflect', title:'ELIZA pronoun swap', level:'easy', kind:'implement',
      prompt:`<p>ELIZA reflects your words back by swapping pronouns. Write <code>reflect(sentence)</code> that replaces each word using the dictionary <code>SWAPS</code> (words not in it stay the same).</p><p>Example: <code>reflect("i am sad about my father")</code> returns <code>"you are sad about your father"</code>.</p>`,
      starter:`SWAPS = {'i':'you', 'my':'your', 'me':'you', 'am':'are', 'you':'I', 'your':'my'}

def reflect(sentence):
    # TODO: swap each word using SWAPS
    return sentence
`,
      solution:`SWAPS = {'i':'you', 'my':'your', 'me':'you', 'am':'are', 'you':'I', 'your':'my'}

def reflect(sentence):
    return ' '.join(SWAPS.get(w, w) for w in sentence.split())
`,
      tests:`assert reflect('i am sad about my father') == 'you are sad about your father', 'got %r' % reflect('i am sad about my father')
assert reflect('you hate me') == 'I hate you', 'got %r' % reflect('you hate me')
assert reflect('hello world') == 'hello world'`,
      hints:['Split the sentence into words, look up each one with dict.get(word, word).','" ".join(...) of the swapped words.'] },

    { id:'eliza-rules', title:'ELIZA pattern/transform rules', level:'easy', kind:'implement',
      prompt:`<p>Write <code>respond(sentence)</code>. Lowercase the sentence and strip trailing <code>.!? </code>. Try each <code>(pattern, template)</code> in <code>RULES</code> with <code>re.match</code>. On the first match, fill the template: <code>{0}</code> is replaced by the first captured group in UPPERCASE. If nothing matches, return <code>'PLEASE GO ON'</code> (the NONE keyword).</p><p>Example: <code>respond("You hate me")</code> gives <code>WHAT MAKES YOU THINK I HATE YOU</code>.</p>`,
      starter:`import re
RULES = [
    (r'.*\\byou (.*) me$', 'WHAT MAKES YOU THINK I {0} YOU'),
    (r'.*\\bmy (.*)', 'TELL ME MORE ABOUT YOUR {0}'),
]

def respond(sentence):
    s = sentence.lower().strip('.!? ')
    # TODO: loop over RULES, return filled template on first match
    return 'PLEASE GO ON'
`,
      solution:`import re
RULES = [
    (r'.*\\byou (.*) me$', 'WHAT MAKES YOU THINK I {0} YOU'),
    (r'.*\\bmy (.*)', 'TELL ME MORE ABOUT YOUR {0}'),
]

def respond(sentence):
    s = sentence.lower().strip('.!? ')
    for pat, tmpl in RULES:
        m = re.match(pat, s)
        if m:
            return tmpl.format(m.group(1).upper())
    return 'PLEASE GO ON'
`,
      tests:`assert respond('You hate me') == 'WHAT MAKES YOU THINK I HATE YOU', respond('You hate me')
assert respond('I love my dog.') == 'TELL ME MORE ABOUT YOUR DOG', respond('I love my dog.')
assert respond('Hello') == 'PLEASE GO ON'`,
      hints:['for pat, tmpl in RULES: m = re.match(pat, s)','tmpl.format(m.group(1).upper())'] },

    { id:'keyword-rank', title:'Pick the top-ranked keyword', level:'easy', kind:'implement',
      prompt:`<p>ELIZA stores keywords with ranks. Write <code>top_keyword(sentence)</code> that returns the word in the sentence (lowercased, split on spaces) with the highest rank in <code>RANK</code>, or <code>None</code> if no word is a keyword.</p><p><code>top_keyword("i know everybody laughed at me")</code> is <code>"everybody"</code>.</p>`,
      starter:`RANK = {'everybody': 5, 'my': 2, 'i': 0}

def top_keyword(sentence):
    # TODO
    return None
`,
      solution:`RANK = {'everybody': 5, 'my': 2, 'i': 0}

def top_keyword(sentence):
    words = [w for w in sentence.lower().split() if w in RANK]
    if not words:
        return None
    return max(words, key=lambda w: RANK[w])
`,
      tests:`assert top_keyword('I know everybody laughed at me') == 'everybody'
assert top_keyword('i love my dog') == 'my'
assert top_keyword('I am sad') == 'i'
assert top_keyword('hello there') is None`,
      hints:['Keep only the words that are keys of RANK.','max(words, key=lambda w: RANK[w]); handle the empty list.'] },

    { id:'rule-slots', title:'Rule-based slot filling', level:'medium', kind:'implement',
      prompt:`<p>Write <code>extract_slots(text)</code> returning a dict with keys <code>origin</code>, <code>dest</code>, <code>day</code>, <code>time</code> (only those found). Use regexes: city after "from" or "to" (capitalized words), a weekday name, and <code>morning|afternoon|evening</code>.</p><p>"Show me morning flights from Boston to San Francisco on Tuesday" gives <code>{'origin':'Boston','dest':'San Francisco','day':'Tuesday','time':'morning'}</code>.</p>`,
      starter:`import re

def extract_slots(text):
    slots = {}
    city = r'([A-Z][a-z]+(?: [A-Z][a-z]+)*)'
    # TODO: fill slots['origin'], ['dest'], ['day'], ['time'] when found
    return slots
`,
      solution:`import re

def extract_slots(text):
    slots = {}
    city = r'([A-Z][a-z]+(?: [A-Z][a-z]+)*)'
    m = re.search(r'from ' + city, text)
    if m: slots['origin'] = m.group(1)
    m = re.search(r'to ' + city, text)
    if m: slots['dest'] = m.group(1)
    m = re.search(r'\\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\b', text)
    if m: slots['day'] = m.group(1)
    m = re.search(r'\\b(morning|afternoon|evening)\\b', text)
    if m: slots['time'] = m.group(1)
    return slots
`,
      tests:`r = extract_slots('Show me morning flights from Boston to San Francisco on Tuesday')
assert r == {'origin':'Boston','dest':'San Francisco','day':'Tuesday','time':'morning'}, r
r = extract_slots('I want to go to Denver on Friday')
assert r == {'dest':'Denver','day':'Friday'}, r`,
      hints:['re.search(r"from " + city, text) then m.group(1).','Do the same for "to " + city and for the weekday and time-of-day words.'] },

    { id:'gus-loop', title:'GUS-style frame filling loop', level:'medium', kind:'implement',
      prompt:`<p>A GUS frame is a dict of slots (None = empty). Write <code>next_question(frame)</code> returning the question for the first empty slot (order of <code>QUESTIONS</code>), or <code>None</code> if the frame is full. Then write <code>count_questions(frame, replies)</code>: while there is a question to ask and replies remain, ask (count 1), then update the frame with the next reply dict (a user may fill several slots at once). Return the number of questions asked.</p>`,
      starter:`QUESTIONS = {
    'origin': 'What city are you leaving from?',
    'dest': 'Where are you going?',
    'day': 'What day would you like to leave?',
    'time': 'What time would you like to leave?',
}

def next_question(frame):
    # TODO
    return None

def count_questions(frame, replies):
    # TODO
    return 0
`,
      solution:`QUESTIONS = {
    'origin': 'What city are you leaving from?',
    'dest': 'Where are you going?',
    'day': 'What day would you like to leave?',
    'time': 'What time would you like to leave?',
}

def next_question(frame):
    for slot, q in QUESTIONS.items():
        if frame.get(slot) is None:
            return q
    return None

def count_questions(frame, replies):
    frame = dict(frame)
    asked = 0
    for reply in replies:
        if next_question(frame) is None:
            break
        asked += 1
        frame.update(reply)
    return asked
`,
      tests:`f = {'origin': None, 'dest': None, 'day': None, 'time': None}
assert next_question(f) == 'What city are you leaving from?', next_question(f)
f2 = {'origin': 'SJ', 'dest': 'SD', 'day': None, 'time': None}
assert next_question(f2) == 'What day would you like to leave?'
assert next_question({'origin':'a','dest':'b','day':'c','time':'d'}) is None
f3 = {'origin': 'SJ', 'dest': None, 'day': None, 'time': None}
assert count_questions(f3, [{'dest':'SD','day':'May 28'}, {'time':'9am'}]) == 2
assert count_questions(f3, [{'dest':'SD','day':'May 28','time':'9am'}, {'x':1}]) == 1`,
      hints:['Loop over QUESTIONS.items(); the first slot with frame.get(slot) is None gives the question.','In count_questions: for each reply, stop if next_question is None, else count and frame.update(reply).'] },

    { id:'template-nlg', title:'Template NLG with relexicalization', level:'easy', kind:'implement',
      prompt:`<p>Write <code>realize(template, values)</code> that replaces each placeholder key of the dict <code>values</code> in the template string by its value.</p><p><code>realize("What time do you want to leave CITY-ORIG?", {"CITY-ORIG": "Boston"})</code> gives <code>"What time do you want to leave Boston?"</code>. The same function relexicalizes delexicalized sentences like <code>"restaurant_name has decent service"</code>.</p>`,
      starter:`def realize(template, values):
    # TODO
    return template
`,
      solution:`def realize(template, values):
    for key, val in values.items():
        template = template.replace(key, val)
    return template
`,
      tests:`assert realize('What time do you want to leave CITY-ORIG?', {'CITY-ORIG':'Boston'}) == 'What time do you want to leave Boston?'
assert realize('Will you return to CITY-ORIG from CITY-DEST?', {'CITY-ORIG':'Boston','CITY-DEST':'Seattle'}) == 'Will you return to Boston from Seattle?'
assert realize('restaurant_name has decent service', {'restaurant_name':'Au Midi'}) == 'Au Midi has decent service'`,
      hints:['Loop over values.items().','template = template.replace(key, val)'] },

    { id:'dialogue-act', title:'Dialogue act by keywords', level:'medium', kind:'implement',
      prompt:`<p>Write <code>classify_act(utt)</code> returning <code>'ACKNOWLEDGMENT'</code>, <code>'DIRECTIVE'</code> or <code>'CONSTATIVE'</code>. Tokenize into lowercase words with <code>re.findall(r"[a-z']+", utt.lower())</code>. Check in this order: (1) any word in <code>ACK</code> gives ACKNOWLEDGMENT; (2) utterance ends with "?" or first word in <code>IMPERATIVE</code> gives DIRECTIVE; (3) otherwise CONSTATIVE.</p>`,
      starter:`import re
ACK = {'thanks', 'thank', 'hello', 'hi', 'sorry', 'bye', 'goodbye'}
IMPERATIVE = {'turn', 'play', 'set', 'book', 'show', 'please'}

def classify_act(utt):
    # TODO
    return 'CONSTATIVE'
`,
      solution:`import re
ACK = {'thanks', 'thank', 'hello', 'hi', 'sorry', 'bye', 'goodbye'}
IMPERATIVE = {'turn', 'play', 'set', 'book', 'show', 'please'}

def classify_act(utt):
    words = re.findall(r"[a-z']+", utt.lower())
    if any(w in ACK for w in words):
        return 'ACKNOWLEDGMENT'
    if utt.strip().endswith('?') or (words and words[0] in IMPERATIVE):
        return 'DIRECTIVE'
    return 'CONSTATIVE'
`,
      tests:`assert classify_act('Turn up the music!') == 'DIRECTIVE'
assert classify_act('What day in May do you want to travel?') == 'DIRECTIVE'
assert classify_act('I need to travel in May') == 'CONSTATIVE'
assert classify_act('Thanks') == 'ACKNOWLEDGMENT'
assert classify_act('Sorry about that') == 'ACKNOWLEDGMENT'`,
      hints:['Tokenize first, then check the three rules in order.','Use utt.strip().endswith("?") and words[0] in IMPERATIVE.'] },

    { id:'slot-error-rate', title:'Slot error rate', level:'medium', kind:'implement',
      prompt:`<p>Write <code>slot_error_rate(ref, hyp)</code> where both are dicts slot to filler. Errors = substitutions (slot in both with a different value) + deletions (in ref only) + insertions (in hyp only). Return errors / len(ref).</p><p>Lecture example: ref PERSON Chris, TIME 10:30, ROOM Gates 104; hyp has TIME 11:30. SER = 1/3.</p>`,
      starter:`def slot_error_rate(ref, hyp):
    # TODO: count substitutions, deletions, insertions
    return 0.0
`,
      solution:`def slot_error_rate(ref, hyp):
    errors = 0
    for slot, val in ref.items():
        if slot not in hyp:
            errors += 1          # deletion
        elif hyp[slot] != val:
            errors += 1          # substitution
    for slot in hyp:
        if slot not in ref:
            errors += 1          # insertion
    return errors / len(ref)
`,
      tests:`ref = {'PERSON':'Chris','TIME':'10:30','ROOM':'Gates 104'}
hyp = {'PERSON':'Chris','TIME':'11:30','ROOM':'Gates 104'}
assert abs(slot_error_rate(ref, hyp) - 1/3) < 1e-9, slot_error_rate(ref, hyp)
assert slot_error_rate(ref, ref) == 0
hyp2 = {'PERSON':'Chris','TIME':'10:30','AIRLINE':'United'}
assert abs(slot_error_rate(ref, hyp2) - 2/3) < 1e-9, slot_error_rate(ref, hyp2)`,
      hints:['Loop over ref: missing means deletion, different value means substitution.','Then loop over hyp for slots not in ref (insertions). Divide by len(ref).'] },

    { id:'confirm-strategy', title:'Confirmation strategy by confidence', level:'medium', kind:'implement',
      prompt:`<p>Write <code>choose_action(conf, alpha=0.3, beta=0.6, gamma=0.9, risky=False)</code> returning <code>'reject'</code> (conf &lt; alpha), <code>'explicit'</code> (alpha &lt;= conf &lt; beta), <code>'implicit'</code> (beta &lt;= conf &lt; gamma) or <code>'none'</code> (conf &gt;= gamma). If <code>risky</code> is True (e.g. booking a flight) and the result would be <code>'implicit'</code> or <code>'none'</code>, return <code>'explicit'</code> instead.</p>`,
      starter:`def choose_action(conf, alpha=0.3, beta=0.6, gamma=0.9, risky=False):
    # TODO
    return 'none'
`,
      solution:`def choose_action(conf, alpha=0.3, beta=0.6, gamma=0.9, risky=False):
    if conf < alpha:
        return 'reject'
    if conf < beta:
        return 'explicit'
    if risky:
        return 'explicit'
    if conf < gamma:
        return 'implicit'
    return 'none'
`,
      tests:`assert choose_action(0.1) == 'reject'
assert choose_action(0.3) == 'explicit'
assert choose_action(0.59) == 'explicit'
assert choose_action(0.6) == 'implicit'
assert choose_action(0.89) == 'implicit'
assert choose_action(0.9) == 'none'
assert choose_action(0.95, risky=True) == 'explicit'
assert choose_action(0.1, risky=True) == 'reject'`,
      hints:['Check from the lowest threshold upward.','For risky actions, only the reject case stays reject; everything else above alpha becomes explicit.'] },

    { id:'tfidf-retrieval', title:'TF-IDF response retrieval', level:'hard', kind:'implement',
      prompt:`<p>A retrieval chatbot answers with the corpus turn most similar to the user turn. Write <code>retrieve(query, corpus)</code> returning the corpus turn with the highest cosine similarity of tf-idf vectors. Use raw term counts as tf, <code>idf = math.log(N / df)</code> where N = number of corpus turns and df = number of corpus turns containing the word. Ignore query words not in the corpus. Lowercase and split on spaces.</p>`,
      starter:`import math
from collections import Counter

def retrieve(query, corpus):
    # TODO: build idf from corpus, tf-idf vectors, pick argmax cosine
    return corpus[0]
`,
      solution:`import math
from collections import Counter

def retrieve(query, corpus):
    docs = [d.lower().split() for d in corpus]
    N = len(docs)
    df = Counter(w for d in docs for w in set(d))
    idf = {w: math.log(N / df[w]) for w in df}
    def vec(words):
        c = Counter(w for w in words if w in idf)
        return {w: c[w] * idf[w] for w in c}
    def cos(a, b):
        dot = sum(a[w] * b.get(w, 0) for w in a)
        na = math.sqrt(sum(v * v for v in a.values()))
        nb = math.sqrt(sum(v * v for v in b.values()))
        return dot / (na * nb) if na and nb else 0.0
    q = vec(query.lower().split())
    scores = [cos(q, vec(d)) for d in docs]
    return corpus[scores.index(max(scores))]
`,
      tests:`corpus = ['i like pizza very much', 'what is your favorite movie', 'the weather is nice today']
assert retrieve('what movie do you like', corpus) == 'what is your favorite movie', retrieve('what movie do you like', corpus)
assert retrieve('is the weather nice', corpus) == 'the weather is nice today'
assert retrieve('pizza', corpus) == 'i like pizza very much'`,
      hints:['df = number of docs containing each word; idf = log(N/df).','Cosine = dot / (norm(a) * norm(b)); return corpus[index of the max score].'] }
  ]
});
