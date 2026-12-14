# NumberField

Status: **Portable runtime for an observable safe-integer value**

NumberField owns one committed safe integer. An application can use it for a signed
adjustment and observe changes as they commit. The host owns the editing draft and
the application owns effects such as applying the adjustment to a count.

## Construction and ownership

Import `NumberField` from `@luscious-garden/protea-components/number-field`. The Components
root and `/families` export the same frozen factory. Import `NumberFieldDefinition` from
`@luscious-garden/protea-components/definitions/number-field` or `/definitions` for explicit
Core construction. It has identity `{ namespace: "protea", name: "number-field" }` and is the
same value as `NumberField.definition`.

Both `NumberField.create(options)` and `Component.create(NumberFieldDefinition, options)`
create a `NumberFieldInstance` with independent state, registrations and Core lifetime. The
caller owns disposal. The [exports guide](../../exports.md#family-and-definition-entries)
lists public values and types.

```ts
import { NumberField } from "@luscious-garden/protea-components/number-field";

const adjustment = NumberField.create({ initialValue: 4 });
const release = adjustment.subscribeValueChange(({ current }) => {
  console.log(current);
});

adjustment.requestValue(-7);
release();
adjustment.dispose();
```

Pass a non-null, non-array `NumberFieldOptionsType` object with an explicit `initialValue`.
Omitting the options or the initial value throws `TypeError`, as does passing invalid options
or a non-number value. Fractions, `NaN`, infinities and integers below `Number.MIN_SAFE_INTEGER`
or above `Number.MAX_SAFE_INTEGER` throw `RangeError`. Construction captures the initial
value once, normalises `-0` to `0` and emits no change.

## Runtime

The [definition](../../../../../../packages/components/src/families/api/number-field/recipe.definition.ts)
creates a [NumberFieldModel](../../../../../../packages/components/src/families/number-field/runtime/number-field.model.ts)
on Core's scope and projects its live getter and bound operations. The model supplies its
safe-integer validation and normalisation to the
[shared committed-value runtime](../../shared/index.md#runtime). The
[instance contract](../../../../../../packages/components/src/families/number-field/contracts/number-field-instance.contract.ts)
combines the family surface with Core's common members. Core finalises the new scope
when preparation fails. See the
[Core setup protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

## Requests and observations

Read the current committed number through `value`. `requestValue(next)` checks these
conditions in order.

| Condition | `NumberFieldResultType` |
| --- | --- |
| The instance is disposed. | `rejected` with `disposed`. |
| A change delivery occupies the instance. | `rejected` with `busy`. |
| The requested value is anything other than a primitive number. | Throw `TypeError`. |
| The requested number is outside the safe-integer domain. | Throw `RangeError`. |
| The requested number equals the current value after normalisation. | `unchanged` without notification. |
| The normalised number differs. | Commit the value, deliver the change and return `changed`. |

`subscribeValueChange(listener)` observes subsequent effective changes. Each listener receives
a frozen `NumberFieldValueChangeType` snapshot with `previous` and `current` numbers and can
read the committed value through `value`. The instance stays occupied through synchronous
delivery. Registrations deliver and release independently under the
[shared observation rules](../../shared/index.md#runtime).

Delivery reports observer failures after remaining eligible callbacks have run. The change
remains committed. If an observer disposes the instance after commitment, pending callbacks
are cancelled and normal completion still returns `changed`.

## Finalisation and host ownership

Disposal releases registrations and keeps the last value readable. Later requests return
`rejected` with `disposed` and new subscriptions throw. Existing releases remain idempotent
and finalisation emits no change.

The host owns editing interaction, validity feedback and draft text such as an incomplete
minus sign. It sends a number when the workflow confirms a draft. The application determines
which values are appropriate for its task and how to use committed changes under the
[integration boundaries](../../../../project/integration-boundaries.md#models-applications-and-hosts).
The [inventory adjustment example](../../../../../../examples/web/README.md#try-the-inventory-adjustment)
uses a native number input with explicit confirmation and cancellation.
The [Components quality guide](../../quality.md#checks) owns portable runtime and packed-consumer
evidence.
