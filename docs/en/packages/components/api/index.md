# Components API

Status: **Public family and capability construction implemented**

Each family and capability owns its frozen construction API and public contract. Family APIs
live at `src/families/<family>/api/index.ts` and capability APIs at
`src/capabilities/<capability>/api/index.ts`. Each capability API imports its runtime directly.
The family and capability aggregates re-export those owners, and the root reuses both
aggregates. Capability constructors receive an active scope from the caller. Each family
instance receives its own scope from [Core](../../core/api/index.md). This guide owns the public
entry catalogue. See the
[family](../families/index.md) and [capability](../capabilities/index.md) guides for semantics.

## Contracts and values

Named API contracts live in their family or capability's `contracts/` directory alongside
the other public contracts. The three Accordion API contracts share
`src/families/accordion/contracts/`.
`AccordionFamilyApi` extends `AccordionApi` with a `multiple` entry that has its own
`MultipleAccordionApi` contract. The family entry re-exports all three types.

| Contract | Operation | Result |
| --- | --- | --- |
| `ActivationApi` | `Activation.create(scope, options?)` | `Activatable`, bound to the borrowed scope. |
| `CheckingApi` | `Checking.create(scope, options)` | `Checkable`, bound to the borrowed scope and selected state authority. |
| `ExclusiveOpeningApi` | `ExclusiveOpening.create(scope, options)` | `ExclusiveOpenableGroup`, bound to the borrowed scope over captured member keys. |
| `OpeningApi` | `Opening.create(scope, options)` | `Openable`, bound to the borrowed scope and selected authority. |
| `ProgressApi` | `Progress.create(scope, options)` | `Progressible`, bound to the borrowed scope with a fixed total and accepted value. |
| `AccordionApi` | `Accordion.definition` | The prepared definition for exclusive Accordion instances. |
| `AccordionApi` | `Accordion.create(options)` | A fresh `AccordionInstance` with fixed sections and exclusive opening. |
| `AccordionFamilyApi` | `Accordion.multiple` | The frozen `MultipleAccordionApi` entry. |
| `MultipleAccordionApi` | `Accordion.multiple.definition` | The prepared definition for multiple Accordion instances. |
| `MultipleAccordionApi` | `Accordion.multiple.create(options)` | A fresh `MultipleAccordionInstance` with fixed sections and an ordered collection of open keys. |
| `ButtonApi` | `Button.definition` | The prepared definition shared by all built-in Button instances. |
| `ButtonApi` | `Button.create(options?)` | A fresh `ButtonInstance` using that definition. |
| `ModalApi` | `Modal.definition` | The prepared definition shared by all built-in Modal instances. |
| `ModalApi` | `Modal.create(options)` | A fresh `ModalInstance` with an explicit opening authority. |
| `SelectApi` | `Select.definition` | The prepared definition shared by all built-in Select instances. |
| `SelectApi` | `Select.create(config)` | A fresh `SelectInstance` with fixed options and an application-owned selection authority. |
| `SidebarApi` | `Sidebar.definition` | The prepared definition shared by all built-in Sidebar instances. |
| `SidebarApi` | `Sidebar.create(options)` | A fresh `SidebarInstance` with an explicit opening authority. |
| `SwitchApi` | `Switch.definition` | The prepared definition shared by all built-in Switch instances. |
| `SwitchApi` | `Switch.create(options)` | A fresh `SwitchInstance` with an explicit checked-state authority. |
| `TabsApi` | `Tabs.definition` | The prepared definition shared by all built-in Tabs instances. |
| `TabsApi` | `Tabs.create(options)` | A fresh `TabsInstance` with fixed tab-to-panel associations and model-owned selection. |

## Usage

```ts
import { Component } from "@luscious-garden/protea-core";
import { Button } from "@luscious-garden/protea-components/button";
import { ButtonDefinition } from "@luscious-garden/protea-components/definitions/button";

const save = Button.create();
const submit = Component.create(ButtonDefinition, { initialDisabled: true });

save.definition === submit.definition;
save.activate();
save.dispose();
submit.dispose();
```

