---
title: "Agent Identities, Swarm Conflicts, and Choosing Which Fixes to Make"
date: "2027-01-01"
summary: "What a separate GitHub identity for coding agents, the shutdown of the Chorus agent swarm, and Brendan Gregg's profiling prompts suggest about where to give agents autonomy."
tags: ["AI", "Agents", "Security", "Performance"]
---

I'd happily let a coding agent read through an entire repository while I'm away from my desk. I'm much less relaxed about what happens when it starts changing things, like pushing a commit under my name or rewriting a module that another agent depends on. Three things I read from the end of last year deal with that problem from different angles: Alex Gherghisan's separate GitHub account for his agents, jyo's postmortem on a swarm of coding agents, and Brendan Gregg's workflow for performance fixes.

## Give the agent its own identity

A few times last year, Alex Gherghisan came back to his desk and found that a coding agent had finished a task, run the tests, and opened a pull request under his GitHub account. His [first fix](https://www.alexghr.me/blog/coding-agent-identity/) was an SSH key on a YubiKey, so every push needed a physical touch. That kept anything from leaving over SSH without his approval, but the agent also couldn't push a branch while he was away. For Pact, his agent harness, he created a separate account, `alexghr-bot`, with its own key.

Pact runs agents in Docker containers. Mounting the private key into a container would expose it to the agent, and forwarding `ssh-agent` by itself wouldn't limit which repositories the agent could reach. So the container only gets the public key. Pact overrides `gpg.ssh.program` and `core.sshCommand`, and commits and pushes go through a broker on the host.

When the agent commits, the broker checks the committer and signs the commit in the `git` signature namespace. If the agent rebases one of Gherghisan's branches, he remains the author and the agent becomes the committer, so checking the committer still works. When the agent pushes or pulls, the broker allows only the two Git transfer commands, checks the user, host, port, and repository against a list of permitted remotes, and builds the SSH call with its own options.

He also chose not to run `git push` on the host on the agent's behalf, because that could execute Git hooks controlled by the agent outside the container. Git still runs inside the container, and so do the hooks.

The broker only controls access to the bot's credentials and permitted remotes. The agent can still push arbitrary changes to any branch where the bot has permission. On his Forgejo instance, the bot can write to all his repositories, and branch rules prevent direct pushes to `main`. He still reviews and merges everything himself. Pull requests and comments don't use SSH. In Pact, the bot's token for those stays on the host behind an MCP bridge, so anyone copying this setup would need to handle that side separately.

If I were setting this up for a team, I'd narrow the repository permissions further than he did on his personal server. I'd give the bot access only to the repositories it's working on and protect release branches as well as `main`. If a reviewer sees their colleague's name on a pull request, they reasonably assume that colleague read it first.

## Several agents writing to the same code

jyo spent six weeks at the Lossfunk Residency building Chorus, a harness that had teams of agents with different roles write software together. In the [postmortem](https://blog.jyotiska.in/i-shut-down-my-agent-swarm-harness/), jyo describes adding isolated Git worktrees, local pull request reviews, and Docker containers, and still getting poor results. On December 10, jyo archived the coding swarm and later deleted nearly 10,000 lines of orchestration and container code.

In one session, a team made 2,379 model calls reading files, rewriting checklists, and posting status updates, and merged nothing into `main`. Another run reached 3,723 calls while stuck in planning and reconciliation. One agent would change an interface, which broke a second agent's open pull request, which sent that agent back to the first and created a new task for a third.

Think of a web app split between agents, with one handling a form, another the shared types, and another the API route. Renaming a field in the API means the other two have to update their work, and if they communicate only through status messages, they can spend a long time catching up with each other. Separate worktrees keep agents from overwriting each other's files while they work, but they don't prevent those conflicts when the branches come together. jyo compares it to a distributed system, where putting several consensus nodes in front of a sequential state machine doesn't make writes faster, and concludes that one capable agent holding the diff in a single context and running the tests avoids most of the overhead.

The earlier versions had another problem. In individual journals, agents would flag a flawed assumption, then soften their criticism in the public discussion and go along with whoever spoke first. jyo's LLM judge also gave perfect collaboration scores to sessions where the agents politely agreed on a wrong answer. If your review agent reads the author's explanation before it reads the diff, I suspect it can be anchored in much the same way.

Chorus now has agents review documents. In a blind audit, each specialist reads alone first and only sees the others' findings in a second stage. Every finding has to quote the source, and plain Python checks that the quote exists at the cited location. The agents then judge whether the quote was misread and record any unresolved disagreement for the user. Across a benchmark of 240 sessions, this setup found 96.6% of planted flaws, compared with 91.1% for a single agent and 94.9% for agents in an open chat.

The gain over open chat is small in that overall number, so I wouldn't take it as proof that blind reviews always win. The bigger difference showed up on complex audits across several tables, where recall was 94.6% against 84.7% for a single agent. This was the author's own benchmark with planted flaws, too. Still, the design gives me a reasonable template for frontend work: let one agent implement a change, and have other agents review the finished diff independently, one checking accessibility, another looking for performance regressions. If each reviewer has to cite the file and lines behind a finding, it's a lot easier for me to check.

## Let a person choose which changes to make

Brendan Gregg waits to let an agent write code until he's chosen which problem to solve. As [The New Stack reports](https://thenewstack.io/brendan-gregg-performance-prompts/), his first prompt asks an agent to pull an hour of CPU profiling data and identify ten possible optimizations. Before writing any code, the agent produces a numbered table ranked by expected speedup, with a column for trade-offs. Gregg then decides which trade-offs he's willing to accept and replies with something like "fix 2, 3, and 7 the usual way."

The trade-off column is the part I'd copy first. A CPU profile can show which function is expensive, but it can't tell you whether caching that result will show stale data, or whether a faster rendering path will make a component harder to maintain. Asking the agent to write down those costs gives me something specific to disagree with before it starts editing.

Gregg also had to add an instruction to check whether anyone else was already working on a fix. Some of the bottlenecks had been patched hours earlier, but those patches hadn't reached production, so they still appeared in the profile. A profile only describes the version that's running, so before acting on one I'd want to compare it with recent commits and open pull requests.

The same article covers OpenAI's Performance Factory, which uses agents to investigate performance alerts. Early versions tended to settle on the first plausible explanation. In a manual review of 100 proposed root causes, 70% were accurate. OpenAI added a separate Codex session whose job is to disprove the original diagnosis. In one case involving failing image requests, that second agent noticed that requests kept failing after the file-location service blamed by the first diagnosis had recovered. After a patch reaches production, another agent checks whether performance improved and reopens the investigation if it didn't.

Gregg's workflow requires a person to come back between the analysis and the fix, and a bot account means maintaining another set of credentials and branch rules. Gregg says that even with AI he's working harder than ever, because developers are shipping more code that needs performance attention. If I had to approve every trivial change in advance, the agents would spend much of their time waiting for me.

So I'd vary the stopping point with how easy a change is to undo. An agent can open a pull request for a small test fix or an unused dependency removal under its own account, and I'll look at it whenever I get to it. For changes to shared types, authentication, or anything that trades correctness for speed, I'd want to see the proposal first, along with the trade-offs Gregg asks for.

