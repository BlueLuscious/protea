# Component Families

Status: **Portable built-in component families**

The built-in component families live under `src/families/` in [Components](../index.md).
Each family owns its operations, composition and rules for local state or borrowed authorities.
Each concrete component is a class constructed through Core.

| Guide | Responsibility |
| --- | --- |
| [Accordion](accordion/index.md) | Exclusive and multiple opening over fixed, collapsible sections. |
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
`src/families/`. Its `api/` directory holds the concrete class entry, `contracts/` contains
its named API and instance contracts, and `types/` contains its data types. A variant has its own
directory beneath its family, such as `button/toggle/`. Shared members belong to the family's
`shared/` directory when both members use them.

### Family construction convention

The following files support construction under `src/families/`.

| File | Responsibility |
| --- | --- |
| `<key>/api/index.ts` | Re-exports the concrete class and its public types. |
| `<key>/contracts/<name>-api.contract.ts` | Declares the public constructor and convenience factory. |
| `<key>/runtime/<name>.ts` | Implements the component class, behaviour, state and composition. |
| `<key>/contracts/<name>-instance.contract.ts` | Declares the structural public instance contract. |
| `<family>/api/family.api.ts` | Collects the family's class and variant exports. |

The component class extends Core's `ComponentBase`, implements its family instance contract
and declares a frozen static `identity`. Each static readonly `create` delegates to
`Component.create` with that class and explicit options, including `undefined` for a component
whose configuration is optional. Its constructor receives a `ComponentContext` containing
the identity, owned scope and options.

For example:

```ts
import { Component } from "@luscious-garden/protea-core";
import { Button } from "@luscious-garden/protea-components/button";

const save = Button.create();
const submit = Component.create(Button, { initialDisabled: true });

save instanceof Button;
save.identity === submit.identity;
save.dispose();
submit.dispose();
```

The static factory constructs its declaring class and supports detached calls. To construct
a derived component with its own identity, use Core with the derived class.

Write JSDoc in parallel for equivalent roles across families and describe differences where their
contracts diverge. Follow
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).

Modal and Sidebar compose Opening in their constructors. Checkbox composes Checking and delegates
its live state and bound operations. Exclusive Accordion adapts its section options to
ExclusiveOpening and exposes the group's members as section keys.

Button and ToggleButton share private availability policy and own their distinct requests.
RadioGroup and Tabs own local selection in their components, and Select coordinates an external
selection authority. Multiple Accordion owns ordered open membership. Input composes Inputting.
TextInput and NumberInput keep their value rules and share the
[Input runtime for confirmed values](input/index.md#runtime).
Each family guide owns the details of its composition and public instance contract. Components follow
[Garden's symbol and role naming](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#symbols-and-files).

The [exports guide](../exports.md#package-exports) owns the public entry points and shared identity
across individual, family and root imports.

## Contract-led development

Start from a representative family use. Define its state authority, requests, observations,
lifetime and failures. Compose existing capabilities where their contracts fit. Verify changes
through the public API and keep host responsibilities at the
[integration boundary](../../../project/integration-boundaries.md). Changes to existing contracts
follow the [public contract procedure](../../../project/index.md#public-contract-changes).

## Construction contracts and factories

Each concrete class exposes its identity and convenience creation operation. The
[Accordion family](accordion/index.md#construction-and-ownership) provides exclusive and
multiple opening. The [Button family](button/index.md) provides discrete activation and
retained pressed state. The [Input family](input/index.md#construction-and-ownership) provides
generic, text and number editors with their own classes and admission rules.

Modal and Sidebar share `OpenableOptionsType` and have structurally compatible instance contracts. Their distinct
identities describe different purposes for the host. The
[Components quality guide](../quality.md) owns runtime and packed-consumer evidence.
