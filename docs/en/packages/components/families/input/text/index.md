# TextInput

Status: **Portable editor for exact strings**

TextInput owns one exact string for the [Input family](../index.md). The instance retains whitespace,
Unicode and line endings.

## Construction

Import `TextInput` and `TextInputComponent` from `@luscious-garden/protea-components/input/text`. The class
has identity `{ namespace: "protea", name: "text-input" }`.

`TextInput.create(options?)` accepts an optional `TextInputOptionsType` object. It starts at `""`
when the options or `initialValue` are omitted or `undefined`. Pass a primitive string to set the
initial value. Invalid options or a supplied value of any other type throw `TypeError`. Creation
captures the value once and emits no initial change.

## Requests and observations

`requestValue(next)` accepts primitive strings and throws `TypeError` for other inputs on an
active, idle instance. Exact equality returns `unchanged`. `TextInputValueChangeType` carries
the previous and current strings. See the [common request and observation rules](../index.md#requests-and-observations).

The host owns labels, focus, caret, selection, input method composition and the limits of the
strings each control can represent. See the
[note text fields](../../../../../../../examples/web/README.md#try-the-note-text-fields) and
[native search, password and contact presentations](../../../../../../../examples/web/README.md#try-the-native-text-presentations)
for examples using independent TextInput instances.
