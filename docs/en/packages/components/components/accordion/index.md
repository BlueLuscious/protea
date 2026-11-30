# Accordion

Status: **Portable runtime for exclusive, collapsible sections**

Accordion exposes a fixed ordered set of logical sections with at most one open section.
All sections may be closed. Opening a different section replaces the current one through
[ExclusiveOpening](../../capabilities/opening/exclusive-openable-group/index.md). The family owns its
Core-created lifetime and delegates the single open state to that capability.

## Construction and ownership

The Components root and `@luscious-garden/protea-components/accordion` export the same frozen
`Accordion` object and the family types `AccordionApi`, `AccordionInstance` and
`AccordionOptionsType`. Import `AccordionDefinition` from
`@luscious-garden/protea-components/definitions/accordion` for explicit Core construction.
Its identity is `{ namespace: "protea", name: "accordion" }` and it is the same value as
`Accordion.definition`.

Both `Accordion.create(options)` and `Component.create(AccordionDefinition, options)` create
an independent active `AccordionInstance`. The caller owns disposal. Failed creation
finalises that attempt's scope and preserves other models and caller-owned data under the
[Core setup protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

```ts
import { Accordion } from "@luscious-garden/protea-components/accordion";

const faq = Accordion.create({ sectionKeys: ["usage", "storage", "privacy"] });
faq.requestOpen("usage", true);
faq.requestOpen("storage", true);
faq.dispose();
```

`AccordionOptionsType` requires a non-empty `sectionKeys` array of unique non-empty strings.
The instance exposes the captured frozen keys as `sectionKeys`, preserving order and exact
comparison. Omit `initialOpenKey` to start closed. A supplied value must be a member string.
Explicit `undefined` or `null`, malformed keys and duplicates raise `TypeError`. A well-formed
unknown initial key raises `RangeError`. Changes to the caller's options do not reconfigure
the instance. Initialisation emits no change.

Each section key provides the logical association between its header and content. The host
supplies the actual elements and identifiers. The family retains one group rather than
independently writable opening states for each section.

## Runtime

The [Accordion definition](../../../../../../packages/components/src/components/accordion/definitions/accordion.definition.ts)
contains a typed inline `setup` returning
[IAccordionSurface](../../../../../../packages/components/src/components/accordion/contracts/internal/accordion-surface.contract.ts).
Setup creates an
[AccordionModel](../../../../../../packages/components/src/components/accordion/runtime/accordion.model.ts)
on Core's scope. The model creates the ExclusiveOpening group from the section options. The
definition projects the group's member keys as `sectionKeys` alongside a live `openKey` getter
and bound operations. Core assembles the public instance.

## Requests, observation and finalisation

Read `openKey`, call `requestOpen(sectionKey, open)` and observe
`subscribeOpenChange(listener)`. The
[exclusive-opening contract](../../capabilities/opening/exclusive-openable-group/index.md#requests-and-observation)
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

## Host boundary

The [web example](../../../../../../examples/web/README.md#try-the-faq-accordion) connects a three-section text FAQ
to the model through native header buttons and one group-change subscription. The host maps
section keys to header and panel identifiers and projects `aria-expanded` and `hidden` from
the same committed state. Native Enter, Space, Tab and Shift+Tab supply the selected input path.
The [WAI accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) describes heading,
button and panel relationships.

The case owns its Accordion and Buttons. Its host connection borrows those models and owns
the listeners and subscriptions it acquires. Detach stops forwarding and projection while
preserving the models and last rendering. The
[integration boundaries](../../../../project/integration-boundaries.md#lifetime-and-connection-ownership)
own connection responsibilities, and the [quality guide](../../quality.md#checks) maps portable
runtime and consumer coverage. Host interaction needs its own evidence.
