# Protea Components

Private portable component families and capabilities for Protea.

## Current surface

`@luscious-garden/protea-components` exposes the family and capability APIs at its public root.
Use `/families` for the seven family APIs and their family-owned exports, or `/definitions`
for the eight named prepared definitions, including both Accordion modes. The root reuses
the family and capability aggregates. Importing a family or definition aggregate prepares
its definitions. Instance creation acquires a scope and runs setup.
Import a single family through `/accordion`, `/button`, `/modal`, `/select`, `/sidebar`, `/switch` or `/tabs`
on the same package.
The corresponding `/definitions/<family>` entry exports its default prepared definition by name.
`Accordion.create(options)` creates fixed sections with one open section or none. Its
`Accordion.definition` is the same value as the named `AccordionDefinition` from
`/definitions/accordion` and supports explicit Core construction.
[`Accordion.multiple.create(options)`](../../docs/en/packages/components/families/accordion/index.md#multiple-construction)
allows several sections to open. Use the named `MultipleAccordionDefinition` from
`/definitions/accordion/multiple` for explicit Core construction.
`Button.create()` creates a Button with an independent lifetime, observable availability and
activation. The named `ButtonDefinition` is the same value as `Button.definition` and works
with `Component.create(ButtonDefinition, options)`.
`Modal.create(options)` creates a dialogue model with internal or borrowed external opening
authority. Its prepared definition is available as `Modal.definition` for explicit creation.
`Select.create(config)` creates a single-selection model with a fixed set of options and a
borrowed application authority. Its prepared definition is available as `Select.definition`.
`Sidebar.create(options)` creates a lateral region model with changeable logical presence and
the same opening authority choices. Use `Sidebar.definition` with the explicit Core entry.
`Switch.create(options)` creates a checked-state model with internal or borrowed external
control. Its prepared definition is available as `Switch.definition`.
`Tabs.create(options)` creates a local selection model with fixed tab-to-panel associations.
Its prepared definition is available as `Tabs.definition`.

Import `Opening`, `Checking`, `Activation`, `ExclusiveOpening` and `Progress` together from
`/capabilities` on the same package. Their individual entries are `/capabilities/opening`,
`/capabilities/checking`, `/capabilities/activation`, `/capabilities/exclusive-opening` and
`/capabilities/progress`. They add portable behaviour to a supplied active Core scope.
Opening and Checking can use internal state or a borrowed synchronous state authority.
Activation reports action acceptance. [Progress](../../docs/en/packages/components/capabilities/progressible/index.md)
retains a validated measurement against a fixed total and publishes effective changes.
[ExclusiveOpening](../../docs/en/packages/components/capabilities/opening/exclusive-openable-group/index.md)
retains one open member key or none over a fixed set and commits replacements atomically.

The [package guide](../../docs/en/packages/components/index.md) maps public responsibilities.
The [API guide](../../docs/en/packages/components/api/index.md) shows both construction entries.
The [Core guide](../../docs/en/packages/core/index.md) owns the foundation that Components uses.

The package builds ES2022 ESM and declarations. It depends on `@luscious-garden/protea-core` and
remains private and unpublished at `0.0.0`. Repository-relative guides are not included in the
local archive. Package metadata identifies the owning repository.

## Licence

[ISC](LICENSE).
