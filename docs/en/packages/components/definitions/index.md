# Component Definitions

Status: **Prepared recipes for the built-in families and variants**

The [definitions feature](../../../../../packages/components/src/definitions/) owns the recipes
that Core uses to create Components instances. Each recipe describes one family or variant and
supplies the `setup` that constructs its per-instance behaviour. The
[Core runtime guide](../../core/component/runtime/index.md) owns the construction and cleanup
protocol. The [exports guide](../exports.md#family-and-definition-entries) lists the public names
and import paths.

## Recipe layout

| Path under `src/definitions/` | Responsibility |
| --- | --- |
| `<family>/recipe.definition.ts` | Prepares the family's default definition. |
| `<family>/<variant>/recipe.definition.ts` | Prepares a definition with its own options and surface for a variant. |
| `index.ts` | Re-exports the prepared definitions for the package's definition aggregate. |

The directory identifies the family and variant. For example, `accordion/recipe.definition.ts`
prepares the exclusive definition and `accordion/multiple/recipe.definition.ts` prepares the
[multiple variant](../families/accordion/index.md#multiple-construction). A family's API and the
definition aggregate take their definitions from those recipe modules.

## Setup and surface

Declare each prepared definition as `ComponentDefinition<Options, Surface>` and write its
`setup` inline. The definition annotation supplies the setup context and return type. Inside
setup, use Core's scope to compose capabilities or create a private model. Import needed
contracts, capability APIs and family runtime directly from their owners.

Reuse a capability contract as the surface when it describes every member returned by setup.
Modal and Sidebar use `Openable`, and Switch uses `Checkable`. Families that add or adapt
members declare a surface contract under their own `contracts/internal/`. For example, Button
adds availability to activation. The [family guide](../families/index.md#family-construction-convention)
owns the family contracts and private models.

Return live getters and operations that keep the model or capability as their receiver. Core
combines that surface with the common instance members and owns scope creation and finalisation.
Follow the [Core surface rules](../../core/component/runtime/index.md#flat-public-surface) and
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).
