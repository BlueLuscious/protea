# Core API

Status: **Public component and scope construction implemented**

The `src/api/` feature exposes frozen `Component` and `Scope` objects. Their public contracts
describe reusable definition preparation, independent instance creation and standalone scopes.

## Contracts and values

| Contract | Operation | Responsibility |
| --- | --- | --- |
| `ComponentApi` | `Component.define(input)` | Prepares a frozen definition from a `ComponentDefinitionInput`. |
| `ComponentApi` | `Component.create(definition, options)` | Constructs an active model instance with the exact prepared definition and an independent lifetime. |
| `ScopeApi` | `Scope.create()` | Creates an independent `ComponentScope` for cleanup ownership. |

`define` captures the identity and model constructor, retaining the relationship between its
options and public members. Declare the constructor's scope and options types to enable
inference. `create` requires options unless their type accepts `undefined`. A constructor without
options uses the `void` default. For a generic model, supply the concrete options and surface
types to `create` when inference alone cannot preserve the desired type.

The return type combines `ComponentInstance` with the model's public members.
See the [component contracts](../component/index.md#contracts) and the
[construction runtime](../component/runtime/index.md) for validation, descriptors and failure rules.

## Usage

This definition requires a message for each creation.

```ts
import { Component, type ComponentScope } from "@luscious-garden/protea-core";

class NoticeModel {
  readonly #message: string;

  constructor(_scope: ComponentScope, options: { message: string }) {
    const message = options?.message;

    if (typeof message !== "string") {
      throw new TypeError("A notice message must be a string.");
    }

    this.#message = message;
  }

  get message(): string {
    return this.#message;
  }
}

const noticeDefinition = Component.define({
  identity: { namespace: "my-ui", name: "notice" },
  model: NoticeModel,
});

const notice = Component.create(noticeDefinition, { message: "Saved" });
notice.message;
notice.dispose();
```

The example captures the message per creation and leaves it readable after disposal. See the
[cleanup example](../component/index.md#construction-and-extension-boundary) for standalone scopes.

## Package exports

The public `"."` entry of `@luscious-garden/protea-core` exposes these runtime values:

- `Component`
- `Scope`
- `componentLifecycleStates`

The same entry exposes public feature contracts and types, as documented by the
[feature map](../index.md#documentation). Package feature and runtime imports are private.
The [Components API guide](../../components/exports.md) covers the built-in family and
capability entry points.
