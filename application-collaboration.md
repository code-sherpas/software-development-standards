# Application Collaboration

## Goal

**When two applications of the organization need each other, the one that needs data keeps its own copy, fed by events the owner publishes, and asks the owner only for what a copy cannot answer; the one that has its own work to do when something happens in another reacts to the owner's event, without needing a copy of the owner's data. Events are recorded in the same transaction as the change they describe, delivered by one common library, versioned like a stored schema, and consumed so that a repeat, a delay or an outage never leaves a copy wrong nor does a reaction's work twice. Each application takes part with one identity.**

An application here is what [Application Type Names](application-type-names.md) calls one: something that runs inside its own runtime boundary. The code that makes two of them talk is [integration logic](integration-logic.md), and every rule of that standard holds. This standard decides what [Integration Logic](integration-logic.md) leaves open: **which kind of exchange** two applications of the organization use for a need, **how an event is published, versioned and consumed**, and **with which identity each application takes part**, so that every pair of applications answers those questions the same way.

The default matters because the obvious one is wrong. Asking the owner every time looks simpler, and it couples every screen of the asker to the owner's availability and latency: the asker is only as up as the owner, and only as fast as the sum of its calls.

## What Counts as In Scope

- Designing, writing, changing or reviewing an exchange between two applications of the organization: adding a call from one to another, a query, a command or an event, or changing one.
- Publishing an event, recording it, changing its shape or its version, or retiring it.
- Subscribing to another application's events and handling them: to keep a copy of its data — a projection — or read from one, to react to them by doing something in the subscriber's own domain, or both.
- Adding an application that publishes or subscribes, and retiring one.
- Settling any of the above while refining or splitting work, and judging an existing area that has any of them, as [Auditing a Product Area](auditing-a-product-area.md) does.

Out of scope:

- an exchange whose contract another organization dictates — a payment provider, a hosted identity provider, a platform's webhook: [Integration Logic](integration-logic.md) and [Serialization Boundaries](serialization-boundaries.md) govern it, and its shape is theirs;
- the parts of one application talking to each other: its browser code and its server, or a co-located part of it as [Application Type Names](application-type-names.md) rule 7 defines one;
- events between modules or bounded contexts inside one process, which share a transaction and need none of this;
- an application's own database, which is integration logic but not collaboration: nobody else reads it;
- applications of one product that share one database and one model by design, such as a web service and the worker that runs its scheduled jobs: together they are the one owner of that data, and they meet through it.

## The Rule

### 1. Project by default; ask the owner only when a copy cannot answer

Every piece of data has one owner: the application whose business logic decides it. Another application that needs it has three ways to get it:

- an **event**: the owner says what happened, and the other keeps its own copy;
- a **query**: it asks the owner, now;
- a **command**: it asks the owner to change something the owner decides.

**Keep a copy by default.** A projection kept from the owner's events answers without the owner being up, without a call per item, and with the reader's own filters and joins. Ask the owner instead only when one of these holds, and say which:

- **the answer depends on the owner's rules** — whether an action is allowed, a price that is computed, an availability that is decided at the moment of asking — so a copy of the data would mean copying the rules;
- **a copy is disproportionate to the use** — a large volume read rarely, or personal data the reader would otherwise store for one occasional need;
- **the reader needs the owner's truth at that instant**, and a copy that is a few seconds behind would decide wrongly.

**A query is synchronous and paginated by default**, and asynchronous — requested, then collected — when its answer does not fit in one request. It handles both ways a remote call fails, as [Serialization Boundaries](serialization-boundaries.md) requires.

**A command is an order from one application to another to do something that is the second's responsibility, when the first needs to know how it ended.** What makes it a command is that interaction, not its transport. A change to data another application owns is always one: never a write to the owner's storage, and never an edit of the local copy — the copy changes when the owner's event says it did.

**A command is a direct call from the sender to an entry point the receiver exposes**, never an event, and it does not go through the event library. The receiver chooses its form by how long fulfilling it takes:

