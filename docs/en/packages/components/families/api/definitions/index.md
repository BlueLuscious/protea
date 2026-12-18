# Component Definitions

Status: **Prepared recipes for the built-in families and variants**

Each concrete [family or variant API directory](../../../../../../../packages/components/src/families/api/)
contains the recipe that Core uses to create its instances. The recipe supplies the
`setup` that constructs per-instance behaviour. The
[Core runtime guide](../../../../core/component/runtime/index.md) owns the construction and
cleanup protocol. The [exports guide](../../../exports.md#family-and-definition-entries) lists the
public names and import paths.

## Recipe layout

| Path under `src/families/api/` | Responsibility |
| --- | --- |
| `<family>/recipe.definition.ts` | Prepares the family's default definition. |
| `<family>/<variant>/recipe.definition.ts` | Prepares a definition with its own options and surface for a variant. |
| `definitions/index.ts` | Re-exports the prepared definitions for the package's definition aggregate. |

The directory identifies the public key. For example, `accordion/recipe.definition.ts` prepares
the exclusive definition and `accordion/multiple/recipe.definition.ts` prepares the
[multiple variant](../../accordion/index.md#multiple-construction). The `component.api.ts` in
each directory and the definition aggregate use the same prepared definition from its recipe.
The [Input family](../../input/index.md#construction-and-ownership) uses its generic recipe under
`input` and the specialised recipes under `input/text` and `input/number`.

## Setup and surface

Declare concrete prepared definitions as `ComponentDefinition<Options, Surface>` and write their
`setup` inline. The definition annotation supplies the setup context and return type. Inside
setup, use Core's scope to compose capabilities or create a private model. Import needed
contracts, capability APIs and family runtime directly from their owners.

The [generic Input](../../input/index.md#generic-editor-construction) retains its generic setup
signature in one canonical definition and selects concrete options and surface types at creation.

Reuse a capability contract as the surface when it describes every member returned by setup.
Modal and Sidebar use `Openable`, Checkbox uses `Checkable` and Input uses `Inputtable`. Families that add or adapt
members declare a surface contract under their own `contracts/internal/`. For example, Button
adds availability to activation. The [family guide](../../index.md#family-construction-convention)
owns the family contracts and private models.

Return live getters and operations that keep the model or capability as their receiver. Core
combines that surface with the common instance members and owns scope creation and finalisation.
Follow the [Core surface rules](../../../../core/component/runtime/index.md#flat-public-surface) and
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).
