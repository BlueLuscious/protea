# Core API

Status: **Public component and scope construction implemented**

The `src/api/` feature exposes frozen `Component` and `Scope` objects for independent component
and lifetime creation.

## Contracts and values

| Contract | Operation | Responsibility |
| --- | --- | --- |
| `ComponentApi` | `Component.create(component, options)` | Constructs the supplied component class with an independent lifetime. |
| `ScopeApi` | `Scope.create()` | Creates an independent `ComponentScope` for cleanup ownership. |

Annotate the constructor's context with `ComponentContext<Options>` or extend
`ComponentBase<Options>` to infer creation options. Supply the options argument explicitly,
using `undefined` for a component accepting `void` options. The result has the concrete instance's
type, including the common `ComponentInstance` contract. Use `ComponentType<Options, Instance>`
to annotate a constructor directly. For a union of component classes with different option
domains, specify the common options type when inference cannot determine it.
See the [component contracts](../component/index.md#contracts)
for its authoring surface.

## Usage

The package README demonstrates [using the base class](../../../../../packages/core/README.md#using-the-base-class)
and [implementing the instance contract](../../../../../packages/core/README.md#implementing-the-instance-contract).
Both use the same `Component.create` operation. For standalone scopes, see the
[lifetime guide](../lifetime/index.md#construction-and-extension-boundary).

### Generic components

A generic component describes both the options and the members of the resulting instance. The
same component class can be specialised at each creation.

```ts
import {
  Component,
  ComponentBase,
  type ComponentContext,
} from "@luscious-garden/protea-core";

class ValueComponent<Value> extends ComponentBase<{ value: Value }> {
  static readonly identity = Object.freeze({ name: "value" });
  readonly value: Value;

  constructor(context: ComponentContext<{ value: Value }>) {
    super(context);
    this.value = context.options.value;
  }
}

const numeric = Component.create<{ value: number }, ValueComponent<number>>(
  ValueComponent, { value: 5 },
);
const text = Component.create(ValueComponent<string>, { value: "five" });

numeric.value.toFixed();
text.value.toUpperCase();
numeric.dispose();
text.dispose();
```

## Package exports

Only the root `"."` export is public. Its exact runtime values are:

- `Component`
- `ComponentBase`
- `Scope`
- `componentLifecycleStates`

The root also exposes the public contracts and types documented by the
[feature map](../index.md#documentation). Package feature and runtime imports are private.

## Failure

The [construction runtime](../component/runtime/index.md#construction-and-failed-preparation) owns
validation and scope finalisation when component creation fails.
