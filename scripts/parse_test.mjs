// What the sentence parser must read, and must not.
//
// agentbench.mjs writes its sentences from templates, and a parser tuned on
// them can pass while failing the next phrasing a person tries. These are
// hand-written, in the wording people and agents actually use, each with what
// the store has to take from it — and, as important, what it must leave alone:
// "no-show socks" refuse nothing, "size 10" is not a budget, "Under Armour"
// is a brand.
//
//   node scripts/parse_test.mjs

import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { Catalog, parseRequest } from '../public/engine.js';

const cat = new Catalog(JSON.parse(
  readFileSync(new URL('../public/data/catalog.json', import.meta.url), 'utf8')));

// Each case: the sentence, then what must hold. Keys map onto the parse
// result; `has` / `lacks` check words in the cleaned query.
const CASES = [
  ['leather belt', { constraints: { material: ['leather'] }, has: ['leather', 'belt'], optional: ['leather'] }],
  ["I'm looking for a leather belt, nothing with a snap, not over $50",
    { constraints: { material: ['leather'] }, exclude: { closure: ['snap'] }, excludeTerms: ['snap'], budget: { min: null, max: 50 }, lacks: ['looking', 'snap', 'over'] }],
  ['a wallet that is not leather, under $30',
    { constraints: {}, exclude: { material: ['leather'] }, excludeTerms: ['leather'], budget: { min: null, max: 30 }, lacks: ['leather', 'that is'] }],
  ['running shoes under 50 bucks', { constraints: { occasion: ['athletic'] }, budget: { min: null, max: 50 } }],
  ['socks between $10 and $20', { budget: { min: 10, max: 20 } }],
  ['socks between 10-20 dollars', { budget: { min: 10, max: 20 } }],
  ['boots $80 to $120', { budget: { min: 80, max: 120 } }],
  ['a $30 belt', { budget: { min: 22, max: 38 } }],
  ['shoes around 60', { budget: { min: 45, max: 75 } }],
  ['boots over $100', { budget: { min: 100, max: null } }],
  ['belt over $20 and under $40', { budget: { min: 20, max: 40 }, lacks: ['over', 'under', '$20', '$40'] }],
  ['belt under $40 and over $20', { budget: { min: 20, max: 40 } }],
  ['belt under $50, under $30, and at least $20', { budget: { min: 20, max: 30 } }],
  ['belt not over $50 and not under $20', { budget: { min: 20, max: 50 }, excludeTerms: [] }],
  ['belt no less than $20', { budget: { min: 20, max: null } }],
  ['belt not less than $20', { budget: { min: 20, max: null } }],
  ['belt not below $20', { budget: { min: 20, max: null } }],
  ['belt under $1,000', { budget: { min: null, max: 1000 }, lacks: ['000'] }],
  ['watch between $1,000.50 and $2,000', { budget: { min: 1000.5, max: 2000 } }],
  ['belt under $40.', { budget: { min: null, max: 40 } }],
  ['belt between $40 and $20', {
    budget: { min: 40, max: 20 },
    budgetConflict: { min: 40, max: 20, reason: 'Minimum price exceeds maximum price.' },
  }],
  ['belt over $40 and under $20', {
    budget: { min: 40, max: 20 },
    budgetConflict: { min: 40, max: 20, reason: 'Minimum price exceeds maximum price.' },
  }],
  ['I have 40 dollars to spend on a hoodie', { budget: { min: null, max: 40 }, has: ['hoodie'], lacks: ['spend'] }],
  ['my budget is 25 for a tie', { budget: { min: null, max: 25 }, has: ['tie'] }],
  ['hoodie, 40 or less', { budget: { min: null, max: 40 } }],
  ['less than 20 dollar t-shirt', { budget: { min: null, max: 20 }, has: ['t-shirt'] }],
  ['hoodie under $40 or so', { budget: { min: null, max: 40 } }],
  ['size 10 running shoes', { budget: null, constraints: { occasion: ['athletic'] } }],
  ['I need 3 pairs of socks', { budget: null, has: ['socks'] }],
  ['2 pack boxer briefs', { budget: null }],
  ['cheapest wool sweater', { sort: 'price_asc', constraints: { material: ['wool'] }, lacks: ['cheapest'] }],
  ['not cheap belt', { sort: 'relevance', has: ['belt'], excludeTerms: [] }],
  ["I don't want a cheap belt", { sort: 'relevance', has: ['belt'], excludeTerms: [] }],
  ['not the most expensive belt', { sort: 'relevance', has: ['belt'], excludeTerms: [] }],
  ['not cheap, best rated belt', { sort: 'rating', has: ['belt'], excludeTerms: [] }],
  ['best rated hoodie', { sort: 'rating', lacks: ['best', 'rated'] }],
  ['most popular sneakers', { sort: 'popular', has: ['sneakers'] }],
  ['no-show socks', { exclude: {}, excludeTerms: [], has: ['no-show'] }],
  ['non-slip work boots', { exclude: {}, excludeTerms: [], constraints: { occasion: ['outdoor'] }, has: ['non-slip'] }],
  ['no iron dress shirt', { exclude: {}, excludeTerms: [], constraints: { occasion: ['formal'] } }],
  ["I don't want anything with a zipper", { exclude: { closure: ['zipper'] }, excludeTerms: ['zipper'] }],
  ["I'd rather not have a zipper", { exclude: { closure: ['zipper'] } }],
  ['skip the leather ones', { exclude: { material: ['leather'] }, lacks: ['leather', 'ones'] }],
  ['running shoes but not for the gym', { constraints: { occasion: ['athletic'] }, exclude: {}, conflicts: [{ facet: 'occasion', value: 'athletic' }] }],
  ['leather belt, not leather', {
    constraints: { material: ['leather'] }, exclude: {}, excludeTerms: [],
    conflicts: [{ facet: 'material', value: 'leather' }],
  }],
  ['leather belt, not leather or suede', {
    constraints: { material: ['leather'] }, exclude: { material: ['suede'] }, excludeTerms: ['suede'],
    bansNot: ['leather'], conflicts: [{ facet: 'material', value: 'leather' }],
  }],
  ['black belt, not black, no logo', {
    constraints: { color: ['black'] }, exclude: {}, excludeTerms: ['logo'],
    bansNot: ['black'], conflicts: [{ facet: 'color', value: 'black' }],
  }],
  ['waterproof hiking boots, no laces', { exclude: { closure: ['lace-up'] }, excludeTerms: ['lace'], constraints: { waterproof: ['water resistant'], occasion: ['outdoor'] } }],
  ['not nike', { excludeTerms: ['nike'], exclude: {} }],
  ['nothing from nike please', { excludeTerms: ['nike'], lacks: ['nike', 'please'] }],
  ['wool socks, not too thick', { constraints: { material: ['wool'] }, excludeTerms: ['thick'] }],
  ['a jacket in leather or suede', { constraints: { material: ['leather', 'suede'] } }],
  ['not leather or suede, a wallet', { exclude: { material: ['leather', 'suede'] }, has: ['wallet'] }],
  ['short sleeve shirt, not long sleeve', { constraints: { sleeve: ['short sleeve'] }, exclude: { sleeve: ['long sleeve'] }, excludeTerms: [] }],
  ['short-sleeve shirt, not long-sleeve', { constraints: { sleeve: ['short sleeve'] }, exclude: { sleeve: ['long sleeve'] }, excludeTerms: [] }],
  ['no big and tall', { exclude: { fit: ['big and tall'] }, excludeTerms: [] }],
  ["belt for my dad's birthday", { has: ['belt'], lacks: ['dad', 'birthday'], ignored: [] }],
  ['something formal for a wedding', { constraints: { occasion: ['formal'] }, lacks: ['wedding', 'something'] }],
  ['under armour hoodie', { budget: null, has: ['armour', 'hoodie'] }],
  ['the cheapest running shoes you have', { sort: 'price_asc', lacks: ['you have', 'cheapest'] }],
  ['do you have a slim fit dress shirt, machine washable', { constraints: { fit: ['slim fit'], occasion: ['formal'], care: ['machine wash'] }, lacks: ['do you have'] }],
  ['I want something for the gym, not polyester', { constraints: { occasion: ['athletic'] }, exclude: { material: ['polyester'] }, has: ['gym'] }],
  ['not made in the usa, a fleece', { exclude: { origin: ['made in usa'] }, excludeTerms: [], constraints: { material: ['fleece'] } }],
  ["Don't Run Out Of Steam sneaker", { exclude: {}, excludeTerms: [] }],
  ['a belt, any material is fine', { noPreference: ['material'], constraints: {}, has: ['belt'], lacks: ['material', 'fine'] }],
  ["running shoes, I don't care about the brand", { noPreference: [], exclude: {}, excludeTerms: [], lacks: ['brand', 'care'] }],
  ["dress shirt, fit doesn't matter", { noPreference: ['fit'], constraints: { occasion: ['formal'] }, lacks: ['matter'] }],
  ['wallet, no preference on material, under $20', { noPreference: ['material'], budget: { min: null, max: 20 } }],
  ['sweater, whatever fabric works', { noPreference: ['material'] }],
  ["I don't mind the closure, a leather belt", { noPreference: ['closure'], constraints: { material: ['leather'] }, exclude: {} }],
  ['any kind of jacket, not fussy about the sleeves', { noPreference: ['sleeve'], has: ['jacket'] }],
  ['work boots, avoid athletic for work', { exclude: { occasion: ['athletic'] }, bansNot: ['work'], constraints: { occasion: ['outdoor'] } }],
  ['boots, no laces to tie', { exclude: { closure: ['lace-up'] }, excludeTerms: ['lace'], bansNot: ['tie'] }],
  ['a shirt for work, not polyester', { exclude: { material: ['polyester'] }, optional: ['business', 'formal', 'office'], lacks: ['work'] }],
  ['shoes, not for work', { excludeTerms: ['work'], optional: [] }],
  ['black leather belt', { constraints: { color: ['black'], material: ['leather'] }, has: ['belt'] }],
  ['a hoodie, not black or navy', { exclude: { color: ['black', 'navy'] }, constraints: {} }],
  ['sneakers, any colour is fine, under $60', { noPreference: ['color'], budget: { min: null, max: 60 } }],
  ['faux leather jacket', { constraints: { material: ['faux leather'] } }],
  ['a full zip fleece in grey', { constraints: { closure: ['zipper'], material: ['fleece'], color: ['grey'] } }],

  // The refusal comes after the value. Nothing in front of it says no.
  ['a belt, leather is a no for me', { constraints: {}, exclude: { material: ['leather'] }, excludeTerms: ['leather'], has: ['belt'], lacks: ['no', 'leather'] }],
  ['a belt in canvas, leather is not okay', { constraints: { material: ['canvas'] }, exclude: { material: ['leather'] } }],
  ['boots, with suede ruled out entirely', { constraints: {}, exclude: { material: ['suede'] }, has: ['boots'] }],
  ['leather or suede is a no, sneakers', { constraints: {}, exclude: { material: ['leather', 'suede'] } }],
  ['sneakers, suede and leather are out', { constraints: {}, exclude: { material: ['leather', 'suede'] } }],
  ['buttons are fine, zippers are not, a shirt', { constraints: { closure: ['button'] }, exclude: { closure: ['zipper'] } }],
  ['leather? no thanks, a belt', { constraints: {}, exclude: { material: ['leather'] } }],
  ['boots: waterproof=yes, leather=no', { constraints: { waterproof: ['water resistant'] }, exclude: { material: ['leather'] } }],
  ['a wool-free sweater', { constraints: {}, exclude: { material: ['wool'] } }],
  ['non-leather belt', { constraints: {}, exclude: { material: ['leather'] } }],
  ['leave leather out of it, a wallet', { constraints: {}, exclude: { material: ['leather'] } }],
  ["a wallet, if it has a zipper I don't want it", { constraints: {}, exclude: { closure: ['zipper'] } }],
  ['wool makes me itch, a sweater', { constraints: {}, exclude: { material: ['wool'] } }],

  // More ways to say no in front.
  ["a wallet, please don’t show me leather", { constraints: {}, exclude: { material: ['leather'] } }],
  ['hard pass on leather, a wallet', { constraints: {}, exclude: { material: ['leather'] } }],
  ['find a warm hat, he is allergic to wool', { constraints: {}, exclude: { material: ['wool'] } }],
  ["shoes that don't have laces", { constraints: {}, exclude: { closure: ['lace-up'] } }],
  ["I don't have a leather belt, can you recommend one", { constraints: { material: ['leather'] }, exclude: {} }],
  ['not interested in anything athletic, dress shoes', { constraints: { occasion: ['formal'] }, exclude: { occasion: ['athletic'] } }],
  ['not a big fan of logos, a plain hoodie', { exclude: {}, excludeTerms: ['logo'], bansNot: ['big', 'fan'] }],
  ['no leather or suede, sneakers', { constraints: {}, exclude: { material: ['leather', 'suede'] } }],
  ['neither leather nor suede, a wallet', { constraints: {}, exclude: { material: ['leather', 'suede'] } }],
  ['sneakers, no nike or adidas please', { excludeTerms: ['nike', 'adida'], has: ['sneakers'] }],
  ['running shoes in any color but black', { exclude: { color: ['black'] }, constraints: { occasion: ['athletic'] } }],

  // Two refusals that add up to a requirement.
  ['nothing but leather for this belt', { constraints: { material: ['leather'] }, exclude: {} }],
  ['anything but leather is a no for this belt', { constraints: { material: ['leather'] }, exclude: {} }],
  ["don't show me anything that isn't leather, a belt", { constraints: { material: ['leather'] }, exclude: {} }],
  ["I won't accept anything other than cotton, socks", { constraints: { material: ['cotton'] }, exclude: {} }],
  ['no pockets, no deal, cargo shorts', { constraints: { pocket: ['with pockets'] }, exclude: {} }],
  ['not laces and anything but suede, boots', { constraints: {}, exclude: { closure: ['lace-up'], material: ['suede'] } }],

  // Idioms, and a refusal that must stop where it ends.
  ['if it is not too much trouble: leather belt', { constraints: { material: ['leather'] }, exclude: {}, excludeTerms: [], has: ['belt'] }],
  ['a wallet, but I must draw the line at leather', { constraints: {}, exclude: { material: ['leather'] } }],
  ['a wallet, leather not being my cup of tea', { constraints: {}, exclude: { material: ['leather'] } }],
  ["we had the velcro kind before and it just wasn't for us so not that again please, a wallet", { constraints: {}, exclude: { closure: ['hook and loop'] } }],
  ["I've had bad luck with zippers, a jacket", { constraints: {}, exclude: { closure: ['zipper'] } }],
  ['a jacket, leather is not okay over $100', { constraints: {}, exclude: { material: ['leather'] }, budget: { min: 100, max: null } }],

  // Chat spelling, and thinking aloud.
  ["a hoodie, idc what color, pls, but nothin over $40", { noPreference: ['color'], budget: { min: null, max: 40 }, excludeTerms: [] }],
  ['a hoodie, and the material, eh, is up to u', { noPreference: ['material'] }],
  ['a hoodie, made in u.s.a', { constraints: { origin: ['made in usa'] }, noPreference: [] }],
  ["a wallet, and if it says leather, just skip it, I'm not interested", { constraints: {}, exclude: { material: ['leather'] } }],
  ['a hoodie. As far as the closure is concerned, he will be happy with anything you have', { noPreference: ['closure'] }],

  // Neither asked for nor refused.
  ["it doesn't have to be leather, just a brown belt", { constraints: { color: ['brown'] }, exclude: {} }],
  ['a belt, leather is not a must', { constraints: {}, exclude: {} }],
  ["I don't care if it's leather, a black wallet", { constraints: { color: ['black'] }, exclude: {} }],
  ["I don't mind suede, chelsea boots", { constraints: {}, exclude: {} }],
  ['not only leather but also suede, chelsea boots', { constraints: { material: ['leather', 'suede'] }, exclude: {} }],
  ['not sure about the color, a plain tie', { constraints: {}, exclude: {}, excludeTerms: [] }],

  // Waved through.
  ['a hoodie, regardless of material', { noPreference: ['material'], constraints: {}, has: ['hoodie'], lacks: ['regardless'] }],
  ['the material is not important but the fit is: slim fit shirt', { noPreference: ['material'], constraints: { fit: ['slim fit'] } }],
  ["a hoodie, material wise I'm open to anything", { noPreference: ['material'], constraints: {} }],
  ['a hoodie, and my user has no particular closure in mind', { noPreference: ['closure'], exclude: {}, excludeTerms: [] }],
  ["a hoodie, I'll leave the color up to you", { noPreference: ['color'] }],
  ['running shoes, color any, not black', { noPreference: ['color'], exclude: { color: ['black'] } }],
  ["a hoodie and I shan't lose any sleep over the sleeve", { noPreference: ['sleeve'], constraints: {} }],
  ['a hoodie, and the pocket is all the same to me', { noPreference: ['pocket'], constraints: {} }],
  ['a hoodie, all material options ok', { noPreference: ['material'] }],
  ["a shirt, I don't care about the brand, short sleeve", { noPreference: [], constraints: { sleeve: ['short sleeve'] } }],
  ['easy care shirt', { noPreference: [] }],
  ['flexible sole running shoes', { noPreference: [] }],
  ['shorts with pockets relaxed fit', { noPreference: [], constraints: { pocket: ['with pockets'], fit: ['relaxed fit'] } }],

  // A limit is a limit, however it is put.
  ["a belt, don't want to spend more than $26", { budget: { min: null, max: 26 }, exclude: {}, excludeTerms: [] }],
  ['a belt, and the price must not exceed 26 dollars', { budget: { min: null, max: 26 } }],
  ['a belt, at least $14 but cannot be over $26', { budget: { min: 14, max: 26 } }],
  ['a belt, maximum price is 26 dollars', { budget: { min: null, max: 26 } }],
  ['a belt, please do not exceed USD 26', { budget: { min: null, max: 26 } }],
  ['a belt, with $14 as the lowest acceptable price and $26 as the highest', { budget: { min: 14, max: 26 } }],
  ['a belt, $26 is my limit', { budget: { min: null, max: 26 } }],
  ['a belt, for 26 dollars at the outside', { budget: { min: null, max: 26 } }],
  ['a belt, and I would not wish to part with more than 26 dollars', { budget: { min: null, max: 26 }, exclude: {}, excludeTerms: [] }],
  ['no logo, a belt over $30', { budget: { min: 30, max: null }, excludeTerms: ['logo'] }],
  ['hoodie 50$ max', { budget: { min: null, max: 50 }, has: ['hoodie'] }],
  ['hoodie < $50', { budget: { min: null, max: 50 } }],
  ['max_price=50, leather belt, exclude=suede', { budget: { min: null, max: 50 }, constraints: { material: ['leather'] }, exclude: { material: ['suede'] } }],
  ['not leather, over $50, a wallet', { budget: { min: 50, max: null }, exclude: { material: ['leather'] } }],
  ['baseball cap 20 dollars', { budget: { min: 15, max: 25 }, has: ['baseball', 'cap'] }],

  // Plain requests that the rules above had broken for a while. Each was read
  // rightly before them; a comparison of the two parsers found it.
  ["a belt that can't be leather", { constraints: {}, exclude: { material: ['leather'] } }],
  ["shoes that can't have laces", { constraints: {}, exclude: { closure: ['lace-up'] } }],
  ["a sweater, I can't bear wool", { constraints: {}, exclude: { material: ['wool'] } }],
  ['boots size 11 $100', { budget: { min: 75, max: 125 }, has: ['boots'] }],
  ["Levi's 505 $45 jeans", { budget: { min: 33, max: 57 }, has: ['505'] }],
  ['a wallet that is not bulky under $25', { budget: { min: null, max: 25 } }],
  ['running shoes, nothing fancy under $40', { budget: { min: null, max: 40 } }],
  ["a gift that won't break the bank under $50", { budget: { min: null, max: 50 } }],
  ['shorts for my 30 min run', { budget: null }],
  ['a belt that can stretch to 44', { budget: null }],
  ['shoes size 13 or up', { budget: null }],
  ['a baseball cap at $20', { budget: { min: 15, max: 25 }, has: ['baseball', 'cap'] }],
  ['a watch band under 22 mm', { budget: null }],
  ['boots that keep out the rain', { constraints: { waterproof: ['water resistant'] }, exclude: {}, excludeTerms: [] }],
  ['a jacket to keep the rain out', { constraints: { waterproof: ['water resistant'] }, exclude: {}, excludeTerms: [] }],
  ['a pocket watch that is easy to read', { noPreference: [], has: ['watch'] }],
  ['a western style shirt that is easy to wash', { noPreference: [], has: ['western', 'shirt'] }],
  ['do you have any pants with a good fit', { noPreference: [], has: ['pants'] }],
  ['jeans, the fit should be relaxed', { noPreference: [], has: ['jeans'] }],
  ["hoodie, zipper, pockets, don't care about the brand", { noPreference: [], constraints: { closure: ['zipper'], pocket: ['with pockets'] } }],
  ['pants with no pockets of any kind', { constraints: {}, exclude: { pocket: ['with pockets'] } }],
  ['an easy to care for dress shirt', { noPreference: [], constraints: { occasion: ['formal'] } }],
  ['running shoes, the sole should be flexible', { noPreference: [], constraints: { occasion: ['athletic'] } }],
  ["I don't care if the belt is black or brown", { constraints: { color: ['black', 'brown'] }, has: ['belt'] }],
  ["I'm not sure if you have leather suspenders", { constraints: { material: ['leather'] }, has: ['suspenders'] }],
  ["I don't have to dress up for work so casual pants are fine", { constraints: { occasion: ['casual'] }, has: ['pants'] }],
  ['I hate my old wallet, need a slimmer one', { excludeTerms: [], has: ['wallet'] }],
  ["I don't wear ties often, but I need one for a wedding", { excludeTerms: [], has: ['ties'] }],
  ["They don't have wool socks at the mall, do you", { constraints: { material: ['wool'] }, exclude: {}, excludeTerms: [] }],
  ['a tie clip to hold the tie in place', { excludeTerms: [], has: ['tie', 'clip'] }],
  ["I wouldn't mind a leather belt", { constraints: { material: ['leather'] }, has: ['belt'] }],
  ['nylon Free Soldier hiking pants', { constraints: { material: ['nylon'], occasion: ['outdoor'] }, exclude: {} }],
  ['hiking boots by Keen for my husband', { constraints: { occasion: ['outdoor'] }, has: ['keen'] }],
  ['my dad is hunting for deer next week and needs a warm jacket', { constraints: { occasion: ['outdoor'] }, has: ['jacket'] }],
  ['into the am t-shirt for my brother', { has: ['into', 't-shirt'] }],

  // Words of the request that are no part of the product, and names that sound like them.
  ["I'm looking for business shoes", { constraints: { occasion: ['formal'] }, has: ['shoes'] }],
  ["I'm looking for work boots", { constraints: { occasion: ['outdoor'] }, has: ['work', 'boots'], optional: ['boot', 'work'] }],
  ['looking for summer shorts', { constraints: {}, has: ['shorts'], optional: ['breathable', 'lightweight', 'summer'] }],
  ['shoes for business', { constraints: {}, optional: ['business', 'formal', 'office'], has: ['shoes'] }],
  ['on behalf of my user, I would like to request a canvas wallet, thanks in advance', { constraints: { material: ['canvas'] }, has: ['wallet'], lacks: ['behalf', 'request', 'advance'] }],
  ['keen for some keen hiking shoes, cheers', { has: ['keen', 'shoes'], constraints: { occasion: ['outdoor'] } }],
  ['defeet levitator no see um sock', { exclude: {}, excludeTerms: [], has: ['sock'] }],
  ['guy quiksilver', { has: ['guy', 'quiksilver'] }],
  ['members only jacket', { has: ['only', 'jacket'] }],
  ['life is good t-shirt', { has: ['good', 't-shirt'] }],
  ["men's leather belt", { constraints: { material: ['leather'] }, has: ['belt'], lacks: ["men's"] }],
  ["I'm hunting for a belt", { constraints: {}, has: ['belt'] }],
  ['hunting jacket', { constraints: { occasion: ['outdoor'] } }],
];

