# Checking Access Before Asking a Person

## Goal

**Before an agent says that a step needs a person, it checks what access it really has, and tells apart what it cannot do from what it can do with permission. In the second case it asks the person for the permission, not to do the step.**

"A person has to do this" is a claim about the agent's own access, and it is easy to write without checking. Once written in a task it is read as a fact: the next agent repeats it, and the person ends up doing by hand something an agent could have done with one word from them.

## What Counts as In Scope

Any claim that a step is for a person because an agent cannot do it, wherever it is written — a task, an increment, a plan, a checklist, documentation, a change request, a question, a report — and whichever side of it the agent is on:

- writing it, or deciding who does each step of a piece of work;
- receiving it, in a task or a message the agent works from.

The steps are usually outside the repository: production, a hosting platform, a third party's console, a credential, another repository.

Out of scope:

- decisions that are the person's — what the product does, whether to merge, whether to waive a gate. They go to the person whatever the agent can do;
- work where nobody has said, and the agent is not about to say, that a step needs a person.

## The Rule

### 1. Check before saying it

Find out what access there is, in this order:

1. **what the project documents**: its agent instructions and its operations documentation;
2. **what the environment has**: the tools, the command-line clients, the credentials it was given — by name, never printing their value;
3. **a harmless read** with that access, to see that it works: listing, a status, a version. Never the step itself.

An access that fails once is not an access that does not exist: read the error before concluding, and look for the documented way in.

**Checking is looking at what the agent was given, not finding a way around what it was not.** A credential meant for somebody else, or an action the person or a permission rule denied, is not access.

### 2. Say which of the two it is

- **The agent cannot do it** — the access does not exist, or a rule forbids the agent the action. Say what is missing and what was tried. The person does it, or grants the access.
- **The agent can do it, with permission.** Say so, and ask for the permission for that specific action: what will be run, on what, what it changes and whether it can be undone. Do not ask the person to do it.

**Having the access is not having the permission.** Reading may be free where the project says so; anything that writes in production, or cannot be undone, waits for the person's yes, and a yes for one action does not cover the next.

### 3. Check it again when you receive it

An agent that finds the claim in a task or a message checks it as in rule 1 before repeating it or acting on it: whoever wrote it may not have checked, or the access may have changed since. If it was wrong, correct it where it is written, and say so.

### 4. Leave the access written down

When the check finds an access the project does not document, propose documenting it where agents read before working — how to use it, and which actions need permission — so the next one does not start from the same false claim. Never the credential itself.

## Why This Rule Exists

**Measured in this organization, 2026-12-23.** A task said that removing a subscription and restarting a service needed a person with the hosting platform's console. The agent shipping it repeated that without checking, until the person asked why it could not do it itself. It could: it had shell access to both services and a key to the platform's API, and that same day it read the state of the subscription on both. What it lacked was permission.

## Review Questions

- For every step said to need a person, was the agent's access checked: the documentation, the environment, and a harmless read?
- Does it say whether the agent cannot do it, and what is missing, or can do it with permission?
- When only permission was missing, was permission asked for, for that specific action, instead of asking the person to do the step?
- Was a claim received in a task checked before it was repeated, and corrected if it was wrong?
- Did the check stay within what the agent was given, with no secret printed and nothing written?
- Was an access the project did not document proposed for its documentation?

## Report the Outcome

When a step needed, or was said to need, a person, state:

- the step, the access checked, and what the harmless read answered;
- whether the agent cannot do it, and what is missing, or can do it with permission — and the permission asked for or given, in which words;
- any claim that was wrong, and where it was corrected.
