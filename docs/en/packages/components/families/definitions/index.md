# Component Definitions

Status: **Prepared definitions for the built-in families and variants**

Each concrete [family or variant](../../../../../../packages/components/src/families/)
contains a definition associating its identity with the model constructor used by Core. The
[Core runtime guide](../../../core/component/runtime/index.md) owns the construction and
cleanup protocol. The [exports guide](../../exports.md#family-and-definition-entries) lists the
public names and import paths.

## Recipe layout

| Path under `src/families/` | Responsibility |
| --- | --- |
| `<family>/api/recipe.definition.ts` | Prepares the family's default definition. |
| `<family>/<variant>/api/recipe.definition.ts` | Prepares a definition with its own options and surface for a variant. |
| `definitions/index.ts` | Re-exports the prepared definitions for the package's definition aggregate. |

The directory identifies the public key. For example, `accordion/api/recipe.definition.ts` prepares
the exclusive definition and `accordion/multiple/api/recipe.definition.ts` prepares the
[multiple variant](../accordion/index.md#multiple-construction). The factory in each `api/index.ts`
and the definition aggregate use the same prepared definition from its recipe.
The [Input family](../input/index.md#construction-and-ownership) uses its generic recipe under
`input/api/` and the specialised recipes under `input/text/api/` and `input/number/api/`.

## Model and public contract

Declare concrete prepared definitions as `ComponentDefinition<Options, Surface>`. The definition
associates the `identity` with the constructor in `model`. A family member's model receives Core's
scope and the supplied options. Import the needed contracts and collaborators directly from their
owners.

The [generic Input](../input/index.md#generic-editor-construction) retains its generic constructor
signature in one canonical definition and selects concrete options and surface types at creation.

Each model implements the public behaviour directly. Reuse a capability contract when it covers
the component: Modal and Sidebar implement `Openable`, Checkbox implements `Checkable` and Input
implements `Inputtable`. Families that add or adapt members declare their surface contract under
`contracts/internal/`. For example, Button composes activation with availability. The
[family guide](../index.md#family-construction-convention) owns family contracts and models.

Expose live getters and operations with stable receivers for detached use. Core installs the
common instance members on the model, owning scope creation and finalisation.
Follow the [Core instance rules](../../../core/component/runtime/index.md#public-model-instance) and
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).
