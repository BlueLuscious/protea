# Component Families

Status: **Portable Accordion, Button, Modal, Select, Sidebar, Switch and Tabs runtimes**

The built-in family APIs, contracts and private models live under `src/families/<family>/` in
[Components](../index.md). Each family owns its operations, composition and rules for local state
or borrowed authorities. The [definitions feature](../definitions/index.md) owns the recipes that
Core uses to create their instances.

| Guide | Responsibility |
| --- | --- |
| [Accordion](accordion/index.md) | Exclusive and multiple definitions over fixed, collapsible sections. |
| [Button](button/index.md) | Observable availability and activation. |
| [Modal](modal/index.md) | Dialogue lifetime and explicit opening authority. |
| [Select](select/index.md) | Fixed ordered options and application-owned single selection. |
| [Sidebar](sidebar/index.md) | Changeable logical presence and explicit opening authority. |
| [Switch](switch/index.md) | Retained checked state with internal or external authority. |
| [Tabs](tabs/index.md) | Fixed local selection and logical tab-to-panel association. |

## Module and public boundaries

Families use the [Core component foundation](../../core/component/index.md) through Core's public
package root. Within Components, family modules consume capability contracts and creation APIs
from their owners in `src/capabilities/`. Each family's `api/` directory contains its
executable API and selected public exports. Its `contracts/` directory contains the named
API and instance contracts, and `types/` contains its data types.

### Family construction convention

The following files support construction under `src/families/<family>/`. The
[definitions guide](../definitions/index.md#recipe-layout) owns recipe placement and setup.

| File | Responsibility |
| --- | --- |
| `api/index.ts` | Exposes the frozen family API and selects its public values and types. |
| `contracts/<family>-api.contract.ts` | Describes the family's public construction operations. |
| `runtime/<family>.model.ts`, where needed | Owns family-specific state, policy or coordination. |
| `contracts/internal/<family>-surface.contract.ts`, where needed | Declares custom family members projected by setup. |

Instance and API contracts reference their own prepared definition through `typeof`. For example,
`ButtonInstance` combines
`ComponentInstance<typeof ButtonDefinition>` with its surface.

Write JSDoc in parallel for equivalent roles across families and describe differences where their
contracts diverge. Follow
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).

Modal and Sidebar compose Opening directly in setup and reuse its shared surface projection.
Switch creates Checking and projects its live state and bound operations. Exclusive Accordion
adapts its section options to ExclusiveOpening and projects the group's members as section keys.

Button, Select, Tabs and multiple Accordion retain private models for availability policy,
external selection coordination, local tab selection and ordered open membership respectively.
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

Each family API exposes its default prepared definition and a `create` operation that delegates
to Core with that definition. Accordion also exposes `Accordion.multiple`, which selects its
own recipe. The [definitions guide](../definitions/index.md#setup-and-surface) explains how
recipes compose the surface each family exposes.

Modal and Sidebar share `OpenableOptionsType` and are structurally compatible. Their distinct
definitions describe different purposes for the host. The
[Components quality guide](../quality.md) owns runtime and packed-consumer evidence.
