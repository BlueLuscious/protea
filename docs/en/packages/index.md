# Protea Packages

Status: **Private Core and Components packages**

| Package | Distribution | Responsibility |
| --- | --- | --- |
| [Core](core/index.md) | Private | Portable component construction, standalone scopes, lifetime and cleanup. |
| [Components](components/index.md) | Private | Built-in portable component families and reusable capabilities. |

## Production dependencies

Arrows point from a package to its direct runtime dependencies.

```text
Components -> Core
Core       -> (none)
```

Components consumes the public Core root. Both packages emit ES2022 ESM and declarations.
The [Core API](core/api/index.md) and [Components exports](components/exports.md#package-exports)
own their respective public entries. The [workspace tooling](../tooling/workspace/index.md)
owns the build producers and their output boundaries.

## Documentation ownership

Each package guide identifies its public API, contracts and responsible features. Its quality
guide owns conformance evidence, and its comparison baseline owns representative measurements
and interpretation limits. The local versions identify private workspace packages. The
[project guide](../project/index.md) owns product direction and the
[tooling guide](../tooling/index.md) owns build and verification commands.
