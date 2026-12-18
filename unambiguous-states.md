# Unambiguous States

## Goal

**In every state a person can reach, they can tell where they are, what is true right now, what just happened, and what they can do next — without knowing how the product is built.**

A state is ambiguous when two different situations look the same, or when what the person sees admits more than one reading: an empty list that may mean "nothing exists", "nothing matches your filter" or "you may not see it"; a report that may be generating, failed, or never requested; a button that may have worked. The person then guesses, and acts on the guess: they retry what already happened, wait for what will never come, or create what already exists.

## What Counts as In Scope

- Any change that produces or changes an interface a person operates, in what it shows in any of its states.
- Any change to a lifecycle, a state machine, a background process or a time-dependent rule whose state a person sees.
- Settling, while refining or splitting work, what an interface will do — the decisions that later phases build — as [Refining Work](refining-work.md) and [Splitting Work into Increments](splitting-work-into-increments.md) do.
- Judging whether an existing product area meets this standard, as [Auditing a Product Area](auditing-a-product-area.md) does.

Out of scope: states no person ever sees, such as the internal steps of a job that reports only its outcome.

## The Rule

### 1. Enumerate the states before designing them

The states of an interface are the combinations that change what it should show:

- **the item's lifecycle** — draft, published, in progress, finished, failed, expired, archived;
- **the data** — none, one, many, very many, very long values, values missing;
- **the request** — loading, failed, partly loaded, stale;
- **who is looking** — each role, the owner and the rest, someone who may see but not change;
- **time** — before, during and after each date or deadline the logic uses;
- **the device** — each viewport and input mode the product supports.

Every combination a person can reach is either designed, or deliberately shown the same as another one, with the reason. A combination nobody thought of is the most common ambiguous state.

The lifecycle states come from the logic's own model: [Exhaustive State Coverage](exhaustive-state-coverage.md) decides what the logic does in each state, and this standard decides what the interface shows in each one.

### 2. Different states look different

- Two situations that mean different things to the person never look the same. In particular: **nothing exists** versus **nothing matches**; **not started** versus **in progress** versus **failed** versus **finished**; **draft** versus **published**; **you may not do this** versus **this cannot be done now**.
- **When security requires two states to look the same** — a resource the person may not know exists, shown like one that does not exist — the message covers both readings, so it is truthful in each.
- **Information never looks like an action.** A status, a label or a count the person cannot press does not carry what tells them something can be pressed; otherwise they press it and nothing happens, or they stop trusting the control beside it.
  - **It does not wear the marks the product's controls wear.** Whatever the product's design system uses to say "this can be pressed" — a border, a fill, a shape, a shadow, an underline — stays off what cannot be pressed. Which marks those are is the design system's, not this rule's.
  - **It does not behave like a control.** It does not change when pointed at or pressed, does not change the pointer, and does not take the focus.
  - **Beside the action that changes it, it differs by at least two visual channels that are neither colour nor size** — shape, fill, weight, an icon, or its words: a state names what is ("Synced"), an action says what to do ("Sync"). It is compared with the control beside it, not with controls in general: next to a control with no border of its own, having no border tells nothing apart. Size does not count, because in a long list the eye stops seeing it.
  - **When the clash comes from the design system** — two of its components that look alike used as it intends — it is taken to the design system as a problem, as [Design System Adoption](design-system-adoption.md) requires, instead of being restyled in the product.

### 3. The system's status is visible

- Work in progress says that it is in progress, what it is doing, and what will happen when it finishes; work that runs in the background has a visible state the person can come back to.
- Information that may be out of date says how old it is, or that it is being refreshed.
- An outcome that took effect is shown where the person is looking, and stays visible as long as they need it to understand the result.

### 4. Empty is explained

An empty area says what would be there, why it is empty now, and how it gets filled — the action that fills it, or who can.

