# ColourInput

Status: **Portable editor for opaque sRGB colours**

ColourInput owns one confirmed colour for the [Input family](../index.md). Independent hosts
can read the same canonical string while keeping their own editing drafts.

## Construction

Import `ColourInput` and `ColourInputComponent` from
`@luscious-garden/protea-components/input/colour`. The class has identity
`{ namespace: "protea", name: "colour-input" }`. The frozen member API satisfies
`ColourInputApi` and the live instance implements `ColourInputInstance`.

`ColourInput.create(options)` requires a `ColourInputOptionsType` object with an explicit
`initialValue`. Malformed options and a missing or non-string initial value throw `TypeError`.
An initial string outside the colour domain throws `RangeError`. Construction normalises the
initial value and emits no change.

```ts
import { ColourInput } from "@luscious-garden/protea-components/input/colour";

const accent = ColourInput.create({ initialValue: "#3566A8" });
accent.value; // "#3566a8"
accent.requestValue("#284775");
accent.dispose();
```

## Values, requests and observations

The value starts with `#` followed by exactly six ASCII hexadecimal digits. The three pairs
represent the red, green and blue channels of an opaque sRGB colour. Requests accept either
letter case and read back as lower-case `#rrggbb`. Empty strings, shorthand hex, alpha
channels, CSS colour names and other colour spaces fall outside the domain.

`requestValue(candidate)` checks lifetime and occupation before validating the candidate. An
active, idle instance throws `TypeError` for a non-string and returns `rejected` with reason
`denied` for a string outside the domain. Refusal preserves the confirmed colour and emits no
change. Equivalent spellings return `unchanged`. An effective change delivers one synchronous
snapshot with canonical `previous` and `current` values to each eligible subscriber. The
[common Input rules](../index.md#requests-and-observations) own request order, observer failures
and finalisation.

The host owns editing and presentation. The [accent colour example](../../../../../../../examples/web/README.md#try-the-accent-colour)
uses a native colour control with explicit actions to apply or cancel a draft.
