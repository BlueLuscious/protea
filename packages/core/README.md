# @luscious-garden/protea-core

Private, dependency-free ES2022 ESM foundation for portable component construction, independent
lifetimes and cleanup. Examples use the local package's public root.

## Usage

### Using the base class

`ComponentBase` supplies identity, lifecycle and disposal. A subclass adds its concrete behaviour.

```ts
import {
  Component,
  ComponentBase,
  type ComponentContext,
} from "@luscious-garden/protea-core";

class Notice extends ComponentBase<string> {
  static readonly identity = Object.freeze({ name: "notice" });
  readonly message: string;

  constructor(context: ComponentContext<string>) {
    super(context);

    if (typeof context.options !== "string") {
      throw new TypeError("A notice message must be a string.");
    }

    this.message = context.options;
  }
}

const notice = Component.create(Notice, "Saved");
notice.message;
notice.dispose();
```

### Implementing the instance contract

A class can implement `ComponentInstance` directly and delegate lifecycle and cleanup to the
supplied scope.

```ts
import {
  Component,
  type ComponentContext,
  type ComponentIdentity,
  type ComponentInstance,
  type ComponentLifecycleType,
  type ComponentScope,
} from "@luscious-garden/protea-core";

class Notice implements ComponentInstance {
  static readonly identity = Object.freeze({ name: "notice" });
  readonly #scope: ComponentScope;
  readonly identity: ComponentIdentity;
  readonly dispose: () => void;
  readonly message: string;

  constructor({ identity, scope, options }: ComponentContext<string>) {
    if (typeof options !== "string") {
      throw new TypeError("A notice message must be a string.");
    }

    this.#scope = scope;
    this.identity = identity;
    this.dispose = scope.dispose;
    this.message = options;
  }

  get lifecycle(): ComponentLifecycleType {
    return this.#scope.lifecycle;
  }
}

const notice = Component.create(Notice, "Saved");
notice.message;
notice.dispose();
```

Both examples construct the supplied class on a fresh scope. Consumers receive the concrete
instance and own its disposal. The [component runtime](../../docs/en/packages/core/component/runtime/index.md)
owns construction and validation guarantees.

### Standalone scope

```ts
import { Scope } from "@luscious-garden/protea-core";

const scope = Scope.create();
const resources = new Set(["resource"]);

scope.addCleanup(() => resources.clear());
scope.dispose();
resources.size;
```

The [lifetime guide](../../docs/en/packages/core/lifetime/index.md) owns cleanup and disposal semantics.

## Documentation

- [Package guide](../../docs/en/packages/core/index.md): public responsibilities and feature guides.
- [API](../../docs/en/packages/core/api/index.md): construction signatures, generic authoring and exports.
- [Quality](../../docs/en/packages/core/quality.md): runtime, declaration and packed-consumer conformance.
- [Quality baseline](../../docs/en/packages/core/quality-baseline.md): representative construction, distribution and resource measurements.
- [Tooling](../../docs/en/tooling/index.md): contributor prerequisites and verification.

## Licence

Software and documentation follow [ISC](LICENSE).
