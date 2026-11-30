window.LESSONS.push({
  id: 'finetuning',
  num: '9',
  deck: '9',
  slideCount: 30,
  title: 'Prompting, Alignment and Instruction Tuning',
  emoji: '🪄',
  color: 'mint',
  minutes: 45,
  summary: 'Learn how to talk to a language model with prompts, why raw LLMs need alignment, and how instruction tuning and preference alignment make them helpful.',
  objectives: [
    'After this lesson you can write prompts and templates for tasks like sentiment, summarization and translation.',
    'You can explain zero-shot vs few-shot prompting and how demonstrations are chosen.',
    'You can describe in-context learning and chain-of-thought prompting.',
    'You can explain the problems of base LLMs and why alignment is needed.',
    'You can compare instruction tuning (supervised) with preference alignment (RLHF) and name big instruction datasets.',
    'You can describe how instruction data is built and how instruction-tuned models are evaluated.'
  ],

  sections: [
    { title: 'Recap and the first prompt', emoji: '🗣️', slides: [1,2,3,4],
      body: `
<p>Last time we saw how to <b>pre-train</b> a language model by self-supervised learning (predict the next word). Now the question: how do we get the model to <b>follow instructions</b> and do useful jobs? Two answers: <b>prompting</b> (change the input) and <b>fine-tuning/alignment</b> (change the model).</p>
<p><b>Running example</b>: classify a hotel review as positive or negative:</p>
<div class="example"><i>"Did not like the service that I was provided, when I entered the hotel. I also did not like the area, in which the hotel was located. Too much noise and events going on for me to feel relax."</i></div>
<p>Trick: write a prompt made of the review plus an <b>incomplete statement</b> and let the LLM finish it:</p>
<div class="example"><i>... feel relax. In short, our stay was</i> &rarr; LLM continues: <i>"disappointing and I would not recommend this hotel to anyone looking for a peaceful stay."</i></div>
<p>The word "disappointing" (shown in red on the slide) reveals the sentiment: negative.</p>
<div class="eli5"><b>🧸 ELI5:</b> Start a sentence so that the only natural ending is the answer you want. It's like saying "Roses are red, violets are ___".</div>` },

    { title: 'What is a prompt? Templates and design', emoji: '📝', slides: [5,6,7,8],
      body: `
<p>A <span class="term">prompt</span> is an instruction for a language model: it gets the model to perform a task <b>simply by describing it in natural language</b>, creating a context that makes useful output likely.</p>
<p><span class="term">Prompt templates</span> (with a slot {input}):</p>
<table class="tbl">
<tr><th>Task</th><th>Template</th></tr>
<tr><td>Summarization</td><td>{input} ; tldr;</td></tr>
<tr><td>Translation</td><td>{input} ; translate to French:</td></tr>
<tr><td>Sentiment</td><td>{input}; Overall, it was</td></tr>
<tr><td>Fine-grained sentiment</td><td>{input}; What aspects were important in this review?</td></tr>
</table>
<p><b>Prompt design</b>: we can <b>constrain generation</b> by listing possible answers in the prompt:</p>
<div class="example">Human: Do you think that "input" has negative or positive sentiment?<br>Choices:<br>(P) Positive<br>(N) Negative<br>Assistant: I believe the best answer is: (</div>
<p>Now the next token is almost surely "P" or "N", easy to read off.</p>
<p><b>More advanced prompting</b>: specify <b>roles</b> ("You are a helpful tutor"), <b>restrict output length</b>, ask for <b>structured output</b> (JSON, code), and <b>break complex tasks into steps</b> (chain-of-thought).</p>
<div class="eli5"><b>🧸 ELI5:</b> A template is a fill-in-the-blank form letter: "Dear ___, thank you for ___". You write the form once and reuse it for every customer.</div>` },

    { title: 'The prompting process', emoji: '⚙️', slides: [9],
      body: `
<ol>
<li><b>Develop a task-specific template.</b></li>
<li><b>Instantiate</b> (fill) the prompt with the input.</li>
<li><b>Generate</b> a token sequence with the LLM.</li>
<li><b>Extract</b> or use the output directly.</li>
</ol>
<p>Slide example: the review is placed in the multiple-choice template above; the model answers "N) Negative"; we extract the letter N and map it to the label negative.</p>
<div class="example"><b>Mini pipeline</b> template &rarr; prompt string &rarr; LLM text "N) Negative" &rarr; parser takes the letter before ")" &rarr; label "negative".</div>
<div class="tip">💡 Choosing a clear answer format makes step 4 (extraction) simple and robust.</div>` },

    { title: 'Few-shot prompting and demonstrations', emoji: '🎯', slides: [10,11,12,13],
      body: `
<p><span class="term">Few-shot prompting</span>: include <b>labeled examples (demonstrations)</b> in the prompt. <span class="term">Zero-shot</span> means no examples, only the instruction.</p>
<p>Slide example (reading comprehension): a <b>Definition</b> of the task (find the shortest span that answers the question), a <b>Passage</b> about Beyonce, then three <b>Examples</b>: Q "In what city and state did Beyonce grow up?" A "Houston, Texas"; Q "What areas did Beyonce compete in when she was growing up?" A "singing and dancing"; Q "When did Beyonce release Dangerously in Love?" A "2003". Then the real question under a dashed line: "When did Beyonce start becoming popular?  A:" (expected: late 1990s).</p>
<div class="eli5"><b>🧸 ELI5:</b> To teach a new babysitter a game you play it a couple of times first; after that they get it. Demonstrations show the game.</div>
<p><b>How many demonstrations?</b> A small number is often enough, and the <b>biggest gain comes from the first example</b>. Why? Demonstrations mainly <b>show the task and the format</b>, not provide relevant answer information. Surprisingly, even <b>incorrect answers can still help</b>.</p>
<p><b>Selecting demonstrations</b>: format examples from a labeled training set; pick examples <b>similar to the current input</b>; or <b>retrieve them dynamically</b> by similarity (e.g. embedding cosine).</p>` },

    { title: 'In-context learning', emoji: '🧠', slides: [14],
      body: `
<p><span class="term">In-context learning</span> means learning from the prompt itself, with <b>no weight updates</b>. As the model reads more of the prompt, its token predictions get better, and it can even be taught a <b>new task</b> from a few examples.</p>
<div class="eli5"><b>🧸 ELI5:</b> You read the rules at the top of a board game and then play correctly, without anyone rewiring your brain. The "learning" lives only in the text you just read.</div>
<div class="warn">⚠️ Nothing is saved: once the prompt is gone, the model has forgotten the lesson. Fine-tuning changes the weights; in-context learning does not.</div>` },

    { title: 'Problems of base LLMs', emoji: '🚧', slides: [15,16],
      body: `
<p>A <span class="term">base (pretrained) LLM</span> only learned to continue text. So:</p>
<ul>
<li>It often <b>ignores instructions and just continues the text</b>.</li>
<li>It can <b>generate false or toxic content</b> (the web contains lots of it).</li>
<li>The <b>pretraining objective is misaligned</b> with what humans want.</li>
</ul>
<p>Slide examples:</p>
<div class="example"><b>Prompt</b>: Explain the moon landing to a six year old in a few sentences. <b>Output</b>: Explain the theory of gravity to a 6 year old.<br><b>Prompt</b>: Translate to French: The small dog. <b>Output</b>: The small dog crossed the road.</div>
<p>The model continued the list of instructions and the sentence rather than obeying. It predicted likely text, which is not the same as being helpful.</p>
<div class="eli5"><b>🧸 ELI5:</b> Ask a parrot "what's 2+2?" and it may say "what's 3+3?" because it has heard lots of quiz sheets. It copies patterns; it doesn't know you want an answer.</div>` },

    { title: 'Alignment: two techniques', emoji: '🧭', slides: [17,18,19,20],
      body: `
<p><span class="term">Post-training / model alignment</span> addresses the limits of pretrained LLMs: make them <b>more helpful and less harmful</b>. Two techniques:</p>
<table class="tbl">
<tr><th></th><th>Instruction tuning (supervised finetuning, SFT)</th><th>Preference alignment (e.g. RLHF)</th></tr>
<tr><td>Idea</td><td>Finetune on <b>instructions with correct responses</b></td><td>Train a <b>separate model</b> that decides whether a response matches human preferences, then use it to finetune the base model</td></tr>
<tr><td>Effect</td><td>Better at following instructions</td><td>Responses people prefer, safer</td></tr>
</table>
<div class="eli5"><b>🧸 ELI5:</b> SFT is a teacher showing worked answers: "when asked this, say that". Preference alignment is a judge who scores your answers (thumbs up/thumbs down); you slowly learn to do what gets thumbs up.</div>
<p>RLHF = Reinforcement Learning from Human Feedback: humans rank answers, a reward model learns those preferences, and the LLM is tuned to get high reward.</p>` },

    { title: 'Instruction tuning in detail', emoji: '🏫', slides: [21,22,23,24],
      body: `
<p><b>Process</b>: take a pretrained LLM, train it on an <b>instruction-response corpus</b>. This improves instruction following and enables <b>meta-learning</b> (the model learns to learn tasks from instructions, so it generalizes to unseen ones).</p>
<p><b>How it differs from other finetuning</b>: it continues training on instructions, uses the <b>same language-modeling objective</b> (predict next word), and is called "supervised" because the responses are correct answers.</p>
<p>Slide 23 (Figure 12.4) compares four kinds of finetuning, all starting from a pretrained LLM:</p>
<table class="tbl">
<tr><th>Kind</th><th>Data</th><th>What is trained</th><th>Used on</th></tr>
<tr><td>Finetuning as continued pretraining</td><td>data from the finetuning domain</td><td>all parameters, next-word objective</td><td>the finetuning domain</td></tr>
<tr><td>Parameter-efficient finetuning (e.g. LoRA)</td><td>data from the finetuning domain</td><td>only new small parameters, next-word objective</td><td>the finetuning domain</td></tr>
<tr><td>MLM finetuning</td><td>supervised data from a task</td><td>only a classification head, task-specific loss</td><td>the finetuning task</td></tr>
<tr><td>Instruction tuning (SFT)</td><td>supervised instructions</td><td>whole model on diverse tasks, next-word objective</td><td>unseen tasks</td></tr>
</table>
<p>Key difference: only instruction tuning is aimed at <b>unseen tasks</b>.</p>
<p><b>Instructions as training data</b>: natural-language task descriptions combined with labeled task demonstrations; they can include constraints, personas and examples.</p>
<div class="example"><b>Training example</b> Instruction: "Translate to French." Input: "The small dog." Response: "Le petit chien."</div>` },

    { title: 'Datasets and how to build them', emoji: '📚', slides: [25,26],
      body: `
<table class="tbl">
<tr><th>Dataset</th><th>Size</th></tr>
<tr><td>Aya</td><td>503M instructions, 114 languages</td></tr>
<tr><td>SuperNatural Instructions</td><td>12M examples, 1,600 tasks</td></tr>
<tr><td>Flan 2022</td><td>15M examples, 1,836 tasks</td></tr>
</table>
<p>Four ways to <b>create instruction-tuning datasets</b>:</p>
<ol>
<li><b>Direct writing by people.</b></li>
<li><b>Convert existing supervised datasets</b> (for example turn a sentiment dataset into "Is this review positive or negative?" prompts with the label as answer).</li>
<li><b>Use annotation guidelines as prompts</b> (the instructions given to human labelers become the instruction).</li>
<li><b>Generate with language models.</b></li>
</ol>
<div class="eli5"><b>🧸 ELI5:</b> To build a giant quiz book you can: write questions yourself, recycle old exam papers, reuse the teacher's grading rules, or ask a smart helper to invent more.</div>` },

    { title: 'Evaluating instruction-tuned models', emoji: '📏', slides: [27],
      body: `
<ul>
<li>Assess performance on <b>novel tasks</b> that the model did not see during instruction tuning.</li>
<li>Use a <b>leave-one-out</b> approach on <b>task clusters</b>: group similar tasks (e.g. all NLI tasks, all summarization tasks); hold out one whole cluster when tuning, then test on it.</li>
<li>Each cluster has a uniform, <b>task-appropriate metric</b> (accuracy, F1, ROUGE...).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> A chef who trained on Italian, Thai and Mexican food is tested by cooking Japanese food, which they never practiced. Holding out whole cuisines tests real flexibility.</div>
<div class="warn">⚠️ Leave out the entire cluster, not just single tasks, otherwise a very similar task in training makes the test too easy.</div>` },

    { title: 'Chain-of-thought prompting', emoji: '🔗', slides: [28,29],
      body: `
<p><span class="term">Chain-of-thought (CoT)</span>: add <b>reasoning text to the demonstrations</b>, which encourages the model to output similar steps and leads to more correct answers.</p>
<p>Slide 28 compares:</p>
<ul>
<li><b>Standard prompting</b>: demonstration Q "Roger has 5 tennis balls. He buys 2 more cans of tennis balls. Each can has 3. How many now?" A "The answer is 11". New question: "The cafeteria had 23 apples. If they used 20 to make lunch and bought 6 more, how many do they have?" The model outputs "The answer is 27" (wrong).</li>
<li><b>Chain-of-thought prompting</b>: the demonstration answer includes steps: "Roger started with 5 balls. 2 cans of 3 tennis balls each is 6 tennis balls. 5 + 6 = 11. The answer is 11." The model now writes: "The cafeteria had 23 apples originally. They used 20 to make lunch. So they had 23 - 20 = 3. They bought 6 more apples, so they have 3 + 6 = 9. The answer is 9" (correct).</li>
</ul>
<div class="eli5"><b>🧸 ELI5:</b> Teachers say "show your work". Writing the small steps keeps you from blurting a wrong number.</div>` },

    { title: 'Summary', emoji: '🏁', slides: [30],
      body: `
<ul>
<li><b>Simple prompting</b>: maps real-world applications to LLMs without modifying the model.</li>
<li><b>Few-shot learning</b>: uses labeled examples to guide the response.</li>
<li><b>Chain-of-thought</b>: designs prompts to improve complex reasoning.</li>
<li><b>Model alignment</b>: adjusts pretrained models to desired behaviours.</li>
<li><b>Instruction tuning</b>: finetunes models on instruction-response datasets, often derived from NLP tasks.</li>
</ul>
<div class="tip">💡 Prompting changes the <i>input</i> (no training). Alignment changes the <i>weights</i> (training).</div>` }
  ],

  walkthrough: [
    { slides: [1], title: 'Title slide', says: 'Model Alignment, Prompting, and Learning. Pham Quang Nhat Minh.', explain: 'Title slide. This lecture is about getting pre-trained LLMs to do what we ask.' },
    { slides: [2], title: 'Recap', says: 'We learned how to pre-train a language model by self-supervised learning. In this lecture, we will learn how to fine-tune a pre-trained model so that the model can follow instructions.', explain: 'From pretraining to instruction-following.' },
    { slides: [3], title: 'Prompt: Sentiment Analysis', says: 'We would like to classify a hotel review into positive or negative. "Did not like the service that I was provided, when I entered the hotel. I also did not like the area, in which the hotel was located. Too much noise and events going on for me to feel relax."',
      explain: 'The running example is a clearly negative hotel review.' },
    { slides: [4], title: 'How to do sentiment analysis', says: 'Write a prompt with the review plus an incomplete statement: "... In short, our stay was". Generated by LLM: "...disappointing and I would not recommend this hotel to anyone looking for a peaceful stay."',
      visual: 'Text slide: the review followed by "In short, our stay was"; below, in italics "Generated by LLM", the continuation, with the word "disappointing" highlighted in red.',
      explain: 'The model finishes the sentence; the red word signals negative sentiment.' },
    { slides: [5], title: 'Prompts', says: 'Instructions for language models. Get models to perform tasks. Simply by describing in natural language. Creates context for useful output.', explain: 'A prompt is just text that sets up the task.' },
    { slides: [6], title: 'Prompt templates', says: 'Summarization: {input} ; tldr; Translation: {input} ; translate to French: Sentiment: {input}; Overall, it was. Fine-grained sentiment: {input}; What aspects were important in this review?',
      explain: 'Each task gets a reusable template with a slot for the input.' },
    { slides: [7], title: 'Prompt design', says: 'We can constrain generation with prompt design. Specify potential answers in the prompt. Human: Do you think that "input" has negative or positive sentiment? Choices: (P) Positive (N) Negative. Assistant: I believe the best answer is: (',
      explain: 'Listing choices forces the next token to be P or N.' },
    { slides: [8], title: 'More advanced prompting', says: 'Specify roles, restrict output length. Generate structured output (JSON, code). Break down complex tasks (chain-of-thought).', explain: 'Prompts can set a persona, a length limit, an output format, or ask for steps.' },
    { slides: [9], title: 'Prompting process', says: 'Develop a task-specific template. Instantiate filled prompt with input. Generate token sequence with LLM. Extract or use output directly.',
      visual: 'Four bullets on top. Bottom left: the filled multiple-choice prompt containing the hotel review, choices (P) Positive (N) Negative and "Assistant: I believe the best answer is: (". A blue arrow leads right to the output "N) Negative".',
      explain: 'The slide shows the whole pipeline on the hotel review.' },
    { slides: [10], title: 'Few-shot prompting example', says: 'Definition of a reading-comprehension task, a Beyonce passage, three example Q/A pairs, and a new question "When did Beyonce start becoming popular? A:".',
      visual: 'A single large blue-bordered box. Top: a Definition paragraph (find the shortest span). Then a Passage paragraph about Beyonce. Then "Examples:" with three Q/A pairs (Houston, Texas; singing and dancing; 2003). A dashed line separates the final, unanswered Q with "A:" left blank.',
      explain: 'Task description + context + demonstrations + the real question. The model completes the answer.' },
    { slides: [11], title: 'Few-shot prompting', says: 'Include labeled examples (demonstrations). Demonstrations improve prompt effectiveness. Contrasted with zero-shot (no examples).', explain: 'Few-shot = some examples; zero-shot = none.' },
    { slides: [12], title: 'Number of demonstrations', says: 'Small number often sufficient. Largest gains from first example. Why fewer demonstrations work: demonstrate task and format; not provide relevant answer information; incorrect answers can still help.', explain: 'Examples mostly teach what kind of answer is wanted.' },
    { slides: [13], title: 'Selecting demonstrations', says: 'Format examples from labeled training set. Use similar examples to current input. Dynamically retrieve based on similarity.', explain: 'Search a labeled pool for the nearest examples (e.g. by cosine of embeddings) and paste them into the prompt.' },
    { slides: [14], title: 'In-context learning', says: 'Learning from prompts. Improves token prediction as processing continues. Can teach model new tasks.', explain: 'The model adapts within one prompt, with no weight updates.' },
    { slides: [15], title: 'Base model limit', says: 'Prompt: Explain the moon landing to a six year old in a few sentences. Output: Explain the theory of gravity to a 6 year old. Prompt: Translate to French: The small dog. Output: The small dog crossed the road.',
      visual: 'A single rounded box with two Prompt/Output pairs separated by a dashed line. The outputs are not answers but continuations that keep writing like the prompt.',
      explain: 'The base model continues the text instead of following the instruction.' },
    { slides: [16], title: 'Problems with base LLMs', says: 'Ignore instructions, continue text instead. Generate false or toxic content. Pretraining objective misaligned with human needs.', explain: 'Three issues: no instruction following, false/toxic text, and the wrong training goal.' },
    { slides: [17], title: 'Post-training and model alignment', says: 'Address limits of pretrained LLMs. Make models more helpful, less harmful.', explain: 'Post-training = steps after pretraining to shape behaviour.' },
    { slides: [18], title: 'Two techniques for model alignment', says: 'Instruction tuning (supervised finetuning). Preference alignment (e.g. RLHF).', explain: 'Two families: SFT and preference-based methods.' },
    { slides: [19], title: 'Instruction tuning', says: 'Finetune on instructions with corresponding correct responses. Improves ability to follow instructions.', explain: 'Show the model many instruction -> good answer pairs.' },
    { slides: [20], title: 'Preference alignment', says: 'Train separate model: decide if response aligns with preferences; use to finetune base model.', explain: 'A reward/preference model acts as judge to steer the base model.' },
    { slides: [21], title: 'Instruction tuning process', says: 'Take pretrained LLM. Train on instruction-response corpus. Improves instruction-following, enables meta-learning.',
      visual: 'Bullets, and below a small diagram: a blue cylinder "Pre-trained LLM", an arrow, a box "Instruction Tuning".',
      explain: 'Pretrained model goes in, instruction-tuned model comes out.' },
    { slides: [22], title: 'Instruction tuning vs other finetuning', says: 'Continues training on instructions. Uses same language modeling objective. Called "supervised" due to correct responses.', explain: 'Same loss as pretraining, different data (instruction, correct response).' },
    { slides: [23], title: 'Instruction tuning compared to other finetuning (Figure 12.4)', says: 'Figure 12.4: Instruction tuning compared to the other kinds of finetuning. Columns: Pretraining, Finetuning, Inference.',
      visual: 'Four horizontal rows, each: a Pretrained LLM drawing on the left, a middle orange box describing the finetuning step with a red data cylinder and a cyan bubble for the objective, an updated LLM, and an orange box on the right describing inference. Row 1 Finetuning as Continued Pretraining: data from finetuning domain, next-word objective, train all parameters, inference on finetuning domain. Row 2 Parameter-efficient finetuning (e.g. LoRA): train only new parameters (small A and B blocks added beside the model), inference on finetuning domain. Row 3 MLM finetuning: supervised data from task, task-specific loss, train only a classification head, inference on the finetuning task. Row 4 Instruction tuning (SFT): supervised instructions, next-word objective, tuning on diverse tasks, inference on unseen tasks.',
      explain: 'Only the last row targets generalization to unseen tasks. The first two adapt to a domain; the third adds a classifier for one task.',
      tip: 'Exam favourite: which row trains only a head (MLM finetuning) and which only new parameters (LoRA).' },
    { slides: [24], title: 'Instructions as training data', says: 'Natural language task descriptions. Combined with labeled task demonstrations. Can include constraints, personas, examples. Example: huggingface.co/datasets/Muennighoff/natural-instructions.', explain: 'An instruction record has a task description plus input and output; it can also set a persona or constraints.' },
    { slides: [25], title: 'Large instruction tuning datasets', says: 'Aya: 503M instructions, 114 languages. SuperNatural Instructions: 12M examples, 1600 tasks. Flan 2022: 15M examples, 1836 tasks.', explain: 'Aya is huge and multilingual; the other two cover many tasks.' },
    { slides: [26], title: 'Creating instruction-tuning datasets', says: 'Direct writing by people. Convert existing supervised datasets. Use annotation guidelines as prompts. Generate with language models.', explain: 'Four recipes, from most expensive (hand-written) to cheapest (LLM-generated).' },
    { slides: [27], title: 'Evaluation of instruction-tuned models', says: 'Assess performance on novel tasks. Use leave-one-out approach on task clusters. Allows uniform task-appropriate metric.', explain: 'Hold out a whole cluster of similar tasks, then test on it.' },
    { slides: [28], title: 'Chain-of-thought prompting', says: 'Standard prompting vs Chain-of-Thought prompting (Roger and the tennis balls; the cafeteria apples).',
      visual: 'Two panels side by side. Left, Standard Prompting: a blue Model Input box with the Roger question and the answer "The answer is 11", then the cafeteria question; green Model output box: "The answer is 27" with a red cross. Right, Chain-of-Thought Prompting: the same input, but the Roger answer is inside a red dashed box with steps "Roger started with 5 balls. 2 cans of 3 tennis balls each is 6 tennis balls. 5 + 6 = 11. The answer is 11."; the green output now shows the steps "23 - 20 = 3 ... 3 + 6 = 9. The answer is 9" with a green check.',
      explain: 'Showing steps in the example makes the model show steps and get 9 instead of 27.' },
    { slides: [29], title: 'Chain-of-thought process', says: 'Add reasoning text to demonstrations. Encourages model to output similar steps. Leads to more correct answers.', explain: 'Three-point summary of CoT.' },
    { slides: [30], title: 'Summary', says: 'Simple prompting maps real-world applications to LLMs without modifying the model. Few-shot learning uses labeled examples. Chain-of-thought improves complex reasoning. Model alignment adjusts pretrained models. Instruction tuning finetunes on instruction-response datasets.', explain: 'Prompting: no weights change. Alignment: weights change.' }
  ],

  flashcards: [
    { front: 'What is a prompt?', back: 'A natural-language instruction (plus context) that makes a language model perform a task.' },
    { front: 'Prompt template example for translation', back: '{input} ; translate to French:' },
    { front: 'Zero-shot vs few-shot', back: 'Zero-shot: instruction only. Few-shot: instruction plus labeled demonstrations.' },
    { front: 'Why does one demonstration help most?', back: 'It shows the task and the answer format; later ones add less.' },
    { front: 'How to select demonstrations?', back: 'Pick examples similar to the input, retrieved dynamically by similarity.' },
    { front: 'In-context learning', back: 'Learning from the prompt alone, with no weight updates.' },
    { front: 'Problems of base LLMs', back: 'Ignore instructions, produce false or toxic text, objective misaligned with human needs.' },
    { front: 'Two alignment techniques', back: 'Instruction tuning (SFT) and preference alignment (e.g. RLHF).' },
    { front: 'Instruction tuning', back: 'Finetuning on instruction-response pairs with the language-modeling objective.' },
    { front: 'Why is it called supervised?', back: 'Because each instruction has a correct response.' },
    { front: 'Preference alignment', back: 'Train a separate model to judge responses, then use it to finetune the base model.' },
    { front: 'Aya', back: '503M instructions in 114 languages.' },
    { front: 'SuperNatural Instructions', back: '12M examples, 1,600 tasks.' },
    { front: 'Flan 2022', back: '15M examples, 1,836 tasks.' },
    { front: 'How to build instruction data', back: 'People write it; convert existing datasets; use annotation guidelines; generate with LMs.' },
    { front: 'Evaluating instruction-tuned models', back: 'Test on novel tasks with leave-one-out over task clusters.' },
    { front: 'Chain-of-thought prompting', back: 'Demonstrations contain reasoning steps so the model reasons step by step.' }
  ],

  mcq: [
    { q: 'Which prompt template matches summarization in the lecture?', options: ['{input} ; tldr;', '{input} ; translate to French:', '{input}; Overall, it was', 'Choices: (P) (N)'], answer: 0, why: 'tldr; asks for a summary.' },
    { q: 'Why list choices like (P) Positive (N) Negative in the prompt?', options: ['To make the prompt longer', 'To constrain generation to a few possible answers', 'To train the model', 'To remove the need for an LLM'], answer: 1, why: 'The next token will be P or N, which is easy to extract.' },
    { q: 'What is the 3rd step of the prompting process?', options: ['Develop a template', 'Fill the template', 'Generate tokens with the LLM', 'Extract the output'], answer: 2, why: 'Develop, instantiate, generate, extract.' },
    { q: 'A prompt with no examples is called...', options: ['Few-shot', 'Zero-shot', 'Chain-of-thought', 'Instruction-tuned'], answer: 1, why: 'Zero-shot = no demonstrations.' },
    { q: 'Which statement about demonstrations is TRUE?', options: ['They must always be correct to help', 'The first example gives the largest gain', 'More than 100 are always needed', 'They update the model weights'], answer: 1, why: 'Largest gains come from the first example; even wrong answers can help since they show format.' },
    { q: 'In-context learning changes...', options: ['The model weights', 'Nothing in the weights; only what the model sees in the prompt', 'The vocabulary', 'The tokenizer'], answer: 1, why: 'No parameter update.' },
    { q: 'You prompt a base LLM: "Translate to French: The small dog". It answers "The small dog crossed the road." This shows...', options: ['The model is aligned', 'It continues text instead of following the instruction', 'It is too small', 'It uses RLHF'], answer: 1, why: 'Problem of base LLMs.' },
    { q: 'Which is NOT one of the stated problems of base LLMs?', options: ['Ignoring instructions', 'False or toxic content', 'Objective misaligned with human needs', 'They cannot predict tokens'], answer: 3, why: 'Predicting tokens is exactly what they do.' },
    { q: 'Instruction tuning uses which objective?', options: ['A new RL reward', 'The same next-word language modeling objective', 'Masked language modeling only', 'Clustering'], answer: 1, why: 'Same objective, instruction-response data.' },
    { q: 'In preference alignment, the separate model...', options: ['Translates text', 'Judges whether a response matches preferences', 'Tokenizes text', 'Stores the demonstrations'], answer: 1, why: 'It acts like a judge/reward model used to finetune the base model.' },
    { q: 'Which dataset has 503M instructions in 114 languages?', options: ['Flan 2022', 'SuperNatural Instructions', 'Aya', 'SQuAD'], answer: 2, why: 'Aya.' },
    { q: 'Flan 2022 has 15M examples over 1,836 tasks. About how many examples per task on average?', options: ['About 800', 'About 8,200', 'About 82,000', 'About 820,000'], answer: 1, why: '15,000,000 / 1,836 = about 8,170.' },
    { q: 'Which is NOT a way to create instruction data?', options: ['People write it', 'Convert existing supervised datasets', 'Generate with LMs', 'Randomly shuffle model weights'], answer: 3, why: 'Four ways: write, convert, annotation guidelines as prompts, LM-generated.' },
    { q: 'Leave-one-out on task clusters means...', options: ['Remove one word from each prompt', 'Hold out an entire cluster of similar tasks and test on it', 'Use only one task for training', 'Drop one demonstration'], answer: 1, why: 'Tests generalization to truly novel tasks.' },
    { q: 'In the cafeteria example with CoT, what is the correct final answer?', options: ['27', '9', '3', '29'], answer: 1, why: '23 - 20 = 3; 3 + 6 = 9.' },
    { q: 'In Figure 12.4 which method trains only a classification head with a task-specific loss?', options: ['Continued pretraining', 'LoRA', 'MLM finetuning', 'Instruction tuning'], answer: 2, why: 'MLM finetuning trains a head for the finetuning task.' }
  ],

  quiz: [
    { type: 'tf', q: 'Few-shot prompting requires updating the model parameters.', answer: false, why: 'It only changes the prompt.' },
    { type: 'tf', q: 'Even incorrect demonstration answers can still help a model.', answer: true, why: 'They still show the task and format.' },
    { type: 'tf', q: 'Instruction tuning is called supervised because responses are given.', answer: true, why: 'Each instruction has a correct response.' },
    { type: 'tf', q: 'RLHF is an example of instruction tuning.', answer: false, why: 'It is an example of preference alignment.' },
    { type: 'tf', q: 'Chain-of-thought adds reasoning steps to the demonstrations.', answer: true, why: 'That encourages the model to output similar steps.' },
    { type: 'fill', q: 'A prompt with labeled examples is called ___-shot prompting.', answers: ['few', 'few-shot'], why: 'Few-shot vs zero-shot.' },
    { type: 'fill', q: 'Learning from the prompt without weight updates is called ___ learning.', answers: ['in-context', 'in context', 'incontext'], why: 'In-context learning.' },
    { type: 'fill', q: 'Prompt templates have a slot called {___}.', answers: ['input'], why: 'For example {input} ; tldr;' },
    { type: 'fill', q: 'RLHF stands for Reinforcement Learning from Human ___ .', answers: ['feedback'], why: 'Humans give feedback on answers.' },
    { type: 'match', q: 'Match the dataset with its size', pairs: [['Aya', '503M instructions, 114 languages'], ['SuperNatural Instructions', '12M examples, 1600 tasks'], ['Flan 2022', '15M examples, 1836 tasks']] },
    { type: 'match', q: 'Match the technique with its description', pairs: [['Zero-shot', 'no examples in the prompt'], ['Few-shot', 'labeled examples in the prompt'], ['Chain-of-thought', 'reasoning steps in the examples'], ['Instruction tuning', 'finetune on instruction-response pairs'], ['Preference alignment', 'judge model guides finetuning']] },
    { type: 'order', q: 'Order the prompting process', items: ['Develop a task-specific template', 'Instantiate the prompt with the input', 'Generate tokens with the LLM', 'Extract or use the output'] },
    { type: 'order', q: 'Order the life of an aligned model', items: ['Pretrain on raw text', 'Instruction-tune on instruction-response pairs', 'Preference-align with a judge model', 'Prompt it at inference time'] }
  ],

  code: [
    { id: 'template', title: 'Fill a prompt template', level: 'easy', kind: 'fill',
      prompt: `<p>Write <code>fill(template, text)</code> that replaces <code>{input}</code> in the template with the text. Example: fill('{input} ; tldr;', 'Long story') gives 'Long story ; tldr;'.</p>`,
      starter: `def fill(template, text):
    return template.___('{input}', text)
`,
      solution: `def fill(template, text):
    return template.replace('{input}', text)
`,
      tests: `assert fill('{input} ; tldr;', 'Long story') == 'Long story ; tldr;', 'got %r' % fill('{input} ; tldr;', 'Long story')
assert fill('{input}; Overall, it was', 'Nice') == 'Nice; Overall, it was', 'sentiment template wrong'
`,
      hints: ['Strings have a replace method.', "template.replace('{input}', text)"] },

    { id: 'choice-prompt', title: 'Build a multiple-choice prompt', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>choice_prompt(review)</code> producing exactly (with newlines):</p>
<pre>Human: Do you think that "REVIEW" has negative or positive sentiment?
Choices:
(P) Positive
(N) Negative
Assistant: I believe the best answer is: (</pre>
<p>where REVIEW is the input.</p>`,
      starter: `def choice_prompt(review):
    # TODO
    return ''
`,
      solution: `def choice_prompt(review):
    return ('Human: Do you think that "' + review + '" has negative or positive sentiment?\\n'
            'Choices:\\n(P) Positive\\n(N) Negative\\n'
            'Assistant: I believe the best answer is: (')
`,
      tests: `exp = 'Human: Do you think that "Great!" has negative or positive sentiment?\\nChoices:\\n(P) Positive\\n(N) Negative\\nAssistant: I believe the best answer is: ('
assert choice_prompt('Great!') == exp, 'got %r' % choice_prompt('Great!')
`,
      hints: ['Use \\n between the lines.', 'The prompt must END with "(" and no trailing newline.'] },

    { id: 'extract-label', title: 'Extract the label from the output', level: 'easy', kind: 'implement',
      prompt: `<p>The LLM answers like <code>"N) Negative"</code> or <code>"P) Positive"</code>. Write <code>extract(output)</code> that returns <code>'negative'</code> if the first letter of the (stripped) output is N, <code>'positive'</code> if it is P, else <code>'unknown'</code>.</p>`,
      starter: `def extract(output):
    # TODO
    return 'unknown'
`,
      solution: `def extract(output):
    c = output.strip()[:1].upper()
    if c == 'N':
        return 'negative'
    if c == 'P':
        return 'positive'
    return 'unknown'
`,
      tests: `assert extract('N) Negative') == 'negative', 'N) Negative -> negative'
assert extract('  P) Positive') == 'positive', 'leading spaces should be ignored'
assert extract('hmm') == 'unknown', 'other text -> unknown'
`,
      hints: ['Take the first character after strip().', 'Compare it with N and P.'] },

    { id: 'few-shot', title: 'Few-shot prompt builder', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>few_shot(examples, question)</code>. <code>examples</code> is a list of (q, a) pairs. Build the string: for each example the lines <code>Q: q</code> and <code>A: a</code>, a blank line between examples, and finally <code>Q: question</code> and <code>A:</code> (nothing after).</p>
<p>Example: examples=[('2+2?','4')], question='3+3?' gives<br><code>Q: 2+2?\\nA: 4\\n\\nQ: 3+3?\\nA:</code></p>`,
      starter: `def few_shot(examples, question):
    # TODO
    return ''
`,
      solution: `def few_shot(examples, question):
    parts = ['Q: %s\\nA: %s' % (q, a) for q, a in examples]
    parts.append('Q: %s\\nA:' % question)
    return '\\n\\n'.join(parts)
`,
      tests: `assert few_shot([('2+2?','4')], '3+3?') == 'Q: 2+2?\\nA: 4\\n\\nQ: 3+3?\\nA:', 'got %r' % few_shot([('2+2?','4')], '3+3?')
assert few_shot([], 'Hi?') == 'Q: Hi?\\nA:', 'zero-shot should be just the question, got %r' % few_shot([], 'Hi?')
r = few_shot([('a','1'),('b','2')], 'c')
assert r.count('\\n\\n') == 2, 'two blank-line separators expected'
`,
      hints: ['Make each block as a string, then join blocks with two newlines.', "'\\n\\n'.join(parts)"] },

    { id: 'select-demos', title: 'Select similar demonstrations', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>select_demos(query, pool, k)</code>. <code>pool</code> is a list of (text, label). Score each by <b>word overlap</b> (number of distinct lowercase words shared with the query) and return the k highest-scoring (text, label) pairs, best first. Break ties by original order.</p>`,
      starter: `def select_demos(query, pool, k):
    # TODO
    return pool[:k]
`,
      solution: `def select_demos(query, pool, k):
    qw = set(query.lower().split())
    scored = [(len(qw & set(t.lower().split())), -i, (t, l)) for i, (t, l) in enumerate(pool)]
    scored.sort(reverse=True)
    return [x[2] for x in scored[:k]]
`,
      tests: `pool = [('the food was great', 'pos'), ('terrible hotel service', 'neg'), ('great hotel and great food', 'pos'), ('i like cats', 'pos')]
r = select_demos('great hotel', pool, 2)
assert r[0] == ('great hotel and great food', 'pos'), 'best match should be the third item, got %r' % (r,)
assert r[1] == ('terrible hotel service', 'neg') or r[1] == ('the food was great', 'pos'), 'second should be a 1-overlap item, got %r' % (r,)
assert r[1] == ('the food was great', 'pos'), 'ties break by original order (food was great comes first)'
assert len(select_demos('x', pool, 3)) == 3, 'must return k items'
`,
      hints: ['Use sets of words and set intersection.', 'Sort by (overlap, -index) descending to break ties by order.'] },

    { id: 'cot-check', title: 'Check the chain of thought', level: 'easy', kind: 'predict',
      prompt: `<p>Slide 28: "The cafeteria had 23 apples. They used 20 to make lunch and bought 6 more." Compute the answer the chain-of-thought way: first the apples left after lunch, then add the new ones. Set <code>answer = (left, final)</code>.</p>`,
      starter: `left = 23 - 20
final = left + 6
answer = (0, 0)
`,
      solution: `left = 23 - 20
final = left + 6
answer = (left, final)
`,
      tests: `assert answer == (3, 9), 'expected (3, 9) but got %r' % (answer,)
`,
      hints: ['23 - 20 = 3.', '3 + 6 = 9.'] },

    { id: 'choose-by-prob', title: 'Pick the label with the higher probability', level: 'medium', kind: 'implement',
      prompt: `<p>An LLM gives probabilities for next tokens given a prompt: <code>probs = {'P': 0.05, 'N': 0.80, 'X': 0.15}</code>. Write <code>choose(probs, labels)</code> that returns the key in <code>labels</code> (a list) with the highest probability, ignoring other keys. Example: choose(probs, ['P','N']) is 'N'.</p>`,
      starter: `def choose(probs, labels):
    # TODO
    return None
`,
      solution: `def choose(probs, labels):
    return max(labels, key=lambda l: probs.get(l, 0.0))
`,
      tests: `probs = {'P': 0.05, 'N': 0.80, 'X': 0.15}
assert choose(probs, ['P','N']) == 'N', 'N is most probable among P and N'
assert choose(probs, ['P','X']) == 'X', 'X beats P when N is excluded'
assert choose({'a': 0.2}, ['a','b']) == 'a', 'missing label counts as 0'
`,
      hints: ['max() accepts a key function.', 'Use probs.get(label, 0).'] },

    { id: 'inst-format', title: 'Format an instruction-tuning example', level: 'medium', kind: 'implement',
      prompt: `<p>Instruction tuning trains on text built from (instruction, input, response). Write <code>format_example(instruction, inp, response)</code> returning the lines <code>Instruction: ...</code>, <code>Input: ...</code>, <code>Response: ...</code> joined by single newlines. If <code>inp</code> is empty, leave out the Input line.</p>`,
      starter: `def format_example(instruction, inp, response):
    # TODO
    return ''
`,
      solution: `def format_example(instruction, inp, response):
    lines = ['Instruction: ' + instruction]
    if inp:
        lines.append('Input: ' + inp)
    lines.append('Response: ' + response)
    return '\\n'.join(lines)
`,
      tests: `r = format_example('Translate to French.', 'The small dog.', 'Le petit chien.')
assert r == 'Instruction: Translate to French.\\nInput: The small dog.\\nResponse: Le petit chien.', 'got %r' % r
r = format_example('Say hi.', '', 'Hi!')
assert r == 'Instruction: Say hi.\\nResponse: Hi!', 'empty input line should be skipped, got %r' % r
`,
      hints: ['Build a list of lines, add Input only if non-empty.', "'\\n'.join(lines)"] },

    { id: 'best-of-n', title: 'Preference model picks the best answer', level: 'hard', kind: 'implement',
      prompt: `<p>In preference alignment a reward model scores responses. Write <code>best_response(responses, reward)</code> where <code>reward</code> is a function mapping a response string to a number. Return the response with the highest reward. Then write <code>preference_pairs(responses, reward)</code> returning a list of (better, worse) pairs for every two responses with different rewards, in input order (i before j).</p>`,
      starter: `def best_response(responses, reward):
    # TODO
    return None

def preference_pairs(responses, reward):
    # TODO
    return []
`,
      solution: `def best_response(responses, reward):
    return max(responses, key=reward)

def preference_pairs(responses, reward):
    out = []
    for i in range(len(responses)):
        for j in range(i + 1, len(responses)):
            a, b = responses[i], responses[j]
            if reward(a) > reward(b):
                out.append((a, b))
            elif reward(b) > reward(a):
                out.append((b, a))
    return out
`,
      tests: `r = lambda s: len(s)
resp = ['ok', 'a very helpful answer', 'fine!']
assert best_response(resp, r) == 'a very helpful answer', 'longest should win under this reward'
p = preference_pairs(resp, r)
assert p == [('a very helpful answer', 'ok'), ('fine!', 'ok'), ('a very helpful answer', 'fine!')], 'got %r' % (p,)
assert preference_pairs(['aa', 'bb'], r) == [], 'equal rewards give no pair'
`,
      hints: ['max(responses, key=reward).', 'Double loop with j > i, and append (better, worse).'] }
  ]
});
