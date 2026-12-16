---
title: "My first hackathon: an afternoon with IBM Bob"
description: "How three of us built BobPulse, a daily radar of what's rising in Agentic AI, at the IBM × TWT Bobathon, and why the AI agent in it isn't allowed to set a single score."
pubDate: 2026-12-17
project: bobpulse
tags: [hackathon, agents]
---

On 10 December I took part in my first hackathon, the Bobathon, run by IBM and TWT with the University of Stuttgart's IPVS institute. There were three of us and one afternoon. Our project, [BobPulse](https://demo.zhaoqingtan.de/bobpulse/), took first place.

This post covers how the day went, what we built, and the few decisions that I think made the difference. The times are from our chat logs and git history: the first commit is at 11:42, the last one at 17:08.

## The brief

The challenge was called *Trend analysis from public internet sources*: imagine you're an AI developer at IBM or TWT and want to see, every day, which developments are gaining momentum in your field. It had two requirements:

- connect several data sources so that together they tell you something none of them can alone (with a red warning: *web scraping: only what is permitted!*);
- an interactive dashboard with an original visualisation, updated daily.

We had to pick one of six AI topics. Four criteria counted equally: creativity, scope, use of IBM Bob, and the presentation.

[IBM Bob](https://bob.ibm.com/) is IBM's AI coding agent, the same kind of tool as Claude Code or Cursor. It comes as an IDE and as a CLI called Bob Shell. Because Bob was a quarter of the score, my first question was whether we could call it like an API. Not quite, but `bob run` takes a task, runs it headless and exits. That meant Bob could be one step of our daily pipeline, not just something we chatted with while coding.

## Picking a topic (12:28–12:57)

My first instinct was *AI safety and trust*: arXiv papers, Hacker News, GitHub and CVEs, and probably fewer teams. I switched to *Agentic AI* after spending half an hour testing official APIs, because nothing else came close on data:

- arXiv: about 89,000 papers mention "agentic" or "LLM agent", with new ones every day.
- GitHub: about 320,000 repositories carry the `ai-agents` topic.
- PyPI weekly downloads: `mcp` 98 million, `langgraph` 15.2 million, `openai-agents` 4.4 million, `crewai` 580,000.

All of this came from official APIs, so we wouldn't need to scrape anything. That also gave us the answer to "is this permitted?" before anyone asked. For example, arXiv's robots.txt forbids crawling the website, but its API explicitly invites programs, at one request every three seconds.

## Cutting it down (14:00–14:05)

My teammates went wide and tested 63 endpoints in 11 categories, which returned 3,475 records. I went through that list and found a lot of small breakage:

- Two German news feeds returned 404.
- GitHub rejected `topic:ai-agents OR topic:mcp` as invalid.
- The Hacker News search API ignored `OR`.
- A few sources hadn't been updated since 2025.
- The Decoder's robots.txt says `Disallow: */feed/`, so its RSS feed was off limits.

Then I wrote a spec for what we could actually finish in the time left. Seven planned sources became four:

- **arXiv** papers, **GitHub** new repositories and **PyPI** downloads count as *substance*: people writing papers, code and installs.
- **Hacker News** stories count as *hype*: people talking.

The deciding factor was that all four can be queried day by day going backwards. We could show a seven-day trend on day one without having collected any history.

Topics became a fixed list of 14 entities, each with a few search aliases: MCP, A2A, LangGraph, CrewAI, Claude Agent SDK, browser and computer-use agents, agent memory, and so on. There was no automatic clustering, no LLM summarising thousands of papers, and no news firehose.

## Freezing the data format first (14:39–14:53)

If I had to name one decision that saved the afternoon, it's this one. Before anyone wrote any UI, we fixed a single JSON file, `latest.json`, with two layers:

- **Raw observations**, which never change: for every entity and source, eight daily counts and up to three evidence links for the last day.
- **Derived results**, tagged with an algorithm version: z-scores, flags, momentum, state.

The rule was that the page computes nothing. An early front-end draft worked out its own percentage changes and its own "too few data points" rule, which meant there would soon be two versions of the algorithm that disagreed. Once the format was frozen, everyone could work at the same time:

- my teammates on fetching,
- a separate session on the dashboard,
- me on the scoring and on Bob.

I changed the algorithm three times that afternoon, and the page never needed to change.

## Each entity against its own past

My first scoring ranked entities against each other, and it failed in an obvious way. MCP, with 98 million weekly downloads, will always beat smolagents on size, so "who is big" drowned out "who is rising". The challenge asked about *momentum*, so each entity has to be compared with its own past.

Our docs folder held a long AI-generated strategy report that proposed exactly that: z-scores against each entity's own history, plus an entropy term for "several sources rising at once". I kept the idea and changed three things:

1. **Shorter baseline: 7 days instead of 29.** Twenty-nine days of GitHub queries is about 500 requests, which at 30 requests a minute is a quarter of an hour per run.
2. **No smoothed acceleration term.** It measured the same thing as the z-score.
3. **Entropy computed on positive z-scores, not on raw counts.** The report computed it on raw activity, where PyPI's millions of downloads swamp arXiv's handful of papers. On real data that put the term near zero for every entity.

Here is what the formula does with one series.

<figure class="fig">
<svg viewBox="0 0 680 222" role="img" aria-label="Bar chart: new GitHub repositories about browser and computer-use agents, 2 to 9 December 2026. 39, 36, 35, 40, 41, 32 and 53, then 60 on 9 December, against a 7-day mean of 39.4.">
<rect x="40" y="86" width="50" height="104"/><text x="65" y="182" text-anchor="middle" class="m s">39</text><text x="65" y="208" text-anchor="middle" class="m s">2 Dec</text>
<rect x="112" y="94" width="50" height="96"/><text x="137" y="182" text-anchor="middle" class="m s">36</text><text x="137" y="208" text-anchor="middle" class="m s">3 Dec</text>
<rect x="184" y="97" width="50" height="93"/><text x="209" y="182" text-anchor="middle" class="m s">35</text><text x="209" y="208" text-anchor="middle" class="m s">4 Dec</text>
<rect x="256" y="84" width="50" height="106"/><text x="281" y="182" text-anchor="middle" class="m s">40</text><text x="281" y="208" text-anchor="middle" class="m s">5 Dec</text>
<rect x="328" y="81" width="50" height="109"/><text x="353" y="182" text-anchor="middle" class="m s">41</text><text x="353" y="208" text-anchor="middle" class="m s">6 Dec</text>
<rect x="400" y="105" width="50" height="85"/><text x="425" y="182" text-anchor="middle" class="m s">32</text><text x="425" y="208" text-anchor="middle" class="m s">7 Dec</text>
<rect x="472" y="49" width="50" height="141"/><text x="497" y="182" text-anchor="middle" class="m s">53</text><text x="497" y="208" text-anchor="middle" class="m s">8 Dec</text>
<rect x="544" y="31" width="50" height="159" class="f"/><text x="569" y="182" text-anchor="middle">60</text><text x="569" y="208" text-anchor="middle">9 Dec</text>
<path d="M32 85H602" stroke-dasharray="4 3"/><text x="608" y="89" class="m s">mean 39.4</text>
</svg>
<figcaption>New GitHub repositories about browser and computer-use agents, per day. The filled bar is the day being scored. The 7 days before it average 39.4 with a standard deviation of 6.25, so 60 gives z = (60 − 39.4) / 6.25 = 3.3.</figcaption>
</figure>

The whole scoring step fits in a few lines:

- For each source, `z = (today − mean₇) / max(sd₇, 1)`. The floor of 1 matters for small counts: going from 0 to 1 Hacker News story shouldn't look like an explosion.
- A source with almost no data that day (`today + mean₇ < 3`) doesn't vote at all. Without this rule, 12 of our 14 entities came out as "steady", because empty sources dragged every average towards zero.
- `momentum = 100 · sigmoid(weighted mean of z) · (0.65 + 0.35·H)`.
- A source is *rising* at `z ≥ 1`. Substance rising, hype rising, both, or neither gives the four states: *Substance up*, *Discussion up*, *Broad rise*, *Steady*.

H was the term I found hardest to say in one sentence. It isn't a weight. It measures **spread**: how evenly the rise is shared across sources. If one source carries all of it, H is 0 and momentum gets a discount to ×0.65. If every source rises equally, H is 1 and there's no discount. Browser agents had H = 0.63, which gave a factor of 0.87 and a momentum of 77.

## The agent checks; it doesn't score (14:54)

Keyword matching gives you false hits. A search for "computer use" turned up an unrelated product. `autogen` matched "autogenerate" until we switched off prefix matching. GitHub is full of empty repositories, tutorial stubs and SEO spam that happen to contain the right word.

The obvious move, and the one the judges might expect, is to let the agent score the trends. I argued against it for three reasons:

- **It's not reproducible.** The same data can get a different score on the next run, and then "how is this calculated?" has no answer.
- **The agent sees the wrong data.** It reads three evidence links, not seven days of counts.
- **It's on the critical path.** Bob is slow and sometimes fails, and then the whole board would be empty.

So Bob became the verifier. It reads `latest.json`, opens every evidence link for the entities that are rising, and decides for each link whether the page is really about that entity, with a one-line reason. Then it gives each entity a verdict (`confirmed` or `noise`) and writes a three-sentence brief. On the page, links Bob rejects are struck through with its reason, and an entity judged as noise can't be the headline. The number itself always comes from the formula.

<figure class="fig">
<svg viewBox="0 0 640 214" role="img" aria-label="Pipeline: entity list, four official APIs, formula, IBM Bob, dashboard. The formula sets the score; Bob reads the evidence pages and can only strike links.">
<defs><marker id="b1" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" class="ah"/></marker></defs>
<rect x="8" y="20" width="108" height="56" rx="3"/><text x="62" y="44" text-anchor="middle">Entity list</text><text x="62" y="62" text-anchor="middle" class="m">14 · aliases</text>
<path d="M116 48H134" marker-end="url(#b1)"/>
<rect x="136" y="20" width="108" height="56" rx="3"/><text x="190" y="44" text-anchor="middle">4 official APIs</text><text x="190" y="62" text-anchor="middle" class="m">8 days each</text>
<path d="M244 48H262" marker-end="url(#b1)"/>
<rect x="264" y="20" width="108" height="56" rx="3" class="f"/><text x="318" y="44" text-anchor="middle">Formula</text><text x="318" y="62" text-anchor="middle" class="m">sets the score</text>
<path d="M372 48H390" marker-end="url(#b1)"/>
<rect x="392" y="20" width="108" height="56" rx="3"/><text x="446" y="44" text-anchor="middle">IBM Bob</text><text x="446" y="62" text-anchor="middle" class="m">checks the links</text>
<path d="M500 48H518" marker-end="url(#b1)"/>
<rect x="520" y="20" width="108" height="56" rx="3"/><text x="574" y="44" text-anchor="middle">Dashboard</text><text x="574" y="62" text-anchor="middle" class="m">computes nothing</text>
<path d="M446 76V140" marker-end="url(#b1)"/>
<rect x="356" y="140" width="180" height="56" rx="3" class="d"/><text x="446" y="164" text-anchor="middle">Evidence pages</text><text x="446" y="182" text-anchor="middle" class="m">GitHub · PyPI · arXiv · HN</text>
<text x="318" y="100" text-anchor="middle" class="m s">same data, same score</text>
<text x="318" y="116" text-anchor="middle" class="m s">every run</text>
<text x="574" y="100" text-anchor="middle" class="m s">struck links, a reason</text>
<text x="574" y="116" text-anchor="middle" class="m s">for each, a brief</text>
</svg>
<figcaption>Who decides what. The dashed box is off the machine: the pages Bob opens.</figcaption>
</figure>

## Running Bob for real (15:05–16:12)

The first attempt failed with `Bob API key is required`. The key was set in my interactive zsh profile, and the agent shell I was running commands from never loaded it. Running Bob through `zsh -i` fixed that.

The first real run took 85 seconds. The output followed the format exactly but made two mistakes:

- It explained a rise on 9 December with a LangGraph release from 10 December.
- It called an obvious spam repository relevant.

I added two rules to the prompt: never cite anything after the day being scored, and treat auto-generated or farmed repositories as irrelevant. The second run cited the right release (v1.3.0, 8 December) and flagged a near-identical copy of another repository.

The two runs also disagreed about one borderline repository, with exactly the same evidence in front of them. That was the strongest argument for the design: if Bob had been setting scores, that entity's score would have changed between runs for no reason.

Later runs found things keyword counts never could: two content-farm repositories in MCP's evidence that were really landing pages with paid download links, an empty CrewAI repository, and a cloned workshop repo.

I recorded one run with `--format stream-json`. It took 173 seconds and made 34 tool calls. Before opening any of the 16 evidence pages, Bob fetched robots.txt for each of the four sites. It then waited 30, 30 and 15 seconds to honour Hacker News' crawl delay. Nobody told it to wait; the prompt only said to respect robots.txt. Compared with the run behind the dashboard, it flipped two borderline verdicts. The [trace replay](https://demo.zhaoqingtan.de/bobpulse/web/trace.html) plays the whole run back, step by step.

Runs took between 76 and 173 seconds. The two whose cost I noted came to 4.16 and 5.17 against a `--max-cost 5` cap, so even the cap isn't a hard ceiling. That's too slow and too fragile for a five-minute slot on stage. `demo_bob.sh` therefore keeps a copy of the last verified output and falls back to it if Bob fails or runs past 210 seconds. In a test run before we presented, Bob ran over the limit and the fallback kicked in, which is why I trusted it on stage.

## What 9 December looked like

Three of the 14 entities weren't steady that day:

- **Browser and computer-use agents: Substance up.** 60 new repositories against a usual 39.4 (+52%, z = 3.3), momentum 77. Bob confirmed 5 of 5 links, among them three new computer-use tools: one built on MCP, one a Rust accessibility driver, one for LM Studio.
- **CrewAI: Substance up.** 44 new repositories against 32.4 (+36%). Bob struck 2 of 4 links: an empty repository and a tutorial stub.
- **MCP: Discussion up.** 15 Hacker News stories against 10.7 (+40%). Papers fell, while new repositories (+7%) and downloads (+11%) barely moved, so substance as a whole stayed flat. Bob struck one cloned repository.

MCP was my favourite line on the board: the protocol everyone talks about was, that day, mostly being talked about.

## The dashboard

The dashboard came out of a separate session and a short `DESIGN.md`. It uses IBM Carbon's grays, Blue 60 and IBM Plex, and has a contrast check: one gray failed at 3.0:1 and was swapped. It's plain HTML, CSS and JavaScript reading one JSON file, built for a laptop screen. Here is what's on it:

- Bob's brief, then the day's headline entity with four small charts, one per source.
- Boards for protocols, frameworks and capabilities. A row opens the evidence panel, where Bob's rejected links are struck through.
- A **Sources** tab listing all 63 endpoints we tested, with failed and excluded ones greyed out and the reason next to them. The Decoder row became our compliance answer.
- **New today**: fresh posts and releases from official feeds such as OpenAI's, Hugging Face's and the Claude Code releases, matched to entities. These aren't scored yet.
- **My field**: a custom board where you paste an RSS feed. For the demo it only recognises the feeds in our sample.

## The pitch: one HTML page instead of slides

I built the presentation around Patrick Winston's lecture *How to Speak*. The two ideas I used: people can't read and listen at the same time, and a real object beats a picture of it.

The deck was a single HTML page with eight cards, very few words on each, and the live dashboard and the trace replay embedded in it. The arrow keys stepped through each beat, and every beat opened the right board or evidence panel inside the embedded dashboard. A presenter window on the laptop showed notes and a timer for each card, adding up to about five minutes.

Before writing the deck I checked our written pitch against the data and found six sentences that weren't true. The worst one claimed we had seen numeric scores drift between agent runs. We never measured that. What we had actually seen was verdicts on borderline links changing, so that's what the pitch said in the end.

The last fix came at 17:05, when I asked in my own chat: "What is H?" I could recite the formula but not say what it meant. The card ended up saying: *H = spread: how many sources rise together. A discount, not a weight.*

## How the work was split

My teammates [geepi](https://github.com/geepi) and [lzz122](https://github.com/lzz122) ran the source survey, wrote the modular fetchers (including a QbitAI source), and kept feeding real data in. A teammate also used Bob in the IDE for design advice and some of the scaffolding. I wrote the spec, the scoring, the Bob integration and the pitch, working through two Claude Code sessions: one for data, scoring and Bob, the other for the dashboard. Inside the product, Bob has one job, the verifier. By 17:08 the repository had 38 commits.

## What I'd keep

- **Freeze the data format before anyone writes UI.** Three people and two agent sessions worked in parallel because of it.
- **Pick sources you can backfill.** We had a trend on day one instead of waiting a week for history.
- **Let formulas score and agents check.** You can audit both, and the board still works if the agent fails.
- **Run the agent for real early.** The missing key, the date mistake and the spam all showed up in the first real attempts, not in theory.
- **Build a fallback for the stage.**
- **Check every sentence of the pitch against the data.**
- **Treat compliance as a feature.** Showing the excluded source with its reason answered the question before anyone asked.

## What's missing

It's a one-afternoon build:

- The entity list is fixed.
- Evidence is at most three links per source per day.
- Bob's verdicts on borderline links can change between runs.
- Nothing runs on a schedule yet.
- *My field* doesn't change Bob's prompt yet. That would be the next step: verifying links against *your* field, not ours.

The [demo](https://demo.zhaoqingtan.de/bobpulse/) runs the real dashboard on that frozen day of data, with a five-step tour. The code is [on GitHub](https://github.com/T-64/bobpulse) under the MIT licence.

---

*Thanks to geepi and lzz122, and to IBM, TWT and IPVS for organising the day. Corrections are welcome via [email](mailto:hi@zhaoqingtan.de).*
