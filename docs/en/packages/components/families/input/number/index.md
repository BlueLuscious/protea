# NumberInput

Status: **Portable editor for a finite number**

NumberInput owns one confirmed number for the [Input family](../index.md). The default domain
accepts finite numbers of either sign, including zero and fractions. Choose narrower rules when
the application needs an integer or a sign restriction.

## Construction

Import `NumberInput` and `NumberInputComponent` from
`@luscious-garden/protea-components/input/number`. The class has identity
`{ namespace: "protea", name: "number-input" }`.

`NumberInput.create(options)` requires a non-null, non-array `NumberInputOptionsType` object with
an explicit `initialValue`. Direct Core creation uses the same options. Construction captures the
options, normalises `-0` to `0` after admission and emits no initial change.

| Option | Accepted values | Default |
| --- | --- | --- |
| `initialValue` | A primitive number in the selected domain and sign. | Required. |
| `domain` | `"finite"` admits finite `number` values. `"safe-integer"` admits only safe integers. | `"finite"` |
| `sign` | `"any"` admits both signs and zero. `"positive"` requires `> 0`. `"non-negative"` requires `>= 0`. | `"any"` |

The finite domain admits the represented JavaScript `number`, including values outside the safe
integer range. The safe-integer domain also requires the value to be within that range and have
no fractional part. Both domains exclude `NaN` and infinities. A malformed options object, an
invalid selector, a missing initial value or a non-number value throws `TypeError`. A number that
fails the selected rules throws `RangeError`.

To retain the previous signed safe-integer behaviour, pass `domain: "safe-integer"`. Combine
it with `sign: "non-negative"` for a stock quantity that can reach zero.

```ts
import { NumberInput } from "@luscious-garden/protea-components/input/number";

const offset = NumberInput.create({ initialValue: -1.5 });
const adjustment = NumberInput.create({ initialValue: -2, domain: "safe-integer" });
const stock = NumberInput.create({ initialValue: 0, domain: "safe-integer", sign: "non-negative" });

offset.dispose();
adjustment.dispose();
stock.dispose();
```

Use [PositiveNumberInput](../positive-number/index.md) when the editor must have a fixed
positive rule and its own component identity.
[DecimalInput](../decimal/index.md) preserves exact decimal digits and fractional scale for
workflows that depend on both.

## Requests and observations

`requestValue(next)` applies the captured domain and sign on an active, idle instance. It throws
`TypeError` for a non-number and `RangeError` for a number outside those rules. Equality is checked
after zero normalisation. `NumberInputValueChangeType` carries the previous and current numbers.
See the [common request and observation rules](../index.md#requests-and-observations).

## Standalone rules

Import `NumberRules` from `@luscious-garden/protea-components/input/number/rules` to check a
decoded value independently of component creation and lifetime. Each method accepts `unknown`
and returns a boolean without coercion. The checks preserve the original value. Positive
admission excludes both signs of zero and non-negative admission includes both.

| Method | Admits |
| --- | --- |
| `isFinite(value)` | A finite primitive `number`. |
| `isSafeInteger(value)` | A primitive `number` within the safe-integer domain. |
| `isPositive(value)` | A finite primitive `number` strictly greater than zero. |
| `isNonNegative(value)` | A finite primitive `number` greater than or equal to zero. |

```ts
import { NumberRules } from "@luscious-garden/protea-components/input/number/rules";

function admitsStock(value: unknown): boolean {
  return NumberRules.isSafeInteger(value) && NumberRules.isNonNegative(value);
}
```

The application owns decoding, authorisation and business effects. A receiving server can apply
the same rules to a decoded submission before saving it.

## Host workflow

The host owns incomplete drafts, formatting and native constraints such as `min`, `max` and
`step`. The [inventory adjustment](../../../../../../../examples/web/README.md#try-the-inventory-adjustment)
retains a signed safe integer. The
[numeric domains example](../../../../../../../examples/web/README.md#try-the-numeric-domains)
exercises a fractional offset, a positive measurement and non-negative stock.
