# Protea Project

Status: **Private Core and Components packages with portable component models**

## Purpose and authority

Protea is Garden's independent UI component library. Its direction includes component behaviour,
accessibility, composition and optional presentation. A portable foundation supports the product;
concrete integrations consume public contracts at their own boundaries.

Garden's [Protea record](https://github.com/BlueLuscious/garden/blob/master/docs/en/products/protea/index.md)
owns ecosystem identity and accepted direction. The
[ecosystem authority](https://github.com/BlueLuscious/garden/blob/master/docs/en/ecosystem.md)
owns cross-product relationships. Protea owns its actual APIs, implementation, packages, tooling
and releases; a Garden summary does not establish an implemented or published product API.

## Current scope

The private [core package](../packages/core/index.md) provides `ComponentBase`,
`Component.create` and `Scope.create` through one root export with JavaScript and declarations.
Its [API guide](../packages/core/api/index.md) owns usage and exports. Its
[component guide](../packages/core/component/index.md) owns the construction contracts and the
[lifetime guide](../packages/core/lifetime/index.md) owns lifetime and cleanup registration.
The [Components package](../packages/components/index.md) uses Core to build component instances
and scope activation, individual, exclusive and multiple opening, checking, confirmed-value
editing, progress with fixed or discoverable totals and bounded measurements. The
[family guides](../packages/components/families/index.md) own their state, construction and ownership.
[Component direction](component-direction.md) owns independent Sidebar axes and wider composition
questions.
The [web example](../../../examples/web/README.md) connects those models to native HTML, including
Checkbox instances presented as a native checkbox and a switch. Its
[theme case](../../../examples/web/README.md#try-theme-selection) uses Select with an application-owned
preference. Its [note panels](../../../examples/web/README.md#try-the-note-panels) use local Tabs
selection and manual host activation.
The bindings are local to the example. [Integration boundaries](integration-boundaries.md)
describe the responsibilities of concrete hosts and the direction for optional presentation
and providers.

The [tooling guide](../tooling/index.md) owns contributor pins, scripts and checking limits.
[Workspace tooling](../tooling/workspace/index.md) owns output production. Package evidence
lives with [Core quality](../packages/core/quality.md) and
[Components quality](../packages/components/quality.md).

## Public contract changes

The development contract covers the public package entries, their signatures and the guarantees
documented at their owners. It includes lifetime and resource ownership, state authority,
operation results, failure behaviour and the timing and order of observations. Changing one of
these guarantees can break a consumer even when its code still type-checks.

An incompatible change requires maintainer acceptance before implementation. Document the
concrete case, the affected contracts and consumers, the migration path and the checks that
will exercise the new behaviour. Verify public types and runtime behaviour against built
packages and verify changed host guarantees in the named environment. Use the
[repository checks](../tooling/index.md#current-verification) for their documented coverage.

These rules apply to the current private packages. A release records its versions and support
claims against its [reviewed source and artefacts](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#approval-and-publication-evidence).

## Shared rules adoption

Protea follows the applicable
[Garden shared project rules](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md),
including the TypeScript/JavaScript profile. Protea has no approved
[exceptions](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#exceptions).

### Actual enforcement

The [tooling guide](../tooling/index.md#current-verification) records the local checks and
manual review. The [automation guide](../tooling/automation/index.md) owns the platform matrix
and hosted checks. Use separate [host evidence](integration-boundaries.md) for accessible
interaction.

## Contributing

Follow Garden's [scope and permissions](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#scope-and-permissions),
[documentation links](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#cross-project-links)
and [handover](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#commit-proposals-and-handover)
rules. The maintainer performs Git delivery and publication for Protea.

## Licence

Protea software and documentation follow [ISC](../../../LICENSE).