**When the shape of what will be created is not obvious, a small example shows it before a sentence does.** An empty structure whose levels, parts or relations the person has to learn — a hierarchy, a form with nested sections, a pipeline — shows one small example of it filled in: invented, marked as an example, set apart from the data in how it looks, and impossible to select, edit or count as data. It disappears as soon as the first real item exists. A sentence that describes the levels one by one makes the person build in their head what one example would have shown.

### 5. The person knows where they are

- The page's title matches the navigation entry that leads to it.
- The context that changes what the page means — the organization, the account, the item, the step of a flow — is visible on the page.
- Two items that look the same to the person can be told apart on every screen where both appear.

### 6. Partial outcomes are told apart

An operation that did part of what was asked says which part succeeded and which did not, and what happens to the rest. "Done" for half the work, or "failed" for work that was half kept, are both false.

### 7. Times are read one way

Dates and times are shown in the zone that matters to the person, saying which zone where it could be read in another, and a relative time ("in 2 hours") can be resolved to an absolute one.

### 8. Words keep one meaning

A word that names a state means the same in every screen. A term that names one thing here and another thing there makes the state behind it ambiguous, however clear each screen is alone — see [Business Logic and Interface Coherence](business-logic-interface-coherence.md).

**What will happen and what already happened do not share a label.** A preview of an operation not yet saved speaks of the future — "Changes", "Will be deleted", "Moves to" — and the mark left on what was already saved speaks of the past — "Changed", "Deleted", "Moved". A label that reads the same before and after saving leaves the person unable to tell whether the operation is still pending or already done, which is the question rule 3 asks the screen to answer.

### 9. The facts can be scanned

What is true right now is found at a glance, not read out of paragraphs.

- **A short value, and the explanation apart.** Each fact shown has a short value — a word, a number, a name, a date, a state — and that value is what the eye scans. What explains it goes apart and subordinate to it: a secondary note under the value, or behind a disclosure the person opens. A fact given only as a sentence, with its value somewhere inside, is a finding.
- **Grouped by the question they answer.** Facts that answer the same question — what it is, where it is used, who sees it — sit together, apart from the facts that answer another one. A block of facts all with the same weight makes the person read every one to find the one they need.
- **A group gets a title only when the title adds something.** When each fact already carries its own label and the groups are few, a visual separation — space, a rule — is enough to tell the groups apart. A title that only restates what the labels under it already say is saying it twice; a title belongs where the labels alone do not say what the group answers, or where there are enough groups that the person scans by their titles.
- **Every list says what it is.** A list has a heading that names what it holds — "Effects", "What is in use", "What you can do" — so the person knows what the items are before reading any of them.
- **A warning looks like a warning.** A notice that warns of something is told apart from one that only informs by more than its colour — an icon and a tone of its own — as [Accessibility](accessibility.md) asks of every distinction.
- **Said once.** What a badge, a state or a notice on the same screen already says is not said again in prose.
- **Quantities are figures the eye finds without reading.** A quantity the person compares or looks for is shown as a number set apart, with its unit beside it, one per element — never inside a sentence, nor strung with others on one line between separators such as "1 template · 7 assessments · 6 ratings". **This holds wherever a quantity helps the person decide or understand what happened**, not only on panels: a confirmation, a notice, a notification, an empty area, the help of a field. A quantity nobody weighs or compares — "3 days ago", "step 2 of 4" — stays in its sentence.
- **A confirmation shows its consequences as figures.** The quantity is usually the fact the decision rests on — how many items will be deleted, how many people will be written to — and a person used to confirming does not read the sentence it is buried in. So a confirmation has: the question, as its title; the figures, each with what it counts, grouped under a name that says what they are ("What will be deleted from your calendar"); then, in a sentence, what does *not* change; and an action that names the consequence ("Turn off and delete the events"), as [Business Logic and Interface Coherence](business-logic-interface-coherence.md) rule 6 asks. **Zero is said in words**, not shown as a "0": "No event is deleted". A notification, short and gone on its own, has room for no more structure: there the figure leads the message ("5 events deleted").
- **Enumerations are counted, as a list.** Related items are shown as a count by kind that leads to the full items, not as a sentence that names them one after another. The counts are a list, one element per kind, not a sentence. What is being counted — directly, or inherited from what hangs below the item — is said once, in a sentence before the list, not repeated in each count.
- **Explanations shrink, they do not disappear.** Why an action is refused and how to leave a state, as [No Dead Ends](no-dead-ends.md) and [Business Logic and Interface Coherence](business-logic-interface-coherence.md) require, stay on the screen as the note under the value. Making the screen scannable never removes them.
- **A refusal has three parts.** What cannot be done; why, in one sentence; and the way out, as a control in view or named in one sentence — the content [No Dead Ends](no-dead-ends.md) rule 3 asks for, in this shape. The facts that justify the refusal are not repeated in prose when the screen already shows them: the refusal points to where they are. When the screen does not show them, they follow the rule for quantities — figures or a list, not inside the sentence.

