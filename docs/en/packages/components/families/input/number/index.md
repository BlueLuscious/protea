# NumberInput

NumberInput owns one safe integer for the [Input family](../index.md). It can retain a signed
adjustment separately from the host's editing draft.

## Construction

Import `NumberInput` from `@luscious-garden/protea-components/input/number`. The definition entry
`@luscious-garden/protea-components/definitions/input/number` exports `NumberInputDefinition` with
identity `{ namespace: "protea", name: "number-input" }`. It is the same prepared value as
`NumberInput.definition`.

`NumberInput.create(options)` requires a non-null, non-array `NumberInputOptionsType` object with
an explicit `initialValue`. Invalid options, a missing initial value and non-number values throw
`TypeError`. Fractions, `NaN`, infinities and integers outside the safe-integer range throw
`RangeError`. Creation captures the value once, normalises `-0` to `0` and emits no initial change.

## Requests and observations

`requestValue(next)` applies the same value validation and zero normalisation on an active, idle
instance. Equality is checked after normalisation. `NumberInputValueChangeType` carries the
previous and current safe integers. See the [common request and observation rules](../index.md#requests-and-observations).

The [inventory adjustment example](../../../../../../../examples/web/README.md#try-the-inventory-adjustment)
uses a native number input with explicit confirmation and cancellation. The host keeps incomplete
drafts such as a minus sign and sends a numeric candidate when the workflow confirms the draft.