- **synchronous**: the call answers with the result, or with the refusal and its reason;
- **asynchronous**: the call answers that the command was accepted, with an identifier, and the sender learns the result only by asking for it: the receiver exposes the command's status, which the sender reads with that identifier. The receiver never pushes the result to the sender — no callback, no webhook, no other way.

**The result of a command always comes from the receiver through the command's own channel, never through events.** The receiver may also publish an event about what changed in its domain while carrying the command out, because it decides to: that event is a fact of its own, complementary to the result and independent of it. It is not the command's result, and the sender does not depend on it to learn how its order ended.

Synchronous or asynchronous, the sender handles both ways a remote call fails, as [Serialization Boundaries](serialization-boundaries.md) requires, and lists every outcome — done, refused for each reason, nobody answers — as [Exhaustive State Coverage](exhaustive-state-coverage.md) requires. Nobody answering leaves the outcome unknown, because the receiver may have done it: it is a state of its own, pending and retried, not a refusal. So the command carries a key the receiver uses to recognise a repeat, and repeating it is either idempotent or refused by name.

**A command is never sent inside an open transaction, and a command and a change to the sender's own data never share one**; what changes is their order:

- **what the sender writes depends on the command's result**: the command goes first, and the change that depends on it after it, once the result is known. Until then — nobody answered, or an asynchronous command was only accepted — the sender writes nothing that depends on the result; it records that the command is pending, with its key or identifier, and retries it (nobody answered) or reads its status (accepted). The application that stores a booking only once the other application has confirmed the seat sends the command, and then writes the booking;
- **the command is a consequence of the sender's change**: the change goes first, and records the command as pending in the same transaction as that change; the command is sent after the commit, and retried with its key until it has an outcome. The application that, once an order is placed, asks another to reserve its stock writes the order and the pending command together, and then sends it.

**An event states a fact, not a request.** It says what happened to the owner's data, in the past, and the owner neither knows nor waits for who consumes it. A message that asks its receiver to do something is a command, whatever it is named or sent through, and is sent as one: a type such as `enrol.student.v1`, published in the hope that someone enrols the student, is a command in disguise.

**Getting data is one use of an event; reacting is the other.** An application may have its own work to do when something happens in another — schedule a payment reminder when an invoice is issued, grant points when an order is paid — and need none of the owner's data beyond what the event says. It subscribes to the owner's event and reacts, without needing a copy of the owner's data. Whether that is a reaction or a command in disguise depends on whose need it is:

- **the publisher needs it to happen, or waits for its result**: it is a command to the application that does it, with its outcomes and refusals listed, as above. Publishing an event and hoping a subscriber acts on it hides a dependency the publisher has;
- **it is the subscriber's own policy, which the publisher does not even know**: it is a reaction. The publisher states the fact and its work is done; whether anyone reacts, and how, is the subscriber's decision and lives in the subscriber's business logic. The publisher knows who may subscribe, from its list (rule 6), not what any of them does with what it receives.

### 2. One owner per event type, which publishes its schemas

- **Each event type has exactly one publisher**: the application that owns the data it describes. No other application emits it, re-emits it as its own, or derives one from its copy.
- **The publisher publishes the schemas of its types**, for every type and version: the type of the data, a validator, and a valid example. They are a package of their own, released from the publisher's repository — for instance `@<organization>/<application>-events` on a package registry. Subscribers import it; a schema copied by hand into a subscriber is debt, as [Serialization Boundaries](serialization-boundaries.md) says of every value read by hand.
- **The publisher is the application, named as a whole.** Its name in an event is the one [Application Type Names](application-type-names.md) gives it — `alexandria-web-application`, never the name of a co-located part — and publishing events is a contract of its own, designed and named as that application's, as rule 7 of that standard requires.

### 3. The shape of an event

An event is an envelope around the state of one aggregate, in a standard envelope rather than one invented per application — CloudEvents 1.0 in JSON, for instance. It carries:

