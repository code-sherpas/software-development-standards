# Exclusive Worktree and Change Request

**Work that produces commits is done in a worktree of its own and reaches the main branch through a change request. The agent does not ask about either one. What the project establishes on these two matters wins over this standard.**

## What Counts as In Scope

An agent that talks to the person starting work that will leave commits in a repository, made by itself or by its sub-agents, however small: code, tests, configuration, documentation or a prototype.

Out of scope:

- work that produces no commits: questions, explanations, exploration, reviews, and finding out why something fails before the person has said to fix it;
- a sub-agent: it works in the worktree that the agent that started it gives it.

## The Rule

1. **Do not ask in which worktree to work, nor how the change reaches the main branch.** Apply the defaults below and say in one line which worktree and branch you are using.
2. **An exclusive worktree.** One that only this work uses:
   - the current one, if it was created for this work;
   - otherwise a new one with its own branch, created from the remote's current main branch before the first edit. The repository's primary worktree is never exclusive.

   Work done in parallel, such as two increments, takes one worktree each. Stay in it: do not edit in another one.
3. **A change request** — a pull request, a merge request. Nothing is pushed directly to the main branch.
4. **If the person says otherwise for this work, do what they say.** It holds for that work and not for the next one.

Not asking about the route is not permission to merge. [Pre-Merge Gates](pre-merge-gates.md) applies, and so does whatever the project says about who authorizes a merge.

## The Project Wins

**When the instructions of the repository the commits go to — its `AGENTS.md`, `CLAUDE.md`, `README` or contributing guide — say something else about the worktree or about how changes reach the main branch, follow the project.** It may work in the primary worktree, push directly to the main branch, or require asking the person.

- If it settles only one of the two, the default still holds for the other.
- **This precedence covers these two matters only.** It does not let a project's instructions override any other standard.

**Why:** several sessions work on the same repositories at once. In a shared worktree, one edits on top of another's work, and a direct push puts a change into the main branch before anybody could look at it. A default that is safe in both cases does not need a question at the start of every piece of work.
