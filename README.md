# Protea

Protea is Garden's standalone UI component library project. It aims to provide reusable
component behaviour, accessibility and composition with optional presentation and integrations.

The [package guide](docs/en/packages/index.md) introduces the private Core and Components packages.
Core provides definition-based construction, independent lifetimes and cleanup. Components
provides built-in families and reusable capabilities on that foundation.

## Usage

Use the [Core API guide](docs/en/packages/core/api/index.md#usage) to define and create a custom
component, or the [Components API guide](docs/en/packages/components/api/index.md#usage) to create
an instance from a built-in family. Both packages build ES2022 ESM with declarations and remain
private and unpublished.

Follow the [local web example](examples/web/README.md) to try Components with native HTML.
The [integration guide](docs/en/project/integration-boundaries.md) describes host responsibilities
and optional integrations.

## Development

Use the Node version in [.node-version](.node-version) and the package manager pinned in
[package.json](package.json):

```sh
pnpm install --frozen-lockfile
pnpm run verify
```

The [tooling guide](docs/en/tooling/index.md) owns actual commands, prerequisites and coverage.
Verification builds isolated candidates and uses owned temporary directories.

## Documentation

- [Documentation home](docs/en/index.md): canonical guides and subject ownership.
- [Packages](docs/en/packages/index.md): actual package set and current capabilities.
- [Project](docs/en/project/index.md): product direction, shared rules and contribution.
- [Repository tooling](docs/en/tooling/index.md): contributor infrastructure and checking limits.
- [Repository automation](docs/en/tooling/automation/index.md): CI and Discord configuration.
- [Garden product direction](https://github.com/BlueLuscious/garden/blob/master/docs/en/products/protea/index.md): ecosystem responsibility and optional integrations.
- [Shared engineering rules](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md): applicable Garden conventions.

## Licence

Software and documentation follow [ISC](LICENSE).