### 10. A search result says why it is there

A result the person cannot connect to what they typed looks like a wrong result, and they stop trusting the search.

- **Matches start at a word.** What was typed matches the beginning of a word, not any run of letters inside one, and ignores case and accents — "al" finds "Alicia" and "Álgebra", not "habitual".
- **The match is shown in the result.** Each result highlights where it matched. When the match is in a text the result does not normally show — a description, a code, a parent's name — the result shows that text, or the part of it around the match, with the match highlighted.
- **No result without a visible reason.** A result whose match cannot be seen on it is a finding, whether the cause is the matching or the presentation.

## Detection

1. Build the table of rule 1 for the area: lifecycle × data × request × role × time × device, keeping only the combinations that change what should be shown.
2. Reach every combination — in the product, or by provoking it locally when it needs data that cannot be created where real people work — and capture what is shown.
3. Put side by side the captures of states that mean different things. Two that look the same are a finding.
4. For each capture, answer as the person would: where am I, what is true, what just happened, what can I do. A question without one answer is a finding.
5. For each capture that shows facts about an item, read only the group headings and the first words of each line. What is true should still be there; a value that can only be found by reading a sentence, a group that mixes questions, and a fact said twice — a group title that repeats its labels included — are findings.
6. For each operation with a preview, capture the preview and the screen after saving side by side. A label that reads the same in both is a finding.
7. For each search, type the first letters of a word that appears only inside another word, and the first letters of a word that appears only in a text the results do not show. A result that matches inside a word, or that does not show where it matched, is a finding.
8. For each capture where a status and the action that changes it sit together, look at it in greyscale and slightly blurred, and show it for five seconds to someone who does not know the screen, asking what can be pressed. A status they point at, an action they do not, or two that differ only by colour or size, are findings.
9. Go through every confirmation, notice and notification of the area. A quantity the decision rests on, or that says what happened, written inside a sentence is a finding.

## Why This Rule Exists

**Measured in this organization**, for rule 9. On 2026-11-17, in a prototype of a skills taxonomy, the detail panel of an item gave each fact as a sentence of 15 to 30 words, all with the same weight, one after another. Each sentence was correct and none was ambiguous on its own, yet the person reviewing it pointed out that the effort needed to process the panel was high: to learn one fact they had to read them all. It was fixed by grouping the facts by the question they answer and giving each one a short value with its explanation as a note. The same review then found that a note like "1 assessment template · 7 assessments · 6 ratings" read as a list of items to be worked through rather than as three numbers; it became a row of tiles, one per kind, with the number large and what it counts beneath it, in a semantic list, after a sentence saying what is counted. Last, the refusal to delete the item repeated those same counts as a sentence ("…is used in 1 assessment template, 7 assessments and 6 ratings, and deleting it would change what was already assessed"); it became the reason in a few words, a pointer to the counts already on the panel, and the way out.

