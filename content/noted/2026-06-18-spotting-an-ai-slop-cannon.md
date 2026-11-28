---
title: "spotting an ai slop cannon"
date: "2026-06-18T02:32:24.593997+00:00"
tags:
- "ai"
- "programming"
isBasedOn:
  type: NewsArticle
  headline: "The slop cannons in your engineering org - by Jake Handy"
  url: "https://handyai.substack.com/p/the-slop-cannons-in-your-engineering"
  author: "Jake Handy"
  datePublished: "2026-04-15"
  publisher: "handyai.substack.com"
guid: abde854c-bd7c-4562-91c7-c22882fd5fdb
---
How to spot a slop cannon (manager’s checklist)

You probably already have a few folks in mind, but if you need something qualitative:

Pull last quarter’s revert and hotfix rate per engineer. If one person’s number is 2x the team average, you have a candidate.
Look at PR size distribution. Median PR over 800 lines is a yellow flag. Median PR over 1,500 lines is a slop cannon.
Check time-to-revert on shipped PRs. Slop cannon code reverts inside two weeks at a rate well above the team baseline.
Audit AI tool spend per seat. Tokens burned divided by features shipped is a real metric in 2026. If one seat is 3x the team median on burn and at or below median on shipped value, you found him.
Read the prompts, not just the code. Ask to see the slop cannon’s last five Claude Code conversations. If the prompts are vague, the pushback nonexistent, and the agreement universal, you have your answer.

---

<sub>Quote Citation: <cite>Jake Handy, "The slop cannons in your engineering org - by Jake Handy", <a href="https://handyai.substack.com/p/the-slop-cannons-in-your-engineering">https://handyai.substack.com/p/the-slop-cannons-in-your-engineering</a></cite></sub>