The Button API delegates to the same Core construction call with `ButtonDefinition`. Both
instances retain that definition and have independent state and lifetimes. See
[Button](../families/button/index.md#construction-and-ownership) for configuration and disposal.

Accordion, Modal, Select, Sidebar, Switch and Tabs accept the same two creation entries. Call the family's `create`
with the required options or pass its prepared definition and the options to `Component.create`.
The [Modal guide](../families/modal/index.md#construction-and-state-authority) and
[Sidebar guide](../families/sidebar/index.md#construction-and-state-authority) describe their
opening authority choices. The [Select guide](../families/select/index.md#construction-and-ownership)
describes fixed options and selection authority. The
[Switch guide](../families/switch/index.md#construction-and-ownership)
describes its checked-state authority. The [Tabs guide](../families/tabs/index.md#construction-and-ownership)
describes local selection and fixed panel associations. The
[Accordion guide](../families/accordion/index.md) describes the default exclusive recipe and
the [multiple entry](../families/accordion/index.md#multiple-construction). Both support
direct Core construction through their own prepared definitions. The
[capabilities guide](../capabilities/index.md#construction-and-composition) shows composition with a
standalone scope.

## Package exports

The public `"."` entry of `@luscious-garden/protea-components` exposes these runtime values:

- `Accordion`
- `Activation`
- `Button`
- `Checking`
- `ExclusiveOpening`
- `Modal`
- `Opening`
- `Progress`
- `Select`
- `Sidebar`
- `Switch`
- `Tabs`
- `activatableResultStatuses`
- `capabilityRejectionReasons`
- `checkableResultStatuses`
- `exclusiveOpenableGroupResultStatuses`
- `openableResultStatuses`
- `progressibleResultStatuses`
- `selectResultStatuses`
- `tabsResultStatuses`

The root re-exports the public contracts and types from the
[family entries](#family-and-definition-entries) and the [capability aggregate](#capability-entries).

### Aggregate entries

The exact `/families` entry collects the seven family APIs listed below, their public type
exports, `selectResultStatuses` and `tabsResultStatuses`. It resolves to
`dist/families/index.js`, with its matching declaration. The root re-exports that same
aggregate alongside `/capabilities`.

The exact `/definitions` entry resolves to `dist/definitions/index.js`, with its matching
declaration. It exports these eight prepared definitions by name:

- `AccordionDefinition`
- `MultipleAccordionDefinition`
- `ButtonDefinition`
- `ModalDefinition`
- `SelectDefinition`
- `SidebarDefinition`
- `SwitchDefinition`
- `TabsDefinition`

Both aggregates forward the same bindings as their individual entries. Importing them prepares
the included definitions. Instance creation acquires a scope and runs setup.
Use an individual family or definition entry when only that entry's modules are needed.

### Family and definition entries

The manifest's family wildcard resolves `/<family>` directly to
`dist/families/<family>/api/index.js`, with its matching declaration. The
`./definitions/*` pattern maps the named definition leaves directly to
`dist/definitions/*/recipe.definition.js` and matching declarations, including the nested
`/definitions/accordion/multiple` entry.

Each canonical recipe lives at `src/definitions/<key>/recipe.definition.ts`. Its containing
path identifies the family and any variant. The definition aggregate and family API import the
same recipe. A recipe composes its contracts, capabilities and private runtime directly.
The [family construction convention](../families/index.md#family-construction-convention)
owns that source arrangement.
The available entries use suffixes of `@luscious-garden/protea-components`.

| Suffix | Named runtime export | Named type exports |
| --- | --- | --- |
| `/accordion` | `Accordion` | `AccordionFamilyApi`, `AccordionApi`, `AccordionInstance`, `AccordionOptionsType`, `MultipleAccordionApi`, `MultipleAccordionInstance`, `MultipleAccordionOptionsType`, `MultipleAccordionChangeType`, `MultipleAccordionResultType` |
| `/button` | `Button` | `ButtonApi`, `ButtonInstance`, `ButtonOptionsType`, `ButtonDisabledChangeType` |
| `/modal` | `Modal` | `ModalApi`, `ModalInstance`, `ModalOptionsType` |
| `/select` | `Select`, `selectResultStatuses` | `SelectApi`, `SelectInstance`, `SelectOption`, `SelectOptionsType`, `SelectionAuthority`, `SelectChangeType`, `SelectResultStatusType`, `SelectResultType` |
| `/sidebar` | `Sidebar` | `SidebarApi`, `SidebarInstance`, `SidebarOptionsType` |
| `/switch` | `Switch` | `SwitchApi`, `SwitchInstance`, `SwitchOptionsType` |
| `/tabs` | `Tabs`, `tabsResultStatuses` | `TabsApi`, `TabsInstance`, `TabOption`, `TabsOptionsType`, `TabsChangeType`, `TabsResultStatusType`, `TabsResultType` |
| `/definitions/accordion` | `AccordionDefinition` | — |
| `/definitions/accordion/multiple` | `MultipleAccordionDefinition` | — |
| `/definitions/button` | `ButtonDefinition` | — |
| `/definitions/modal` | `ModalDefinition` | — |
| `/definitions/select` | `SelectDefinition` | — |
| `/definitions/sidebar` | `SidebarDefinition` | — |
| `/definitions/switch` | `SwitchDefinition` | — |
| `/definitions/tabs` | `TabsDefinition` | — |

The root, `/families` and individual family entries share the same API object. Its `definition`
property refers to the same prepared value exported by `/definitions` and the default definition
entry. `Accordion.multiple.definition` refers to the value exported by the multiple
definition entry. Use `typeof ButtonDefinition` or the
corresponding value's type when a definition type is needed.

### Capability entries

Use the following suffixes of `@luscious-garden/protea-components` for individual capabilities
and their contracts.

| Suffix | Named runtime exports | Named type exports |
| --- | --- | --- |
| `/capabilities/activation` | `Activation`, `activatableResultStatuses` | `ActivationApi`, `Activatable`, `ActivatableOptionsType`, `ActivatableResultStatusType`, `ActivatableResultType` |
| `/capabilities/checking` | `Checking`, `checkableResultStatuses` | `CheckingApi`, `Checkable`, `CheckedStateAuthority`, `CheckableChangeType`, `CheckableOptionsType`, `CheckableResultStatusType`, `CheckableResultType` |
| `/capabilities/exclusive-opening` | `ExclusiveOpening`, `exclusiveOpenableGroupResultStatuses` | `ExclusiveOpeningApi`, `ExclusiveOpenableGroup`, `ExclusiveOpenableGroupOptionsType`, `ExclusiveOpenableGroupChangeType`, `ExclusiveOpenableGroupResultStatusType`, `ExclusiveOpenableGroupResultType` |
| `/capabilities/opening` | `Opening`, `openableResultStatuses` | `OpeningApi`, `Openable`, `OpenStateAuthority`, `OpenableChangeType`, `OpenableOptionsType`, `OpenableResultStatusType`, `OpenableResultType` |
| `/capabilities/progress` | `Progress`, `progressibleResultStatuses` | `ProgressApi`, `Progressible`, `ProgressibleOptionsType`, `ProgressibleChangeType`, `ProgressibleResultStatusType`, `ProgressibleResultType` |

The `/capabilities` entry collects these exports and adds `capabilityRejectionReasons`,
`CapabilityRejectionReasonType` and `CapabilityUnsubscribeType`. A factory or vocabulary
keeps the same object identity wherever it is exported.
The aggregate resolves to `dist/capabilities/index.js`, with its matching declaration.
The `./capabilities/*` pattern resolves each entry directly to
`dist/capabilities/<capability>/api/index.js` and its matching declaration.
The [Components shared guide](../shared/index.md) describes these contracts and how each
feature composes its public vocabulary.
