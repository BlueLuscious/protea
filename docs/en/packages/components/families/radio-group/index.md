# RadioGroup

Status: **Portable runtime for optional single selection**

RadioGroup owns a selection over a fixed, ordered list of choices. It can start empty, as
with a note-order preference before the user chooses Title or Most recent. The application
decides how to use the selection and the host supplies the labels and input interaction.

## Construction and ownership

Import `RadioGroup` from `@luscious-garden/protea-components/radio-group`. The Components root
and `/families` export the same frozen factory. Import `RadioGroupDefinition` from
`@luscious-garden/protea-components/definitions/radio-group` or `/definitions` for explicit Core
creation. It has identity `{ namespace: "protea", name: "radio-group" }` and is the same value
as `RadioGroup.definition`.

Both `RadioGroup.create(options)` and `Component.create(RadioGroupDefinition, options)` create
a `RadioGroupInstance` with independent state, registrations and Core lifetime. The caller owns
disposal. The [exports guide](../../exports.md#family-and-definition-entries) lists public values
and types.

```ts
import { RadioGroup } from "@luscious-garden/protea-components/radio-group";

const order = RadioGroup.create({
  choices: [{ key: "title" }, { key: "priority", disabled: true }, { key: "recent" }],
});

const release = order.subscribeSelectionChange(({ previous, current }) => {
  console.log(previous, current);
});

order.requestSelection("title");
order.requestSelection("recent");
release();
order.dispose();
```

Pass a non-null, non-array `RadioGroupOptionsType` object with a non-empty `choices` array.
Each `RadioChoice` has a unique, non-empty string `key` and an optional boolean `disabled` flag.
Construction captures the records in iteration order, copies their declared fields and freezes
the copies and the array. Keys preserve case and spacing. Invalid or duplicate records, an empty
capture and a supplied non-boolean `disabled` flag, including `undefined`, throw `TypeError`.

Omit `initialSelectedKey` to start with `selectedKey === null`. This also permits a group whose
choices are all disabled. A supplied initial key must be a non-empty string. Explicit `undefined`
or `null` throws `TypeError`, and an unknown or disabled initial key throws `RangeError`.
Construction establishes the initial selection without emitting a change.

## Runtime

The [definition](../../../../../../packages/components/src/families/radio-group/api/recipe.definition.ts)
creates a [RadioGroupModel](../../../../../../packages/components/src/families/radio-group/runtime/radio-group.model.ts)
on Core's scope and projects its live getters and bound operations. The model owns the captured
choices, selection and observations. Core assembles the public instance and finalises the new
scope when preparation fails. See the
[Core setup protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

## Requests and observations

Read `choices` and `selectedKey` for the captured list and committed key. Call
`requestSelection(key)` to select another choice. Once a key is selected, requests can retain or
replace it. `radioGroupResultStatuses` supplies the vocabulary for `RadioGroupResultStatusType`
and `RadioGroupResultType`.

| Condition in evaluation order | Outcome |
| --- | --- |
| The instance is disposed. | Return `rejected` with `disposed` before validating the key. |
| A request or change delivery occupies the instance. | Return `rejected` with `busy`, including for repeated or invalid targets. |
| The key is malformed or unknown. | Throw `TypeError` for a malformed key or `RangeError` for an unknown key. |
| The target is already selected. | Return `unchanged` without notification. |
| The target is disabled. | Return `rejected` with `denied` and preserve the selection. |
| The target is enabled and different. | Commit the key, deliver the change and return `changed` if delivery completes normally. |

`subscribeSelectionChange(listener)` observes future effective changes without replay. Each
listener receives a frozen `RadioGroupChangeType` snapshot with `previous: string | null` and
`current: string`. The new key is readable during synchronous delivery. Replacing one selection
with another delivers one transition. Registrations follow the
[shared observation rules](../../shared/index.md#runtime).

Observer failures preserve the committed key and are reported after remaining eligible callbacks.
If an observer disposes the instance after commitment, pending callbacks are cancelled and normal
completion still returns `changed`.

## Finalisation and host ownership

Disposal releases registrations, retains the captured choices and last selected key for reading,
and emits no change. Later requests return `rejected` with `disposed` and new subscriptions throw.
Previously returned releases remain idempotent.

A host maps each choice key to its control and derives the checked state from `selectedKey`.
The host supplies grouping, accessible names, keyboard interaction and focus. The application
owns contextual rules such as requiring a selection in a form. A binding releases the connections
it acquires and leaves disposal of a borrowed model to its owner. See the
[integration boundaries](../../../../project/integration-boundaries.md#models-applications-and-hosts)
and [Components quality guide](../../quality.md#checks).