- **an id**, a UUIDv4 unique within its publisher, so publisher and id identify it across the whole system;
- **its source**, the publisher's application name;
- **its type, with its major version** — `user.changed.v1`;
- **its subject**, the id of the aggregate it describes;
- **its time**, an instant in UTC, written as ISO 8601 with milliseconds, as [UTC Zoned Temporal Types](utc-zoned-temporal-types.md) and [ISO 8601 Millisecond Precision](iso8601-millisecond-precision.md) require;
- **the aggregate's version**, a number that grows with every change of that aggregate;
- **its position** in the publisher's log, which orders delivery;
- **the trace it belongs to** — W3C Trace Context, for instance — so one operation can be followed across every application it reaches;
- **its data: the whole state of the aggregate**, not what changed. A subscriber that missed an event, or receives two out of order, still ends with the latest state. A deletion carries the id and the version.

The data names the domain, as [Serialization Boundaries](serialization-boundaries.md) asks of everything that crosses: the aggregate's own fields, in its own vocabulary, not a reduced shape built for one subscriber. It carries only what subscribers are allowed to receive: a field nobody authorized leaves the publisher with every event.

**One change, one event.** Each change of an aggregate that is published produces exactly one event, of the type that names what happened. The types of an aggregate divide its life between them, with no overlap and no gap:

- **its beginning has a type of its own** — `user.created.v1`, `membership.started.v1` — and so does its end, when it has one: `membership.ended.v1`;
- **a generic `….changed.v1` says that an aggregate that already existed changed**, and covers only the changes no other type names. It is never published for a creation: not instead of a `….created.v1`, and not next to one;
- **a type that would never be published does not exist**: an aggregate that only starts and ends has no `….changed.v1`.

That a subscriber wants only a copy is no reason to publish a creation as a change, nor to publish the same change twice: every type carries the whole state, so a projection subscribes to all the types of the aggregate (rule 6).

**The type names the fact.** When a transition is a fact of the publisher's own domain that subscribers react to — an order being paid, an invoice being issued — the publisher emits a type that names it, such as `order.paid.v1`, instead of the generic `order.changed.v1` for that change. It names the fact because the fact is its own, not because of who reacts to it or how: it knows neither. Telling that transition from a generic change would mean comparing the new state with the one before, which only a subscriber holding a copy can do, and every reacting subscriber would infer the fact again, each its own way. A type that names a fact still carries the aggregate's whole state and version, like any other.

### 4. Versioning

An event type is a stored schema with readers the publisher does not deploy, so [Expand-Contract Schema Changes](expand-contract-schema-changes.md) governs every change to it:

- **Within one major version, only additive changes**, and every subscriber's validator ignores fields it does not know. That is what lets the publisher add a field without waiting for anyone.
- **A new value in a field subscribers branch on — a status, a kind, an enumeration — is not additive.** A subscriber that has never seen it refuses it or has no branch for it, as rule 7 of [Exhaustive State Coverage](exhaustive-state-coverage.md) warns. Either every subscriber learns it and is deployed before the publisher emits it, or it is a new major version.
- **A change that removes, renames or narrows anything is a new major version**, shipped by expand and contract: the publisher emits the old and the new version side by side, the subscribers move to the new one, and only then does the publisher stop emitting the old one — readers before writers, as that standard's rule 4 requires.
- **Giving a fact a type of its own, when a generic type used to cover it, takes something away from whoever reads the generic one**, although the shape of neither changes. It ships by expand and contract too: the publisher emits both types for that fact, every subscriber of the generic one subscribes to the new one, and only then does the publisher stop emitting the generic one for it. That transition is the only time one change produces two events.
- **A type or a version that still has subscriptions cannot be retired**, and the tooling says who uses it.
- **A subscriber gets the version it asked for**, in events and in the initial copy alike.

### 5. Record in the same transaction, through the common library

