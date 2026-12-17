# Input

Status: **Portable editors for confirmed text and number values**

The Input family provides [TextInput](text/index.md) for exact strings and
[NumberInput](number/index.md) for safe integers. Each editor owns its confirmed value and the
rules for accepting a new one. The application decides what to do with accepted changes.

## Construction and ownership

Use `TextInput.create(options?)` for text and `NumberInput.create(options)` for numbers. Import
one editor from `/input/text` or `/input/number`, or import both from `/families/input`. The
Components root and `/families` re-export the same factories and types. For explicit Core
creation, pass `TextInputDefinition` or `NumberInputDefinition` with that variant's options to
[`Component.create`](../../../core/api/index.md). Every creation gives the caller an independent
instance, registrations and Core lifetime. The caller owns disposal.

```ts
import { NumberInput, TextInput } from "@luscious-garden/protea-components/families/input";

const title = TextInput.create({ initialValue: "Release notes" });
const quantity = NumberInput.create({ initialValue: 4 });

title.requestValue("Draft release notes");
quantity.requestValue(-7);
title.dispose();
quantity.dispose();
```

The [exports guide](../../exports.md#family-and-definition-entries) lists the named contracts
and definition entries.

## Runtime

Each definition creates its variant model on Core's scope and projects its live `value` getter
and bound operations. The family shares the private
[`ConfirmedValue`](../../../../../../packages/components/src/capabilities/inputting/runtime/internal/confirmed-value.ts)
implementation with the [Inputting capability](../../capabilities/inputting/index.md) for
comparison, commitment, observation and cleanup. Each family model supplies its own initial-value
and request validation. Core assembles the public instance and finalises its scope
if preparation fails. See the
[Core setup protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

## Requests and observations

Read the confirmed value through `value`. `requestValue(next)` checks these conditions in order.

| Condition | Result |
| --- | --- |
| The instance is disposed. | `rejected` with `disposed`. |
| A change delivery occupies the instance. | `rejected` with `busy`. |
| The candidate fails the variant's value rules. | Throw the variant's validation error. |
| The validated value equals the current value. | `unchanged` without notification. |
| The validated value differs. | Commit the value, deliver the change and return `changed` if delivery completes normally. |

`subscribeValueChange(listener)` observes future changes. Each listener receives a frozen
snapshot with `previous` and `current` values of the variant's type. The new value is readable
during synchronous delivery and the instance stays occupied until delivery ends. Registrations
follow the [shared observation rules](../../shared/index.md#runtime).

Delivery reports observer failures after the remaining eligible callbacks run. The change stays
committed. If an observer disposes the instance after commitment, pending callbacks are cancelled
and normal completion still returns `changed`.

## Finalisation and host ownership

Disposal releases registrations and retains the last confirmed value for reading. Later requests
return `rejected` with `disposed` and new subscriptions throw. Existing releases remain idempotent
and finalisation emits no change.

The host owns editing, validation feedback, value projection and connection cleanup. It chooses
when to send a candidate to the model. The application owns effects such as saving a draft or
applying a quantity to inventory. See the
[integration boundaries](../../../../project/integration-boundaries.md#models-applications-and-hosts)
and the [Components quality guide](../../quality.md#checks).
