// Phrasings written without sight of the parser.
//
// The two sets in agentbench.mjs were written next to the parser: the rules
// that read the second set came in the same commits as the set itself. They
// show that those rules hold. They do not show how the parser does on wording
// its author did not think of, which is what the sets in this file are for.
//
// Each set comes from three separate language-model writers (Claude Opus),
// 24 December 2026. A writer saw only a description of the blanks and a voice
// to write in — never this repository, the parser or any other sentence — and
// wrote eight lines per slot. Before the first run, lines that are already in
// an earlier set, or twice in the same one, were dropped (case and punctuation
// ignored). Nothing else was changed.
//
// A set is worth something only once. Its first run is recorded in
// results/history.json with the commit it was made on; after a rule has been
// written because of one of its lines, it is a regression test like the others.

// First blind set. First run on the parser as it was: Hit@10 0.844, and 45% of
// the refusals came back as requirements. The parser was then extended with
// these lines in view, so its score today is not a score on unseen wording.
const WRITERS_1 = {
  'casual': {
    FILLER: [
      (q) => `hey im looking for ${q}`,
      (q) => `can you show me ${q}`,
      (q) => `you guys got ${q}?`,
      (q) => `i need ${q}, what do you have`,
      (q) => `${q}, show me what you got`,
      (q) => `trying to find ${q}, can you help me out`,
      (q) => `what are my options for ${q}`,
      (q) => `ok so i want ${q}, thanks`,
    ],
    STATED: [
      (q, form) => `${q}, gotta be ${form}`,
      (q, form) => `${q} and i want ${form}`,
      (q, form) => `${q}, ${form} please`,
      (q, form) => `${q}, ${form} is a must`,
      (q, form) => `${q}, ${form} only`,
      (q, form) => `${q}, definitely ${form}`,
      (q, form) => `${q}, i really need ${form}`,
    ],
    NEGATED: [
      (q, form) => `${q}, just not ${form}`,
      (q, form) => `${q}, please don't show me ${form}`,
      (q, form) => `${q}, trying to avoid ${form}`,
      (q, form) => `${q}, ${form} is a no for me`,
      (q, form) => `${q}, hard pass on ${form}`,
    ],
    WAVED: [
      (q, word) => `${q}, not picky about ${word}`,
      (q, word) => `${q}, ${word} can be whatever`,
      (q, word) => `${q}, ${word} wise im open to anything`,
      (q, word) => `${q}, ${word} makes no difference to me`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, ${hi} bucks max`,
      (q, lo, hi) => `${q}, don't wanna spend more than $${hi}`,
      (q, lo, hi) => `${q}, $${hi} or less`,
      (q, lo, hi) => `${q}, i can go up to $${hi}`,
      (q, lo, hi) => `${q}, my price range is $${lo} to $${hi}`,
      (q, lo, hi) => `${q}, at least $${lo} but not over $${hi}`,
    ],
  },
  'second language': {
    FILLER: [
      (q) => `Hello, I am looking for ${q}, thank you`,
      (q) => `Excuse me, do you have ${q}?`,
      (q) => `Good day, please help me to find ${q}`,
      (q) => `Dear seller, I want to buy ${q}`,
      (q) => `Sorry to trouble you, may I see ${q}?`,
      (q) => `${q}, can you recommend some to me? Thanks a lot`,
      (q) => `Hi, kindly let me know if you have ${q}`,
      (q) => `I need ${q}, can you help me?`,
    ],
    STATED: [
      (q, form) => `${q}, I want ${form} one`,
      (q, form) => `${form} type ${q}`,
      (q, form) => `${q}, only ${form} is okay for me`,
      (q, form) => `${q}, please give me ${form}`,
      (q, form) => `${q}, I would like to have ${form}`,
    ],
    NEGATED: [
      (q, form) => `${q}, no ${form} please`,
      (q, form) => `${q}, but not ${form} one`,
      (q, form) => `${q}, please don't give me ${form} type`,
      (q, form) => `${q}, ${form} is not okay for me`,
      (q, form) => `${q}, please avoid ${form}`,
      (q, form) => `${q}, anything except ${form} is fine`,
      (q, form) => `${q}, sorry, I don't like ${form}`,
    ],
    WAVED: [
      (q, word) => `${q}, ${word} is not important for me`,
      (q, word) => `${q}, ${word} is up to you`,
      (q, word) => `${q}, I don't mind which ${word}`,
      (q, word) => `${q}, whatever ${word} also okay`,
      (q, word) => `${q}, for ${word} I have no special request`,
      (q, word) => `${q}, ${word} doesn't matter to me`,
      (q, word) => `${q}, I am not particular about ${word}`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, not more than $${hi}`,
      (q, lo, hi) => `${q}, maximum price is ${hi} dollars`,
      (q, lo, hi) => `${q}, my budget is up to $${hi} only`,
      (q, lo, hi) => `${q}, please do not exceed USD ${hi}`,
      (q, lo, hi) => `${q}, within ${hi} dollars please`,
      (q, lo, hi) => `${q}, price between $${lo} and $${hi}`,
      (q, lo, hi) => `${q}, my price range is ${lo} to ${hi} dollars`,
      (q, lo, hi) => `${q}, at least $${lo} but cannot be over $${hi}`,
    ],
  },
  'relay': {
    FILLER: [
      (q) => `My user is looking for ${q}.`,
      (q) => `On behalf of my user, I would like to request ${q}.`,
      (q) => `Could you please show me your options for ${q}?`,
      (q) => `I am passing on the following request from my user: ${q}.`,
      (q) => `My user would like to purchase ${q}, so please let me know what you can offer.`,
      (q) => `My user has asked whether you carry any ${q}.`,
      (q) => `I have been asked to find ${q}, and I would appreciate your suggestions.`,
      (q) => `I am shopping for my user, who needs ${q}.`,
    ],
    STATED: [
      (q, form) => `${q}, with ${form} as a strict requirement`,
      (q, form) => `${q}, and my user has specifically asked for ${form}`,
      (q, form) => `${q}, the essential feature being ${form}`,
      (q, form) => `${q}, and please limit the results to ${form}`,
      (q, form) => `${q}, and only ${form} would be acceptable`,
      (q, form) => `${q}, and my user insists on ${form}`,
      (q, form) => `${q}, and ${form} must be part of the specification`,
      (q, form) => `${q}, and my user would like ${form}`,
    ],
    NEGATED: [
      (q, form) => `${q}, but my user does not want ${form}`,
      (q, form) => `${q}, excluding ${form}`,
      (q, form) => `${q}, with ${form} ruled out entirely`,
      (q, form) => `${q}, and please do not include ${form}`,
      (q, form) => `${q}, although ${form} would not be acceptable`,
      (q, form) => `${q}, and my user wishes to avoid ${form}`,
      (q, form) => `${q}, and I have been asked to filter out ${form}`,
      (q, form) => `${q}, but certainly not ${form}`,
    ],
    WAVED: [
      (q, word) => `${q}, and the ${word} does not matter to my user`,
      (q, word) => `${q}, with no preference regarding the ${word}`,
      (q, word) => `${q}, regardless of ${word}`,
      (q, word) => `${q}, and my user is open to any ${word}`,
      (q, word) => `${q}, and there is no need to filter by ${word}`,
      (q, word) => `${q}, and my user has placed no restriction on the ${word}`,
      (q, word) => `${q}, whatever the ${word} may be`,
      (q, word) => `${q}, and my user has no particular ${word} in mind`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, costing no more than $${hi}`,
      (q, lo, hi) => `${q}, with a maximum budget of $${hi}`,
      (q, lo, hi) => `${q}, priced between $${lo} and $${hi}`,
      (q, lo, hi) => `${q}, and the price must not exceed ${hi} dollars`,
      (q, lo, hi) => `${q}, and my user is willing to spend up to $${hi}`,
      (q, lo, hi) => `${q}, within a price range of ${lo} to ${hi} dollars`,
      (q, lo, hi) => `${q}, with $${lo} as the lowest acceptable price and $${hi} as the highest`,
      (q, lo, hi) => `${q}, at a price of $${hi} or less`,
    ],
  },
};

const merge = (writers) => Object.fromEntries(['FILLER', 'STATED', 'NEGATED', 'WAVED', 'BUDGET']
  .map((slot) => [slot, Object.values(writers).flatMap((w) => w[slot])]));
export const BLIND_1 = merge(WRITERS_1);
