# Component Families

Status: **Portable built-in component families**

The built-in component families live under `src/families/` in [Components](../index.md).
Each family owns its operations, composition and rules for local state or borrowed authorities.
The [definitions guide](definitions/index.md) describes how Core constructs their model instances.

| Guide | Responsibility |
| --- | --- |
| [Accordion](accordion/index.md) | Exclusive and multiple definitions over fixed, collapsible sections. |
| [Button](button/index.md) | Observable availability with discrete activation or retained pressed state. |
| [Checkbox](checkbox/index.md) | Retained boolean checked state with internal or external authority. |
| [Input](input/index.md) | Generic, text and number editors with observable confirmed values. |
| [Modal](modal/index.md) | Dialogue lifetime and explicit opening authority. |
| [RadioGroup](radio-group/index.md) | Fixed ordered choices and an optional local selection. |
| [Select](select/index.md) | Fixed ordered options and application-owned single selection. |
| [Sidebar](sidebar/index.md) | Changeable logical presence and explicit opening authority. |
| [Tabs](tabs/index.md) | Fixed local selection and logical tab-to-panel association. |

## Module and public boundaries

Families use the [Core component foundation](../../core/component/index.md) through Core's public
package root. Within Components, family modules consume capability contracts and creation APIs
from their owners in `src/capabilities/`. Each family or variant owns its implementation under
`src/families/`. Its `api/` directory holds the concrete factory and recipe, `contracts/` contains
its named API and instance contracts, and `types/` contains its data types. A variant has its own
directory beneath its family, such as `button/toggle/`. Shared members belong to the family's
`shared/` directory when both members use them.

### Family construction convention

The following files support construction under `src/families/`. The
[definitions guide](definitions/index.md#recipe-layout) owns definition placement and construction.

| File | Responsibility |
| --- | --- |
| `<key>/api/index.ts` | Owns the frozen factory and selects its public values and types. |
| `<key>/contracts/<name>-api.contract.ts` | Describes the public construction operations. |
| `<key>/runtime/<name>.model.ts` | Implements the member's public behaviour, state and composition. |
| `<key>/contracts/internal/<name>-surface.contract.ts`, where needed | Declares the member-specific public behaviour implemented by its model. |
| `<family>/api/family.api.ts` | Collects the family's factory and variant exports. |

Concrete instance and API contracts reference their own prepared definition through `typeof`. For example,
`ButtonInstance` combines
`ComponentInstance<typeof ButtonDefinition>` with its surface. Generic Input instances use a
concrete options and surface view of their shared generic definition.

Write JSDoc in parallel for equivalent roles across families and describe differences where their
contracts diverge. Follow
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).

Modal and Sidebar compose Opening in their models. Checkbox composes Checking and delegates
its live state and bound operations. Exclusive Accordion adapts its section options to
ExclusiveOpening and exposes the group's members as section keys.

Button and ToggleButton share private availability policy and own their distinct requests.
RadioGroup and Tabs own local selection in private models, and Select coordinates an external
selection authority. Multiple Accordion owns ordered open membership. Input composes Inputting.
TextInput and NumberInput keep their value rules and share the
[Input runtime for confirmed values](input/index.md#runtime).
Each family guide owns the details of its composition and public surface. Private models follow
[Garden's symbol and role naming](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#symbols-and-files).

The [exports guide](../exports.md#package-exports) owns the public entry points and shared identity
across family and definition imports.

## Contract-led development

Start from a representative family use. Define its state authority, requests, observations,
lifetime and failures. Compose existing capabilities where their contracts fit. Verify changes
through the public API and keep host responsibilities at the
[integration boundary](../../../project/integration-boundaries.md). Changes to existing contracts
follow the [public contract procedure](../../../project/index.md#public-contract-changes).

## Construction contracts and factories

Each concrete factory exposes its prepared definition and a `create` operation that delegates to Core
with that definition. The [Accordion family](accordion/index.md#construction-and-ownership)
provides `Accordion` for exclusive opening and `MultipleAccordion` for multiple opening. The
[Button family](button/index.md) provides `Button` for discrete activation and `ToggleButton` for
retained pressed state. The [Input family](input/index.md#construction-and-ownership) provides
the generic `Input`, `TextInput` and `NumberInput` with their own factories and definitions. The
[definitions guide](definitions/index.md#model-and-public-contract)
explains how models implement the public behaviour each family exposes.

Modal and Sidebar share `OpenableOptionsType` and are structurally compatible. Their distinct
definitions describe different purposes for the host. The
[Components quality guide](../quality.md) owns runtime and packed-consumer evidence.
