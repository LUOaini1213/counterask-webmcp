# Counterask — the store that asks back

A menswear storefront whose WebMCP tools return **a question** when answering
would be a guess — and that reads a whole sentence the way an agent relays it:
budget, refusals, stated attributes and all.

Built for [The WebMCP Challenge](https://webmcp.devpost.com/) (September 2026).
9,901 real products. No server, no model call, no tokens.

- **Built:** a static storefront whose `search_products` tool hands the agent
  the one question worth asking when the candidates cannot be told apart, and
  a rule-based parser that reads budgets, refusals and stated attributes.
- **Found:** on the same 800 agent-style sentences, adding the parser raised
  Hit@10 from 0.793 to 0.999; the keyword matcher before it also turned every
  refusal into a requirement. The parser had been written for those sentences.
  In December 2026 language models that had never seen it wrote four sets of new
  ones. On the last set the parser as it stood then (0.993 on its own sentences)
  scored 0.783 and took 70% of the refusals for wishes. After three rounds of
  repair the current code scores 0.916 and 25% on the same sentences, which it
  had not seen either.
- **Limits:** the parser is regular expressions, not a language model; the
  benchmark shopper is simulated from each product's own record; only one
  product in five has a price. Every figure here is in [`results/`](results/):
  `npm run check` recomputes the current ones, and `node scripts/history.mjs --check`
  rebuilds the earlier ones from the commits they were made on.

**Try it:** <https://luoaini1213.github.io/counterask-webmcp/> works as a search
page in any modern browser. Search **belt**, answer the material question, then
try **a wallet that is not leather, under $30** to see the constraints it heard.
The ChatGPT desktop browser or Chrome with WebMCP adds agent control; append
`?agent=demo` to watch a labelled scripted demonstration in other browsers.

---

## The idea

Every WebMCP storefront in this challenge will expose the same shape of tool:
`get-products`, `filter-products`, `show-products`. The spec's own e-commerce
example does exactly that. Those tools all share one assumption — that the
store's job is to **answer**.

For most of a shopping conversation that assumption is wrong.

Ask this catalog for "a belt" and 97 products match. Every one of them is a
belt, and the top-ranked item beats the tenth by 4%. Ranking them is a coin
flip dressed up as a recommendation. One more fact — what it is made of —
clears ~49 of them on average. The store knows this. It has the distribution
in front of it. But a tool that can only return products has no way to say so,
so it returns its coin flip and lets the agent present a guess as an answer.

**Counterask gives the store a second move.** `search_products` returns one of
two things:

```jsonc
// enough evidence
{ "status": "answer", "products": [ … ], "candidates": 63,
  "differentiators": [ { "facet": "closure", "splits": [ {"value":"buckle","count":9}, … ] } ],
  "why": ["Best question would only clear ~8 of 63 candidates — not worth a turn."] }

// not enough evidence
{ "status": "need_more_evidence",
  "question": "What material are you after — leather, nylon, polyester, cotton?",
  "facet": "material",
  "options": [ {"value":"leather","count":63}, … ],
  "why": ["97 candidates, leader only 4% ahead.",
          "Asking \"material\" clears ~49 of them on average (recorded on 93%)."],
  "note": "Answering now would be a guess. Put this question to the shopper, then call answer_question." }
```

(On the wire each result is MCP-shaped: `content` carries that JSON as text,
`structuredContent` carries the object, so a client following either
convention reads the same thing.)

The question is not a failure path. It is the store declining to guess on the
shopper's behalf, and handing the agent the one question worth asking. And
when the store *does* answer, it says what still separates the products it is
showing, so the agent can summarise — "nine buckle, one snap, one button" — instead
of reading out a list.

## What an agent says is not what a search box gets

A search box gets `leather belt`. An agent relaying a person gets:

> I'm looking for a leather belt, nothing with a snap, not over $50

Fed to a keyword matcher, that sentence does three wrong things at once: it
requires "looking" and "over" to appear in a title, it reads "snap" as a
requirement rather than a refusal, and it never sees the budget at all.

So the store parses the sentence itself — in a fixed order, blanking each span
it claims so a word read one way is never read again another way:

| Pass | Reads | Example |
|---|---|---|
| budget | ceilings, floors, ranges, "around" | `under $40`, `between 20 and 30 dollars`, `not over $50` |
| ordering | cheapest, best rated, most popular | `the cheapest running shoes you have` |
| waved through | "any … is fine", "doesn't matter", "no preference on" | `any material is fine` → never asked about |
| settings | "for work", "for a wedding", "for the beach" | ranking hints, never filters |
| refusals | "not", "no", "without", "nothing with", "don't want", "avoid", "skip the" … | `not leather`, `no laces`, `nothing from Nike` |
| stated attributes | every surface form the catalog builder knows | `waterproof` → water resistant, `for the gym` → athletic |
| filler | "I'm looking for", "for my brother's birthday", "please" | dropped |

Three details matter more than the regexes:

**A refusal is applied at two levels.** A value the catalog *records* is
excluded (`closure ≠ lace-up`), and the refused word itself is banned from
titles (`"lace"`), which is what makes `not nike` and `no hood` work with no
vocabulary at all. A product whose listing never says what it is made of is
*not* excluded by "not leather" — missing is not a mismatch, in either
direction.

**A stated attribute is a filter, not a required title word.** "Something for
the gym" becomes `occasion = athletic` over every athletic product, with
titles that say "gym" ranked first. Requiring the word shrank that pool from
790 to the 48 whose title happens to say so.

**The store reports how it read you.** Every result carries an `understood`
block — query, attributes, exclusions, budget, sort, words it ignored, and any
conflict ("running shoes but not for the gym" names one value both ways). An
agent can check it before trusting the answer, and a person sees the same
thing as chips above the grid.

Measured on 800 sentences written from real product records
([`scripts/agentbench.mjs`](scripts/agentbench.mjs)). The first two columns
are the same 800 sentences on the same catalogue build: the commit before the
parser (`97e9f51`, run with the benchmark from the next commit) and the commit
that added it (`619981d`). The last column is the current code on the rebuilt
attribute index below. The sentence generator changed along the way (sentences
now state more attributes and sometimes wave a facet through), so the last
column is not the same 800 sentences.

| | keyword matcher `97e9f51` | sentence parser `619981d` | current |
|---|---:|---:|---:|
| Hit@10 | 0.793 | 0.999 | **0.993** |
| Hit@1 | 0.698 | 0.885 | **0.904** |
| MRR | 0.738 | 0.934 | **0.937** |
| refusals inverted into requirements | 100% | 0% | **0%** |
| refused value shown in top 10 | 71% | 0% | **0%** |
| budget broken in top 10 | 31% | 0% | **0%** |
| questions asked about something already said | 0 | 0 | **0** |
| questions re-asked after "no preference" | 12 | 0 | **0** |

[`scripts/history.mjs`](scripts/history.mjs) rebuilds the first two columns
from git history into [`results/history.json`](results/history.json) (it
needs a full clone, not `--depth 1`);
[`scripts/results.mjs`](scripts/results.mjs) writes the last one to
[`results/bench_head.json`](results/bench_head.json).

The same 800 targets are also run under a second set of phrasings (`--holdout`:
"skip the", "avoid", "max $40", "I have 40 dollars to spend", "not fussy about
the closure"…). On the current code those score Hit@10 0.991 · Hit@1 0.900 ·
MRR 0.935 with the same zero failures. This page used to call that set wording
the parser "was not tuned on". That was wrong: the rules that read it came in
the same commits as the set. And 203 hand-written sentences in
[`scripts/parse_test.mjs`](scripts/parse_test.mjs) pin down what must be read
and what must be left alone: *no-show socks* refuse nothing, *size 10* is not a
budget, *41mm* is not $41, *Under Armour* is a brand.

### On wording it had not seen

So others wrote the sentences. Each blind set
([`scripts/phrasings_blind.mjs`](scripts/phrasings_blind.mjs)) comes from three
language-model writers (Claude Opus). A writer saw a description of the blanks
and a voice to write in — a polite shopper with English as a second language, a
parent dictating to a phone, a teenager in a chat, an agent passing on a
request — and never the parser or anybody's sentences. Each set was committed
before its first run. Only the first run counts: afterwards the parser was
repaired with the set in view, and the next set came from new writers.

| first run of | Hit@10 | refusals taken for wishes | "any will do" heard | the parser of November on the same sentences |
|---|---:|---:|---:|---|
| blind set 1, the parser of November | 0.844 | 45% | 34% | the same run |
| blind set 2, after the first repair | 0.894 | 17% | 47% | 0.820, 42%, 22% |
| blind set 3, after the second | 0.869 | 6% | 64% | 0.881, 31%, 43% |
| **blind set 4, the current parser** | **0.916** | **25%** | **87%** | 0.783, 70%, 28% |

The repairs: refusals that follow the value ("leather is not okay"), more ways
to refuse, to waive and to cap a price, refusals that end at a colon, chat
spelling. The third row is lower than the second because one repair was a
mistake. A rule that picked one run of words as the product cost nine points on
the third set (0.869 with it, 0.960 without) and one point on the second, the
set it was written for (0.971 with it, 0.980 without), so it was taken out
again. As regression tests the first three sets now score 0.990, 0.980 and
0.988, with no refusal taken for a wish.

A review after the fourth run compared the two parsers on plain requests. It
found some that the old one had read rightly and the repaired one did not, among
them "a belt that can't be leather" and "boots size 11 $100"; a blind set does not
show that. They are fixed and pinned in the parser tests. All 800 sentences of the
fourth set are still read exactly as in its first run.

What the current parser still gets wrong, on the fourth set: "anything bar
leather", "leather would be no good to him", "the one thing he won't have is
leather" and "has ruled out leather" are taken for wishes; "any ol material will
do", "I ain't picky on material" and "material is up to y'all" are not heard;
"I ain't payin over $26" and "nothin under $14 or over $26" are read as at least
$26, "my budget stops at $26" and "14 to 26 dollar belt" as around $26. They are
listed rather than patched, so that the figure stays true of the code as it is.
Some of the words around a request ("a lovely day", "the final choice") are still
looked for in titles. Regular expressions
will not catch every way to say no, which is one more reason for the
`understood` block: the agent can see how it was read and say it again.

## Why this is the right shape for WebMCP specifically

The [specification](https://github.com/webmachinelearning/webmcp) lists under
**Non-Goals**:

> **Fully autonomous workflows**: The API is not intended for fully autonomous
> agents operating without human oversight.

and under design principles:

> The human web interface remains primary; agent tools **augment rather than
> replace** user interaction.

A tool that returns a question is the most direct expression of that intent we
could build. It puts the person back in the loop at the exact moment the
machine cannot decide — not as a permission prompt bolted on afterwards, but
because the site genuinely does not know and says so.

Three further things fall out of it:

**The tool list is state.** `answer_question` is registered only while a
question is open, and unregistered the moment it is answered. An agent reading
the available tools can see what the page is waiting for without being told.

**One code path, two surfaces.** A person clicking an answer chip and an agent
calling `answer_question` enter the same function. The page cannot drift
between what it shows a human and what it tells an agent, because there is only
one state machine. The search box understands the same sentences the tools do.

**The agent's knowledge wins.** Whatever the agent already knows from the
conversation can be passed structured — attributes, exclusions, budget, facets
the shopper said they do not mind — and structured input overrides the parse.
The store never asks about anything it has been told.

## Verified on a real WebMCP browser

Run on Chrome 152 (Chrome for Testing) with `chrome://flags/#enable-webmcp-testing`,
driving the live site through `document.modelContext` itself:

- All eleven imperative tools appear in `getTools()` with their titles and
  `readOnlyHint`; the declarative `<form toolname="checkout">` appears as a
  twelfth tool, its schema derived from the form's fields.
- `search_products` returns the question; `answer_question` then appears in
  the list, `toolchange` fires and the page's *on offer now* line updates —
  natively, not through the stand-in.
- Calling `answer_question` closes the question and the tool leaves the list
  a moment later. (The first native run rejected that call: aborting a tool's
  registration while the browser was still delivering its own result fails
  with an "unknown transient reason", so a closed question now keeps its tool
  for 1.5 s.)
- `executeTool` on the `checkout` form fills in the name and address, focuses
  *Place order*, and stays pending until a person presses it. Nothing was
  submitted.
- One implementation detail worth knowing: Chrome 152's `executeTool` takes
  its input as a JSON *string* and exposes `inputSchema` as one; tools still
  receive a parsed object.

These observations were made by hand over the DevTools Protocol; no transcript
of that session is committed. What the repository checks on every run is the
same register / answer / unregister sequence against a stand-in
`modelContext` ([`scripts/tools_test.mjs`](scripts/tools_test.mjs)).

## The tools

| Tool | What it does |
|---|---|
| `search_products` | The request in the shopper's words, plus anything already known, structured. Returns products **or** a question. |
| `answer_question` | *Registered only while a question is open.* One or more option values, or `no_preference` — which is remembered. |
| `refine_search` | Add one requirement or one refusal mid-conversation. |
| `revise_search` | Take something back — a value, a facet, a refused word, the budget, the sort — and keep the rest. |
| `parse_only` | A dry run: how a sentence would be read, with which pass claimed which words. Nothing searched. *read-only* |
| `list_attributes` | The vocabulary this catalog actually carries, with counts. *read-only* |
| `show_products` | Replace the grid with ids the agent picked, in its order. |
| `explain_ranking` | Which words matched, whether the whole request matched, demand signal, policy state. *read-only* |
| `add_to_cart` · `remove_from_cart` · `view_cart` | The cart, with line totals. |
| `reset_search` | Clear the search, including the question budget. The cart is kept. |
| `checkout` | **Declarative** — a `<form toolname="checkout">` without `toolautosubmit`. An agent can fill it; the browser focuses the button; only the person presses it. |

Every tool goes through the one call the spec defines, in
[`public/webmcp.js`](public/webmcp.js):

```js
document.modelContext.registerTool({
  name: "search_products",
  description: "Search 9,901 menswear products. Pass the shopper's request in their own words …",
  inputSchema: { type: "object", properties: { query: { type: "string" }, /* … */ }, required: ["query"] },
  execute: async (input) => api.search(input.query, "agent", input),
}, { signal: controller.signal });
```

Three spec details, because they are where "thorough use of WebMCP" is
decided:

- **Dynamic registration is done the way the spec does it.** `registerTool`
  resolves to nothing; a tool is removed by aborting the `AbortSignal` it was
  registered with. `answer_question` is registered with a fresh controller
  while a question is open and aborted when it is answered (older polyfills
  that hand back a handle, or expose `unregisterTool`, are honoured too).
- **The page watches its own tool list.** `getTools()` plus the `toolchange`
  event drive the *on offer now* line in the tool-calls panel, so a person can
  watch `answer_question` come and go.
- **Titles and annotations.** Every tool has a `title`; the pure reads carry
  `readOnlyHint: true`.

**When nothing matches.** A sentence with three requirements and a budget can
empty a 9,901-product catalog, and "no results" is the least useful thing a
store can say. When nothing — or fewer than four products — survives, the
store lifts each requirement, refusal, banned word, required word and the
budget in turn, re-counts, and reports which one is doing the damage. The
agent gets the list as `relax` ("lifting *material = linen / suede* leaves
71"); the person gets the same options as buttons.

## The attribute index

The builder reads title, bullet points and details as one text and records
every attribute value it can name. It used to match substrings, which is why
it could not list "snap" (it would fire on "snapback") or "lace" ("shoelace"),
and why "faux leather" counted as leather. It now matches whole words with
the endings people add, longest form first and never overlapping — the same
rule the page uses on a sentence, which is what keeps the index a superset of
anything a shopper can say. Faux leather is its own value; closures gained
slip-on, drawstring and elastic waist; occasions gained the sports; and a
**color** facet was added from the same text.

Share of the 9,901 products that record each facet, before (commit
`796b926`, in `results/history.json`) and after the rebuild:

| facet | recorded before | after |
|---|---:|---:|
| material | 56% | 69% |
| closure | 31% | 41% |
| occasion | 25% | 35% |
| fit | 8% | 9% |
| color | — | 41% |

Measured on the same two-word queries: Hit@10 0.995 → 0.998, Hit@1 0.841 →
0.849, MRR 0.898 → 0.905, at +0.03 questions per session. The agent-sentence
benchmark composes its sentences from the target's own attributes, so its
sentences changed too (more to state, more to refuse); it reads Hit@10 0.993
with every listening check still at zero. What the rebuild buys in the store
is visible in the questions: *leather belt, buckle* now asks **Which color —
black, brown, silver, gold?**, which no earlier build could ask.

## How the stopping policy works

`decide()` in [`public/engine.js`](public/engine.js) answers when any of these hold:

- **≤ 12 candidates** — the shopper can just look at the list.
- **3 questions already asked** — the budget is spent.
- **No remaining question earns its turn** — the best one would clear fewer
  than 10 candidates, or less than 18% of the pool.

Otherwise it asks about the attribute expected to remove the most candidates —
skipping anything the shopper stated, and anything they declined.

**Three details that took the most work:**

*Entropy is the textbook choice here and it is wrong for this data.* A product
carries several values of the same attribute at once — a shoe is both
`athletic` and `casual` — so the value shares are not a probability
distribution and `-Σp·log p` is meaningless. Counting expected survivors needs
no such assumption and produces a number a shopper can read: *answering this
cuts the pool by about this much.*

*Missing is not a mismatch.* Only 9% of this catalog records a `fit` value. A
naive gain calculation loves `fit` — asking it "removes" over 90% of candidates —
but it removes them for having no data, not for failing the requirement. So
reduction is measured inside the covered subset and scaled by coverage, and any
attribute recorded on under 45% of the pool is not asked about at all.

*A question has to earn its turn in absolute terms.* Cutting 409 candidates to
213 is worth a turn; cutting 23 to 9 is not, yet the second is the larger
fraction. Tuning on the ratio alone drove the store to dump 409 running shoes
on the shopper while interrogating them about a 23-item sweater. A "the leader
is clear enough, stop asking" rule was built twice and removed twice — the
second time it measurably lost more than it saved.

*The category tree is asked one level at a time, scored as it will be shown.*
Every product carries its whole category path. A question shows four
options and "something else", so each level of the tree, and each
product's own leaf, is scored as the four biggest nodes plus an "other"
bucket; the level that clears the most candidates is asked, phrased under
the deepest node the pool shares — *Which kind of clothing — pullovers,
vests, cardigans, sweaters?* Measured against the leaf-only question it
replaced: keyword Hit@1 +0.005, Hit@10 −0.001, agent sentences flat — a
wash, kept for the questions it produces and because an agent can now
filter by a parent node ("shoes") as well as a leaf.

*One step of lookahead was built and is off.* Valuing the strongest few
questions by what they remove now plus what the best follow-up would
remove from what each answer leaves (`POLICY.lookahead`) saves about
0.01 of a question per session and moves Hit@1 by one or two targets in
either direction, on both benchmarks and both shoppers
(`npm run ab:lookahead`). The myopic choice is already the right question
nearly every time on this catalogue; there is little to set up.

What the built-in examples do:

| Query | Read as | Candidates | Decision |
|---|---|---:|---|
| `belt` | — | 97 | **ask** — what material? |
| `leather belt` | material = leather | 63 | answer — best question clears only ~8 |
| `running shoes` | occasion = athletic | 728 | **ask** — which category? |
| `waterproof hiking boots, no laces` | water resistant, outdoor; **not** lace-up, "lace" banned | 56 | **ask** — which category? |
| `a wallet that is not leather, under $30` | **not** leather; ≤ $30 | 30 | **ask** — which kind of accessories? |
| `cheapest wool sweater` | wool; cheapest first | 21 | **ask** — which category? |
| `…leather belt, nothing with a snap, not over $50` | leather; **not** snap; ≤ $50 | 56 | answer — differ by closure: 10 buckle, 1 pull-on |

`leather belt` is the one to look at. 63 candidates is a lot, and the store
still answers, because no recorded attribute separates them enough to be worth
a turn — it says so, and says what little does differ. The policy asks when a
question helps, not when the pool is merely large.

## Measured

Two benchmarks, both self-supervised from the product records, both seeded:

- [`scripts/bench.mjs`](scripts/bench.mjs) — the shopper a search box meets:
  two or three title words, truthful answers.
  **Hit@10 0.998 · Hit@1 0.849 · MRR 0.905 · 1.13 turns.**
- [`scripts/agentbench.mjs`](scripts/agentbench.mjs) — the caller an agent
  relays: a sentence with filler, stated attributes, a refusal, a budget.
  **Hit@10 0.993 · Hit@1 0.904 · MRR 0.937 · 1.08 turns**, with every
  listening check at zero failures. On wording it had not seen: Hit@10 0.916 ·
  Hit@1 0.843 · MRR 0.870, see above. `SHOPPER=menu` runs either
  benchmark with a shopper who can only pick from the four options shown.
- [`scripts/parse_test.mjs`](scripts/parse_test.mjs) — 203 hand-written
  sentences with what the parser must and must not take from each.
- [`scripts/fuzz.mjs`](scripts/fuzz.mjs) — 4,000 sentences nobody wrote,
  built from fragments of every pass in random order: the parser must never
  throw and a refusal must never come back as a requirement. Its first run
  found 32 sentences where one refusal's window swallowed the next cue's
  words; that is fixed, and the run is part of `npm test`.
- [`scripts/tools_test.mjs`](scripts/tools_test.mjs) — the WebMCP surface
  against a stand-in `modelContext`, including `answer_question` appearing and
  disappearing on cue.

Both know their blind spots. The simulated shopper answers instantly and only
ever states attributes the target really has, so neither benchmark can price a
person's patience or a missing attribute. That is why the ask threshold is
set in absolute candidates removed, and why a "clear leader" shortcut is not
shipped — those were the two places measurement said no.

`npm test` runs a smaller gate on every push and pull request: 400 keyword
targets give Hit@10 **1.000** and Hit@1 **0.875**; 400 agent sentences
in the second set of phrasings give Hit@10 **0.985** and Hit@1 **0.890**, with zero budget or
refusal violations (six of those targets still miss the top ten). It fails if
Hit@10 or Hit@1 drops below a floor (0.99 / 0.86 for keywords, 0.98 / 0.88
for agent sentences) or if any listening check is not clean. `npm run check`
reruns the 800-target figures above and fails if they, or any figure in this
README's tables, drift from [`results/bench_head.json`](results/bench_head.json).

Retrieval takes about two milliseconds a query on a laptop; the whole
storefront is about 0.64 MiB gzipped.

## Running it

Needs Node 20 or newer (CI uses Node 22 on Ubuntu and Windows) and, to serve
the page with `npm start`, Python 3. There are no npm dependencies to install.

```bash
python -m http.server 5173 --directory public   # or: npm start, npx serve public
npm test                     # state, cart, parser, tools and both benchmarks, with floors
npm run check                # README figures against results/, plus a local-path scan
npm run bench                # the 800-target benchmarks quoted above
node scripts/history.mjs --check   # the historical columns (needs full git history)
```

Then open `http://localhost:5173` in the **ChatGPT desktop app's in-app
browser**, which supports WebMCP by default, or in Chrome with WebMCP
enabled, to drive it with an agent:

- Chrome 149 or newer, `chrome://flags/#enable-webmcp-testing` → *Enabled*,
  restart.
- Optionally the
  [Model Context Tool Inspector](https://github.com/GoogleChromeLabs/webmcp-tools)
  extension from Chrome Labs, which lists the page's tools, runs them by hand,
  and can hand them to Gemini. Watch `answer_question` appear in its list after
  a search for "belt".

In any other browser the storefront degrades to an ordinary — and fully
working — search UI that understands the same sentences; the badge in the
header tells you which mode you are in.

Without WebMCP, the header also offers **a scripted agent**: the same tools,
registered through the same code against a stand-in `modelContext` that
follows the spec's shape (`registerTool` with an `AbortSignal`, `getTools`,
`toolchange`), called in the order a real agent would call them, with the
conversation shown beside the grid — a person asks for a non-leather wallet
under $30, the store returns a question, `answer_question` appears in the tool
list, the person answers, it disappears, the agent asks why the first result
is first, curates the grid, adds the cheapest to the cart, fills in the
checkout, and stops — because the last press is the person's. It is labelled
as a simulation wherever it appears. `?agent=demo` starts it on load.

**Deploying.** The whole storefront is the `public/` folder, so any static
host works. Three are pre-configured: a GitHub Pages workflow
([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) that runs the
tests and publishes on every push to `main` once Pages is set to *GitHub
Actions* in the repository settings; [`netlify.toml`](netlify.toml); and
[`vercel.json`](vercel.json).

```
public/
  index.html      storefront
  app.js          state machine + rendering (the one code path)
  engine.js       sentence parser, retrieval, attribute evidence, stopping policy
  webmcp.js       tool registration, including the dynamic answer_question
  data/catalog.json
scripts/
  build_catalog.py  50,000-product source catalog -> browser index
  bench.mjs         ground truth, two-word shopper
  agentbench.mjs    ground truth, agent-relayed sentences (--holdout, --blind1 to --blind4 for other phrasings)
  phrasings_blind.mjs sentences written without sight of the parser, and what each set is worth
  parse_test.mjs    hand-written sentences the parser must read, and must not over-read
  search_edge_test.mjs price bounds and refusal checks against real catalogue results
  dialogue_test.mjs structured overrides, refinements, retractions and invalid answers
  question_lifecycle_test.mjs human/agent question synchronization and races
  session_test.mjs  saved visits, corrupt fields and catalogue load failures
  cart_test.mjs     cart quantities, missing prices and checkout validation
  curation_test.mjs agent-curated grids preserve constraints and pending questions
  demo_test.mjs     scripted demo with priced, unpriced and rejected cart additions
  tools_test.mjs    the WebMCP surface, with a stand-in modelContext
  smoke.mjs         policy behaviour on the sample queries
  eval.mjs          pool sizes, ask rate, timing across 50 queries
  floors.mjs        the floors bench.mjs and agentbench.mjs enforce under npm test
  results.mjs       writes results/bench_head.json; --check also matches it against this README
  history.mjs       rebuilds results/history.json from the pre-parser, pre-rebuild and blind-set commits
  hygiene_check.mjs no local machine paths in tracked files
  experiments/      one-off tuning measurements, each described in its README
  video/            the CDP driver used to record the demo
results/
  bench_head.json   the current figures
  history.json      the historical columns
submission/         the challenge submission text and video plan, archived as submitted
```

## Engineering notes

### Demo cart behavior

The cart is a local demonstration, not a live checkout: it does not charge or
ship anything. Use made-up checkout details; the last demo order is remembered
in this browser. Quantities must be whole numbers from 1 to 99 per product,
including previous additions. Invalid additions return an error without changing
the cart. Products with missing prices can be saved in the cart, but checkout
stays disabled until they are removed. Tool results report `total: null` when
any price is missing and `subtotal` for the priced items only. A visible cart
link and live addition feedback keep the cart reachable on small screens.

These cases, including corrupted saved cart entries, are covered by
`scripts/cart_test.mjs`, which exercises the production cart handlers with a
minimal DOM. `npm test` also runs on pull requests before any Pages deployment.

### Keeping the conversation consistent

The page owns the current question. Human clicks, restored sessions and agent
calls all update the same state; viewing the cart or inspecting a parse does
not close a pending question. Tool registrations are serialized so overlapping
calls cannot register duplicate answer tools. Agent-curated grids must still
respect the current search constraints.

Budgets combine both bounds, including separately stated lower and upper
limits. Contradictory bounds return no matches with a `budgetConflict` reason.
Invalid answers preserve the pending question instead of spending a clarification
turn. Saved sessions validate fields individually so one damaged value does not
discard valid refinements or prevent the page from starting. Catalogue load
failures show a retry instruction instead of leaving a silently broken page.

Regression tests cover these transitions and malformed storage alongside the
parser, retrieval benchmarks and scripted demo. The frozen catalogue still has
many missing prices, and regex-based understanding does not cover arbitrary
English. Benchmark hit rates are retrieval evidence, not proof that every request
or human preference is understood.

## Data

Products are the menswear slice (level-2 category `Men`) of the frozen
50,000-product catalog derived from **Amazon Reviews 2023**, McAuley Lab, UCSD.
9,901 items, 2.4 MiB raw / 0.58 MiB gzipped — the whole storefront ships to the
client. Prices exist for one product in five; a budget excludes what is priced
outside it and keeps what is unpriced, ranked after. There is no ranking model
and no training: demand is proxied by log-scaled review volume, because a
frozen catalog has no click log.

The 50,000-product source file is not in this repository, so
`scripts/build_catalog.py` (Python 3.11, standard library only:
`python scripts/build_catalog.py --source /path/to/catalog.jsonl`) cannot be
re-run from a clean clone. Everything else (the app, the tests and every
benchmark) reads the committed `public/data/catalog.json`, whose SHA-256 is
recorded in `results/bench_head.json`.

## A parallel implementation

Teammate Cui Zixuan (`cuizhi-chat`) built an independent implementation of
the same design on the [`cuizi-rewrite`](https://github.com/LUOaini1213/counterask/tree/cuizi-rewrite) branch
of the sibling repository —
its own parser, policy, tests and a self-contained single-file build. Five of
its ideas were folded back into this tree: the category tree asked one level
at a time, the `parse_only` dry run with a
per-pass audit of the reading, `revise_search` for a shopper who changes
their mind, remembering the visit across reloads, and a fuzzer. The branch is
kept as it was.

## License

MIT — see [LICENSE](LICENSE).
