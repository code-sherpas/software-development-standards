# Shipping Increments

## Goal

**Ship a split task one increment at a time: each increment is built, reviewed, merged, deployed and verified in production before anything that depends on it starts, with the person deciding every merge and every question that is theirs, and with no agent carrying more context than its own increment needs.**

This is the phase after [Splitting Work into Increments](splitting-work-into-increments.md). It starts in a new session, from the task, and it can be run as many times as the task has increments left.

## What Counts as In Scope

Shipping the increments of a task already split — see [Splitting Work into Increments](splitting-work-into-increments.md): building, reviewing, merging, deploying and verifying each one in production.

Out of scope:

- a task not yet split into increments: split it first.

## Arguments

The phase takes the task and, optionally:

| Argument | Meaning | Default | Allowed |
| :- | :- | :- | :- |
| at most | How many increments this run ships at most. Each one gets its own builder; increments that become unblocked during the run count too. | 1 | any whole number from 1 up |
| in parallel | How many increments are being built at the same time, at most. | 1 | any whole number from 1 up |

Anything else — zero, a negative or a fraction — is refused, saying what is allowed. There is no "unlimited": the person names a number. How many in parallel the machine and the person can sustain is theirs to decide.

## The Rule

### 1. Roles

- **The coordinator** is the agent of the session, the only one that talks to the person. It assigns increments, carries questions and merge requests to the person, puts approved changes in the merge queue and keeps the task's state. It never builds.
- **The builder** builds one increment, from the task and that increment. A new one for each increment.
- **The reviewer** reviews one increment before its change request is opened. Never the builder of that increment, and it never edits what it reviews.
- **The verifier** uses one shipped increment in production, after its deploy is confirmed. A new one each time, and it changes nothing.

Every one of them reads the standards index first, reads in full every standard whose entry applies to any part of its work — the ones that apply to almost every change included — and says in its report which ones it used and why.

A runtime without sub-agents runs the roles one after another in the same order, each starting from the task.

### 2. Start from the state, and report what nobody owns

Read the task's plan and state. An increment in progress that this run did not start — a run that was cut, a session that died — is reported to the person with its change request and its last activity. The person decides whether it is resumed or returned to pending. It is never claimed without them.

### 3. Pick from the frontier

An increment is unblocked when every increment blocking it is shipped: in production and verified.

The coordinator picks unblocked increments in the plan's order, up to **in parallel** at a time and **at most** in total, marks each one in progress and starts a builder for it. Only the coordinator assigns increments, so two builders in one run never take the same one.

### 4. Questions go through the coordinator

A sub-agent that needs an answer or a decision stops with the question, the options and the one it recommends. The coordinator answers what is technical and within what the task says; anything else goes to the person. Then it resumes the same sub-agent with the answer, so nothing it already did is lost. The other builders carry on meanwhile.

### 5. When the increment turns out larger

- **Larger in what it touches** — a migration, another layer, a new entry point: the builder reads the standards that part touches, and reports them.
- **Larger in what it does**: the builder stops and asks, through the coordinator.
- **The task is wrong** — something it assumes is false: the builder corrects the task and marks the correction for the person to review. If the correction changes what the work does, or for whom, it asks first.
- **Something the task and the increment do not settle**, and a user or a consumer would notice: the builder asks, through the coordinator. It is a question for the person, not a decision the builder records. A technical choice within what they settle is the builder's, and the code and the change request show it.

### 6. Build

The builder:

- before exercising it, lists the cases to exercise, taken from the task: each acceptance criterion, and each row of the task's tables the change touches, every way of reaching it included. Those tables are the ones [Exhaustive State Coverage](exhaustive-state-coverage.md) asks for while the work is settled: this list runs them in the application and does not replace them, and a case that turns out to be missing from them is corrected in the task, as rule 5 says. Automated tests covering a case do not take it off the list;
- builds the increment and its tests;
- updates, in the same change, the product documentation the increment makes untrue: the documentation describes what the product does, and this is when that changes;
- passes every gate of [Pre-Merge Gates](pre-merge-gates.md) that applies;
- has a reviewer review it, fixes what the review finds, and opens the change request.

Its report goes through that list case by case: what was done and what was seen, or **«not exercised»** and why. "It was rehearsed" says neither. What is not exercised blocks the merge, as [Pre-Merge Gates](pre-merge-gates.md) says in Gate 3, so the builder exercises whatever it can before reporting.

Then it stops. It does not wait for the merge queue or the deploy: waiting with its context loaded costs as much as working.

### 7. Review

The reviewer reads the task, the increment and the change, and checks the change against the standards that apply to it, the increment's acceptance and the prototype, if there is one. It returns a short list of findings, each with where it is and why it matters, or says there are none.

When the change carries a migration, leaves data behind, or adds or changes an entry point, the reviewer also checks that the builder's report shows how gates 4 to 6 of [Pre-Merge Gates](pre-merge-gates.md) were met: a reviewer reads the code that is there, and those gates are about what is not.

The reviewer compares the builder's list of cases with the task. A case that is missing, or that has no result, is a finding.

If a standard applied that the builder did not read, the finding says so: that increment becomes a case of the standards index test (`evals/index` in the standards repository), so the index is fixed where it failed.

