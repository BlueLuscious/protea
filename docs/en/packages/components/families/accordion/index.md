# Accordion

Status: **Portable runtime for exclusive and multiple opening over fixed sections**

Accordion exposes a fixed ordered set of logical sections. Use the default exclusive recipe to
keep at most one section open, or the multiple recipe to keep several sections open.
Both recipes allow all sections to close.

## Construction and ownership

Import `Accordion` from `@luscious-garden/protea-components/accordion` for exclusive opening.
Both factories are available through `/families/accordion`. The Components root and `/families`
also expose them. All entries retain the same frozen factory objects. Import `AccordionDefinition`
from `@luscious-garden/protea-components/definitions/accordion` for explicit Core construction.
It is the same value as `Accordion.definition` and has identity
`{ namespace: "protea", name: "accordion" }`. The
[exports guide](../../exports.md#family-and-definition-entries) lists the factory and definition
entries for both modes.

The exclusive factory and `Component.create(AccordionDefinition, options)` create independent
active `AccordionInstance` models with exclusive opening. For either recipe, the caller owns
disposal. Failed creation finalises that attempt's scope and preserves
other models and caller-owned data under the
[Core setup protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

```ts
import { Accordion } from "@luscious-garden/protea-components/accordion";

const faq = Accordion.create({ sectionKeys: ["usage", "storage", "privacy"] });
faq.requestOpen("usage", true);
faq.requestOpen("storage", true);
faq.dispose();
```

`AccordionOptionsType` takes a `sectionKeys` array. The exclusive recipe uses
[ExclusiveOpening's membership capture](../../capabilities/opening/exclusive/index.md#construction-and-membership)
and exposes the frozen keys as `sectionKeys` in iteration order. Omit `initialOpenKey` to start
closed. A supplied value must be a member string.
Explicit `undefined` or `null`, malformed keys and duplicates raise `TypeError`. A well-formed
unknown initial key raises `RangeError`. Changes to the caller's options do not reconfigure
the instance. Initialisation emits no change.

Each section key provides the logical association between its header and content. The host
supplies the actual elements and identifiers. Each instance owns the open state of its entire
group.

## Multiple construction

Import `MultipleAccordion` from `@luscious-garden/protea-components/accordion/multiple` for
multiple opening. Its `create(options)` returns an independent `MultipleAccordionInstance`. Import
`MultipleAccordionDefinition` from `@luscious-garden/protea-components/definitions/accordion/multiple`
to create the same variant through Core. The definition has identity
`{ namespace: "protea", name: "multiple-accordion" }` and is the same value retained by
`MultipleAccordion.definition` and by each multiple instance.

```ts
import { Component } from "@luscious-garden/protea-core";
import { MultipleAccordion } from "@luscious-garden/protea-components/accordion/multiple";
import { MultipleAccordionDefinition } from "@luscious-garden/protea-components/definitions/accordion/multiple";

const options = { sectionKeys: ["usage", "storage", "privacy"], initialOpenKeys: ["usage"] };
const faq = MultipleAccordion.create(options);
const otherFaq = Component.create(MultipleAccordionDefinition, options);

faq.requestOpen("storage", true);
faq.openKeys; // ["usage", "storage"]
otherFaq.openKeys; // ["usage"]
faq.dispose();
otherFaq.dispose();
```

`MultipleAccordionOptionsType` requires an options object and a non-empty `sectionKeys` array
of distinct non-empty strings. Omit `initialOpenKeys` or pass an empty array to start closed.
A supplied list contains distinct keys from `sectionKeys`. Invalid object or array shapes,
sparse arrays, malformed keys, duplicates and an explicitly supplied `undefined` or `null`
initial list raise `TypeError`. The model validates the list's shape and distinct strings first.
A well-formed initial key outside the captured list then raises `RangeError`.

Setup retains frozen copies. Key comparison preserves case and spacing, and `openKeys` always
uses the captured `sectionKeys` order. Initialisation establishes the initial reading without
an observation. Each instance owns its state even when callers reuse the same options.

## Runtime

The [Accordion definition](../../../../../../packages/components/src/families/accordion/api/recipe.definition.ts)
contains a typed inline `setup` returning
[IAccordionSurface](../../../../../../packages/components/src/families/accordion/contracts/internal/accordion-surface.contract.ts).
Setup captures and adapts the section options, then calls `ExclusiveOpening.create` directly
on Core's scope. The explicit family surface declares `sectionKeys`, `openKey`, `requestOpen`
and `subscribeOpenChange`, using the group's result and change types. The definition projects
the group's member keys as `sectionKeys` alongside a live `openKey` getter and bound operations.
Core assembles the public instance.

The [multiple definition](../../../../../../packages/components/src/families/accordion/multiple/api/recipe.definition.ts)
creates a [MultipleAccordionModel](../../../../../../packages/components/src/families/accordion/multiple/runtime/multiple-accordion.model.ts)
on its Core scope. The model owns the open collection and uses
[ObservationListeners](../../shared/index.md#runtime) for delivery. Its
[flat surface](../../../../../../packages/components/src/families/accordion/multiple/contracts/internal/multiple-accordion-surface.contract.ts)
projects live getters and binds the request and subscription to their receiver.

## Requests, observation and finalisation

In exclusive mode, read `openKey`, call `requestOpen(sectionKey, open)` and observe
`subscribeOpenChange(listener)`. The
[exclusive-opening contract](../../capabilities/opening/exclusive/index.md#requests-and-observation)
owns validation, results, commitment and delivery. Opening B while A is open produces one
committed A-to-B change. Closing the open section sets `openKey` to `null`. Asking the open
section to open again or closing a different captured section returns `unchanged` without notification.

The family uses `ExclusiveOpenableGroupResultType` and
`exclusiveOpenableGroupResultStatuses` from the capability entries. Change snapshots contain
previous and current keys or `null`. Disposed checks precede busy checks, input validation
and repetition. Observer failures preserve commitment and follow the shared ordered delivery
rules. The family maintains no second open key.

Disposal ends the instance and its capability, retires registrations and preserves the last
readable state and section keys. It emits no close request or notification. New requests
return `rejected` with `disposed`, new subscriptions fail and existing releases stay idempotent.

## Multiple requests and finalisation

Read `openKeys`, call `requestOpen(sectionKey, open)` and observe
`subscribeOpenChange(listener)`. Requests add or remove one key. Opening B while A is open
keeps both open. Closing A then leaves B open. Each change commits a new frozen snapshot in
section order before synchronous delivery. The reading keeps its reference until the next
effective change. Earlier snapshots remain readable.

| Condition in evaluation order | Outcome |
| --- | --- |
| The scope is terminal. | `rejected` with `disposed`. |
| The same instance is delivering a change. | `rejected` with `busy`. |
| The section key is empty or fails string validation. | `TypeError`. |
| A well-formed key is outside the captured membership. | `RangeError`. |
| The target is a value other than a boolean. | `TypeError`. |
| The section already has the requested state. | `unchanged`, retaining the same snapshot without notification. |
| The section changes state. | Commit one snapshot and deliver one change. Return `changed` on successful delivery. |

`MultipleAccordionResultType` uses the [shared status and rejection vocabularies](../../shared/index.md).
Each observer receives a frozen `MultipleAccordionChangeType` containing the previous and
current arrays. The current array is the same object as the `openKeys` reading during delivery.
Registrations follow the [shared delivery protocol](../../shared/index.md#runtime).
Each subscription has its own idempotent release. Observer errors preserve the committed
snapshot and are reported after the remaining eligible callbacks have been attempted.

Disposal retires subscriptions, stops pending delivery and preserves `sectionKeys` and
the last `openKeys` snapshot. It generates no change. New subscriptions fail. A request that
committed before disposal during its delivery still returns `changed` if delivery reports no error.

## Host boundary

The [web example](../../../../../../examples/web/README.md#try-the-faq-accordion) shows the same
three-section text FAQ with `Accordion` from `/accordion` and `MultipleAccordion` from
`/accordion/multiple`. Each case uses native header buttons and one group-change subscription.
The host maps section keys to header and panel identifiers and projects
`aria-expanded` and `hidden` from the same committed state. Native Enter, Space, Tab and
Shift+Tab supply the selected input path.
The [WAI accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) describes heading,
button and panel relationships.

Each case owns its Accordion and Buttons. Its host connection borrows those models and owns
the listeners and subscriptions it acquires. Detach stops forwarding and projection while
preserving the borrowed models and last rendering. The
[integration boundaries](../../../../project/integration-boundaries.md#lifetime-and-connection-ownership)
own connection responsibilities, and the [quality guide](../../quality.md#checks) maps portable
runtime and consumer coverage. Host interaction needs its own evidence.
