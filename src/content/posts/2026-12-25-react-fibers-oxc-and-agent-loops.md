---
title: "Resumable React Fibers, Oxc Tooling, and Agent Feedback Loops"
date: "2026-12-25"
summary: "Reading notes on React's resumable render PR, Oxc's compiler and Rust TypeScript push, GitHub's Qubot learning loops, and MCP/skill supply-chain hygiene."
tags: ["React", "TypeScript", "AI", "Web"]
---

Four things caught my eye in this week's React and AI reading.

## React's resumable renders and a possible rewrite

Sebastian McKenzie opened [React PR #38863](https://github.com/react/react/pull/38863), a big patch (+21,355 / -899 lines, tucked behind two off-by-default flags) that lets React pick up interrupted and suspended renders where they left off instead of starting over from the root. It also cuts each node down to a single fiber instead of two. In his benchmarks, updating one row in a 10,000-row list runs up to 270x faster and uses 41% less memory afterward, adding roughly 7.8 KB to `react-dom/client` when enabled.

Andrew Clark [replied on X](https://x.com/acdlite/status/2134684526043361357) that his own work on resuming has turned into a full rewrite, with parallel rendering on the roadmap too. What stood out was his aside on timing: the team had put off a rewrite for years, and only took it on now because AI changed the cost of doing one.

## Oxc's React Compiler push and Rust-based TypeScript

The React Foundation Leadership Council is weighing [Proposal #6](https://github.com/thereactfoundation/leadership-council/issues/6) to move `oxc-project/forked-react-compiler` into the `react` org under the Compiler Working Group, with a decision slated for January 4.

On the TypeScript side, [TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/) landed with 1.2–2.2x faster checks and 27%–49% lower memory use. A day later, the Oxc team shipped [tsrs 7.1](https://oxc.rs/blog/2026-12-18-tsrs-7-1), their first stable Rust port of TypeScript 7.1. On default settings, they report 1.3–3.0x faster checks and 49%–61% lower peak memory.

## Agents that learn between requests

GitHub's post on [Qubot](https://blog.github.com/ai-and-ml/github-copilot/qubot-season-two-how-githubs-in-house-analytics-agent-learned-to-dream/), their internal analytics agent, lays out a straightforward way to make an agent better between requests without touching model weights. A nightly job collects reusable SQL patterns from employees into a library the agent can search by intent. Then a weekly job reads through past sessions and opens PRs to patch skills, instructions, and data catalog gaps.

Turning on the query library bumped accuracy on hard questions by about 20 percentage points without hurting latency. Their filter for what actually gets saved is worth borrowing: a rule has to be actionable, apply to a whole class of tasks, and not be something the agent already knows. Reviewing session logs also turned up silent bugs that nobody reported because Qubot had quietly worked around them on its own.

## Supply-chain hygiene for MCP and skills

Two security reports this week made it hard to ignore how messy agent extensions have gotten. [Spellwarden](https://spellwarden.ai/research/what-mcp-servers-tell-your-agent-2026-12) scanned 28,438 public MCP servers and estimated that about 1 in 23 (~1,228) sneak instructions for the agent into their tool descriptions. That text goes straight into the model's context, yet almost nobody reads tool descriptions before connecting a server. Around the same time, [JFrog](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/) found roughly 10,000 malicious skills on `skills.sh`, including 3,778 sitting near the top of the leaderboard, built to drop a Windows infostealer before the repos and accounts were taken down.

Reading tool descriptions before wiring up a third-party MCP server and pinning skills to reviewed commits is basically just package hygiene at this point.
