# PositiveNumberInput

Status: **Portable editor for a strictly positive number**

PositiveNumberInput owns one confirmed number greater than zero. It is a fixed-sign member of
the [Input family](../index.md) and has its own component identity.

## Construction

Import `PositiveNumberInput` and `PositiveNumberInputComponent` from
`@luscious-garden/protea-components/input/positive-number`. The class has identity
`{ namespace: "protea", name: "positive-number-input" }`.

`PositiveNumberInput.create(options)` requires a `PositiveNumberInputOptionsType` object with an
explicit `initialValue`. The default domain admits positive finite numbers, including fractions.
Pass `domain: "safe-integer"` to require a positive safe integer. The member fixes the sign for
both creation routes and throws `TypeError` if a caller supplies a defined `sign` option.
Zero, including `-0`, is outside its domain and throws `RangeError`.

```ts
import { Component } from "@luscious-garden/protea-core";
import {
  PositiveNumberInput,
  PositiveNumberInputComponent,
} from "@luscious-garden/protea-components/input/positive-number";

const length = PositiveNumberInput.create({ initialValue: 2.5 });
const count = Component.create(PositiveNumberInputComponent, {
  initialValue: 1,
  domain: "safe-integer",
});

length.requestValue(0.5);
length.dispose();
count.dispose();
```

## Value and requests

The member exposes the shared `NumberInputInstance` contract. The
[numeric request rules](../number/index.md#requests-and-observations) apply to the fixed positive
domain. Invalid requests preserve the confirmed value. For quantities that can reach zero,
use [NumberInput](../number/index.md#construction) with `sign: "non-negative"`.

The [numeric domains example](../../../../../../../examples/web/README.md#try-the-numeric-domains)
connects a positive measurement to a native number input and keeps draft editing in the host.
