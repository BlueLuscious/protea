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

The private [core package](../packages/core/index.md) provides `Component.define`,
`Component.create` and `Scope.create` through one root export with JavaScript and declarations.
Its [API guide](../packages/core/api/index.md) owns usage and exports. Its
[component guide](../packages/core/component/index.md) owns the contracts, lifetime and cleanup
registration. The [Components package](../packages/components/index.md) uses Core for activation,
individual and exclusive opening, checking and determinate progress over borrowed scopes and
to build Accordion, Button, Modal, Select, Sidebar, Switch and Tabs instances from their prepared
definitions. The
[family guides](../packages/components/components/index.md)
own their state, construction and ownership.
[Component direction](component-direction.md) owns independent Sidebar axes and wider composition
questions.
The [web example](../../../examples/web/README.md) connects Accordion, Button, Modal, Select, Sidebar,
Switch and Tabs to native HTML. Its [theme case](../../../examples/web/README.md#try-theme-selection)
uses Select with an application-owned preference. Its
[note panels](../../../examples/web/README.md#try-the-note-panels) use local Tabs selection and
manual host activation.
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
including the TypeScript/JavaScript profile. Shared policy remains with Garden; compatible
product-specific decisions stay at their narrowest Protea owner.

No shared-rule exception is approved by this adoption. A future exception requires explicit
maintainer acceptance through [Garden's procedure](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#exceptions).
A Protea decision cannot silently change another product's public contract or ecosystem boundary.

### Actual enforcement

The current gate combines focused lint, strict production type checks, manifest/config
formatting, bounded-build tests, public component/capability runtime tests and fresh package consumers.
Accessible host interaction still requires separate evidence. The exact
[coverage](../tooling/index.md#current-verification) distinguishes static, build, filesystem and
distribution evidence.

[CI orchestration](../tooling/automation/index.md) invokes the root gate on Ubuntu and Windows.
Hosted success requires evidence for the exact source checked. Links, fragments, semantic
architecture, naming, complete JSDoc/comment coverage, British English and prose accuracy remain
review subjects; adoption of a rule is separate from automated enforcement.

## Contributing

Read the relevant product authority and applicable Garden rules, inspect the worktree and preserve
unrelated changes. Keep implementation and documentation current within the requested slice.
Use [British English](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#british-english)
while preserving exact external identifiers. Link one canonical owner instead of maintaining
parallel API explanations or copying the shared rulebook.

Repository-local links follow checked-out source. Cross-project navigation targets the owning
repository's master branch under [Garden's link policy](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#cross-project-links).
Report pending destinations, current source and published behaviour according to their evidence.

The maintainer performs Git delivery and publication. Use Garden's
[handover convention](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#commit-proposals-and-handover).
Successful checks do not grant delivery or publication permission.

## Licence

Protea software and documentation follow [ISC](../../../LICENSE).
