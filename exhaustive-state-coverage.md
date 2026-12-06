# Exhaustive State Coverage

## Goal

**Every state business logic can reach, and every outcome each operation can have, is named, decided and tested before it reaches production. None of them is left to whatever the code happens to do.**

Defects seldom live on the path someone designed. They live in the cell nobody filled in. Someone cancels an order that is already shipped. The payment provider times out after charging. The same command arrives twice. Two people approve the same request at once. A deadline passes while a job is running. A new status is added and an old `switch` silently sends it to `default`. In each case the code does *something*, because code always does. Nobody decided what, so nobody tested it, and the first person to find out is a customer.

This standard makes the state space explicit. It is written down while the work is being settled, built so the compiler refuses a case nobody handled, and tested cell by cell. A gap then shows up as an open question or a compile error, not as a defect in production.

It is the business-logic counterpart of [Unambiguous States](unambiguous-states.md), which enumerates what an interface shows in each state. This standard enumerates what the logic *does* in each one. [No Dead Ends](no-dead-ends.md) makes sure every state can be left. This standard makes sure every way in, and every way out, was decided.

## What Counts as In Scope

- Any change that writes, changes or reviews business logic with more than one possible outcome: an entry point with a business constraint, a lifecycle or state machine, a multi-step workflow, a background job, a scheduled or time-driven rule, a reaction to an event, or a call to another application whose failure changes what happens next.
- Adding, removing or renaming a state, a status value, an outcome or an error that business logic returns.
- Settling, while refining or splitting work, what that logic will do, as [Refining Work](refining-work.md) and [Splitting Work into Increments](splitting-work-into-increments.md) do.
- Fixing a reported error whose cause is a state or outcome the logic did not handle, as [Fixing Reported Errors](fixing-reported-errors.md) does.
- Judging whether an existing product area meets this standard, as [Auditing a Product Area](auditing-a-product-area.md) does.

Out of scope:

- code with a single outcome and no state of its own: a pure mapping, a formatter, a serializer, a query that returns what it finds or an absence;
- moving or renaming code without changing what it does: no state, transition or outcome is decided, so there is nothing to model;
- how an interface shows each state, which is [Unambiguous States](unambiguous-states.md); this standard decides what the logic does, not how it looks;
- the internal steps of a library or framework the project does not own.

## The Rule

### 1. Model the states before writing the logic

For every domain entity or process with a lifecycle, write down:

- **its states**: every value its finite fields can take that changes what may happen next. When two finite fields combine (a status and a flag, two statuses), the states are their combinations. Each combination is either valid or impossible, and each impossible one is made unrepresentable (rule 3);
- **what can happen to it**: every command a person or system can issue, every event it reacts to, and **every time-driven change**: a deadline passing, an expiry, a retention period ending. Time is an event like any other;
- **the transition table**: for every state and every command or event, either the state it moves to, or the named refusal it returns. The table has no empty cells. A command that makes no sense in a state is refused there, explicitly, with the reason, and that refusal is an [`ensure …` business constraint](business-logic-ensure-business-constraints.md);
- **its invariants**: what is true in every state, whatever sequence led there.

A table of states × commands is the usual form, in domain language. When the space is too big for one table, split it by aggregate, never by leaving cells out.

### 2. List every outcome of every operation

For each entry point, job or reaction, write down every outcome the caller can observe, not only the one it was built for:

- **each success**, when there is more than one (created or already existed, done now or scheduled);
- **each business constraint that fails**: authentication, authorization, each precondition and each required state, each with its own named error;
- **absence**: what was referenced does not exist, or the caller may not know it exists;
- **conflict**: someone else changed the same thing first, or a uniqueness rule was broken by a concurrent writer. Only the database constraint can decide that race, as [Failure Reporting](failure-reporting.md) explains, so the outcome comes from the constraint, not from a read beforehand;
- **repetition**: the same command arrives twice, through a retry, a double click or a redelivered message. It either is idempotent or is refused with a named error. Which one is a decision, not an accident;
- **each dependency that fails or does not answer in time**: the database, a queue, another application. For each one, write down what state is left behind when it fails halfway. Inside one transaction nothing is left. Across applications, it is a state of its own (pending, to retry, to compensate) and it goes into the table of rule 1;
- **the boundaries of the input**: empty, one, the maximum, just past the maximum, and values missing where the domain allows it.

### 3. Make invalid states unrepresentable, and let the compiler check exhaustiveness

- States and outcomes are types: a discriminated union, a sealed hierarchy or an enum, idiomatic to the stack. They are never strings or integers compared by hand, and never a set of booleans that allows combinations the domain forbids.
- Data that only exists in one state lives only in that state's variant. A `cancelledAt` that can be set on an active order is an invalid state the type let through.
- Every branch on a state or an outcome is **exhaustive and checked at compile time**: `never` in TypeScript, `when` over a sealed type in Kotlin, `match` with no wildcard in Rust or Python 3.10+, or the stack's equivalent. A `default` or `else` that swallows the variants nobody listed is forbidden on a finite domain type. It is exactly the branch a new state falls into unseen.
- Errors are part of the type. A business-logic entry point returns its outcomes as a typed result, as [Neverthrow Return Types](neverthrow-return-types.md) requires or the stack's equivalent does, so the caller handles each error by name and adding one breaks every caller that did not.

