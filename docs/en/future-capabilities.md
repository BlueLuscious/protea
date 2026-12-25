# Future Capabilities

Status: **Design direction and conditional proposals; no implementation commitment for deferred work**

This document records prospective work and the evidence needed to reconsider it. Accepted design
direction is distinct from implemented contracts, package availability and publication. The
[package guides](packages/index.md) own the actual source; proposals here do not add runtime APIs.

The [Core](packages/core/index.md) and [Components](packages/components/index.md) guides own
the implemented package boundary. The [Sidebar guide](packages/components/families/sidebar/index.md)
describes its changeable-presence model and the future decisions for permanent presence. Family
defaults need a demonstrated consumer.

## Conditional and deferred work

Importance follows the distinction used by Aster's
[future-capabilities guide](https://github.com/BlueLuscious/aster/blob/master/docs/en/future-capabilities.md):
`P1` marks high-value work to consider once its foundations are stable. `P2` is conditional on a
demonstrated consumer or measured need, and `P4` is deferred without a current delivery commitment.
Importance does not establish implementation order.

| Importance | Opportunity | Evidence needed |
| --- | --- | --- |
| `P1` | [Shared logical events and operation hooks](#shared-logical-events-and-operation-hooks). | A concrete operation needs observable stages, cancellation or shared subscription semantics beyond its current contract. |
| `P2` | Resolve component types by logical identity. | A consumer needs to select a component class by name and optional namespace. Its lookup scope and handling of duplicate identities can be defined. |
| `P2` | Identify component instances outside their in-memory references. | A consumer needs to correlate the same instance across a boundary where its object reference is unavailable. |
| `P2` | Inspect shared descriptive metadata on component types. | A consumer such as a catalogue or authoring tool needs specific descriptive fields across multiple component classes. |
| `P2` | [Borrowed scope authority](#borrowed-scope-authority). | A collaborator needs lifecycle reads and cleanup registration with finalisation restricted to the owner. |
| `P2` | [Asynchronous cleanup and cancellation](#asynchronous-cleanup-and-cancellation). | An owned resource requires asynchronous release or cancellation beyond the synchronous disposal protocol. |
| `P2` | [Inference for dynamically selected component types](#inference-for-dynamically-selected-component-types). | A consumer of several possible constructors needs a common options domain and explicit type arguments impose a demonstrated authoring cost. |
| `P2` | [Structured construction and cleanup diagnostics](#structured-construction-and-cleanup-diagnostics). | A host or authoring tool needs stable failure information for recovery or reporting. |
| `P2` | General shared-state integration across independent components. | A consumer needs an integration beyond the existing synchronous checked-state and selection authorities and demonstrates the required state, timing and ownership. |
| `P2` | [Internal state responsibilities](#internal-state-responsibilities). | A concrete maintenance or testing case benefits from separating option validation, authority connection or transition handling. |
| `P2` | [Native and custom web presentations](#native-and-custom-web-presentations). | A concrete web control has a presentation or interaction need that justifies a custom view and its host responsibilities. |
| `P2` | Responsive representation or control replacement. | A concrete host needs different controls at different breakpoints while preserving application state and correct interaction semantics. |
| `P4` | Conversion between component families. | A case cannot reasonably be served by representation changes, composition or replacement. |
| `P2` | Independent capability distribution. | Consumers need capabilities independently of the family catalogue and an actual dependency, loading, support or release requirement justifies extraction. |
| `P2` | [Independent capability retirement and replacement](#capability-lifetime-and-replacement). | A family needs to end one capability while retaining its own lifetime. |
| `P2` | [Scoped instance management and family coordination](#family-construction-and-coordination). | A consumer needs scoped membership, lookup, ownership or borrowed component parts. |
| `P4` | Framework adapters, Icon/Aster and motion integrations. | Stable public contracts and one supported host/provider scenario exist. |
| `P4` | [Host click input](#host-click-input) (`Clickable` candidate). | A host consumer needs reusable event-origin information or default-action cancellation. |
| `P2` | Shared development tooling. | Common mechanisms can serve the observed repositories while their product policies remain separate. |

## Shared logical events and operation hooks

Evaluate a typed event mechanism for families, variants and custom components. Start with the
existing [synchronous subscriptions](packages/components/capabilities/index.md#subscriptions-and-synchronous-delivery).
Compare keeping the shared mechanism in Components with providing a portable primitive in Core
that custom component authors can use. Decide who owns event names and payloads, and share them
across variants when their meaning matches.

Use [Draggable's action lifecycle](https://shopify.github.io/draggable/docs/file/src/Draggable/Draggable.js.html)
as a reference for observable stages. Compare an observation before or after a change, a hook that
can veto a request before commitment, and a wrapper that records the outcome of an attempt.
Define which stages a real operation needs, when its state becomes effective, and how cancellation,
errors, reentrancy, asynchronous work and subscription cleanup interact. A starting case could
compare ToggleButton's committed pressed change with Modal's logical close and host transition.

Keep portable events independent of the DOM. A host may project them as native custom events or
framework callbacks and report gesture, rendering or animation completion through its own
contract. Follow the [integration boundaries](project/integration-boundaries.md#requests-and-observations).

## Core construction and lifetime

### Borrowed scope authority

The [scope contract](packages/core/lifetime/index.md#finalisation-and-ownership) assigns finalisation
authority to the owner by convention. A narrower borrowed scope could expose lifecycle readings
and registration while withholding the callable disposal operation. Evaluate it with a real
collaborator, including terminal registration, release ownership on failed setup and the
compatibility of independently authored scope consumers.

### Asynchronous cleanup and cancellation

The current [finalisation protocol](packages/core/lifetime/index.md#finalisation-and-ownership)
is synchronous. For an owned operation requiring asynchronous release, establish whether a
separate protocol or completion signal is needed. Specify when the logical lifetime becomes
terminal, who may initiate cancellation, how concurrent and reentrant calls behave, and how
completion and release failures are reported. Preserve synchronous disposal and the host's
ownership of its resources.

### Inference for dynamically selected component types

The [creation API](packages/core/api/index.md#contracts-and-values) accepts an explicitly
specified common options type for unions of component constructors. If dynamic selection from
a catalogue or registration makes these type arguments cumbersome, evaluate inference of the
common options domain. Preserve required and optional options, the concrete instance types and
the constructor's accepted input domain.

### Structured construction and cleanup diagnostics

The [construction protocol](packages/core/component/runtime/index.md#construction-and-failed-preparation)
currently reports failures without a public diagnostic shape. If a tool needs to distinguish
invalid construction, author-code failure and cleanup failure, examine stable categories and
causal information, including multiple release failures. Establish which details are necessary
for recovery or reporting and which belong to the host's diagnostics.

## Host click input

Consider `Clickable` as a host contract if a concrete consumer needs to preserve the origin
of a click or cancel its default action. The host owns the event and how it maps input to
`activate()`. The [Activatable contract](packages/components/capabilities/activation/index.md)
owns acceptance of the logical request. A future review needs to specify event data and
cancellation rules, and verify the mapping in the supported host.

## Component catalogue and loading

Revisit this proposal when preparing a release candidate.

Consider an optional Components `/manifest` for metadata-only discovery when a consumer such as
an editor needs to enumerate families. Define the required fields and derive them from their
canonical owners. Component classes contain executable behaviour, so discovery should read metadata
without loading the component modules.

An optional `/dynamic` could load a component class selected at runtime. Specify identity resolution,
absence and loading failures, and verify that a successful load returns the same canonical
component class as the supported static import. These two entries can be adopted independently.
Compare authored entries with build-time generation. Use
[Aster's catalogue synchronisation](https://github.com/BlueLuscious/aster/blob/master/docs/en/tooling/catalogue/index.md)
as a reference for deriving metadata and loader entries from one authoring source. Check maintenance
cost, build cost, output determinism and the public surface of the packed package.

The pilot can use an example selector that mounts only the selected family or variant.
Measure evaluated modules, loading and mounting before and after deferred loading with matched
selections and existing host options. Use the canonical component class with `Component.create`.
The example owns its created instances, host connections and their cleanup when selection changes.

## Shared application state

The [Checkbox guide](packages/components/families/checkbox/index.md#checked-state-and-collaboration)
owns the current composition. An application supplies the checked-state authority and can connect
Button activation to that same authority. Each model retains its own lifetime.

A future responsive host could present a mobile switch and a desktop Button for one theme
preference. The host can project the effective preference independently of which control sends the
request. A generic state engine or binding needs a concrete case beyond the current authority
contracts. Review initial reads, update ordering, feedback loops and cleanup at the owner of
that integration.

The [theme example](../../examples/web/README.md#try-theme-selection) uses an application-owned
manager. Consider a reusable Theme Manager API when an independent consumer needs the same
preference, effective-theme and observation semantics.
That consumer should help establish which state is portable, who supplies the system preference
and who owns host projection and connection cleanup.

## Internal state responsibilities

Select and MultipleSelect share option validation and capture. Consider separating the single
Select's authority connection from its request and observation handling in `SelectState`.
[Select runtime](packages/components/families/select/index.md#runtime)
In the `BooleanState` runtime shared by [Checking](packages/components/capabilities/checking/index.md)
and [Opening](packages/components/capabilities/opening/index.md), consider separating the external
authority connection from local state and transition handling.

Qualify each separation against the existing synchronous request and observation contracts.
Check reentrant requests, failed setup and cleanup, and retained readings after finalisation.
Compare construction and request costs on representative workloads before adopting a split.

## Native and custom web presentations

During DOM integration work, compare a native HTML control with an optional custom view over
the same portable model. Evaluate styling the native control, accepting caller-supplied markup
and supplying reusable HTML `<template>` markup. Select is a candidate for comparing both
presentations through one selection contract.

Verify that both presentations preserve the model's state and request semantics. Check keyboard
interaction, focus, accessible name and state, and form participation where applicable. The host
owns those guarantees and binding cleanup under the
[integration boundaries](project/integration-boundaries.md#presentation-and-motion).

A centred dialogue and a bottom sheet can share one opening model. Consider a portable variant
when the application needs a distinct observable guarantee, such as state for named sheet positions.

## Responsive representation and family conversion

Changing the presentation of one semantic model and substituting one family for another are
different operations. A host may be able to change representation alone. Different controls may
instead remain independent while observing the same application state.

Conversion between families is a separate, deferred possibility. Before offering it, define
compatible source/target contracts, identity, component type association, transferable state, retained
references, subscriptions, resource ownership and failed-conversion behaviour. Converting a Button
to a Checkbox would require mapping a discrete action to an explicit request over checked state.
No current conversion operation or compatibility matrix is promised.

## Independent capability distribution

The Components package keeps capabilities separate from family implementations,
depending on the public Core foundation. Requiring a Components import is not by itself evidence
that another distribution is needed.

Reconsider extraction when consumers genuinely need capabilities without the catalogue and the
current boundary imposes a demonstrated cost or incompatible dependency, environment or release
requirement. Qualify package dependencies, declarations, builds and fresh package consumers before
claiming an independent package. Extraction alone establishes no bundle-size or performance gain.

## Capability lifetime and replacement

Consider retiring or replacing a Modal's opening capability while the Modal remains active. The
design must specify who can initiate retirement, how it affects old references and in-flight
callbacks, and who releases its subscriptions and source connections.

Review early release against the [scope contract](packages/core/lifetime/index.md#cleanup-registration)
and account for failed disconnection, repeat teardown and retained terminal readings. Cleanup must
preserve the parent lifetime and prevent retired callbacks from acting on a replacement.

## Family construction and coordination

The [family creation contract](packages/components/families/index.md#family-construction-convention)
supplies a shared typed creation signature, with member APIs delegating directly to Core. A future
generic instance manager belongs to Core when it can operate on custom components as well as
the built-in catalogue. Evaluate an independent management entry and preserve the relation
between each construction's options, its returned instance and disposal ownership. A family
manager can add its own policy where an actual consumer needs it.

Evaluate a common Core creation contract derived from a component's type when it can serve
independent component authors and managers. Compare explicit creation signatures with
constructor-derived options and instances, preserving optional options and call-specific generic
inference. Review the API, factory and instance terminology across both packages before selecting
a shared contract.

A family that borrows a control must specify its ownership, multiplicity, retention, replacement
and release when setup fails or either model ends. Shared controls need explicit fan-out or
exclusivity rules. A manager or registry needs a discovery or membership consumer and an explicit
scope. State and disposal authority stay with their existing owners unless deliberately transferred.

### Scoped instance discovery and presentation identity

A host inspector or coordinator may need to find mounted controls by an application-assigned
identifier, family or presentation. A Checkbox presented as a switch and one presented as a
checkbox share a logical model identity. Their live model references identify the instances. A label such as
`switch` identifies a host presentation and belongs to its registration, so one model can be
mounted in more than one view.

For a concrete consumer, compare a collection scoped to one family with a collection scoped to
an application area that spans families. Define key uniqueness, borrowed and owned registrations,
detachment, model disposal and partial creation failure. A manager that owns the created models
can compose the existing creation APIs. Record diagnostic context only when the consumer needs it.

Measure representative lookup, creation, registration and removal workloads before adding
indexes for family or presentation. Account for retained memory and release costs alongside
lookup latency.

## Existing proposal owners

The following subjects retain their narrower authorities rather than duplicate their protocols here:

- [Integration boundaries](project/integration-boundaries.md) owns optional framework hosts,
  a possible Protea Icon component, Aster and motion. A host may receive a Protea component class
  for creation or a live instance with explicit lifetime ownership. An Aster provider may supply
  its public icon definitions.
- [Tooling reuse](tooling/reuse.md#extraction-conditions) owns observed Aster/Protea duplication and
  conditions for a future development-only dependency, including any agreed lint/format presets.

Before promoting an opportunity to implementation, define its owner, public surface, dependencies,
ownership and applicable verification. Move implemented guarantees to their package or tooling
owner and keep this document limited to remaining prospective work.
