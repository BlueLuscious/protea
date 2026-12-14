# TextField

Status: **Portable runtime for an observable string value**

TextField owns one editable string. An application can use it for a note title or body and
observe changes as they commit. The host owns editing interaction and the application owns
effects such as saving or discarding the note.

## Construction and ownership

Import `TextField` from `@luscious-garden/protea-components/text-field`. The Components root
and `/families` export the same frozen factory. Import `TextFieldDefinition` from
`@luscious-garden/protea-components/definitions/text-field` or `/definitions` for explicit Core
construction. It has identity `{ namespace: "protea", name: "text-field" }` and is the same value
as `TextField.definition`.

Both `TextField.create(options?)` and `Component.create(TextFieldDefinition, options?)` create a
`TextFieldInstance` with independent state, registrations and Core lifetime. The caller owns
disposal. The [exports guide](../../exports.md#family-and-definition-entries) lists public values
and types.

```ts
import { TextField } from "@luscious-garden/protea-components/text-field";

const title = TextField.create({ initialValue: "Release notes" });
const release = title.subscribeValueChange(({ current }) => {
  console.log(current);
});

title.requestValue("Draft release notes");
release();
title.dispose();
```

Pass `TextFieldOptionsType` as an optional non-null, non-array options object.
Omission or `undefined` for `initialValue` selects `""`. Other values must be primitive strings.
Invalid options or initial values throw `TypeError`. Construction captures the initial value
once and emits no initial change. The model retains strings exactly, including whitespace,
Unicode and line endings.

## Runtime

The [definition](../../../../../../packages/components/src/families/api/text-field/recipe.definition.ts)
creates a [TextFieldModel](../../../../../../packages/components/src/families/text-field/runtime/text-field.model.ts)
on Core's scope and projects its live getter and bound operations. The model supplies its
string validation to the [shared committed-value runtime](../../shared/index.md#runtime). The
[instance contract](../../../../../../packages/components/src/families/text-field/contracts/text-field-instance.contract.ts)
combines that surface with Core's common members. Core finalises the new scope when preparation
fails. See the [Core setup protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation).

## Requests and observations

Read the current committed string through `value`. `requestValue(next)` checks these conditions
in order.

| Condition | `TextFieldResultType` |
| --- | --- |
| The instance is disposed. | `rejected` with `disposed`. |
| A change delivery occupies the instance. | `rejected` with `busy`. |
| The requested value is anything other than a primitive string. | Throw `TypeError`. |
| The requested string exactly equals the current value. | `unchanged` without notification. |
| The requested string differs. | Commit the value, deliver the change and return `changed`. |

`subscribeValueChange(listener)` observes subsequent effective changes. Each listener receives
a frozen `TextFieldValueChangeType` snapshot with `previous` and `current` strings and can read
the committed value through `value`. The model stays occupied through synchronous delivery.
Registrations deliver and release independently under the
[shared observation rules](../../shared/index.md#runtime).

Observer exceptions propagate after remaining eligible callbacks have run. The change remains
committed. If an observer disposes the instance after commitment, pending callbacks are cancelled
and normal completion still returns `changed`.

## Finalisation and host ownership

Disposal releases registrations and keeps the last value readable. Later requests return
`rejected` with `disposed` and new subscriptions throw. Existing releases remain idempotent and
finalisation emits no change.

A host owns native value projection, labels, focus, caret, selection and input method
composition. It defines which strings its control can represent under the
[integration boundaries](../../../../project/integration-boundaries.md#models-applications-and-hosts).
The [note text fields example](../../../../../../examples/web/README.md#try-the-note-text-fields)
uses a native text input for the title and a textarea for the body.
The [Components quality guide](../../quality.md#checks) owns portable runtime and packed-consumer
evidence.
