# Input

Status: **Portable editors for confirmed values under generic or specialised rules**

The Input family provides Input for a caller-supplied admission rule,
[TextInput](text/index.md) for exact strings and [NumberInput](number/index.md) for safe integers.
Each editor owns its confirmed value. Its rule determines which new values are admitted. The
application decides what to do with accepted changes.

## Construction and ownership

Use `InputFactory.create(options)` for an application-specific rule,
`TextInputFactory.create(options?)` for text and `NumberInputFactory.create(options)` for safe
integers. Import each editor from `/input`, `/input/text` or `/input/number`, or import all
three component classes and factories from `/families/input`. The Components root and
`/families` re-export those classes, factories and their public types. For Core
creation, pass the chosen class with its options to
[`Component.create`](../../../core/api/index.md). Every creation gives the caller an independent
instance, registrations and Core lifetime. The caller owns disposal.

```ts
import { NumberInputFactory, TextInputFactory } from "@luscious-garden/protea-components/families/input";

const title = TextInputFactory.create({ initialValue: "Release notes" });
const quantity = NumberInputFactory.create({ initialValue: 4 });

title.requestValue("Draft release notes");
quantity.requestValue(-7);
title.dispose();
quantity.dispose();
```

The [exports guide](../../exports.md#family-entries) lists the named contracts
and component entries.

## Generic editor construction

`InputFactory.create(options)` returns an `InputComponent<Value>` that implements `InputInstance<Value>`
using `InputOptionsType<Value>`.
The `initialValue` and synchronous `accepts` type guard follow the
[Inputting options and request contract](../../capabilities/inputting/index.md#construction-and-value-policy).
The editor retains the exact admitted primitive value. Its value, requests and change
snapshots carry the domain type inferred from the guard and initial value.

`InputComponent.identity` is `{ namespace: "protea", name: "input" }`. Inputs in different domains
share that class identity. The generic factory infers the concrete value type and direct
Core creation can specialise the constructor, for example `InputComponent<number>`.

```ts
import { Component } from "@luscious-garden/protea-core";
import { InputComponent, InputFactory, type InputOptionsType } from "@luscious-garden/protea-components/input";

const options: InputOptionsType<number> = {
  initialValue: 50,
  accepts: (candidate): candidate is number =>
    typeof candidate === "number" && Number.isInteger(candidate) && candidate >= 0 && candidate <= 100,
};

const volume = InputFactory.create(options);
const otherVolume = Component.create(InputComponent<number>, options);

volume.requestValue(75);
otherVolume.requestValue(25);
volume.dispose();
otherVolume.dispose();
```

The [volume example](../../../../../../examples/web/README.md#try-the-volume-control) uses the
generic editor with a native range input and projects its confirmed value.

## Runtime

[InputComponent](../../../../../../packages/components/src/families/input/primary/runtime/input.component.ts) creates an Inputting capability on Core's scope. Each component exposes a live `value` getter and bound operations,
preserving its concrete request result type. The family shares the private
[`ConfirmedValue`](../../../../../../packages/components/src/capabilities/inputting/primary/runtime/internal/confirmed-value.ts)
implementation with the [Inputting capability](../../capabilities/inputting/index.md) for
comparison, commitment, observation and cleanup. TextInput and NumberInput compose
ConfirmedValue directly with the private lifetime helper. Their dedicated validators own
initial-value capture and request validation. All three editors
implement the structural `Inputtable<Value>` contract. The specialised editors narrow
`requestValue` results to `ConfirmedValueResultType` with disposal and occupation refusals.
Core finalises the scope if construction fails. See the
[Core construction protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

## Requests and observations

Read the confirmed value through `value`. Generic Input requests follow the
[Inputting request protocol](../../capabilities/inputting/index.md#requests-and-observation),
including refusal by the supplied guard. TextInput and NumberInput requests check these
conditions in order.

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
when to send a candidate to the instance. The application owns effects such as saving a draft or
applying a quantity to inventory. See the
[integration boundaries](../../../../project/integration-boundaries.md#models-applications-and-hosts)
and the [Components quality guide](../../quality.md#checks).