### 4. Nothing is "impossible" by assumption

A case the code treats as unreachable, through a comment, an empty branch, a non-null assertion or a cast, is either made unreachable by the types (rule 3) or handled. When neither is possible, reaching it fails loudly, as an error reported as [Failure Reporting](failure-reporting.md) requires. It never silently continues. "That cannot happen" is a claim, and the code either proves it or reports it.

### 5. The tests come from the model

- **One test for each allowed transition**: from the state, the command, the resulting state and its observable effects.
- **One test for each refusal**: each forbidden transition, or at least each class of them when one rule refuses many cells, asserting the named error and that nothing changed.
- **One test for each outcome of rule 2**: conflict, repetition, each dependency failing (with the real collaborator where [Automated Testing](automated-testing.md) asks for it), and the input's boundaries.
- **Write the table as a table**: table-driven or parameterized tests whose rows are the cells of the model, so a missing row is visible next to the ones that exist.
- **When sequences matter**, because the state space is large or the invariants span several steps, add a property-based test that applies random sequences of commands and events and checks the invariants of rule 1 after each one.

### 6. The model travels through every phase

- **Refining**: the task records the transition table and the outcomes in domain language. An empty cell is an open question, asked like any other, never left for the builder to decide.
- **Splitting**: every row of the table and every outcome is assigned to an increment. The plan says which increment refuses what until a later one allows it, so no cell is unassigned in between.
- **Building**: the types of rule 3 and the tests of rule 5 are the living copy of the model. When the code proves the task's table wrong or incomplete, the builder stops and asks, as [Shipping Increments](shipping-increments.md) requires for anything the task leaves open.
- **Reviewing**: the reviewer compares the table, the types and the tests cell by cell, and reports every cell with no code or no test.
- **Fixing an error**: a defect caused by an unhandled state or outcome is a missing cell. The fix adds that cell, its handling and its test, and checks the neighbouring cells (the same state with the other commands, the same command in the other states), because a gap rarely comes alone.
- **Auditing**: the inventory includes each entity's table and each entry point's outcomes, and every cell with no decision, no code or no test is a finding.

### 7. A new state or outcome is a change for everyone who branches on it

Adding a state, an outcome or an error is not done until every consumer has decided what to do with it:

- the compiler finds every branch in the codebase (rule 3), and each one gets a decision;
- every interface that shows the entity decides how the new state looks and how it is left, as [Unambiguous States](unambiguous-states.md) and [No Dead Ends](no-dead-ends.md) require;
- stored data that the new state changes follows [Expand-Contract Schema Changes](expand-contract-schema-changes.md);
- another application that receives it, through an API, a message or an export, either knows it already or is told through its contract before it ever sees the new value.

## Detection

Signs that the state space was not covered:

- a `switch`, `when` or `match` on a status or an error with a `default` or `else` branch;
- a status stored as a free string, or two booleans whose combination the domain forbids (`isActive` and `isDeleted` both true);
- a field that only makes sense in one state but can be set in any;
- an entry point whose tests cover only success, or only success and "not found";
- a `!`, `as`, `!!` or empty `catch` on a path described as "cannot happen";
- a retry, a webhook or a message consumer with no decision about receiving the same input twice;
- a call to another application inside a business operation with no decision about what is left when it fails after the local write;
- a task, an increment or a pull request that describes the transitions it adds but not what happens to the other commands in those states.

## Why This Rule Exists

A state nobody named is not absent. The code still handles it, through the branch it happens to fall into, and that behaviour ships untested. These defects are the hardest to find later: they appear only for a particular sequence, a particular timing or a particular failure, they rarely reproduce on demand, and they often corrupt data before anyone notices. Asking "what happens in every state with every command?" costs a table while the work is being settled. Not asking costs an incident.

An agent asked to make a transition work makes that transition work. It writes what was described and stops there, unless the description makes the rest of the space visible. The table makes it visible, the types stop the code from compiling until the space is covered, and the tests keep it covered after the next change.

## Review Questions

- Is there a transition table for every entity or process with a lifecycle this change touches, with no empty cell?
- Are time-driven changes (deadlines, expiries) in the table as events?
- Does every operation list its outcomes: each constraint failing, absence, conflict, repetition, each dependency failing and what it leaves behind, and the input's boundaries?
- Are states and outcomes types, with impossible combinations unrepresentable and data that belongs to one state only in that state's variant?
- Is every branch on a state or outcome exhaustive and checked by the compiler, with no `default` swallowing variants?
- Is every forbidden transition refused explicitly, with a named error, rather than ignored?
- Is every "cannot happen" proved by the types or reported when it happens?
- Is there a test for every allowed transition, every refusal and every outcome, written as a table where it is one?
- For a new state or outcome, has every consumer (code, interface, stored data, other applications) decided what to do with it?

## Report the Outcome

When finishing the work, state:

- the transition table and the outcomes the change covers, or where they are recorded;
- which cells were decided in this change and which were already there;
- the types that make invalid states unrepresentable, and any branch that still has a `default`, with why;
- which tests cover which cells, and any cell left without a test, with why;
- for a new state or outcome, every consumer that had to decide, and what each one decided.