- **The event is recorded in the publisher's own database, in the same transaction as the change it describes**, as the last step of the operation. Either both are stored or neither is: there is never a change without its event, nor an event without its change. This is [Database Transaction for Business Logic Entry Points](business-logic-entry-point-database-transaction.md) applied to publishing.
- **No event is sent over the network inside the operation.** Delivery happens after the transaction commits, from what was recorded; a business operation never waits for a subscriber.
- **The business logic records through an interface it declares**, as [Dependency Direction](dependency-direction.md) requires of every collaborator; the library implements it from outside.
- **Every application uses the organization's common library** to record, deliver, receive and process events, rather than writing its own log, delivery or retries. The library is where the guarantees of this standard are implemented and tested once; its technical documentation — how to install it, configure it and run it — lives in its own repository, not here.
- **The publisher delivers to each subscriber in order of position**, and delivers nothing new until the subscriber has acknowledged what came before. There is no order between different publishers.
- **What is recorded is not an archive.** The publisher keeps a delivered event only for a bounded retention and the subscriber keeps nothing it has processed, both removed by the library, so neither side accumulates data nothing needs, as Gate 5 of [Pre-Merge Gates](pre-merge-gates.md) requires.

### 6. Subscribe

- **A subscription is declared in the subscriber's code**: the publisher and every type, with its version. The subscriber requests it at start, and requesting it again changes nothing.
- **The publisher decides who may subscribe to what**, with a list of applications and the types each may receive. A request outside that list is refused with its reason. Every call to the routes that subscribe, take the initial copy, activate and deliver is authenticated as an application, with that application's one identity (rule 9) — machine-to-machine credentials, OAuth 2.0 client credentials for instance — and a person's credentials are refused there.
- **A subscription serves to project, to react, or both**, and what it serves decides how it starts and how it tolerates a repeat.
- **A subscription that projects starts from the current state, not from the beginning of time**: it is registered, the subscriber reads the current state of every aggregate of its types — the initial copy — and then activates, and only then does delivery start, from the moment it was registered. Rebuilding a copy is unsubscribing and subscribing again.
- **A subscription that projects takes every type of the aggregate**, because each one covers a different part of its life (rule 3): one left out leaves the copy without those states until another change arrives, or for ever. The publisher's documentation lists the types of each aggregate together and says so. **In the initial copy each aggregate comes once, under one type**, and the publisher makes sure that none is missing.
- **A type that serves both to project and to react is handled once**: the same handler stores the copy and does the reaction, in one transaction, so the reaction never runs before the copy holds what it needs.
- **A subscription that only reacts takes no initial copy**: it is registered and activated, and it reacts to the facts that happen from the moment it was registered. A fact that happened before is not one it was there to react to. A reaction that also needs history — to act on facts from before its subscription — is an explicit decision, stated with the subscription: which facts, from when, and how it gets them — never by taking the states of an initial copy for facts that have just happened. When one subscription both projects and reacts, the initial copy feeds the projection and never the reaction: a state read from it is not a fact that has just happened.
- **Every event may arrive more than once**, and every handler gives the same result for a repeat: a redelivery is normal, not an anomaly.
- **The version rule, for a projection**: the subscriber stores what arrives only when its aggregate version is greater than the one it holds. That rule is what makes the initial copy, the events that cross it, repeats and late arrivals all converge on the latest state.
- **For a reaction, the repeat is tolerated in its effect**: before acting, it checks whether that fact has already produced its effect — by the event's publisher and id, recorded in the same transaction as the effect, or by a key of its own domain, such as the reminder that already exists for that invoice — and a repeat changes nothing. A version says which state is newer; it does not say whether the work was done. An effect that leaves the subscriber's transaction — an email, a command to another application — cannot be made to happen once by what the subscriber records: the effect itself is idempotent, or carries a key its receiver uses to recognise a repeat, as a command does (rule 1).
- **Arriving late is a case the reaction decides.** After an outage, or a stopped queue that resumes, a fact can be processed hours after it happened. The reaction compares the event's time with the clock it is given, as [Dependency Direction](dependency-direction.md) requires of every clock, and decides whether its effect still makes sense — do it, do something else, or do nothing and record why. That decision is one of its outcomes, listed as [Exhaustive State Coverage](exhaustive-state-coverage.md) requires. Doing nothing for a late fact is not skipping an event: the event was processed, and its outcome was decided.
- **What arrives is validated at one door, on arrival**, against the publisher's schema, and turned into the subscriber's types there, as [Serialization Boundaries](serialization-boundaries.md) requires. What does not satisfy its schema is refused, and that refusal is a permanent failure (rule 7).
- **The subscriber acknowledges what it has stored, not what it has processed.** It processes what it stored apart, in order within each subscription, so a slow or failing handler never holds up delivery. A handler is a thin adapter: it translates the event and delegates to one entry point of the subscriber's business logic, as [Dependency Direction](dependency-direction.md) says of every adapter at the edge.
- **The copy is the subscriber's own model of the owner's data**: its domain entities, the entry point that writes them and the repository that stores them follow every standard the subscriber's own entities and entry points follow. Coming from another application does not make them a cache outside the domain, and the entry point fed by the owner's events is the only one that writes them.
- **When an event needs something from another publisher** that has not arrived yet, its handler fails as a transient failure and is retried; it never assumes an order between publishers.
- **The copy does not widen what anyone sees.** A projection may hold more than one tenant's data; every screen, list and search that reads it keeps the filters and the checks it had when it asked the owner.
- **An application is unsubscribed before it is retired.** A subscription nobody consumes is never removed automatically: it alerts, and a person removes it.

