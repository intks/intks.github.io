---
title: "Claude Code's Leaner Compaction, an AI SDK Event Loop Stall, and Rspack 2.4"
date: "2026-12-31"
summary: "How a dropped analysis step in Claude Code's compaction, a quadratic lookup in Vercel's AI SDK, and Rspack 2.4's build changes play out for frontend engineers."
tags: ["AI", "Node.js", "Rspack"]
---

## Claude Code's compaction stopped writing its analysis first

Drew Breunig [wrote](https://www.dbreunig.com/2026/12/29/can-you-master-a-tool-you-can-t-understand.html) that Opus 5.6 kept drifting from what he was trying to learn while working on SideQuestions. It changed several variables at once and seemed to chase goals it had picked up somewhere other than his instructions. The problems showed up most in long sessions, especially after auto-compaction, when the thread is summarized to free up context. So he went through his saved traces and Claude Code's public source.

He found that the compaction prompt changed significantly for the first time in at least six months. It used to ask the model for two sections: an `analysis` section, which he describes as a scratchpad, and then a `summary`. The analysis instructions asked the model to go through the conversation chronologically and note "The user's explicit requests and intents", along with file names, full code snippets, errors and how they were fixed, and "specific user feedback that you received, especially if the user told you to do something differently." After two months of testing and seven candidate prompts, that step was removed on December 9, and compaction now writes a single summary.

For Opus 5.5, his median compaction went from 62 seconds and about 7,100 tokens with the analysis to 36 seconds and about 4,300 tokens without it.

The summaries changed too. Comparing Opus 5.5 with Opus 5.6, the median "Files and Code" section shrank from 4,972 characters to 2,658, a 47% drop, while "Problem Solving" grew 147% and "All User Messages" grew 108%. In his examples, an Opus 5.5 note on `fitting.py` walks through what each method does and returns. The Opus 5.6 version lists the path, marks it modified, and names a few functions. He calls what's left "a map tailored for `grep` and other file reading." The share of "Files and Code" sections with a code snippet fell from 56% to 9%. The prompt itself still asks for a summary of the changes and an important code snippet, so the leaner notes aren't something the current prompt spells out.

The longer list of user messages doesn't add much on its own. He quotes a few, like "Status?" and "Yes, try your experiment.", and asks what the experiment was. Kept without their surrounding context, they record that you said something, not what you meant.

The other half is how Opus 5.6 reads. It opens 2.0 files per call on average, against 1.3 for Opus 5.5, and its median read asks for 76 lines, against 36. In the first turn after compaction, before the user says anything else, Opus 5.5 read 11,366 characters from files against a 15,603-character summary, or 0.7x. Opus 5.6 read 39,150 characters against a 14,900-character summary, or 2.6x. Breunig's point is that by then, what the model found in the files outweighs your intent. A tidy repo with current comments is probably fine. A trail of scratch files from an experiment gives the model cues to follow.

He's careful about the conclusion. He says that after all this digging, "we still can't be sure this is why Opus 5.6 frequently feels off." The model changed around the same time as the prompt, and he lists his own repos, prompting, skill files, and `AGENTS.md` as other possible causes.

Still, I think the mechanism is plausible, and it changes what "context" means for anyone using a coding agent. If the summary is mostly pointers, the files it points to become the context. Old experiment branches, half-finished refactors, and stale TODOs are things the model may read right after compaction, when your own instructions are at their thinnest. Breunig's closing advice is to spend time making the environment reflect what you want, rather than learning a model's quirks, because the quirks go stale with the next release. In practice, that could mean deleting scratch files before a long session, keeping the current plan somewhere you'd be happy for the model to read, or writing your own recap and starting fresh with `/clear`, which is what he started doing.

## A quadratic lookup in the AI SDK stalled a Node server

[The New Stack](https://thenewstack.io/vercel-sdk-event-loop/) reported that Vercel fixed a bug in its open source AI SDK where one chat request could stall unrelated requests on the same Node.js server for several seconds, before the model was called at all. The fix shipped in 7.1.22 and 6.0.355.

The SDK can ask for approval before an agent runs a tool, such as deleting a file or running a shell command, and a denial is recorded in the conversation. The slow path shows up when chats are saved: passing `originalMessages` and an `onEnd` callback to `toUIMessageStream()` makes `streamText` replay denied approvals as `tool-output-denied` chunks into a copy of the last assistant message before calling the model. According to the [pull request](https://github.com/vercel/ai/pull/26886) by Nick Oates, `processUIMessageStream` rescanned `state.message.parts` linearly for every tool-related lookup. With many tool parts in one step, replaying the denials became O(N²) synchronous work on the event loop.

His repro used a local `node:http` server with a `/chat` route and a `/health` endpoint polled every 50 ms. The chat body was a 985 KB message with 6,700 denied tool parts, and the model was a mock that replies "ok", so inference time wasn't a factor.

| Case | Chat request | Max health check delay |
| --- | --- | --- |
| Before, without persistence | 160 ms | 17 ms |
| Before, with persistence | 8,398 ms | 8,387 ms |
| After, with persistence | 208 ms | 197 ms |

The fix adds a small index inside `processUIMessageStream` that maps tool call IDs and approval IDs to their parts, so lookups are O(1). It rebuilds if a part was replaced, reordered, or mutated in place.

What stands out to me is the health check. A request that normally took at most 17 ms waited almost as long as the chat request itself, because Node runs JavaScript on one thread and a long synchronous loop holds everything behind it. If that health check belongs to a load balancer or an orchestrator with a short timeout, one heavy chat could make the instance look dead and get it restarted. That's my inference, not something the report says, but it's the usual way a blocked event loop turns into an outage.

All 6,700 denials sat in a single step of one assistant message, and The New Stack notes that's quite different from an agent making the same number of calls over hundreds of exchanges. The message is client-supplied, though, and the slow work happens before the model runs, so the cost lands on your server rather than your model bill.

For frontend engineers who ship the API route behind a chat UI, I'd upgrade to 7.1.22 or 6.0.355 if you're on those lines. I'd also treat the size and shape of incoming message history as input to validate, the same way you'd cap a request body.

## Rspack 2.4 and the work bundlers can skip

[Rspack 2.4](https://rspack.rs/blog/announcing-2-4) came out on December 30. In the team's benchmark, average cold build time fell 14.0%, average build time with persistent caching fell 32.1%, and average HMR compilation time in development fell 18.9%. Average peak memory for cold builds went from 1,422.5 MiB to 1,033.4 MiB, down 27.4%.

Several of the changes work by skipping modules or trimming generated code. Lazy barrel optimization could already skip unused modules re-exported by a side-effect-free barrel file, but it stopped at `export *`, so nested barrels still pulled in everything. 2.4 follows chains of `export *`:

```js
// index.js
import { Bolt } from './icons';

// icons/index.js (sideEffects: false)
export * from './all';

// icons/all.js (sideEffects: false)
export { default as Bolt } from './Bolt'; // built
export { default as Camera } from './Camera'; // skipped
```

With two named imports from each package, the cold-build benchmark went from 1,719 modules built to 15 for `@ant-design/icons`, and module graph build time fell 92.8%. `@mui/material` went from 853 to 524.

Tree shaking got more precise too: Rspack now knows that reading a statically known property of an ESM namespace has no side effects, so a module whose exports go unused can be removed.

The change I find most interesting for React apps is smaller function calls. Bundlers emit `(0, mod.fn)()` so that `mod` isn't passed as `this`, and minifiers often can't remove that across modules. Because `react` and `react/jsx-runtime` ship as CommonJS and can't be concatenated, the wrapper stayed on every `jsx()` and hook call. Rspack now drops it when it can confirm the function doesn't use `this`. In production builds, that removed 214,632 wrappers in Sentry, saving 833.3 KiB of minified JS, and 360,737 in Kibana, saving 1,387.2 KiB.

There's one breaking change. In production builds, `optimization.chunkIds` and `optimization.moduleIds` now default to `compact-hashed`, which uses the shortest available prefix of a stable hash as the ID. IDs and filenames that use `[id]` may change, and if something depends on numeric IDs, you can set both back to `deterministic`.

My read is that the barrel and tree-shaking work matters most for apps that import from big component or icon libraries through barrel files, and the wrapper removal is close to free size savings for React apps. The persistent cache number is the largest one, but it's an average across the team's benchmark, so I'd measure cold, cached, and HMR builds on my own project before and after, and check that anything reading `[id]` filenames still works.
