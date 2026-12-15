# TextInput

TextInput owns one exact string for the [Input family](../index.md). The model retains whitespace,
Unicode and line endings.

## Construction

Import `TextInput` from `@luscious-garden/protea-components/input/text`. The definition entry
`@luscious-garden/protea-components/definitions/input/text` exports `TextInputDefinition` with
identity `{ namespace: "protea", name: "text-input" }`. It is the same prepared value as
`TextInput.definition`.

`TextInput.create(options?)` accepts an optional `TextInputOptionsType` object. It starts at `""`
when the options or `initialValue` are omitted or `undefined`. Pass a primitive string to set the
initial value. Invalid options or a supplied value of any other type throw `TypeError`. Creation
captures the value once and emits no initial change.

## Requests and observations

`requestValue(next)` accepts primitive strings and throws `TypeError` for other inputs on an
active, idle instance. Exact equality returns `unchanged`. `TextInputValueChangeType` carries
the previous and current strings. See the [common request and observation rules](../index.md#requests-and-observations).

The [note text fields example](../../../../../../../examples/web/README.md#try-the-note-text-fields)
uses separate instances for a native text input and a textarea. The host owns labels, focus,
caret, selection, input method composition and the limits of the strings each control can represent.