### 7. Failures and alerts

Every queue — the delivery to one subscriber, and the processing of one subscription — fails in one of two ways, and they are told apart:

- **Transient**: the failure fixes itself — no answer, a timeout, a server error, the database or the credential provider unavailable, a write conflict, something from another publisher not there yet. It is retried without end, with waits that grow up to a ceiling.
- **Permanent**: retrying does not fix it — the subscriber refuses the batch, the credentials are refused, the handler fails every time. After a few retries the queue **stops**: only that queue, never the others.
- **A stopped queue resumes only by an explicit action**, and retries at once. **No event is ever skipped** to unblock a queue: skipping one leaves a copy wrong, or a reaction undone, with nothing to show it.
- **Who classifies**: on delivery, the library, from the answer. On processing, the handler declares which of its failures are transient; the library marks the infrastructure ones; any other failure is permanent.

What is reported and what alerts follows [Failure Reporting](failure-reporting.md): failing is unconditional, reporting belongs to whoever knows whether the failure mattered.

- **A retry that recovers is not reported.** It is the mechanism working.
- **A stopped queue is the failure nobody recovers from, and is always reported**, by the application where the queue stopped: the publisher when a delivery stops, the subscriber when processing stops.
- **An alert opens when the flow needs a person**, in the application whose work is stuck: a queue stopped, where it stopped; a transient failure that has lasted too long, where it is retried; credentials refused, in the application whose credentials they are; a subscription refused at start, in the subscriber; an initial copy that never finished, in the publisher. **Each alert resolves itself** when its condition clears, so an open alert always means something is still wrong.
- **The application that refuses a call does not alert**: refusing a caller that is not authorized is the system working. Whether that refusal needs a person is for the caller to say, as above.

The subscription and each queue have a lifecycle, and every operation of the library has more than one outcome. [Exhaustive State Coverage](exhaustive-state-coverage.md) governs them: the transition tables and the outcomes live with the library, and each application's handlers list their own.

### 8. Each application declares what it publishes and what it subscribes to

- **In its code**: the publisher's list of who may receive which types, and the subscriber's declared subscriptions, as rules 2 and 6 require.
- **In its documentation**, where the project describes its architecture: every type it publishes, with its versions and who receives it, and every subscription it holds, with its publisher and whether it projects, reacts or both. Who depends on whom is read there, not reconstructed from the code of two repositories.

A change that adds, changes or retires a type or a subscription updates both in the same change.

### 9. One identity per application at the credential provider