### 8. Merge

Before asking, the coordinator reads the builder's cases. One that is not exercised and can be goes back to the builder. One that cannot be is asked about on its own, with what is missing to exercise it: permission to merge does not accept it, and neither does a waiver to merge without asking.

The coordinator asks the person for permission to merge, gathering the increments that are ready into one question. Only with that permission does it put them in the merge queue — unless the person said, when starting the run, that it may merge without asking.

### 9. Verify in production

Once the deploy that carries an increment is confirmed, the coordinator starts a verifier for it. The verifier uses the increment in production the way its consumers will, as [Post-Deploy Verification](post-deploy-verification.md) says, and reports what it saw. If it fails, the coordinator tells the person with the evidence, and the person decides whether it is reverted.

An increment is **shipped** only once it has been verified in production.

### 10. Keep the state, keep the reports short

The coordinator keeps each increment's status and its line in the task's state up to date: pending, in progress, in review, waiting for merge, shipped. Sub-agents report in a few lines and leave the details in the tracker — every line they return stays in the coordinator's context for the rest of the run.

No sub-agent waits for anything that takes more than a few minutes: CI, the merge queue, a deploy, another session's work, a `sleep`. A sub-agent's prompt cache lasts five minutes, so after a longer idle wait its next call writes its whole context again. It reports what it is waiting for and stops; the coordinator, whose cache lasts longer, starts or resumes it once the result is there. Running its own tests is work, not waiting.

### 11. Hand off

The run ends when it has shipped **at most** increments, when nothing is unblocked, or when something needs the person before it can go on. When every increment is shipped, say that the task is done. Otherwise the next run starts in a new session, from the task.

**When the agent runtime lets the agent start sessions, offer to start that one, and to end this one once it has.** The new session gets the task's link and the same arguments as its only context and runs this phase's skill, by the name the runtime lists it under — in Claude Code with the `base` plugin, `/base:ship-increments <task link>`. Start it only if the person accepts, never on your own. Once it has started, detach it from this one where the runtime ties them, so it is not ended with it — see [Leave Nothing Running](leave-nothing-running.md), rule 6 — then end this session if the runtime allows it — whatever ending one means there: archiving it, closing it, finishing it, deleting it.

**When the runtime does not let the agent start sessions, or the person declines, end with the exact instruction to carry on, ready to copy**: clear the context — in Claude Code, `/clear` — then run the phase again with the task's link and the same arguments. The person does what the agent cannot.

If the person asks to carry on in this same session instead, say once what it costs — every call of what follows carries this session's context again — and carry on only if they confirm.

## Why This Rule Exists

**Measured in this organization, 2026-11-01:** in the repository where most work happens, half of all usage came from sub-agents, and 69 of 80 sub-agents had read every standard in full, some 233,000 tokens each, before starting. In another repository, builders started fresh for one increment each reached a median of 88,000 tokens of context in about nine calls; the session that coordinated them, never cleared, reached 573,000.

**Measured in the same repository, 2026-10-19 to 2026-11-01:** whole-context rewrites after a pause of 5 to 60 minutes were 8 % of all usage, and 152 of those 165 rewrites were sub-agents waiting — on a `sleep`, on `gh`, on a long build — with the five-minute cache sub-agents get. Giving sub-agents a one-hour cache would cost about as much as it saves: it makes every cache write of theirs dearer.

**Measured in this organization, 2026-12-23:** a builder reported that a person's first login had not been rehearsed. The coordinator passed it on as a limitation, merged and deployed. Whether two other cases had been looked at, the report did not say. The person asked whether the three could be tried locally: they could, and it took minutes. The task's own table listed that login; the list of what to rehearse did not.

## Review Questions

- Was every increment started only once every blocker was verified in production?
- Did every builder, reviewer and verifier read the index and say which standards it used?
- Did any sub-agent wait for CI, the queue, a deploy or a `sleep` instead of reporting and stopping?
- Did a review find a standard that applied and the builder did not read, and did that increment become a case of the standards index test?
- Did any question that was the person's get answered without them?
- Did the cases to exercise come from the task's acceptance and tables, and does the report say what was seen in each one?
- Did anything merge with a case not exercised that could have been, or without the person accepting the one that could not?
- Was the reviewer a different agent from the builder, and did it leave the change untouched?
- For a change with a migration, data left behind or a new or changed entry point, did the review check how gates 4 to 6 were met?
- Does every shipped increment have its product documentation updated in its own change?
- Did anything merge without the person's permission, when they had not waived it?
- Is every increment marked shipped verified in production?
- Was every increment found in progress, and not owned by this run, reported instead of claimed?
- Was the next run's session started only after the person accepted, from the task alone — or, where the runtime cannot start one, was the exact instruction to carry on given instead?

## Report the Outcome

When the run ends, state:

- each increment it touched, with its status and its change request;
- the corrections made to the task, for the person to review;
- anything that needs the person: a question, a failed verification, an increment nobody owns;
- the next step: that the task is done, or the offer to start a session that runs the phase again from the task — or, when the runtime cannot start one, the exact instruction to clear the context and run the phase again.
