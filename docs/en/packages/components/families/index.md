# Component Families

Status: **Portable built-in component families**

The built-in component families live under `src/families/` in [Components](../index.md).
Each family owns its operations, composition and rules for local state or borrowed authorities.
Each concrete component has its own class and a frozen public creation API. Core owns
construction.

| Guide | Responsibility |
| --- | --- |
| [Accordion](accordion/index.md) | Exclusive and multiple opening over fixed, collapsible sections. |
| [Button](button/index.md) | Observable availability with discrete activation or retained pressed state. |
| [Checkbox](checkbox/index.md) | Retained boolean checked state with internal or external authority. |
| [Dialog](dialog/index.md) | Logical presence for a temporary interaction with typed completion, cancellation and host closure. |
| [Input](input/index.md) | Generic and specialised editors with observable confirmed values or file selections. |
| [Modal](modal/index.md) | Dialogue lifetime and explicit opening authority. |
| [RadioGroup](radio-group/index.md) | Fixed ordered choices and an optional local selection. |
| [Select](select/index.md) | Fixed ordered options with application-owned single selection or component-owned multiple selection. |
| [Sidebar](sidebar/index.md) | Changeable logical presence and explicit opening authority. |
| [Tabs](tabs/index.md) | Fixed local selection and logical tab-to-panel association. |

## Module and public boundaries

Families use the [Core component foundation](../../core/component/index.md) through Core's public
package root. Within Components, family modules consume capability contracts and creation APIs
from their owners in `src/capabilities/`. Each family exposes its principal member from
`src/families/<family>/index.ts`. The principal member's implementation lives under `primary/`.
Variants own named sibling directories such as `button/toggle/` and expose their own `index.ts`. Each runtime, contract and type belongs
to the member that implements it. Shared members belong to the family's `shared/` directory
when multiple members use them.

### Family construction convention

The following files support construction under `src/families/`.

| File | Responsibility |
| --- | --- |
| `<key>/index.ts` | Defines the frozen member API, delegates creation to Core and re-exports the concrete class with its public types. |
| `<member>/contracts/<name>-api.contract.ts` | Declares the member's [shared creation signature](../shared/index.md#component-creation-signatures). |
| `<member>/runtime/<name>.component.ts` | Implements the component class, behaviour, state and composition. |
| `<member>/contracts/<name>-instance.contract.ts` | Declares the structural public instance contract. |
| `<family>/family.api.ts` | Collects the family's member APIs, component classes and public types, including variants. |

For a family's principal member, `<member>` refers to `<family>/primary`. For a variant it
refers to `<family>/<variant>`. The public key resolves directly to that member's entry point.

The component class extends Core's `ComponentBase`, implements its family instance contract
and declares a frozen static `identity`. Its constructor receives a `ComponentContext`
containing the identity, owned scope and options. Each frozen public member API
implements its API contract with a `create` operation that delegates directly to
`Component.create` with that concrete class and explicit options, including `undefined`
for an optional configuration. Core owns instance construction and lifetime acquisition.

For example:

```ts
import { Component } from "@luscious-garden/protea-core";
import { Button, ButtonComponent } from "@luscious-garden/protea-components/button";

const save = Button.create();
const submit = Component.create(ButtonComponent, { initialDisabled: true });

save instanceof ButtonComponent;
save.identity === submit.identity;
save.dispose();
submit.dispose();
```

The member API constructs its associated component class and supports detached calls.
The concrete return type is preserved through the public API, and the named API contract
provides a [structural creation signature](../shared/index.md#component-creation-signatures).
For a derived component with its own identity, use Core with the derived class.

Write JSDoc in parallel for equivalent roles across families and describe differences where their
contracts diverge. Follow
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).

Dialog, Modal and Sidebar compose Opening in their constructors. Checkbox composes Checking and
delegates its live state and bound operations. Exclusive Accordion adapts its section options to
ExclusiveOpening and exposes the group's members as section keys.

Button and ToggleButton share private availability policy and own their distinct requests.
RadioGroup, MultipleSelect and Tabs own local selection in their components. Select coordinates
an external selection authority. Multiple Accordion adapts its section options to MultipleOpening and
delegates ordered open membership. Input composes Inputting.
Specialised value editors keep their rules and share the [confirmed-value runtime](input/index.md#runtime).
FileInput owns its [collection protocol](input/file/index.md#replacement-and-observation).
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

## Construction contracts and APIs

Each concrete component class exposes its identity and has its own public creation API. The
[Accordion family](accordion/index.md#construction-and-ownership) provides exclusive and
multiple opening. The [Button family](button/index.md) provides discrete activation and
retained pressed state. The [Input family](input/index.md#construction-and-ownership) provides
generic, text and number editors with their own classes and admission rules.

Modal and Sidebar share `OpenableOptionsType` and have structurally compatible instance contracts. Their distinct
identities describe different purposes for the host. The
[Components quality guide](../quality.md) owns runtime and packed-consumer evidence.
