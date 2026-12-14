# Components

Status: **Private Accordion, Button, Modal, NumberField, Select, Sidebar, Switch, Tabs, TextField and capability runtimes**

`@luscious-garden/protea-components` owns Protea's portable built-in families and reusable
capabilities. Accordion, Button, Modal, NumberField, Select, Sidebar, Switch, Tabs and TextField have
prepared definitions and create live instances.

## Boundary

Components is ESM-only and emits ES2022 JavaScript and declarations to its owned `dist/`. Its
root resolves declarations to `dist/index.d.ts` and runtime imports to `dist/index.js`. The
[manifest](../../../../packages/components/package.json) maps family, definition and capability
entries to their emitted modules. The exact `/families`, `/definitions` and `/capabilities`
entries collect the family exports, prepared definitions and capability exports respectively.
The root reuses the family and capability aggregates.
The [exports guide](exports.md#package-exports) lists the supported entries and named exports.
Physical source and build paths remain internal. The package is private at `0.0.0`.

The manifest declares `sideEffects: false` so bundlers can omit unused Components modules.
Importing them prepares exports without creating component instances or acquiring host resources.
Review the declaration if a module introduces an effect that consumers rely on at import time.

Components depends on the public root of [Core](../core/index.md) for definition-based
construction, lifetime and cleanup. Core remains independently consumable. The workspace
manifest declares Core through `workspace:*`, and the packed manifest records the concrete Core
version. The [workspace tooling](../../tooling/workspace/index.md) owns compilation order and
generated output.

The package models behaviour without Node, DOM or framework types. The
[integration boundaries](../../project/integration-boundaries.md) own concrete host and provider
responsibilities.

## Documentation

| Page | Owns |
| --- | --- |
| [API and Exports](exports.md) | Public package entries, available symbols and usage. |
| [Capabilities](capabilities/index.md) | Activation, individual and exclusive opening, checking and determinate progress over a borrowed lifetime. |
| [Definitions](families/api/definitions/index.md) | Recipe placement, setup and surfaces for built-in families and variants. |
| [Component Families](families/index.md) | Accordion, Button, Modal, NumberField, Select, Sidebar, Switch, Tabs and TextField behaviour and contracts. |
| [Shared](shared/index.md) | Result-status composition, rejection and observation-release contracts, listener delivery and committed-value runtime. |
| [Quality](quality.md) | Runtime, declaration and packed-consumer evidence. |
