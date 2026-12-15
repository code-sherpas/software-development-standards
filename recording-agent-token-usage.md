# Recording Agent Token Usage

## Goal

**The project's task tracker records, on every task and subtask, how many tokens AI agents consumed working on it; whoever works on it with agents writes that figure down, from the runtime's own accounting, before handing it back; and no task or subtask is closed while that figure is empty.**

Agents do a growing share of the work, and what they consume is spread across sessions, sub-agents and retries that nobody sees together. Without a figure on each task, nobody can say how much agent work a feature took, whether splitting a task made it lighter or heavier, which kind of work burns tokens for little, or whether a change in how agents are run paid off. Tokens are the measure because they are what agents consume whatever the plan they run on: under a subscription nothing is billed per use, yet the tokens still say how much work went into the task and how much of the plan's limits it took. A figure written down from memory at the end of the week answers none of that: it is taken from the runtime when the work ends, on the task the work was for, and a task that closes without it has lost it for good.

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

The names follow the tracker's language; the meaning does not change. **Empty means not recorded, never zero**: a task worked entirely by people has 0 written in, so that it can be told apart from a task whose usage was forgotten. The total is computed by the tracker, never typed. Each field's description in the tracker says what it holds and that a task cannot be closed without it, so that a person who has never read this standard meets the rule where they fill it in.

### 2. No task or subtask closes without it

**A task or subtask is not moved to a closing state while its agent tokens are empty.** Whoever closes it — the agent that finished the work, a coordinator closing an increment after verifying it, a person tidying the board — first checks the field: if it is empty, they record the usage of the work they did and, for work done by others, find out what it was, or write 0 when no agent took part. Abandoned work is closed under the same rule: the tokens it consumed were spent all the same.

Where the tracker can refuse the transition while the field is empty — a required field on the closing transition, an automation that reopens it — it is configured to. Where it cannot, a view lists the closed tasks with the field empty, and that view is kept empty the same way as any other the project watches.

### 3. The figure comes from the runtime

The tokens are those the agent runtime reports for the work: its usage telemetry summed for the session, its session totals, and the usage it reports for each sub-agent when the sub-agent returns. Sub-agents are counted once: added to the session's figure when the runtime's total leaves them out, not added again when it already counts them. A figure is never estimated, rounded by eye or reconstructed later from files whose format the runtime does not document. When the runtime cannot give a figure for part of the work, the part it can give is recorded and the task says what is missing and why.

### 4. Each task carries its own work

- **Usage is added, not replaced**: a task worked in several sessions accumulates the figure of each. Add this session's to what is already written.
- **Each increment records its own**, on its subtask; the parent records only the work done on the parent itself — refining it, splitting it, coordinating. The total puts them together.
- **A session that worked on several tasks** divides its figure between them by the share of the work each took, and says so in each task. Starting one session per task avoids having to.
- **The agent that does the work records it**, in the same step in which it hands the task back: a builder on its increment before reporting it done, a reviewer and a verifier on the same increment when they report, a coordinator on the parent when the run ends. A sub-agent's tokens are already in its parent session's figure when the runtime counts them there: they are recorded once, by whichever session counts them, never twice.

## Why This Rule Exists

Code Sherpas builds more and more of each product with agents, and decides how to split, review and verify work partly on how much agent work it takes. That figure was nowhere: each session showed its own and forgot it when it ended. A field on each task, filled in by the agent that did the work at the moment it finishes, is the only place where the figure is both accurate and attached to the work it measures — and closing is the last moment anyone looks at the task, so it is where the field is checked.

## Review Questions

- Does every task and subtask in the tracker have both fields, with the total computed rather than typed, and does each field's description state the rule?
- Was any task or subtask closed with its agent tokens empty?
- Where the tracker allows it, does it refuse to close a task with the field empty; and where it does not, is there a watched view of closed tasks without it?
- Were the tokens of this work recorded on the task it was for, before the task was handed back?
- Does the figure come from the runtime's accounting, sub-agents included, rather than an estimate?
- Was it added to what the task already had, rather than replacing it?
- Is an increment's usage on its own subtask, and the parent's only what was done on the parent?
- Is a task worked only by people marked 0, rather than left empty?

## Report the Outcome

When work on a task ends, or a task is closed, state:

- the tokens recorded, and on which task;
- the task's total after recording them;
- any figure that could not be taken from the runtime, and why.
