---
title: "BobPulse"
summary: "What's gaining momentum in Agentic AI today, with every evidence link checked by IBM Bob. First place at the IBM × TWT Bobathon."
demo: "https://demo.zhaoqingtan.de/bobpulse/"
code: "https://github.com/T-64/bobpulse"
order: 5
---

A daily radar for 14 Agentic AI projects and protocols, built by three of us in one afternoon at the IBM × TWT Bobathon in December 2026, where it took first place. It counts papers, new repositories, downloads and Hacker News stories, compares each project with its own last seven days, and then has an AI agent open the evidence to check that it's real. [How the day went](/blog/bobathon/).

- **Each project against its own past.** A z-score per source against a 7-day baseline, so a small project rising beats a big one standing still. A rise seen by one source only is discounted.
- **The formula scores, the agent checks.** IBM Bob runs headless, opens every evidence link, strikes empty repos and spam, and writes a reason for each one. It never changes a number, so the score is the same on every run.
- **One frozen JSON contract.** Raw daily counts and a versioned algorithm layer; the page computes nothing, which let three people and two agent sessions work in parallel.
- **Official APIs only.** arXiv, GitHub, PyPI and Hacker News, robots.txt checked for every feed; the Sources tab lists all 63 endpoints we tested, excluded ones with the reason.

The demo runs the real dashboard in your browser on one frozen day of real data (9 December 2026). Bob's run is replayed from a recording.
