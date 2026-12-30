# Input

Status: **Portable editors for confirmed values and file selections**

The Input family provides Input for a caller-supplied admission rule,
[TextInput](text/index.md) for exact strings, [NumberInput](number/index.md) for finite numbers
with configurable rules, [PositiveNumberInput](positive-number/index.md) for strictly positive numbers,
[DecimalInput](decimal/index.md) for exact decimal strings,
[temporal members](temporal.md) for dates, clock times and local date-times,
[ColourInput](colour/index.md) for opaque sRGB colours and [FileInput](file/index.md) for ordered
selections of acquired file references.
Each editor owns its confirmed state. Its rule determines which proposals are admitted. The
application decides what to do with accepted changes.

## Construction and ownership

Use `Input.create(options)` for an application-specific rule. TextInput and the temporal members
accept optional initial-value options. NumberInput, PositiveNumberInput, DecimalInput and
ColourInput require an explicit initial value. FileInput starts with an empty selection and
accepts optional selection settings.
Use an individual entry for one editor or `/families/input` for all Input members. The Components
root and `/families` re-export the same classes, APIs and public types. For Core
creation, pass the chosen class with its options to
[`Component.create`](../../../core/api/index.md). Every creation gives the caller an independent
instance, registrations and Core lifetime. The caller owns disposal.

```ts
import { NumberInput, TextInput } from "@luscious-garden/protea-components/families/input";

const title = TextInput.create({ initialValue: "Release notes" });
const offset = NumberInput.create({ initialValue: 1.5 });

title.requestValue("Draft release notes");
offset.requestValue(-2.5);
title.dispose();
offset.dispose();
```

The [exports guide](../../exports.md#family-entries) lists the named contracts
and component entries.

## Generic editor construction

`Input.create(options)` returns an `InputComponent<Value>` that implements `InputInstance<Value>`
using `InputOptionsType<Value>`.
The `initialValue` and synchronous `accepts` type guard follow the
[Inputting options and request contract](../../capabilities/inputting/index.md#construction-and-value-policy).
The editor retains the exact admitted primitive value. Its value, requests and change
snapshots carry the domain type inferred from the guard and initial value.

`InputComponent.identity` is `{ namespace: "protea", name: "input" }`. Inputs in different domains
share that class identity. The generic API infers the concrete value type and direct
Core creation can specialise the constructor, for example `InputComponent<number>`.

```ts
import { Component } from "@luscious-garden/protea-core";
import { Input, InputComponent, type InputOptionsType } from "@luscious-garden/protea-components/input";

const options: InputOptionsType<number> = {
  initialValue: 50,
  accepts: (candidate): candidate is number =>
    typeof candidate === "number" && Number.isInteger(candidate) && candidate >= 0 && candidate <= 100,
};

const volume = Input.create(options);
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
comparison, commitment, observation and cleanup. Each value editor implements the structural
`Inputtable<Value>` contract. TextInput, ColourInput and DecimalInput compose ConfirmedValue with
the private lifetime helper. NumberInput and PositiveNumberInput share a private component base
over the same runtime, as do the [temporal members](temporal.md). The domain validators own
initial-value capture and request validation.
The `requestValue` results of TextInput, NumberInput, PositiveNumberInput and DecimalInput narrow
to `ConfirmedValueResultType` with disposal and occupation refusals. The temporal editors and ColourInput
normalise admitted strings before comparison and can report domain refusal. FileInput owns its
collection protocol over [shared observation](../../shared/index.md#runtime).
Core finalises the scope if construction fails. See the
[Core construction protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

## Requests and observations

For file collections, see [FileInput replacement and observation](file/index.md#replacement-and-observation).
The other editors expose the confirmed value through `value`. Generic Input requests follow the
[Inputting request protocol](../../capabilities/inputting/index.md#requests-and-observation),
including refusal by the supplied guard. The specialised editors check these
conditions in order.

| Condition | Result |
| --- | --- |
| The instance is disposed. | `rejected` with `disposed`. |
| A change delivery occupies the instance. | `rejected` with `busy`. |
| The candidate fails the variant's value rules. | Throw the variant's validation error or return its domain refusal. |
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