- **An application that calls another application of the organization has one machine-to-machine client at the organization's credential provider, and only one, in each environment** — in Auth0, one Machine to Machine Application — **and it is its identity in every exchange with another application of the organization**: the queries and commands it sends, and every call the common library makes for its events, to subscribe, take the initial copy, activate and deliver. It never authenticates as another application, and it never gets a second client for a kind of exchange, a counterpart or a use.
- **An application that others call has one protected resource, and only one, in each environment** — the audience of the tokens it accepts; in Auth0, one API — for every operation it offers to other applications and every route of the common library it serves. It is not split into one audience per caller or per kind of exchange.
- **What an application may call is expressed by authorizing its one client for each protected resource it needs** — in Auth0, granting the Machine to Machine Application access to that API. Needing one more is one more grant to the same client, never a new client.
- **The client is named after the application**, with the name [Application Type Names](application-type-names.md) gives it — `alexandria-web-application` — never after a part, a use or a counterpart, such as `alexandria-events` or `alexandria-to-platform`. When environments share one credential provider, the environment's qualifier is appended after the name, as that standard's rule 3 does: `alexandria-web-application-staging`.
- **A person's token does not travel between applications.** An application never forwards to another the token a person called it with, nor exchanges it for another token on that person's behalf: it always calls with its own identity. When the other application needs to know which person the exchange is about, that person is sent as data of the exchange, and the receiver decides with its own rules what it does with it.

One identity per application is what makes a credential mean something: a token names who is calling, a refused, rotated or revoked credential names the one application it affects, and what each application may reach is read from its grants in one place, not reassembled from a client per use.

## Detection

Signs that a collaboration breaks this standard:

- a screen or a job that calls another application once per item it shows or processes;
- a call to another application to read data that changes rarely and depends on none of its rules;
- an application writing to another application's database, or editing its local copy of another application's data;
- a business operation that tells another application what happened, by a message or a call after its write, inside or outside the transaction, in place of recording an event;
- a command sent inside any open transaction; a change that depends on a command's result, written as if that result were known before it is; a command that follows from a change and is sent with nothing recording it as pending in that change's transaction;
- an event that carries only what changed, or no aggregate version;
- a projection's handler that overwrites without comparing versions, a reaction whose effect happens again when the same event arrives twice, or any handler that does something different for a repeat;
- a command in disguise: a type that asks for something, such as `enrol.student.v1`, an event published so that one subscriber does something the publisher needs or waits for, or any command sent through the event library;
- a sender that waits for the result of its command by listening to the receiver's events, or a receiver that delivers the result of a command by a callback, a webhook or any other push to the sender;
- a command whose sender has not listed every outcome — done, each refusal, nobody answers — or an asynchronous one accepted with no identifier, or whose receiver exposes no status to read its result with it;
- a subscriber that keeps a copy only to tell which transition a generic change was, where the publisher could name the fact;
- a creation published as a generic `….changed`, alone or next to a `….created`, or any change that produces two events outside a transition of rule 4;
- a projection that does not subscribe to every type of the aggregate it copies, or a publisher whose documentation does not list them together;
- a subscription that only reacts and takes an initial copy nobody decided it needs; a reaction that acts on the states of an initial copy as if they had just happened, or on facts from before its subscription with nobody having decided it should;
- a reaction with no decision about a fact processed long after it happened;
- a type changed in place in a way that removes, renames or narrows a field;
- a schema declared by hand in a subscriber;
- a retry loop that gives up and moves on, or a way to skip an event;
- an event type, a subscription or a publisher's allow-list nobody documents;
- two machine-to-machine clients for the same application in one environment — one per kind of exchange, per counterpart or per use — a client named after anything but its application, or an application that authenticates as another;
- an application that offers operations to other applications under more than one protected resource, or audience;
- an application that forwards to another the token a person called it with, or exchanges it for another token on that person's behalf.

## Why This Rule Exists

**Measured in this organization:** every collaboration between its applications was a synchronous call, and one screen of a web application with thirty people on it made some thirty-two calls to the platform web service to show their names, photos and emails — and showed nothing when the platform web service did not answer. None of the applications had a way to say that something had changed; the only way to know was to ask, every time.

