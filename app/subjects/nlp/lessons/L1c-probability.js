window.LESSONS.push({
  id: 'prob',
  num: '1c',
  deck: '1c',
  slideCount: 10,
  title: 'Basic Probability Review',
  emoji: '🎲',
  color: 'mint',
  minutes: 30,
  summary: 'Learn probability from zero with dice: sample space, subtraction, addition, conditional, multiplication rules, independence and personal probability.',
  objectives: [
    'After this lesson you can compute the probability of an event from a sample space of equally likely outcomes.',
    'You can use the subtraction rule P(E) = 1 - P(NOT E).',
    'You can use the addition rule, with and without mutually exclusive events.',
    'You can compute conditional probability P(E|F) = P(E AND F) / P(F) and use the multiplication rule.',
    'You can decide when two events are independent and multiply their probabilities.',
    'You can explain what a personal (subjective) probability is.'
  ],

  sections: [
    {
      title: 'Sample space and the probability of an event', emoji: '🎲', slides: [1, 2],
      body: `
<p>Probability measures <b>how likely</b> something is, as a number from 0 (impossible) to 1 (certain).</p>
<div class="eli5"><b>🧸 ELI5:</b> Imagine a bag with 6 candies, each a different colour. Close your eyes and pick one. Each colour has the same chance: 1 out of 6.</div>
<p>Two key words:</p>
<ul>
<li><span class="term">Sample space</span>: the set of <b>all possible outcomes</b>. For one die: {1, 2, 3, 4, 5, 6} (slide 2 draws the six faces).</li>
<li><span class="term">Event</span>: a set of outcomes we care about, e.g. E = "getting 1".</li>
</ul>
<p>When all outcomes are equally likely:</p>
<div class="formula">P(E) = (number of outcomes in E) / (number of outcomes in the sample space)</div>
<div class="example"><b>Quiz 1</b>: chance of rolling a 1 with a fair die: P(E) = <b>1/6</b>.</div>
<p>Why this matters for NLP: a language model is also a probability over a sample space, but of words instead of die faces.</p>
<div class="tip">💡 "Dice" is the plural; one cube is a "die". The slide jokes that "dice" is also used as singular.</div>`
    },
    {
      title: 'The subtraction rule', emoji: '➖', slides: [3],
      body: `
<p>Sometimes it is easier to compute the chance that something does <b>not</b> happen.</p>
<div class="formula">P(E) = 1 &minus; P(NOT E)</div>
<p>Because "E happens" and "E does not happen" cover everything, their probabilities add to 1.</p>
<div class="example"><b>Quiz 2</b>: chance of <i>not</i> rolling a 2 with a fair die. P(rolling 2) = 1/6, so P(not 2) = 1 &minus; 1/6 = <b>5/6</b>.</div>
<div class="eli5"><b>🧸 ELI5:</b> If the chance of rain is 30%, the chance of no rain is 70%. The rest of the pie.</div>
<div class="tip">💡 Use it for "at least one" problems: P(at least one 6 in 3 rolls) = 1 - (5/6)<sup>3</sup>.</div>`
    },
    {
      title: 'The addition rule (OR)', emoji: '➕', slides: [4, 5],
      body: `
<p>To find the chance that <b>E or F</b> happens (at least one of them):</p>
<div class="formula">P(E OR F) = P(E) + P(F) &minus; P(E AND F)</div>
<p>We subtract P(E AND F) because adding P(E) and P(F) counts the overlap twice. Slide 4 draws this as two overlapping circles E and F with the overlap labelled "E AND F".</p>
<div class="example"><b>Quiz 3</b>: two people A and B each roll a die. Chance that A gets 1 <i>or</i> B gets 5? P(E) = 1/6, P(F) = 1/6, P(E AND F) = 1/36 (they are independent). So P = 1/6 + 1/6 &minus; 1/36 = 6/36 + 6/36 &minus; 1/36 = <b>11/36</b>.</div>
<p><b>Mutually exclusive</b> events cannot happen together (no overlap), so P(E AND F) = 0 and:</p>
<div class="formula">P(E OR F) = P(E) + P(F)</div>
<div class="example"><b>Quiz 4</b>: chance of 1 or 2 on a single die: 1/6 + 1/6 = <b>1/3</b>.</div>
<div class="eli5"><b>🧸 ELI5:</b> Two clubs: if you join Chess or Music, count members of both clubs but do not count the kids who are in both twice.</div>
<div class="warn">⚠️ Forgetting to subtract the overlap is the most common mistake: 1/6 + 1/6 = 2/6 would be wrong for Quiz 3.</div>`
    },
    {
      title: 'Conditional probability', emoji: '🔍', slides: [6],
      body: `
<p>Conditional probability asks: <b>given that I already know F happened, how likely is E?</b> We write it P(E|F), read "probability of E given F".</p>
<div class="formula">P(E|F) = P(E AND F) / P(F)</div>
<p>Think of it as <i>shrinking the world</i> to only the outcomes where F is true, then asking how many of those also have E.</p>
<div class="example"><b>Quiz 5</b>: I roll two dice. What is the chance that the sum is 3 if I get 1 on the first die?<br>
E = sum is 3, F = first die is 1.<br>
P(F) = 1/6 = 6/36. P(E AND F): the only outcome with first die 1 and sum 3 is (1,2), so 1/36.<br>
P(E|F) = (1/36) / (1/6) = <b>1/6</b>. (Check: given first = 1, second must be 2, which has chance 1/6.)</div>
<div class="eli5"><b>🧸 ELI5:</b> In a class of 30 kids, 10 wear glasses. Of the 15 girls, 5 wear glasses. Among the girls only, the chance of glasses is 5/15, not 10/30.</div>
<div class="tip">💡 Bigram language models are conditional probabilities: P(word | previous word).</div>`
    },
    {
      title: 'The multiplication rule', emoji: '✖️', slides: [7],
      body: `
<p>Rearrange the conditional-probability formula by multiplying both sides by P(F):</p>
<div class="formula">P(E AND F) = P(E|F) &middot; P(F)</div>
<p>In words: the chance that both happen = the chance F happens times the chance E happens once F has happened.</p>
<div class="example"><b>Example</b>: P(first = 1) = 1/6, P(sum = 3 | first = 1) = 1/6, so P(first = 1 AND sum = 3) = 1/6 &middot; 1/6 = 1/36. Same as counting.</div>
<div class="eli5"><b>🧸 ELI5:</b> To get a sticker you must first pass door 1 (chance 1/2) and then door 2 given you passed door 1 (chance 1/3). Overall 1/2 &times; 1/3 = 1/6.</div>
<div class="tip">💡 Repeating this rule gives the <b>chain rule</b>, P(A,B,C) = P(A) P(B|A) P(C|A,B), the heart of language models.</div>`
    },
    {
      title: 'Independence', emoji: '🪢', slides: [8],
      body: `
<p>Two events are <span class="term">independent</span> if knowing one tells you nothing about the other: P(E|F) = P(E). Then the multiplication rule simplifies:</p>
<div class="formula">P(E AND F) = P(E) &middot; P(F)</div>
<div class="example"><b>Slide 8</b>: throw two dice. Chance of 1 on the first and 4 on the second? Independent, so 1/6 &middot; 1/6 = <b>1/36</b>.</div>
<div class="eli5"><b>🧸 ELI5:</b> Today's coin flip does not remember yesterday's. But drawing two cards without putting the first back is <i>not</i> independent.</div>
<div class="warn">⚠️ Only multiply P(E)P(F) when events are truly independent. For dependent events use P(E|F)P(F). Words in a sentence are NOT independent, which is why we need conditional models.</div>
<p>Test: events E and F are independent exactly when P(E AND F) = P(E) P(F).</p>`
    },
    {
      title: 'Personal probability and further reading', emoji: '💭', slides: [9, 10],
      body: `
<p>What if someone says, "I am 80% sure I will win this match"? There is no repeatable experiment like rolling a die. This is a <span class="term">personal (subjective) probability</span>: an individual's own assessment of how likely an outcome is.</p>
<div class="eli5"><b>🧸 ELI5:</b> "I'm 90% sure it will rain tomorrow" is a feeling turned into a number.</div>
<p><b>Books</b> (slide 10): <i>OpenIntro Statistics</i> (free at openintro.org/book/os/) and <i>Introduction to Probability</i> by Charles M. Grinstead and J. Laurie Snell.</p>`
    }
  ],

  walkthrough: [
    { slides: [1], title: 'Title', says: 'Basic Probability. Phạm Quang Nhật Minh. December 7, 2024.', explain: 'Title slide of the probability review.' },
    { slides: [2], title: 'Quiz 1: one die',
      says: 'A dice (the singular of dice) is a cube with six faces numbered 1 to 6. What is the chance of getting 1 when rolling a dice? Sample space of the throw of a single dice. P(E) = 1/6, E is the event of getting 1.',
      visual: 'A row of six boxes, each showing the dots of one die face from one dot to six dots. They are the six elements of the sample space.',
      explain: 'Six equally likely faces, one of them is a 1, so P = 1/6.' },
    { slides: [3], title: 'Quiz 2: subtraction rule',
      says: 'We roll a fair dice. What is the chance of not rolling a 2? Subtraction rule: P(E) = 1 - P(NOT E).',
      visual: 'Just text and one centred formula, P(E) = 1 - P(NOT E).',
      explain: 'P(not 2) = 1 - 1/6 = 5/6. "Fair" means each face has probability 1/6.' },
    { slides: [4], title: 'Quiz 3: addition rule',
      says: 'Two people A and B roll dice. What is the chance that A gets 1 or B gets 5? Addition rule P(E OR F) = P(E) + P(F) - P(E AND F). P = 1/6 + 1/6 - 1/36 = 11/36.',
      visual: 'A Venn-style diagram with two overlapping ovals labelled E and F, and the overlap labelled "E AND F".',
      explain: 'Add the two chances, then take away the overlap that was counted twice. 6/36 + 6/36 - 1/36 = 11/36.' },
    { slides: [5], title: 'Quiz 4: mutually exclusive events',
      says: 'What is the chance of getting 1 or 2 if we throw a single dice? Addition rule. If two events are mutually exclusive, P(E OR F) = P(E) + P(F).',
      explain: 'One die cannot show 1 and 2 at once, so the overlap is 0. Answer 1/6 + 1/6 = 1/3.' },
    { slides: [6], title: 'Quiz 5: conditional probability',
      says: 'I roll two dice. What is the chance that the sum of two dice is 3 if I get 1 in the first dice? P(E|F), E: sum of two dice is 3, F: getting 1 in the first dice. P(E|F) = P(E AND F) / P(F).',
      visual: 'Text with the definitions of E and F and a large fraction: P(E|F) equals P(E AND F) over P(F).',
      explain: 'P(E AND F) = 1/36 (only (1,2)), P(F) = 1/6, so P(E|F) = (1/36)/(1/6) = 1/6.' },
    { slides: [7], title: 'Multiplication rule',
      says: 'From P(E|F) = P(E AND F)/P(F) we get P(E AND F) = P(E|F) P(F).',
      visual: 'The conditional formula at the top, a big blue arrow pointing down, and the rearranged formula P(E AND F) = P(E|F)P(F) below.',
      explain: 'Multiply both sides by P(F). The joint probability is a conditional times a marginal.' },
    { slides: [8], title: 'Independence',
      says: 'We throw two dice. What is the chance of getting 1 in the first die and 4 in the second die? If E and F are independent, P(E AND F) = P(E)P(F).',
      visual: 'A question and one formula, P(E AND F) = P(E)P(F), with an empty space where the answer 1/6 x 1/6 = 1/36 is discussed.',
      explain: 'The dice do not influence each other, so multiply: 1/6 x 1/6 = 1/36.' },
    { slides: [9], title: 'Personal probability',
      says: 'What does it mean when someone says, "I am 80% sure that I will win this match?" It is personal probability: an individual personal assessment of an outcome\'s likelihood.',
      explain: 'Not every probability comes from counting equally likely outcomes; some are degrees of belief.' },
    { slides: [10], title: 'Books',
      says: 'OpenIntro Statistics (openintro.org/book/os). Introduction to Probability, Charles M. Grinstead, J. Laurie Snell.',
      explain: 'Two books to go deeper: one free and practical, one more mathematical.' }
  ],

  flashcards: [
    { front: 'Sample space', back: 'The set of all possible outcomes, e.g. {1,2,3,4,5,6} for one die.' },
    { front: 'Event', back: 'A set of outcomes we care about, e.g. "roll a 1".' },
    { front: 'P(E) for equally likely outcomes', back: 'Number of outcomes in E divided by number of outcomes in the sample space.' },
    { front: 'Subtraction rule', back: 'P(E) = 1 - P(NOT E).' },
    { front: 'Addition rule', back: 'P(E OR F) = P(E) + P(F) - P(E AND F).' },
    { front: 'Mutually exclusive events', back: 'They cannot both happen; P(E AND F) = 0, so P(E OR F) = P(E) + P(F).' },
    { front: 'Conditional probability', back: 'P(E|F) = P(E AND F) / P(F).' },
    { front: 'Multiplication rule', back: 'P(E AND F) = P(E|F) P(F).' },
    { front: 'Independence', back: 'P(E AND F) = P(E) P(F), equivalently P(E|F) = P(E).' },
    { front: 'P(1 or 5 across two dice A,B)', back: '11/36.' },
    { front: 'P(sum is 3 | first die is 1)', back: '1/6.' },
    { front: 'Personal probability', back: 'An individual\'s own assessment of how likely an outcome is, e.g. "80% sure I will win".' },
    { front: 'Number of outcomes when rolling two dice', back: '36.' }
  ],

  mcq: [
    { q: 'P(rolling a 1 on a fair die)?', options: ['1/2', '1/3', '1/6', '1/12'], answer: 2, why: 'One of six equally likely faces.' },
    { q: 'P(not rolling a 2)?', options: ['1/6', '2/6', '5/6', '1'], answer: 2, why: '1 - 1/6 = 5/6.' },
    { q: 'P(1 or 2) on one die?', options: ['1/6', '1/3', '1/2', '1/36'], answer: 1, why: 'Mutually exclusive: 1/6 + 1/6 = 1/3.' },
    { q: 'A gets 1 OR B gets 5 (two dice). Probability?', options: ['2/6', '1/36', '11/36', '12/36'], answer: 2, why: '1/6 + 1/6 - 1/36 = 11/36.' },
    { q: 'Why do we subtract P(E AND F) in the addition rule?', options: ['To make probabilities smaller', 'The overlap is counted twice', 'Events are independent', 'It is a convention'], answer: 1, why: 'Outcomes in both E and F were added twice.' },
    { q: 'P(E|F) equals ...', options: ['P(E)P(F)', 'P(E AND F)/P(F)', 'P(F)/P(E)', 'P(E)+P(F)'], answer: 1, why: 'Definition of conditional probability.' },
    { q: 'P(sum = 3 | first die = 1)?', options: ['1/36', '1/12', '1/6', '1/3'], answer: 2, why: 'Second die must be 2: 1/6.' },
    { q: 'P(first = 1 AND second = 4) for two fair dice?', options: ['1/6', '1/12', '1/36', '2/36'], answer: 2, why: 'Independent: 1/6 * 1/6.' },
    { q: 'If P(E AND F) = 0.12, P(F) = 0.4, then P(E|F) =', options: ['0.048', '0.3', '0.52', '3'], answer: 1, why: '0.12/0.4 = 0.3.' },
    { q: 'P(E)=0.5, P(F)=0.4, P(E AND F)=0.2. P(E OR F)?', options: ['0.7', '0.9', '0.2', '0.5'], answer: 0, why: '0.5 + 0.4 - 0.2 = 0.7.' },
    { q: 'P(E)=0.5, P(F)=0.4, P(E AND F)=0.2. Are E and F independent?', options: ['Yes, since 0.5*0.4=0.2', 'No, since 0.5*0.4=0.9', 'No, they are exclusive', 'Cannot tell'], answer: 0, why: '0.5 * 0.4 = 0.2 equals P(E AND F).' },
    { q: 'P(E AND F) = P(E|F) P(F) is called the ...', options: ['Subtraction rule', 'Addition rule', 'Multiplication rule', 'Independence test'], answer: 2, why: 'Rearranged conditional definition.' },
    { q: '"I am 80% sure I will win" is an example of ...', options: ['Sample space', 'Personal probability', 'Mutually exclusive events', 'Conditional probability'], answer: 1, why: 'A subjective degree of belief.' },
    { q: 'How many equally likely outcomes for two dice?', options: ['12', '24', '36', '66'], answer: 2, why: '6 x 6 = 36.' }
  ],

  quiz: [
    { type: 'tf', q: 'The probability of an event is always between 0 and 1.', answer: true, why: 'Impossible = 0, certain = 1.' },
    { type: 'tf', q: 'For mutually exclusive events P(E OR F) = P(E) + P(F).', answer: true, why: 'There is no overlap to subtract.' },
    { type: 'tf', q: 'P(E|F) always equals P(F|E).', answer: false, why: 'They have different denominators P(F) and P(E).' },
    { type: 'tf', q: 'Two dice throws are independent.', answer: true, why: 'One die does not influence the other.' },
    { type: 'fill', q: 'P(E) = 1 - P(NOT ___).', answers: ['e'], why: 'Subtraction rule.' },
    { type: 'fill', q: 'P(E AND F) = P(E|F) times P(___).', answers: ['f'], why: 'Multiplication rule.' },
    { type: 'fill', q: 'If E and F are independent, P(E AND F) = P(E) times P(___).', answers: ['f'], why: 'Independence.' },
    { type: 'fill', q: 'The set of all possible outcomes is called the sample ___.', answers: ['space'], why: 'Sample space.' },
    { type: 'match', q: 'Match the rule with its formula', pairs: [['Subtraction rule', 'P(E) = 1 - P(NOT E)'], ['Addition rule', 'P(E OR F) = P(E) + P(F) - P(E AND F)'], ['Conditional probability', 'P(E|F) = P(E AND F)/P(F)'], ['Multiplication rule', 'P(E AND F) = P(E|F)P(F)'], ['Independence', 'P(E AND F) = P(E)P(F)']] },
    { type: 'match', q: 'Match the question with its answer', pairs: [['Roll a 1 on one die', '1/6'], ['Not rolling a 2', '5/6'], ['1 or 2 on one die', '1/3'], ['1 first and 4 second', '1/36']] },
    { type: 'order', q: 'Order the steps to compute P(E|F) for two dice', items: ['List the 36 outcomes', 'Count outcomes in F', 'Count outcomes in E AND F', 'Divide P(E AND F) by P(F)'] }
  ],

  code: [
    { id: 'dice-prob', title: 'Probability of an event', level: 'easy', kind: 'fill',
      prompt: `<p>Using the sample space of one die, compute the probability of an event given as a set of faces. <code>prob({1})</code> = 1/6.</p>`,
      starter: `SPACE = {1, 2, 3, 4, 5, 6}

def prob(event):
    return len(___) / len(___)
`,
      solution: `SPACE = {1, 2, 3, 4, 5, 6}

def prob(event):
    return len(event & SPACE) / len(SPACE)
`,
      tests: `assert abs(prob({1}) - 1/6) < 1e-9, 'prob({1}) should be 1/6'
assert abs(prob({1, 2}) - 1/3) < 1e-9, 'prob({1,2}) should be 1/3'`,
      hints: ['Probability = outcomes in event / outcomes in sample space.', 'len(event & SPACE) / len(SPACE)'] },
    { id: 'subtraction', title: 'Subtraction rule', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>prob_not(p)</code> returning the probability that the event does not happen. Check: <code>prob_not(1/6)</code> is 5/6.</p>`,
      starter: `def prob_not(p):
    # TODO
    pass
`,
      solution: `def prob_not(p):
    return 1 - p
`,
      tests: `assert abs(prob_not(1/6) - 5/6) < 1e-9, 'should be 5/6'
assert prob_not(1) == 0`,
      hints: ['P(NOT E) = 1 - P(E).', 'return 1 - p'] },
    { id: 'addition', title: 'Addition rule', level: 'easy', kind: 'implement',
      prompt: `<p>Write <code>p_or(p_e, p_f, p_both)</code>. Then <code>p_or(1/6, 1/6, 1/36)</code> must be 11/36.</p>`,
      starter: `def p_or(p_e, p_f, p_both):
    # TODO
    pass
`,
      solution: `def p_or(p_e, p_f, p_both):
    return p_e + p_f - p_both
`,
      tests: `assert abs(p_or(1/6, 1/6, 1/36) - 11/36) < 1e-9, 'should be 11/36 but got %r' % p_or(1/6,1/6,1/36)
assert abs(p_or(1/6, 1/6, 0) - 1/3) < 1e-9, 'exclusive events: 1/3'`,
      hints: ['Add, then subtract the overlap.', 'return p_e + p_f - p_both'] },
    { id: 'conditional-dice', title: 'Conditional probability by enumeration', level: 'medium', kind: 'implement',
      prompt: `<p>Enumerate all 36 outcomes of two dice. Write <code>cond(E, F)</code>, where E and F are functions taking <code>(d1, d2)</code> and returning True/False, and return P(E|F) = P(E AND F)/P(F). Quiz 5: E = sum is 3, F = first die is 1 gives 1/6.</p>`,
      starter: `from itertools import product

OUTCOMES = list(product(range(1, 7), repeat=2))

def cond(E, F):
    # TODO
    pass
`,
      solution: `from itertools import product

OUTCOMES = list(product(range(1, 7), repeat=2))

def cond(E, F):
    f = [o for o in OUTCOMES if F(*o)]
    both = [o for o in f if E(*o)]
    return len(both) / len(f)
`,
      tests: `r = cond(lambda a, b: a + b == 3, lambda a, b: a == 1)
assert abs(r - 1/6) < 1e-9, 'Quiz 5 should be 1/6 but got %r' % r
r = cond(lambda a, b: a + b == 7, lambda a, b: a == 1)
assert abs(r - 1/6) < 1e-9, 'sum 7 given first 1 is 1/6 but got %r' % r
r = cond(lambda a, b: a == 1, lambda a, b: a + b == 3)
assert abs(r - 1/2) < 1e-9, 'P(first=1 | sum=3) is 1/2 but got %r' % r`,
      hints: ['First keep the outcomes where F is true.', 'Among them count those where E is also true and divide.'] },
    { id: 'independence-check', title: 'Test independence', level: 'medium', kind: 'implement',
      prompt: `<p>Write <code>independent(E, F)</code> returning True when P(E AND F) = P(E)P(F) over the 36 two-dice outcomes (use <code>Fraction</code> for exact arithmetic). E = "first die is 1", F = "second die is 4" are independent; E = "first die is 1", F = "sum is 3" are not.</p>`,
      starter: `from itertools import product
from fractions import Fraction

OUTCOMES = list(product(range(1, 7), repeat=2))

def P(event):
    return Fraction(sum(1 for o in OUTCOMES if event(*o)), len(OUTCOMES))

def independent(E, F):
    # TODO
    pass
`,
      solution: `from itertools import product
from fractions import Fraction

OUTCOMES = list(product(range(1, 7), repeat=2))

def P(event):
    return Fraction(sum(1 for o in OUTCOMES if event(*o)), len(OUTCOMES))

def independent(E, F):
    return P(lambda a, b: E(a, b) and F(a, b)) == P(E) * P(F)
`,
      tests: `assert independent(lambda a,b: a==1, lambda a,b: b==4) is True, 'first=1 and second=4 are independent'
assert independent(lambda a,b: a==1, lambda a,b: a+b==3) is False, 'first=1 and sum=3 are dependent'
assert independent(lambda a,b: a%2==0, lambda a,b: b>3) is True, 'parity of first and size of second are independent'`,
      hints: ['Compute P of the joint event "E and F" with a lambda.', 'Compare with P(E) * P(F); Fractions compare exactly.'] },
    { id: 'multiplication-chain', title: 'Fix the multiplication rule', level: 'hard', kind: 'debug',
      prompt: `<p><code>joint(p_e_given_f, p_f)</code> should return P(E AND F) and <code>cond_from_joint</code> should return P(E|F), but the code has bugs. Fix them. Check: P(E|F)=1/6 and P(F)=1/6 give joint 1/36.</p>`,
      starter: `def joint(p_e_given_f, p_f):
    return p_e_given_f + p_f

def cond_from_joint(p_joint, p_f):
    return p_f / p_joint
`,
      solution: `def joint(p_e_given_f, p_f):
    return p_e_given_f * p_f

def cond_from_joint(p_joint, p_f):
    return p_joint / p_f
`,
      tests: `assert abs(joint(1/6, 1/6) - 1/36) < 1e-9, 'joint(1/6,1/6) should be 1/36'
assert abs(cond_from_joint(1/36, 1/6) - 1/6) < 1e-9, 'conditional should be 1/6'
assert abs(joint(cond_from_joint(0.12, 0.4), 0.4) - 0.12) < 1e-9, 'round trip should give 0.12'`,
      hints: ['AND means multiply in the multiplication rule.', 'Conditional = joint divided by P(F), not the other way round.'] },
    { id: 'predict-two-dice', title: 'Predict: P(sum is 7)', level: 'medium', kind: 'predict',
      prompt: `<p>Read the code, work out the value of <code>p</code> as a fraction, and put the decimal into <code>answer</code>.</p><pre>from itertools import product
outs = list(product(range(1,7), repeat=2))
p = sum(1 for a,b in outs if a+b == 7) / len(outs)</pre>`,
      starter: `from itertools import product
outs = list(product(range(1,7), repeat=2))
p = sum(1 for a,b in outs if a+b == 7) / len(outs)
answer = 0  # replace with the value of p
`,
      solution: `from itertools import product
outs = list(product(range(1,7), repeat=2))
p = sum(1 for a,b in outs if a+b == 7) / len(outs)
answer = 6/36
`,
      tests: `assert abs(answer - 6/36) < 1e-9, 'Count the pairs (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6 of 36; got %r' % answer`,
      hints: ['List all pairs that add to 7.', 'There are 6 of them out of 36.'] }
  ]
});
