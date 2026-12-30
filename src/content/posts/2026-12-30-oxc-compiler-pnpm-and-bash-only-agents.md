---
title: "Oxc Compiler Moves Into React, a pnpm Install Bug, and Bash-Only Agents"
date: "2026-12-30"
summary: "What React taking over the Oxc compiler, a path traversal in pnpm's store layout, and a bash-only agent experiment say about where frontend tooling is heading."
tags: ["React", "Web", "AI"]
---

## The Oxc React Compiler moves into react/compiler

My last notes mentioned the proposal to move the Oxc fork of React Compiler into the `react` org. On December 23, React [announced](https://x.com/reactjs/status/2135489899654517127) that the Oxc React Compiler has been transferred to React, and that they plan to release it as the official React Compiler. It now lives in [`react/compiler`](https://github.com/react/compiler). A [follow-up post](https://x.com/reactjs/status/2135490971609821661) said the transition should be smooth for Babel users: starting with `babel-plugin-react-compiler@2.0.0`, the Babel plugin will use Oxc underneath, and anyone already on `oxc-transform-react` is using the official compiler.

The 12–16x speedup over Babel comes from [Oxc's transformer benchmarks](https://github.com/oxc-project/bench-transformer/blob/main/README.md). Those benchmarks time the compiler pass on a single file, without source maps or JSX lowering. They say nothing about app speed, since the output is meant to be the same. Oxc [compared its output](https://oxc.rs/blog/2026-08-18-react-compiler-support) with the experimental Babel compiler across more than 100 large repositories and over 100,000 source files, and every file compiled to the same result.

Compile speed still matters, because the compiler runs as part of your transform on every file and every rebuild. The earlier Rust port kept a Babel-shaped AST, so Oxc had to convert its AST into that shape and back. Running the compiler directly on Oxc's AST is where most of the gain comes from.

What interests me more is who owns the code now. Oxc keeps a copy of `crates/oxc_react_compiler/` as a mirror, "the same way `rust-lang/rust` keeps a copy of Clippy", because Oxlint's React rules use the compiler's validation passes. `react/compiler` is the source of truth, and changes sync both ways. Mirrors can drift, though, so I'd watch how quickly fixes reach both copies.

For most React engineers, my read is that little changes today. `babel-plugin-react-compiler` is still at 1.0.0 on npm, so 2.0.0 hasn't shipped. When you upgrade, I'd compare compiled output on your own codebase, since the parity check used one experimental Babel release, and compiler defaults have changed between releases before.

## Why the resumable render PR is stuck on architecture

The other React story is Sebastian McKenzie's [PR #38863](https://github.com/react/react/pull/38863). Today, if something interrupts a transition, React throws away what it has rendered and starts again from the root, even when the interruption is unrelated. Typing in an input while a page opens restarts that page's render on every key press, and if you keep typing, the page won't open until React stops waiting for you after five seconds. The PR lets React continue where it stopped, and gives each node one fiber instead of two, since the second fiber is what made resuming hard. In his benchmarks, updating one row in a 10,000-row list is 270x faster, with 41% less memory after updating all of them. The cost is size: `react-dom/client` grows by 7.8 KB (9%) with both flags on.

This ties back to the compiler. In his example, `App` holds both the input draft and the current page, so it renders again on every keystroke, and the messages only survive if they're memoized, "by hand or by the compiler". Resuming saves work an interruption would redo, while memoization decides how much of the tree counts as unchanged in the first place.

The pushback is about structure. On December 21, Dan Abramov [wrote](https://github.com/react/react/pull/38863#issuecomment-7901969704), not speaking for the team, that the mechanisms are hard to evaluate because the PR does many things at once. On December 22, McKenzie [agreed the change is too big](https://github.com/react/react/pull/38863#issuecomment-7935373971), though for a different reason. Because the feature sits behind a flag, the old code has to stay, so comparing children, rendering a component, adding and removing nodes, and committing all exist twice. Splitting it into a stack of smaller PRs would make review easier, but the duplicated code would still be there to maintain.

His preferred way out is to make every update a list of what changed, such as "this element has new props, this component has new state, this one is gone", and have commit walk that list. He calls it "basically a rewrite of how updates work" but thinks it's viable, at least for React DOM. The fallback keeps only resuming with one fiber per node. That's much less code, and small updates still get much faster, but updating everything at once would be slower than today. A [December 23 static review](https://github.com/react/react/pull/38863#issuecomment-7995499289) also flagged a possible stale context value for components added during a paused render. The PR is still unmerged.

I think the maintenance argument is the strongest one in the thread. A flag that duplicates the reconciler means every future bug fix gets made and tested twice, in the part of React where subtle bugs hide. My guess is that the React team won't take this PR as it stands. They'll either commit to the deeper rewrite or ship the smaller resuming-only version.

## pnpm trusted a version string

[CVE-2026-145650](https://github.com/advisories/GHSA-jg5c-8mvg-5wph) is rated critical, with a CVSS score of 10.0. It affects pnpm 12 from 12.0.0 up to, but not including, 12.10.0, and only when `enable-global-virtual-store` is on. It's off by default, though the advisory notes pnpm's own package-manager installs and runtime shims turn it on.

The bug is a path traversal. With the global virtual store, each package gets a slot directory shaped like `{name}/{version}/{hash}`. On the Rust pnpm v12 install path, the `version` segment was copied straight from the dependency's `package.json`, with no check for `..` or path separators. A package's publisher controls its manifest, so a `version` containing `../` could point the slot outside the store, where pnpm would then write that package's files. The frozen-lockfile path checks the slot stays inside the store before writing. The fresh install path (`pnpm install` with no or stale lockfile, `pnpm add`, `pnpm update`) wrote first and skipped that check. The advisory notes that earlier traversal fixes guarded the package name, not the version.

The lesson I'd take is that package metadata is untrusted input, even fields that look like labels. Once a version string becomes part of a file path, it is a path. And when the same path is built in two places, the containment check has to run in both.

The fix is to upgrade to 12.10.0 or later. Until then, keep `enable-global-virtual-store` off, and be careful with CI that installs from pull requests, since the advisory lists a crafted lockfile in a PR as one way in. The newer [pnpm 12.31.0](https://github.com/pnpm/pnpm/releases/tag/v12.31.0) adds `pnpm permissions check`, which fails when installed dependencies have permissions waiting for approval, so CI can stop on new permission requests. It doesn't fix this bug, but it treats installing as a security boundary.

## Do coding agents still need file tools?

Most coding agents give the model four file tools: read, write, edit, and bash. [ytimesy](https://ytimesy.com/blog/bash-only) explains why the first three existed: earlier models were bad at editing through a shell, breaking quotes and botching `sed`. To test newer models, the author wrote ten small tasks aimed at what used to break, such as nested quotes, backticks, Makefile tabs, and Windows line endings. Each task has a hidden check that also fails the run if any other file changed. Four models ran each task three times with all four tools, and three times with only bash.

All 240 runs passed. With only bash, average input tokens per run fell by 20% to 38% depending on the model. No model called read in any of the 120 runs where it was available. Across eight weeks of the author's Claude Code history, the edit tool accounted for 31% of file changes with Sonnet 5.5, 20% with Opus 5.5, and 0.3% with Opus 5.6, and all five of Opus 5.6's edits went to memory notes, not code. The author has since removed read, write, and edit from their agent.

I find this convincing for small, well-checked edits, but weaker as a general rule. The tasks are small, and the hidden check catches stray changes to other files, a mistake a dedicated edit tool helps avoid. Three smaller GPT models passed 26 of 30 runs either way, so results depend on the model. There's also a safety angle: a shell can do anything the user can, while a dedicated edit tool is easier to restrict and log. If your agent runs behind approvals or a sandbox, dropping the narrow tools sends more actions through the broad one. Before copying the setup, I'd look through my own agent logs to see which tools actually get used.

## Where the time goes now

Armin Ronacher's year-end post, [Endings and Beginnings](https://lucumr.pocoo.org/2026/12/27/endings-and-beginnings/), looks at where the time goes once agents write the code. He wrote at the start of the year that humans were the bottleneck, and now thinks that's no longer true, since people are increasingly left out of the loop. What holds us back now, he writes, is inefficient systems: "it takes us minutes to verify instead of milliseconds where we want to land."

Read alongside the bash-only experiment, I think the two fit together. Saving 20% to 38% of input tokens helps, but if a change then waits minutes for tests, a build, or review, the tool list is a small part of the loop. Ronacher also points to a cost: some projects made entirely with agents are hard to work on without them, sometimes even for their authors, because script runners, Makefiles, and build setups are no longer maintained. Faster generation doesn't remove the need for a project people can still check and change.
