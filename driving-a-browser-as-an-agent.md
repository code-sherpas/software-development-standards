# Driving a Browser as an Agent

## Goal

**When an agent drives a browser to check an application, every step either happens or fails within a bounded time, the browser is the engine people use, and nothing appears on anybody's screen unless a person asked to watch.**

An agent drives a browser to see what a person would see: to run a pre-merge plan, to verify a change in production, to reproduce a reported error, to audit a screen, to try a prototype. How it drives it decides whether that work finishes at all. A browser tool that waits without limit turns one element that cannot be clicked into an agent that stops answering, and the person finds out half an hour later, if at all. A reduced browser build shows the agent a page no person sees. A window the agent opens lands on somebody's screen.

## What Counts as In Scope

Whenever an agent drives a browser to look at or operate an application, wherever the application runs — locally, in a test environment, in production — and whatever the work around it:

- exercising a change by hand or running its pre-merge plan;
- verifying a change in production as the person who uses it;
- reproducing a reported error, auditing an area, trying a prototype, recording a demonstration;
- exploring a screen to learn how it behaves before writing code or a test for it;
- writing or changing what makes a browser available to agents in a repository: the configuration of an interactive browser tool, a script template, the launcher of a browser server.

Out of scope:

- the project's automated test suite, end-to-end specs included: what a test asserts is [Automated Testing](automated-testing.md), and how a suite runs is the project's own;
- a browser a person drives themselves;
- a browser the product itself runs — rendering, screenshots or scraping as a feature — which is product code.

## The Rule

### 1. Every step has a time limit

Every action — a click, a fill, a wait for an element — and every navigation fails after a bounded wait, saying what it was waiting for, instead of waiting forever. This holds for a script the agent writes and for an interactive tool it drives: if the tool does not bound its steps by itself, its configuration does.

The limit is a decision: long enough for the slowest legitimate step — a development server compiling a page on its first visit is slower than production — and short enough that a step that cannot happen is reported in seconds or a minute, not in half an hour.

A tool that cannot be bounded is not used for verification.

### 2. To verify, script the path; to explore, drive it interactively

**Verifying a change, and running a plan, is a script.** The agent writes the steps with the browser automation library the project already uses: headless, a capture or the page's text at each step that matters, and an exit when it is done. A script fails fast, leaves nothing open, plays two people as two separate browser contexts, and leaves the script and its captures with the report, so whoever repeats the verification runs the same path.

**Learning a screen the agent has not seen, or letting a person watch, is an interactive tool** — one step at a time, reading the page after each. It is the faster way to find out what a screen does, and the only way to show the work as it happens. It carries the same time limits, and when what it found has to be verified, the verification is written as a script.

### 3. A full browser engine, headless unless a person is watching

The browser is the engine people use — the full Chromium, Firefox or WebKit — also when it runs headless. A reduced headless build, such as Chromium's headless shell, renders differently, and what the agent sees there is not what a person sees.

The browser runs headless by default. A window opens only when a person asked to watch, on a screen they are looking at, and is closed when they are done — see [Leave Nothing Running](leave-nothing-running.md).

### 4. A step is claimed only from what was looked at

A capture nobody looked at verifies nothing. Before claiming a step, read the capture or the text the script extracted, as [Pre-Merge Gates](pre-merge-gates.md) Gate 2 requires of every step of a plan. A script that exits with success has shown that its steps ran, not that the page showed what it should.

### 5. The repository's tooling makes it the default

When a repository makes a browser available to its agents — an interactive tool's configuration, a script template, a launcher — that tooling starts headless, on a full engine, with every step bounded, without the agent having to ask. A rule each agent has to remember is followed until the turn it is not; a default is followed every time.

## Why This Rule Exists

**Measured in this organization, 2026-10-08 to 2026-11-28, across the agent transcripts of one machine.** An interactive browser tool, configured with no limit on its actions, was used in 153 runs. In 30 of them a call never returned until the agent runtime aborted it after 30 minutes — 35 calls, 18 hours of agents waiting. Of the verifier agents that used it, 23 of 78 hung that way; of those that scripted their path with limits, none of 50 did. Reproduced on the tool itself: a click on an element that exists but cannot be used — hidden — never returned; with a 5-second limit it failed in 5 seconds, and the tool went on answering.

**Also measured in this organization.** The same tool opened a visible window on every laptop, whatever its configuration said, because the server decided it from whether there was a display. A hook that stops an agent leaving a window open fired three times during one verification. And Chromium's headless shell, which browser libraries launch for headless unless asked for the full engine, painted a product's error pages blank.

## Review Questions

- Did every action and navigation have a time limit, in the script or in the tool's configuration?
- Was the verification a script, with its captures kept, or a path driven by hand that nobody can repeat?
- Was the browser the full engine? Was it headless, and if a window opened, had a person asked to watch?
- Was every step claimed from a capture or text that was looked at?
- Does the repository's browser tooling start headless, on a full engine, with limits, by default?

## Report the Outcome

When finishing work that drove a browser, state:

- which tool drove it — a script, or an interactive tool and why — and the limits it ran with;
- which engine, and whether a window opened and who asked for it;
- where the script and its captures are;
- any step that could not run within its limit, and what it was waiting for.
