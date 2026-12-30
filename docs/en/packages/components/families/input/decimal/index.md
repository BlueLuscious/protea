# DecimalInput

Status: **Portable editor for an exact decimal string**

DecimalInput owns one confirmed decimal in the [Input family](../index.md). Its value and
change snapshots are strings, which preserve every admitted digit and the number of
fractional digits. A value such as `"9007199254740993.01"` can travel as a JSON string or a
form field without a numeric conversion.

## Construction

Import `DecimalInput` and `DecimalInputComponent` from
`@luscious-garden/protea-components/input/decimal`. The class has identity
`{ namespace: "protea", name: "decimal-input" }`. The family factory and direct Core creation
both accept `DecimalInputOptionsType`. Each call creates a fresh instance with its own
lifetime.

| Option | Accepted values | Default |
| --- | --- | --- |
| `initialValue` | A primitive decimal string admitted by the scale and sign rules. | Required. |
| `scale` | A non-negative safe integer giving the exact number of fractional digits. Scale zero requires a whole-number string. | Accept the submitted scale. |
| `sign` | `"any"` admits both signs and zero. `"positive"` requires `> 0`. `"non-negative"` admits zero and positive values. | `"any"` |

Construction captures the options and emits no initial change. A malformed options object,
an invalid selector or a missing or non-string initial value throws `TypeError`. A string
outside the selected rules throws `RangeError`.

```ts
import { DecimalInput } from "@luscious-garden/protea-components/input/decimal";

const amount = DecimalInput.create({ initialValue: "9007199254740993.01", scale: 2 });
amount.requestValue("9007199254740993.02");
const payload = JSON.stringify({ amount: amount.value });
amount.dispose();
```

## Representation and equality

The text uses ASCII digits, an optional minus sign and, when present, a literal decimal
point with at least one fractional digit. The whole part is required and uses a single
`0` or a non-zero digit followed by digits. Whitespace, a leading plus sign, redundant
leading zeroes, digit grouping, scientific notation and incomplete drafts fall outside
this syntax.

Zero follows the same sign rule at every admitted scale. For example, the positive rule
rejects `"-0.00"`, and the non-negative rule admits it. The model drops the minus sign
from admitted zero and retains the fractional digits. Requests compare the resulting
strings. With no fixed scale, `"1.5"` and `"1.50"` are distinct confirmed values.

With `scale: 2`, `"2.00"` qualifies and `"2"`, `"2.0"` and `"2.001"` fall outside
the scale. The component preserves admitted digits. The application owns rounding and
arithmetic, and the host may prepare a complete draft before requesting a value.

## Requests and observations

`requestValue(next)` validates eligible requests against the captured scale and sign.
A non-string throws `TypeError`. A malformed decimal string or a string outside those rules
throws `RangeError`. Both preserve the confirmed value. Effective changes deliver frozen
`DecimalInputValueChangeType` snapshots carrying the `previous` and `current` strings.
Disposal and reentrant requests follow the
[common request and observation rules](../index.md#requests-and-observations).

## Standalone rules

Import `DecimalRules` and `DecimalRulesOptionsType` from
`@luscious-garden/protea-components/input/decimal/rules`. Its `accepts(value, options?)`
operation applies the same syntax, scale and sign rules to an unknown value. It returns
`false` for an inadmissible value and throws `TypeError` for invalid options. Optional
rule options use the same defaults as the component and omit the initial value.

```ts
import { DecimalRules } from "@luscious-garden/protea-components/input/decimal/rules";

function admitsAmount(value: unknown): boolean {
  return DecimalRules.accepts(value, { scale: 2, sign: "non-negative" });
}
```

A receiving application can pass a decoded form field to the rule before authorising and
saving it. The rule checks admission and leaves the supplied value untouched.

## Host workflow

The [exact decimal amount example](../../../../../../../examples/web/README.md#try-the-exact-decimal-amount)
keeps drafts in a text control with a decimal keyboard hint. The host can pad a complete
draft from `2` to `2.00` on confirmation while preserving the digits the user entered.
The confirmed value always uses the selected scale.