**Measured in this organization**, for rules 4, 8, 9 and 10. On 2026-11-19, a further review of the same prototype found four more. The panel, already grouped, put the titles "What it is" and "Where it is used" above facts labelled "Description", "Below it" and "Uses": the titles said again what the labels said, and a space between the groups was enough. The tree that previewed a move marked the affected items "Changes", and still marked them "Changes" after saving, so nothing told the person whether the move had happened. Searching "Al" returned an item because its description contained "habitu-al-es", with nothing on the result showing why it was there. And the empty taxonomy explained its levels in a sentence, where one invented branch, from pillar down to behaviour, marked as an example and impossible to select, showed them at a glance.

**Measured in this organization**, for rules 2 and 9. On 2026-12-16 and 17, the review of a prototype that syncs each organization with Google Calendar and Outlook found two more. In every row, the status "Not synced" sat right above the button "Sync", and the two used components of the product's design system exactly as it intends: a badge and a button that shared the same pill, the same border meant for controls, the same text colour and the same light fill. Captured with the published styles, only their size told them apart, so the status read as something to press and the button as a label. The design system agreed it was its own problem and changed every badge: a small corner instead of the pill, and no border meant for controls. And the confirmations to turn the sync off said "5 future events will be deleted from your Google Calendar" and "Microsoft will send a cancellation to the 4 that have instructors or guests" as sentences: the figures the decision rests on were the words least likely to be read. They became figures, each with what it counts, after which the sentence said only what does not change.

Rule 2's last point rests on the difference between an affordance and a signifier (Norman): what tells a person that something can be pressed is what it shows, and showing it on something that cannot be pressed is a false signifier, which costs the person a press and the real control its credibility.

Rule 9 rests on four well-established principles:

- **Extraneous cognitive load** (Sweller): every word read to find a value is effort spent on the presentation, not on the person's task, and it competes with the task for the same limited working memory.
- **Scannability** (Krug, and the F-shaped reading pattern described by Nielsen Norman Group): people scan a screen before they read it, and read down the left edge and the first words of each line. A value that is not among those words is not seen.
- **Grouping by proximity** (Gestalt): what sits together is read as belonging together, so facts placed by the question they answer are found by that question.
- **Progressive disclosure**: the detail is there when the person asks for it, and does not stand between them and the facts when they do not.

## Review Questions

- Was every reachable combination of lifecycle, data, request, role, time and device designed or deliberately merged?
- Do "nothing exists", "nothing matches", "may not see" and "failed" each look different?
- Does anything that cannot be pressed wear the marks the design system gives its controls, or react like one? Does each status differ from the action beside it by two channels that are neither colour nor size?
- Does work in progress, and work in the background, show its state?
- Does every empty area say why it is empty and how it gets filled — and, where the shape of what will be created is not obvious, show a small example marked as one, apart from the data?
- Does every page say where the person is, and can same-looking items be told apart?
- Does a partial outcome say what succeeded and what did not?
- Can every time be read only one way?
- Does every state word mean the same everywhere?
- Does any label read the same in the preview of an operation and after it was saved?
- Does every fact shown have a short value with its explanation apart, grouped by the question it answers, said once, with enumerations counted — and are the reasons for a refusal and the ways out still there?
- Is there any quantity or enumeration inside a sentence that the person has to read in full to find it — in confirmations, notices and notifications too?
- Does every confirmation show its consequences as figures, say in words what does not change, and name the consequence in its action?
- Does any refusal repeat in prose facts the screen already shows, or put them inside a sentence?
- Does every list have a heading that says what it is, and is every warning told apart from information by more than colour?
- Does any group title only repeat what the labels under it already say?
- Does every search match at the start of a word, ignoring case and accents, and does every result show where it matched — also when the match is in a text the result does not normally show?

## Report the Outcome

When finishing work in scope, state:

- the states the change added or changed, and how each is presented;
- any states deliberately shown the same, and why;
- any ambiguous state that remains, with the reason and who accepted it.
