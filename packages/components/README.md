# Protea Components

Private portable component families and capabilities for Protea.

## Usage

Use the built-in family APIs to create portable instances. For example:

```ts
import { Button } from "@luscious-garden/protea-components/button";

const save = Button.create();
save.activate();
save.dispose();
```

Use the [exports guide](../../docs/en/packages/components/exports.md) for family, definition and
capability imports and explicit construction through Core.

## Documentation

- [Package guide](../../docs/en/packages/components/index.md): boundaries and feature guides.
- [Definitions](../../docs/en/packages/components/families/definitions/index.md): built-in recipes and variants.
- [Core](../../docs/en/packages/core/index.md): construction, scopes and lifetime.

Components depends on `@luscious-garden/protea-core` and builds ES2022 ESM with declarations.
The workspace package is private and unpublished at `0.0.0`. The repository houses the linked
guides and the [workspace setup](../../README.md#development).

## Licence

[ISC](LICENSE).