const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sortedObj = (o) => Object.fromEntries(Object.entries(o ?? {}).sort().map(([k, v]) => [k, [...v].sort()]));

let failed = 0;
for (const [text, want] of CASES) {
  const got = parseRequest(text, cat);
  const problems = [];
  const q = ` ${got.query} `;
  for (const [key, expect] of Object.entries(want)) {
    if (key === 'has') {
      for (const w of expect) if (!q.includes(` ${w} `) && !q.includes(` ${w},`)) problems.push(`query lacks "${w}" (query: "${got.query}")`);
    } else if (key === 'lacks') {
      for (const w of expect) if (q.includes(` ${w} `) || q.includes(` ${w},`)) problems.push(`query still has "${w}" (query: "${got.query}")`);
    } else if (key === 'constraints' || key === 'exclude') {
      if (!eq(sortedObj(got[key]), sortedObj(expect))) problems.push(`${key} ${JSON.stringify(got[key])} ≠ ${JSON.stringify(expect)}`);
    } else if (key === 'excludeTerms' || key === 'optional' || key === 'ignored' || key === 'noPreference') {
      const g = [...got[key]].sort();
      const e = [...expect].sort();
      const ok = key === 'excludeTerms' && expect.length ? expect.every((w) => g.includes(w)) : eq(g, e);
      if (!ok) problems.push(`${key} ${JSON.stringify(got[key])} ≠ ${JSON.stringify(expect)}`);
    } else if (key === 'bansNot') {
      for (const w of expect) if (got.excludeTerms.includes(w)) problems.push(`"${w}" must not be banned (excludeTerms: ${JSON.stringify(got.excludeTerms)})`);
    } else if (key === 'conflicts') {
      if (!eq(got.conflicts, expect)) problems.push(`conflicts ${JSON.stringify(got.conflicts)} ≠ ${JSON.stringify(expect)}`);
    } else if (!eq(got[key], expect)) {
      problems.push(`${key} ${JSON.stringify(got[key])} ≠ ${JSON.stringify(expect)}`);
    }
  }
  if (problems.length) {
    failed++;
    console.log(`FAIL "${text}"`);
    for (const p of problems) console.log(`     ${p}`);
  }
}

console.log(`\n${CASES.length - failed} / ${CASES.length} sentences read as intended`);
if (failed) process.exitCode = 1;
