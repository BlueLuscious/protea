# Components

Status: **Private component family and capability runtimes**

`@luscious-garden/protea-components` owns Protea's portable built-in families and reusable
capabilities. Each concrete [family or variant](families/index.md) exposes a concrete component
class and a frozen creation API that creates live instances through Core.

## Boundary

Components is ESM-only and emits ES2022 JavaScript and declarations to its owned `dist/`. Its
root resolves declarations to `dist/index.d.ts` and runtime imports to `dist/index.js`. The
[manifest](../../../../packages/components/package.json) maps family and capability
entries to their emitted modules. The exact `/families` and `/capabilities` entries collect their respective public exports.
Each `/families/<family>` entry collects the component classes, member APIs and types of that
family and its variants.
The root reuses the family and capability aggregates.
The [exports guide](exports.md#package-exports) lists the supported entries and named exports.
Physical source and build paths remain internal. The package is private at `0.0.0`.

The manifest declares `sideEffects: false` so bundlers can omit unused Components modules.
Importing them loads the component classes and family and capability APIs without creating
component instances or acquiring host resources.
Review the declaration if a module introduces an effect that consumers rely on at import time.

Components depends on the public root of [Core](../core/index.md) for class-based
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
| [Capabilities](capabilities/index.md) | Activation, individual, exclusive and multiple opening, checking, confirmed-value editing and determinate progress over a borrowed lifetime. |
| [Component Families](families/index.md) | Built-in family behaviour and contracts. |
| [Shared](shared/index.md) | Result-status composition, rejection and observation-release contracts, and listener delivery. |
| [Quality](quality.md) | Runtime, declaration and packed-consumer evidence. |
| [Quality Baseline](quality-baseline.md) | Representative construction, operation, distribution and resource measurements. |
