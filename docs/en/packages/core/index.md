# Core

Status: **Private portable construction, lifetime and cleanup**

`@luscious-garden/protea-core` owns Protea's portable component foundation. Its public root
exposes direct component construction, a reusable component base, standalone scopes and the lifecycle
vocabulary. Production TypeScript owns signatures, and these guides describe their semantics and
responsibilities.

## Boundary

The package is ESM-only and emits ES2022 JavaScript plus declarations to its owned `dist/`.
Its root export resolves types to `dist/index.d.ts` and JavaScript to `dist/index.js`.
The package exposes only the root entry. Version `0.0.0` is private and unpublished.

Core has no production dependencies and requires no implicit Node, DOM or framework types.
The [workspace tooling guide](../../tooling/workspace/index.md) owns the build and its outputs.

[Components](../components/index.md) depends on the public Core root for construction and
lifetime. Applications can use Core alone to define their own components. The
[integration guide](../../project/integration-boundaries.md) owns host and provider boundaries.

## Documentation

| Page | Owns |
| --- | --- |
| [API](api/index.md) | `Component` and `Scope` operations, usage and exact root exports. |
| [Component](component/index.md) | Component identity, instance and context contracts, the constructor type and authoring. |
| [Component Runtime](component/runtime/index.md) | Direct component construction, validation, common instance members and failure handling. |
| [Lifetime](lifetime/index.md) | Independent lifetimes, scopes and cleanup registration. |
| [Quality](quality.md) | Runtime, declaration and packed-consumer evidence. |
| [Quality Baseline](quality-baseline.md) | Representative construction, distribution and resource measurements. |