**Measured in this organization**, for rule 3's «one change, one event». On 2026-12-22, reviewing the events planned for organizations and memberships, creating an organization was going to publish both `organization.created.v1` and `organization.changed.v1`, with the same content. The plan had copied the events of users and profiles, where `user.changed.v1` was the only type and was published for a creation too, so its name said something false and no application could tell that somebody was new. This standard allowed it: it let a named fact go «next to or instead of» the generic one. Separating the types already in production needs three deploys, one per step of rule 4; naming them well from the start would have needed none.

Asking every time is the default nobody chooses on purpose. It looks like the simplest design and it is the most coupled one: the asker's availability becomes the product of every owner's, its latency the sum of its calls, and the owner's load grows with every screen any other application adds. An event recorded with its change and a copy kept from it reverse that: the owner can be down, slow or deploying and every other application keeps working.

What makes a copy trustworthy is not the transport. It is five guarantees: the change and its event are stored together; a subscriber that was down receives everything when it is back; a repeat is processed once, and a reaction's work is done once; the copy converges on the latest state whatever the order; and a failure nobody can recover from ends in an alert instead of a copy that silently stops moving.

## Review Questions

- For each exchange between two applications: is it an event, a query or a command? If it is a query, which of the three reasons applies?
- Does anything change data another application owns other than a command to its owner?
- Is every command a direct call to an entry point of the receiver, never an event? Does its result come through the command's own channel — the response, or, when it is asynchronous, its status asked for with the identifier it was accepted with — and never from the receiver's events, a callback or a webhook? Does the sender list every outcome, and is a repeat idempotent or refused by name?
- Does each event type have exactly one publisher, and does the publisher release its schemas?
- Does each change of an aggregate publish exactly one event? Does its creation have a type of its own, and is the generic `….changed` published only for an aggregate that already existed?
- Does every projection subscribe to all the types of the aggregate it copies, and does each aggregate come once in the initial copy?
- Does the event carry the whole state, the aggregate version, its position and its trace, with its time in UTC and ISO 8601 with milliseconds?
- Is every change to a type additive within its version, or a new version shipped by expand and contract?
- Is the event recorded in the same transaction as its change, through the common library, with no event sent inside the operation?
- For each subscription: does it project, react or both? Does a projection take an initial copy, and does a reaction start from its subscription, with any need for history decided explicitly?
- For each reaction: is it the subscriber's own policy, or something the publisher needs or waits for, which is a command? Does it react to a type that names the fact?
- Does every handler give the same result for a repeat — a projection storing only a greater version, a reaction checking by the event's publisher and id, or a key of its domain, whether its effect already happened?
- Does every reaction decide what it does with a fact that arrives late?
- Is what arrives validated at one door against the publisher's schema?
- Does a projection keep every filter the reads it replaced had?
- Are transient and permanent failures told apart, is no event ever skipped, does a stopped queue report and alert, and does every alert resolve itself?
- Does each application document what it publishes and what it subscribes to?
- Does each application that collaborates have exactly one machine-to-machine client, named after it and used for every exchange — queries, commands and events — and, when others call it, exactly one protected resource? Is what it may call expressed as grants to that one client?
- Does every call to another application carry the caller's own identity, never a person's token forwarded or exchanged, with the person, when needed, sent as data that the receiver decides on with its own rules?

## Report the Outcome

When finishing the work, state:

- each exchange between applications the change adds or changes, whether it is an event, a query or a command; for a query, which reason applies; for a command, whether it is synchronous or asynchronous and, for an asynchronous one, the status its sender reads and with which identifier;
- for each aggregate published: its types, and which changes each one covers, with no overlap and no gap;
- for each event type: its publisher, its version, whether the change to it is additive or a new version, and which step of expand and contract it is;
- for each subscription: its publisher and types, and whether it projects, reacts or both; for a projection, how the initial copy is taken and how repeats and versions are handled; for a reaction, why it is a reaction and not a command, that it starts from its subscription or which history it takes and why, how a repeat is kept from repeating its effect, and what it does with a fact that arrives late;
- which failures are transient and which permanent, what reports and what alerts;
- where the application documents what it publishes and subscribes to, and that it was updated;
- for each application the change makes call another, or be called by one: its one machine-to-machine client, its one protected resource when others call it, and the grants the change adds or removes.
