# Inputting

Status: **Portable editing of one confirmed value under a supplied admission rule**

`Inputting.create(scope, options)` returns an `Inputtable<Value>` with a readonly `value`,
`requestValue(next)` and `subscribeValueChange(listener)`. Import the frozen creation API and its
types from `@luscious-garden/protea-components/capabilities/inputting`, the capability aggregate
or Components root. The [exports guide](../../exports.md#capability-entries) lists their matching
exports.

The capability owns its confirmed value and observation. The caller supplies an active
[ComponentScope](../../../core/lifetime/index.md#contracts) and the rule for admission. The scope owner
retains disposal authority. Native draft editing, input parsing, feedback and projection belong
to the host.

## Construction and value policy

`InputtableValueType` covers primitive strings and numbers. `InputtableOptionsType<Value>`
requires `initialValue` and an `accepts(candidate)` type guard. The guard returns a boolean
synchronously to admit values of `Value`. The capability captures those two properties once and
invokes the retained function without a receiver. The caller may express a live policy through
the function's own state. The stored value is the exact candidate admitted by the rule.

The creation operation checks scope eligibility before accessing the options. An invalid options shape,
unsupported value type, missing or non-callable predicate, or a non-boolean predicate result
throws `TypeError`. A supported initial primitive refused by the predicate throws `RangeError`.
Predicate exceptions propagate. The capability rechecks scope eligibility around calling the
predicate and acquiring cleanup registration. Successful creation establishes the initial value
without notification. Failed acquisition follows the [shared setup guarantees](../index.md#failed-setup).

```ts
import { Scope } from "@luscious-garden/protea-core";
import { Inputting } from "@luscious-garden/protea-components/capabilities/inputting";

const scope = Scope.create();

try {
  const volume = Inputting.create(scope, {
    initialValue: 50,
    accepts: (candidate): candidate is number =>
      typeof candidate === "number" && Number.isInteger(candidate) && candidate >= 0 && candidate <= 100,
  });

  volume.requestValue(75); // { status: "changed" }
  volume.requestValue(75); // { status: "unchanged" }
  volume.requestValue(120); // { status: "rejected", reason: "denied" }
} finally {
  scope.dispose();
}
```

## Requests and observation

`InputtableResultType` uses the immutable `inputtableResultStatuses` vocabulary and its derived
`InputtableResultStatusType`. The shared `ConfirmedValueResultType` describes commitment, equality and refusal for
disposal or occupation. Inputting extends these outcomes with policy denial. Requests
follow this order and use the
[shared reasons](../../shared/index.md#rejection-reasons) for expected refusal.

| Condition | Outcome |
| --- | --- |
| The scope is terminal. | `rejected` with `disposed`. |
| A request or its delivery occupies the capability. | `rejected` with `busy`. |
| The candidate is outside the supported primitive domain. | `TypeError`. |
| The rule throws or returns a non-boolean, including a Promise. | Propagate the exception or throw `TypeError`, respectively. |
| The scope ends during a rule call returning a boolean. | `rejected` with `disposed`. |
| The rule returns `false`. | `rejected` with `denied`. |
| The admitted value equals the current value under `Object.is`. | `unchanged`, without notification. |
| The admitted value differs. | Commit it, notify eligible observers synchronously and return `changed` if delivery completes normally. |

Every active, idle request for a supported primitive consults the rule once, including repeated
values. The capability is busy from validation through delivery and releases this occupation even
after failure. For numeric values admitted by the rule, `Object.is` treats repeated `NaN` as
unchanged and distinguishes positive and negative zero.

Observers receive a frozen `InputtableValueChangeType<Value>` containing `previous` and `current`.
The new value is readable during delivery. Subscriptions are independent, observe future changes
without initial replay and return idempotent releases. The
[shared observation rules](../../shared/index.md#runtime) govern registration order, mutations
during delivery and failure after commitment. Scope finalisation stops later requests and
pending delivery, retires registrations and preserves the last confirmed value. New
subscriptions throw. Disposal of the scope during a change delivery preserves the commitment.
Observer exceptions also preserve it and are reported after eligible callbacks run.

## Component composition

A custom component can compose Inputting on its Core scope to build an editable volume component
with an additional domain member. The class implements the capability's public contract and
delegates live values and bound operations. Core owns creation and finalisation of the instance.

```ts
import { Component, ComponentBase, type ComponentContext } from "@luscious-garden/protea-core";
import { Inputting, type Inputtable } from "@luscious-garden/protea-components/capabilities/inputting";

class Volume extends ComponentBase<{ initialValue: number }> implements Inputtable<number> {
  static readonly identity = Object.freeze({ namespace: "example", name: "volume" });

  readonly #input: Inputtable<number>;
  readonly unit = "%";
  readonly requestValue: Inputtable<number>["requestValue"];
  readonly subscribeValueChange: Inputtable<number>["subscribeValueChange"];

  constructor(context: ComponentContext<{ initialValue: number }>) {
    super(context);

    const { scope, options } = context;
    this.#input = Inputting.create(scope, {
      initialValue: options.initialValue,
      accepts: (candidate): candidate is number =>
        typeof candidate === "number" && Number.isInteger(candidate) && candidate >= 0 && candidate <= 100,
    });

    this.requestValue = this.#input.requestValue.bind(this.#input);
    this.subscribeValueChange = this.#input.subscribeValueChange.bind(this.#input);
  }

  get value(): number {
    return this.#input.value;
  }
}

const volume = Component.create(Volume, { initialValue: 50 });
volume.requestValue(75);
volume.dispose();
```

Each creation owns independent state and subscriptions even when a rule is shared. Core
finalises its instance scope when construction fails. The [Core runtime guide](../../../core/component/runtime/index.md#public-instance)
describes the common instance contract. The
[Input family](../../families/input/index.md#runtime) shares the private confirmed-value runtime
owned by Inputting. Its specialised components supply validation and normalisation.

Use the [generic Input editor](../../families/input/index.md#generic-editor-construction) to create
an owned component with this same admission, request and observation contract.
