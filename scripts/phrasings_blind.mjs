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

// Second blind set, written after that extension by three new writers. First run:
// Hit@10 0.894 (0.820 for the parser before the extension), 17% of the refusals
// turned round. The parser was extended a second time with these lines in view.
const WRITERS_2 = {
  'british': {
    FILLER: [
      (q) => `Good morning, I wonder whether you might have just what I am looking for, namely ${q}.`,
      (q) => `I have been all round the houses with this one, so I do hope you can help: ${q}.`,
      (q) => `Dear Sir or Madam, I should be much obliged if you would look out the following for me: ${q}.`,
      (q) => `I have just the one request today, if it is not too much trouble: ${q}.`,
      (q) => `My wardrobe has seen better days, so I could do with a hand choosing my next ${q}.`,
      (q) => `I am at my wits' end trying to find the right ${q}, so any help you can give would be most welcome.`,
      (q) => `Would you be so kind as to point me in the direction of your ${q}? Thank you ever so much.`,
      (q) => `Right then, ${q}, if you would be so good. I look forward to hearing from you.`,
    ],
    STATED: [
      (q, form) => `${q}, ${form} for preference`,
      (q, form) => `${q}, and ${form} would suit me down to the ground`,
      (q, form) => `${q}, and I have rather set my heart on ${form}`,
      (q, form) => `${q}, ${form} being an absolute must in my book`,
      (q, form) => `${q}, and I really must insist on ${form}`,
      (q, form) => `${q}, and it is ${form} that I am after`,
      (q, form) => `${q}, and ${form} would be just the ticket`,
      (q, form) => `${q}, and I would ask for ${form}, if I may be so bold`,
    ],
    NEGATED: [
      (q, form) => `${q}, but not ${form}, thank you very much`,
      (q, form) => `${q}, and I really cannot be doing with ${form}`,
      (q, form) => `${q}, though I would sooner steer clear of ${form}`,
      (q, form) => `${q}, anything but ${form}, if you please`,
      (q, form) => `${q}, but I must draw the line at ${form}`,
      (q, form) => `${q}, ${form} not being my cup of tea`,
      (q, form) => `${q}, and I would not touch ${form} with a bargepole`,
      (q, form) => `${q}, and I am not at all keen on ${form}`,
    ],
    WAVED: [
      (q, word) => `${q}, though I am not fussed about the ${word}`,
      (q, word) => `${q}, and the ${word} is neither here nor there`,
      (q, word) => `${q}, and the ${word} makes no odds to me`,
      (q, word) => `${q}, and I shan't lose any sleep over the ${word}`,
      (q, word) => `${q}, and as for the ${word}, I am easy either way`,
      (q, word) => `${q}, and I do not mind one way or the other about the ${word}`,
      (q, word) => `${q}, and the ${word} is all the same to me`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, for no more than ${hi} dollars all told`,
      (q, lo, hi) => `${q}, and not a penny over $${hi}`,
      (q, lo, hi) => `${q}, for ${hi} dollars at the outside`,
      (q, lo, hi) => `${q}, and I am afraid $${hi} is as high as I can go`,
      (q, lo, hi) => `${q}, and I would not wish to part with more than ${hi} dollars`,
      (q, lo, hi) => `${q}, priced anywhere between $${lo} and $${hi}`,
      (q, lo, hi) => `${q}, and I am prepared to pay at least ${lo} dollars but no more than ${hi} dollars`,
      (q, lo, hi) => `${q}, nothing under $${lo} and nothing over $${hi}, if you don't mind`,
    ],
  },
  'dictated': {
    FILLER: [
      (q) => `okay so I'm in the middle of making supper and I'm just talking into my phone here but could you look up ${q}`,
      (q) => `hi, sorry about the noise I've got the kids in the car but I'm hoping you can help me find ${q} please and thank you`,
      (q) => `${q} so yeah that's what I'm after today and thanks so much for the help I've got my hands full over here`,
      (q) => `hey while I'm getting these lunches packed can you pull up ${q}`,
      (q) => `so this has been sitting on my list all week and I keep forgetting about it so before I forget again I need to find ${q}`,
      (q) => `${q} if you could just show me what you've got I'd really appreciate it because I'm trying to get this done before the kids get home`,
      (q) => `alright my note here just says ${q} so can you search that up for me and I'll have a look in a bit`,
      (q) => `good morning I'm stuck at the rink waiting for practice to be done so I figured I'd finally look for ${q} and I'll go through it when we're home`,
    ],
    STATED: [
      (q, form) => `${q} and I really want the ${form} kind because that's what I always end up reaching for`,
      (q, form) => `${q} and the main thing for me is ${form} so please make sure that's in there`,
      (q, form) => `${q} and let's go with ${form} because I've thought about it and that's what I want`,
      (q, form) => `${q} and yes ${form} for sure that's the part I know I want`,
      (q, form) => `${q} and if you could stick to the ${form} ones that would be perfect`,
      (q, form) => `definitely ${form} when it comes to the ${q}`,
      (q, form) => `${q} and ${form} would be a must for me like I'm really counting on that`,
      (q, form) => `${q} and I want it to say ${form} right in the description so I know what I'm getting`,
    ],
    NEGATED: [
      (q, form) => `${q} but no ${form} please I know what I'm like and I'd never wear it`,
      (q, form) => `${q} and I really don't want ${form} because it drives me nuts every single time`,
      (q, form) => `${q} and skip the ${form} ones because I know I'm just gonna end up sending them back`,
      (q, form) => `literally anything but ${form} for the ${q}`,
      (q, form) => `${q} and I'm trying to stay away from ${form} so leave those out for me`,
      (q, form) => `${q} and I'm happy as long as it's not the ${form} kind because we've already got enough of those`,
      (q, form) => `${q} and just so you know it's a hard no on ${form} for me`,
      (q, form) => `${q} and we had the ${form} kind before and it just wasn't for us so not that again please`,
    ],
    WAVED: [
      (q, word) => `${q} and I'm not fussy about the ${word} so I'll take it however it comes`,
      (q, word) => `${q} and honestly the ${word} doesn't matter to me I've got enough to think about right now`,
      (q, word) => `${q} and any ${word} is fine by me I just want to get this off my list`,
      (q, word) => `${q} and I really don't care what ${word} it is so whatever you have is good`,
      (q, word) => `${q} and you can go ahead and pick the ${word} because it's all the same to me`,
      (q, word) => `${q} and as far as the ${word} goes I'm open to anything so feel free to show me everything`,
      (q, word) => `no preference at all on ${word} for the ${q}`,
      (q, word) => `${q} and I haven't even thought about the ${word} to be honest so that one can be anything`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q} and $${hi} is the most I can spend on this because we've got a lot of bills this month`,
      (q, lo, hi) => `${q} and keep it between ${lo} and $${hi} please that's what I've got set aside`,
      (q, lo, hi) => `${q} and it's gotta be ${hi} bucks max I already told myself I wouldn't go past that`,
      (q, lo, hi) => `$${hi} or less please for the ${q}`,
      (q, lo, hi) => `${q} and I'd want to spend at least $${lo} on this but no more than $${hi}`,
      (q, lo, hi) => `${q} and nothing over ${hi} dollars please I still have groceries to get this week`,
      (q, lo, hi) => `${q} and anywhere from ${lo} to ${hi} dollars is okay but that's where I've gotta stop`,
      (q, lo, hi) => `${q} and I can only go up to ${hi} dollars US because the exchange is killing me right now`,
    ],
  },
  'compact': {
    FILLER: [
      (q) => `Find ${q}`,
      (q) => `Search request: ${q}`,
      (q) => `User is looking for ${q}`,
      (q) => `Show results for ${q}`,
      (q) => `On behalf of a shopper: ${q}`,
      (q) => `Check the catalog for ${q}`,
      (q) => `${q}. Return all matches.`,
      (q) => `${q}; list your options`,
    ],
    STATED: [
      (q, form) => `${q}, ${form} required`,
      (q, form) => `${q}, must-have: ${form}`,
      (q, form) => `${q}, user wants ${form}`,
      (q, form) => `${q}, needs ${form}`,
      (q, form) => `${q}, specifically ${form}`,
      (q, form) => `${q}, filter for ${form}`,
    ],
    NEGATED: [
      (q, form) => `${q}, exclude ${form}`,
      (q, form) => `${q}, user doesn't want ${form}`,
      (q, form) => `${q}, leave out ${form}`,
      (q, form) => `${q}; ${form} ruled out`,
    ],
    WAVED: [
      (q, word) => `${q}, any ${word}`,
      (q, word) => `${q}, don't filter by ${word}`,
      (q, word) => `${q}, ${word} can be anything`,
      (q, word) => `${q}, all ${word} options ok`,
      (q, word) => `${q}, ${word} irrelevant`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, price $${lo}-$${hi}`,
      (q, lo, hi) => `${q}, up to ${hi} dollars`,
      (q, lo, hi) => `${q}, at least $${lo} but no more than $${hi}`,
      (q, lo, hi) => `${q}, budget limit ${hi} USD`,
    ],
  },
};

// Third blind set, written after the second extension by three more writers. Its
// first run is the figure to quote for wording the parser has not met.
const WRITERS_3 = {
  'teenager': {
    FILLER: [
      (q) => `hey im after ${q}, cheers`,
      (q) => `yo do u guys have ${q}?`,
      (q) => `heya can ya show me ${q} pls`,
      (q) => `${q}, whatcha got?`,
      (q) => `keen for ${q}, got any in stock?`,
      (q) => `hi just wondering if yas sell ${q} thx`,
      (q) => `tryna find ${q} atm, can u help`,
      (q) => `chasing ${q} if u have any, ta`,
    ],
    STATED: [
      (q, form) => `${q}, ${form} pls`,
      (q, form) => `${q}, defs want ${form}`,
      (q, form) => `${q}, the ${form} kind`,
      (q, form) => `${q}, im set on ${form}`,
      (q, form) => `${q}, rly need ${form}`,
    ],
    NEGATED: [
      (q, form) => `${q} n i dont want ${form}`,
      (q, form) => `${q}, ${form} is a no from me`,
      (q, form) => `${q}, not keen on ${form}`,
      (q, form) => `${q}, skip the ${form} ones`,
      (q, form) => `${q}, wanna steer clear of ${form}`,
    ],
    WAVED: [
      (q, word) => `${q}, not fussed bout the ${word}`,
      (q, word) => `${q}, idc what ${word}`,
      (q, word) => `${q}, ${word} is up to u`,
      (q, word) => `${q}, dont mind what the ${word} is`,
      (q, word) => `${q} n im not picky with the ${word}`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, ${hi} bucks tops`,
      (q, lo, hi) => `${q}, cant spend more than $${hi}`,
      (q, lo, hi) => `${q}, budget is $${lo} to $${hi}`,
      (q, lo, hi) => `${q}, ive only got $${hi} to spend`,
      (q, lo, hi) => `${q}, $${lo} min n $${hi} max`,
      (q, lo, hi) => `${q}, nothin over $${hi}`,
    ],
  },
  'concierge': {
    FILLER: [
      (q) => `Good afternoon, I am writing on behalf of one of our guests, who is looking for ${q}.`,
      (q) => `Dear team, we have received a guest request for ${q}. Thank you in advance for your kind assistance.`,
      (q) => `One of our guests has asked the concierge desk to help with the following: ${q}. We would be most grateful for your suggestions.`,
      (q) => `Would you be so kind as to assist a guest of our hotel? The item in question is ${q}.`,
      (q) => `Our guest would like to purchase ${q}. Could you please let us know what you have available?`,
      (q) => `I am contacting you for a guest who is staying with us and is interested in ${q}, and we would appreciate your recommendations.`,
      (q) => `I hope this message finds you well. We are assisting a guest in finding ${q}, and your expertise would be very welcome.`,
      (q) => `Please allow me to ask what you can offer one of our guests in the way of ${q}.`,
    ],
    STATED: [
      (q, form) => `${q}, and our guest has specifically requested ${form}`,
      (q, form) => `${q}, with ${form} as an essential requirement`,
      (q, form) => `${q}, and only ${form} will do for our guest`,
      (q, form) => `${q}; kindly limit the selection to ${form}`,
      (q, form) => `${q}. Our guest is looking for ${form} in particular`,
      (q, form) => `${q}, and it is important to our guest to have ${form}`,
      (q, form) => `${q}, and the guest insists on ${form}`,
      (q, form) => `${q}, and what our guest would really like is ${form}`,
    ],
    NEGATED: [
      (q, form) => `${q}, but please do not suggest ${form}`,
      (q, form) => `${q}, though our guest would rather not have ${form}`,
      (q, form) => `${q}, and our guest has asked us to avoid ${form}`,
      (q, form) => `${q}; I am afraid our guest cannot accept ${form}`,
      (q, form) => `${q}, and we would ask you to exclude ${form}`,
      (q, form) => `${q}. Our guest has already said no to ${form}`,
      (q, form) => `${q}. The guest does not want ${form}, so kindly bear this in mind`,
      (q, form) => `${q}, but not ${form}, if you would be so kind`,
    ],
    WAVED: [
      (q, word) => `${q}, and our guest has no preference regarding ${word}`,
      (q, word) => `${q}, and it makes no difference to our guest which ${word} you choose`,
      (q, word) => `${q}; any ${word} will be perfectly acceptable`,
      (q, word) => `${q}, and we are happy to leave the ${word} to your discretion`,
      (q, word) => `${q}. Our guest does not mind what the ${word} is`,
      (q, word) => `${q}. As far as ${word} is concerned, our guest will be pleased with anything you offer`,
      (q, word) => `${q}, and the ${word} does not matter to our guest`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, and the price should not exceed $${hi}`,
      (q, lo, hi) => `${q}. The price should be between $${lo} and $${hi}`,
      (q, lo, hi) => `${q}, and our guest is prepared to spend up to ${hi} dollars`,
      (q, lo, hi) => `${q}; kindly keep the price at or below USD ${hi}`,
      (q, lo, hi) => `${q}, and our guest wishes to spend at least $${lo} but no more than $${hi}`,
      (q, lo, hi) => `${q}, and $${hi} is the most our guest would like to pay`,
      (q, lo, hi) => `${q}. Our guest's budget runs from ${lo} to ${hi} US dollars`,
      (q, lo, hi) => `${q}. Our guest has set a maximum price of $${hi}`,
    ],
  },
  'thinking aloud': {
    FILLER: [
      (q) => `hey, um, okay, so I'm looking for, let me think, ${q}, yeah, that's it`,
      (q) => `hi, can you, can you help me find something, it's, uh, ${q}`,
      (q) => `so I've been putting this off all week, but I need, um, ${q}, can you see what you've got?`,
      (q) => `alright, ${q}, uh, I think that's everything, yeah, show me what comes up`,
      (q) => `okay, is this thing listening? good, so I wanna buy, um, ${q}, please and thanks`,
      (q) => `you know what, I finally, I finally gotta replace mine, so, ${q}, go ahead and pull up what you have`,
      (q) => `let me see, what was I gonna get, oh right, ${q}, could you look that up for me?`,
      (q) => `${q}, sorry, the TV's on in here, anyway, yeah, search for that please`,
    ],
    STATED: [
      (q, form) => `${q}, and, uh, I want, I definitely want ${form}`,
      (q, form) => `${q}, and I gotta go with ${form} on this one, it's a must`,
      (q, form) => `so first off, I want ${form}, that's important, and we're talking, uh, ${q}`,
      (q, form) => `${q}, and let's do ${form}, yeah, that sounds right`,
      (q, form) => `${q}, and when you're looking, um, make sure it says ${form}, please`,
      (q, form) => `I'm, I'm really set on ${form} this time, so, ${q}`,
      (q, form) => `${q}, and what else, oh yeah, ${form}, I need that for sure`,
      (q, form) => `${q}, and what I'm really after is ${form}, just so you know`,
    ],
    NEGATED: [
      (q, form) => `${q}, but, um, I don't want ${form}, it's just not my thing`,
      (q, form) => `${q}, and no ${form}, please, I've, uh, I've had bad luck with that`,
      (q, form) => `okay, so not ${form}, I'm, yeah, I'm done with that, but I do need, uh, ${q}`,
      (q, form) => `${q}, and can you, can you steer clear of ${form}, thanks`,
      (q, form) => `${q}, and if it says ${form}, just skip it, I'm not interested`,
      (q, form) => `${q}, and honestly anything but ${form}, I can't, I can't do that again`,
      (q, form) => `hard pass on ${form}, learned my lesson there, so what I need is, um, ${q}`,
      (q, form) => `${q}, oh, and leave out ${form}, I'm, I'm really not into that`,
    ],
    WAVED: [
      (q, word) => `${q}, and the ${word}, eh, doesn't matter to me`,
      (q, word) => `${q}, and I'm not, I'm not picky about the ${word}, so, yeah`,
      (q, word) => `${q}, and honestly I don't care about the ${word}, any kind is fine`,
      (q, word) => `whatever ${word} is fine by me, I just, I just need, um, ${q}`,
      (q, word) => `${q}, and ${word}-wise, um, I'm good with anything`,
      (q, word) => `${q}, oh, and on the ${word}, you pick, I've got no preference`,
      (q, word) => `don't worry about the ${word}, it's, it's all the same to me, so, ${q}`,
      (q, word) => `${q}, and any ${word} will do, I haven't, I haven't even thought about that`,
    ],
    BUDGET: [
      (q, lo, hi) => `${q}, and, uh, ${hi} dollars or less, that's, that's my limit`,
      (q, lo, hi) => `${q}, and for the price, hmm, anything between ${lo} and ${hi} dollars works`,
      (q, lo, hi) => `okay, so I can spend up to $${hi}, that's all I've got for this, so, ${q}`,
      (q, lo, hi) => `${q}, and please don't show me anything over $${hi}, I'll just, I'll just get tempted`,
      (q, lo, hi) => `${q}, and it should cost at least $${lo}, 'cause anything less never lasts on me, but no more than $${hi}`,
      (q, lo, hi) => `${q}, keep it under ${hi} dollars though, I just, I just paid rent`,
      (q, lo, hi) => `my price range is, uh, $${lo} to $${hi}, I'm sticking to that, and what I want is, um, ${q}`,
      (q, lo, hi) => `${q}, and, what's my budget, okay, ${hi} bucks max`,
    ],
  },
};

const merge = (writers) => Object.fromEntries(['FILLER', 'STATED', 'NEGATED', 'WAVED', 'BUDGET']
  .map((slot) => [slot, Object.values(writers).flatMap((w) => w[slot])]));
export const BLIND_1 = merge(WRITERS_1);
export const BLIND_2 = merge(WRITERS_2);
export const BLIND_3 = merge(WRITERS_3);
