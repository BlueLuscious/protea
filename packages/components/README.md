# Protea Components

Private portable component families and capabilities for Protea.

## Usage

Use a concrete component's convenience factory or pass the component class and options to Core.

```ts
import { Component } from "@luscious-garden/protea-core";
import { ButtonComponent, ButtonFactory } from "@luscious-garden/protea-components/button";

const save = ButtonFactory.create();
const submit = Component.create(ButtonComponent, { initialDisabled: true });

save.activate();
save.dispose();
submit.dispose();
```

Use the [exports guide](../../docs/en/packages/components/exports.md) for family and
capability imports and explicit construction through Core.

## Documentation

- [Package guide](../../docs/en/packages/components/index.md): boundaries and feature guides.
- [Component families](../../docs/en/packages/components/families/index.md): component classes, variants and authoring conventions.
- [Core](../../docs/en/packages/core/index.md): construction, scopes and lifetime.

Components depends on `@luscious-garden/protea-core` and builds ES2022 ESM with declarations.
The workspace package is private and unpublished at `0.0.0`. The repository houses the linked
guides and the [workspace setup](../../README.md#development).

## Licence

[ISC](LICENSE).
