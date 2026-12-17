# Recording Agent Token Usage

## Goal

**The project's task tracker records, on every task and subtask, how many tokens AI agents consumed working on it; whoever works on it with agents writes that figure down, from the runtime's own accounting, before handing it back, whenever the runtime gives the agent that figure automatically; and no task or subtask whose figure could be had that way is closed while it is empty.**

Agents do a growing share of the work, and what they consume is spread across sessions, sub-agents and retries that nobody sees together. Without a figure on each task, nobody can say how much agent work a feature took, whether splitting a task made it lighter or heavier, which kind of work burns tokens for little, or whether a change in how agents are run paid off. Tokens are the measure because they are what agents consume whatever the plan they run on: under a subscription nothing is billed per use, yet the tokens still say how much work went into the task and how much of the plan's limits it took. A figure written down from memory at the end of the week answers none of that: it is taken from the runtime when the work ends, on the task the work was for, and a task that closes without it has lost it for good. Where the runtime does not give the agent that figure, demanding it anyway only stops tasks from closing or makes a person copy numbers by hand, so recording it is required only where it costs the agent nothing but reading it.

## What Counts as In Scope

- **The task tracker's structure**: setting one up for a project, adding or changing the fields its tasks carry, or judging whether it meets the standards. It must have, on every task, the two fields below.
- **Recording the usage**: any work done with AI agents on a task or subtask in the tracker — refining, splitting, building an increment, reviewing it, verifying it, fixing an error, auditing, prototyping — when the agent that did it hands the task back or stops working on it.
- **Closing a task or subtask**, by an agent or a person, in any state that ends it — done, abandoned, duplicate, won't do.

Out of scope:

- work no task in the tracker is for — a question answered in a conversation, an exploration nobody asked to keep;
- the tokens a product consumes calling models for its own users: that is the product's own usage, measured and billed by the product, not recorded in the tracker.

## The Rule

### 1. The tracker has two fields

On every task and subtask, whatever the database or project it lives in:

| Field | Kind | What it holds |
|---|---|---|
| Agent tokens | number, entered | The tokens the agents' work on this task consumed — input, output and cache, sub-agents included — not counting its subtasks. |
| Total agent tokens | computed | The task's own tokens plus those of its subtasks. |

The names follow the tracker's language; the meaning does not change. **Empty means not recorded, never zero**: a task worked entirely by people has 0 written in, so that it can be told apart from a task whose usage was not recorded. The total is computed by the tracker, never typed. Each field's description in the tracker says what it holds and when a task cannot be closed without it — when its agents' runtime gives the figure automatically (rule 3) — so that a person who has never read this standard meets the rule where they fill it in.

### 2. No task or subtask closes without a figure that could be had

**A task or subtask is not moved to a closing state while its agent tokens are empty, unless the agents that worked on it had no automatic source for the figure (rule 3).** Whoever closes it — the agent that finished the work, a coordinator closing an increment after verifying it, a person tidying the board — first checks the field: if it is empty, they record the usage of the work they did when their runtime gives it automatically, find out what it was for work done by others with such a source, or write 0 when no agent took part. When the agent work on the task had no automatic source and nobody gave its figure, the task closes with the field empty. Abandoned work is closed under the same rule: the tokens it consumed were spent all the same.

Where every runtime the project's agents work in gives the figure automatically, the tracker refuses the closing transition while the field is empty where it can — a required field on the closing transition, an automation that reopens it — and where it cannot, a view lists the closed tasks with the field empty and is kept empty the same way as any other the project watches. While any of them does not, the tracker does not make the field required to close, since an empty field is then a legitimate outcome.

### 3. The figure comes from the runtime

The tokens are those the agent runtime reports for the work: its usage telemetry summed for the session, its session totals, and the usage it reports for each sub-agent when the sub-agent returns. Sub-agents are counted once: added to the session's figure when the runtime's total leaves them out, not added again when it already counts them. A figure is never estimated, rounded by eye or reconstructed later from files whose format the runtime does not document.

**Recording it is required only where the runtime gives it automatically**: a source the runtime documents, which the agent reads by itself, without a person, and which covers the whole session, sub-agents included. Usage telemetry the agents can query is one — for Claude Code, its OpenTelemetry metric `claude_code.token.usage` summed per `session.id`, exported to a store the agents can read — and so is a session total the agent can read with a tool. A part on its own, such as the usage reported for each sub-agent when it returns, is not: it would record a figure that looks whole and is not.

Where there is no automatic source — for instance a session whose total only the person can display, as with `/usage` in Claude Code — the agent does not estimate the figure, nor ask the person for it. If the person gives it, taken from the runtime's own accounting, it is recorded like any other; if not, the field is left as it was. A figure for part of the work is recorded only where a source covers that part whole — one session among several — and the task then says which work it leaves out.

### 4. Each task carries its own work

- **Usage is added, not replaced**: a task worked in several sessions accumulates the figure of each. Add this session's to what is already written.
- **Each increment records its own**, on its subtask; the parent records only the work done on the parent itself — refining it, splitting it, coordinating. The total puts them together.
- **A session that worked on several tasks** divides its figure between them by the share of the work each took, and says so in each task. Starting one session per task avoids having to.
- **The agent that does the work records it**, when it has the figure (rule 3), in the same step in which it hands the task back: a builder on its increment before reporting it done, a reviewer and a verifier on the same increment when they report, a coordinator on the parent when the run ends. A sub-agent's tokens are already in its parent session's figure when the runtime counts them there: they are recorded once, by whichever session counts them, never twice.

## Why This Rule Exists

Code Sherpas builds more and more of each product with agents, and decides how to split, review and verify work partly on how much agent work it takes. That figure was nowhere: each session showed its own and forgot it when it ended. A field on each task, filled in by the agent that did the work at the moment it finishes, is the only place where the figure is both accurate and attached to the work it measures — and closing is the last moment anyone looks at the task, so it is where the field is checked.

The rule first required the figure on every task before it closed. In Claude Code inside Claude Desktop the agent cannot read its own session's total: `/usage` can only be run by the person, and the usage the agent sees is the size of its context, not what the session consumed. Tasks could not be closed, or a person had to copy the figure across by hand. Until the runtime gives it automatically — usage telemetry in a store the agents can query, for one — recording it is optional there, and the rule binds again wherever such a source exists (decided by David, 2026-12-18).

## Review Questions

- Does every task and subtask in the tracker have both fields, with the total computed rather than typed, and does each field's description state the rule?
- Was any task or subtask closed with its agent tokens empty although its agents' runtime gave the figure automatically?
- Where every runtime the project's agents use gives the figure automatically, does the tracker refuse to close a task with the field empty where it can, or is there a watched view of closed tasks without it? And while one does not, is the field left optional to close?
- Where the runtime gave the figure automatically, were the tokens of this work recorded on the task it was for, before the task was handed back?
- Does the figure come from the runtime's accounting, sub-agents included — read by the agent from an automatic source or given by the person — rather than an estimate or an undocumented file?
- Where there was no automatic source, did the agent leave the field as it was instead of estimating, or asking the person for, a figure?
- Was it added to what the task already had, rather than replacing it?
- Is an increment's usage on its own subtask, and the parent's only what was done on the parent?
- Is a task worked only by people marked 0, rather than left empty?

## Report the Outcome

When work on a task ends, or a task is closed, state:

- the tokens recorded, and on which task;
- the task's total after recording them;
- any figure that was not recorded because the runtime gave no automatic source for it, and which work it is.
