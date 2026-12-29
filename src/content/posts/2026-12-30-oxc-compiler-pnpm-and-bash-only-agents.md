---
title: "Oxc Compiler Moves Into React, a pnpm Install Bug, and Bash-Only Agents"
date: "2026-12-30"
summary: "The Oxc React Compiler lands in react/compiler, pnpm and Astro patch security bugs, and coding agents hold up with only bash."
tags: ["React", "Web", "AI"]
---

## The Oxc React Compiler moves into react/compiler

My last notes mentioned the proposal to move the Oxc fork of React Compiler into the `react` org, and that move has happened. On December 23, React [announced](https://x.com/reactjs/status/2135489899654517127) that the Oxc version has been moved into [`react/compiler`](https://github.com/react/compiler), which is now the main place compiler development happens, and that they plan to release it as the official React Compiler. React says this version is 12–16 times faster than the Babel one. Starting with [`babel-plugin-react-compiler@2.0.0`](https://x.com/reactjs/status/2135490971609821661), the Babel plugin will use Oxc underneath too. Oxc merged the move in [oxc-project/oxc#32122](https://github.com/oxc-project/oxc/pull/32122) the same day.

The resumable render patch has also picked up some pushback. On December 22, Sebastian McKenzie [wrote](https://github.com/react/react/pull/38863#issuecomment-7935373971) that [PR #38863](https://github.com/react/react/pull/38863) changes too much. The feature is controlled by flags, so the same behavior exists in two implementations, and maintaining it means changing both. He proposed recording updates in one list, or keeping only a smaller part of the change, and paused splitting the PR while he waits for the React team to reply. On December 23, [another reviewer](https://github.com/react/react/pull/38863#issuecomment-7995499289) used a static review to point out that the change might read stale context. The PR is still unmerged.

Separately, dai-shi [reported](https://github.com/react/react/pull/38728#issuecomment-8119082612) a stale-data case on the experimental Concurrent Stores [PR #38728](https://github.com/react/react/pull/38728), which adds `createStore`. If a write to one store is paused by Suspense, a component that reads two stores can still show the old value after the write finishes, while other components already show the new one. That PR is unmerged too.

## pnpm's install bug and Astro's escaping fixes

[CVE-2026-145650](https://github.com/advisories/GHSA-jg5c-8mvg-5wph) affects pnpm 12 from 12.0.0 up to, but not including, 12.10.0. When `enable-global-virtual-store` is on, a malicious dependency can write files outside the store directory during install. Version 12.10.0 fixes it. The newer [pnpm 12.31.0](https://github.com/pnpm/pnpm/releases/tag/v12.31.0) adds `pnpm permissions check`, so CI can stop when a dependency has permissions still waiting for approval. In the same release, `pnpm fetch --filter` can work from the lockfile alone.

Astro shipped two patch releases that tighten HTML escaping. [7.5.5](https://github.com/withastro/astro/releases/tag/astro%407.5.5) escapes `<` inside attribute values, so content in a dynamic attribute can't end the surrounding element early. [7.5.4](https://github.com/withastro/astro/releases/tag/astro%407.5.4) fixed attributes on `<astro-island>` that weren't escaped, and a case where a plain JSON object with an `astro:jsx` attribute was rendered as an HTML element. It also fixed a redirect to an external URL from a dynamic parameter.

## Coding agents with only bash

Most coding agents give the model at least four file tools: read, write, edit, and bash. [ytimesy](https://ytimesy.com/blog/bash-only) wrote ten small tasks aimed at spots that had caused trouble before, such as nested quotes, backticks, tabs in a Makefile, and Windows line endings. Four models ran each task three times, once with all four tools and once with only bash. All 240 runs passed. With only bash, input tokens dropped by 20% to 38%, and all ten tasks used fewer. In the 120 runs where the model could read files, it never used read.

The author also mentions that in real work, Opus 5.6 edited code with bash instead of the edit tool. It's a cheap experiment to repeat on your own tasks if you suspect some of your agent's tools are just padding the prompt.

Armin Ronacher's year-end post, [Endings and Beginnings](https://lucumr.pocoo.org/2026/12/27/endings-and-beginnings/), is about where the time goes once agents are writing the code. He says that at the start of the year he wrote that people were the bottleneck. By the end, people were being taken out of the loop more often, and the slow part is verifying the system: you want feedback in milliseconds and end up waiting several minutes. He also mentions Blood, a programming language of about 1.5 million lines written in two months, and argues that fast output shouldn't be dismissed as low quality just because it was fast.
