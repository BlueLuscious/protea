# Components API and Exports

Status: **Public family and capability construction implemented**

Each family and capability owns its frozen construction API and public contract. Family APIs
live at `src/families/api/<key>/component.api.ts` beside their `recipe.definition.ts`. The key
can include a variant, as in `accordion/multiple`. Capability APIs live at
`src/capabilities/<capability>/api/index.ts` and import their runtimes directly.
The family and capability aggregates re-export those owners, and the root reuses both
aggregates. Capability constructors receive an active scope from the caller. Each family
instance receives its own scope from [Core](../core/api/index.md). This guide owns the public
entry catalogue. See the [family](families/index.md) and [capability](capabilities/index.md)
guides for semantics.

## Contracts and values

Named API contracts live in their family or capability's `contracts/` directory alongside
the other public contracts. `AccordionApi` and `MultipleAccordionApi` both live in
`src/families/accordion/contracts/` and are exported through their respective factory entries.

| Contract | Operation | Result |
| --- | --- | --- |
| `ActivationApi` | `Activation.create(scope, options?)` | `Activatable`, bound to the borrowed scope. |
| `CheckingApi` | `Checking.create(scope, options)` | `Checkable`, bound to the borrowed scope and selected state authority. |
| `ExclusiveOpeningApi` | `ExclusiveOpening.create(scope, options)` | `ExclusiveOpenableGroup`, bound to the borrowed scope over captured member keys. |
| `OpeningApi` | `Opening.create(scope, options)` | `Openable`, bound to the borrowed scope and selected authority. |
| `ProgressApi` | `Progress.create(scope, options)` | `Progressible`, bound to the borrowed scope with a fixed total and accepted value. |
| `AccordionApi` | `Accordion.definition` | The prepared definition for exclusive Accordion instances. |
| `AccordionApi` | `Accordion.create(options)` | A fresh `AccordionInstance` with fixed sections and exclusive opening. |
| `MultipleAccordionApi` | `MultipleAccordion.definition` | The prepared definition for multiple Accordion instances. |
| `MultipleAccordionApi` | `MultipleAccordion.create(options)` | A fresh `MultipleAccordionInstance` with fixed sections and an ordered collection of open keys. |
| `ButtonApi` | `Button.definition` | The prepared definition shared by all built-in Button instances. |
| `ButtonApi` | `Button.create(options?)` | A fresh `ButtonInstance` using that definition. |
| `ToggleButtonApi` | `ToggleButton.definition` | The prepared definition shared by all ToggleButton instances. |
| `ToggleButtonApi` | `ToggleButton.create(options?)` | A fresh `ToggleButtonInstance` with retained pressed state and observable availability. |
| `CheckboxApi` | `Checkbox.definition` | The prepared definition shared by all Checkbox instances. |
| `CheckboxApi` | `Checkbox.create(options)` | A fresh `CheckboxInstance` with an explicit checked-state authority. |
| `ModalApi` | `Modal.definition` | The prepared definition shared by all built-in Modal instances. |
| `ModalApi` | `Modal.create(options)` | A fresh `ModalInstance` with an explicit opening authority. |
| `NumberFieldApi` | `NumberField.definition` | The prepared definition shared by all NumberField instances. |
| `NumberFieldApi` | `NumberField.create(options)` | A fresh `NumberFieldInstance` with a model-owned safe integer. |
| `RadioGroupApi` | `RadioGroup.definition` | The prepared definition shared by all RadioGroup instances. |
| `RadioGroupApi` | `RadioGroup.create(options)` | A fresh `RadioGroupInstance` with fixed choices and an optional local selection. |
| `SelectApi` | `Select.definition` | The prepared definition shared by all built-in Select instances. |
| `SelectApi` | `Select.create(config)` | A fresh `SelectInstance` with fixed options and an application-owned selection authority. |
| `SidebarApi` | `Sidebar.definition` | The prepared definition shared by all built-in Sidebar instances. |
| `SidebarApi` | `Sidebar.create(options)` | A fresh `SidebarInstance` with an explicit opening authority. |
| `TabsApi` | `Tabs.definition` | The prepared definition shared by all built-in Tabs instances. |
| `TabsApi` | `Tabs.create(options)` | A fresh `TabsInstance` with fixed tab-to-panel associations and model-owned selection. |
| `TextFieldApi` | `TextField.definition` | The prepared definition shared by all TextField instances. |
| `TextFieldApi` | `TextField.create(options?)` | A fresh `TextFieldInstance` with a model-owned string value. |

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
[Button](families/button/index.md#construction-and-ownership) for configuration and disposal.

All [families](families/index.md) support both creation routes with their own options. Each
[Accordion mode](families/accordion/index.md) has a prepared definition. The
[capabilities guide](capabilities/index.md#construction-and-composition) shows composition with a
standalone scope.

## Package exports

The public `"."` entry of `@luscious-garden/protea-components` exposes these runtime values:

- `Accordion`
- `Activation`
- `Button`
- `Checkbox`
- `Checking`
- `ExclusiveOpening`
- `Modal`
- `MultipleAccordion`
- `NumberField`
- `Opening`
- `Progress`
- `RadioGroup`
- `Select`
- `Sidebar`
- `Tabs`
- `TextField`
- `ToggleButton`
- `activatableResultStatuses`
- `capabilityRejectionReasons`
- `checkableResultStatuses`
- `exclusiveOpenableGroupResultStatuses`
- `openableResultStatuses`
- `progressibleResultStatuses`
- `radioGroupResultStatuses`
- `selectResultStatuses`
- `tabsResultStatuses`

The root re-exports the public contracts and types from the
[family entries](#family-and-definition-entries) and the [capability aggregate](#capability-entries).

### Aggregate entries

The exact `/families` entry collects the construction APIs listed below with their public types,
`radioGroupResultStatuses`, `selectResultStatuses` and `tabsResultStatuses`. It resolves to
`dist/families/index.js`, with its matching declaration. The root re-exports that same
aggregate alongside `/capabilities`.

The exact `/definitions` entry resolves to `dist/families/api/definitions/index.js`, with its
matching declaration. It exports these prepared definitions by name:

- `AccordionDefinition`
- `MultipleAccordionDefinition`
- `ButtonDefinition`
- `ToggleButtonDefinition`
- `CheckboxDefinition`
- `ModalDefinition`
- `NumberFieldDefinition`
- `RadioGroupDefinition`
- `SelectDefinition`
- `SidebarDefinition`
- `TabsDefinition`
- `TextFieldDefinition`

Both aggregates forward the same bindings as their individual entries. Importing them prepares
the included definitions. Instance creation acquires a scope and runs setup.
Use an individual family, variant or definition entry when only that entry's modules are needed.

### Family and definition entries

The `./*` wildcard resolves each family or variant key to `dist/families/api/*/component.api.js`.
The `./definitions/*` wildcard resolves each definition key to
`dist/families/api/*/recipe.definition.js`.
Both patterns provide matching declarations and capture the whole key, such as
`accordion/multiple` from `/accordion/multiple` or `/definitions/accordion/multiple`.

The [definitions guide](families/api/definitions/index.md#recipe-layout) owns recipe placement and
authoring.
The available entries use suffixes of `@luscious-garden/protea-components`.

| Suffix | Named runtime export | Named type exports |
| --- | --- | --- |
| `/accordion` | `Accordion` | `AccordionApi`, `AccordionInstance`, `AccordionOptionsType` |
| `/accordion/multiple` | `MultipleAccordion` | `MultipleAccordionApi`, `MultipleAccordionInstance`, `MultipleAccordionOptionsType`, `MultipleAccordionChangeType`, `MultipleAccordionResultType` |
| `/button` | `Button` | `ButtonApi`, `ButtonInstance`, `ButtonOptionsType`, `ButtonDisabledChangeType` |
| `/button/toggle` | `ToggleButton` | `ToggleButtonApi`, `ToggleButtonInstance`, `ToggleButtonOptionsType`, `ToggleButtonPressedChangeType`, `ToggleButtonResultType`, `ButtonDisabledChangeType` |
| `/checkbox` | `Checkbox` | `CheckboxApi`, `CheckboxInstance`, `CheckboxOptionsType` |
| `/modal` | `Modal` | `ModalApi`, `ModalInstance`, `ModalOptionsType` |
| `/number-field` | `NumberField` | `NumberFieldApi`, `NumberFieldInstance`, `NumberFieldOptionsType`, `NumberFieldValueChangeType`, `NumberFieldResultType` |
| `/radio-group` | `RadioGroup`, `radioGroupResultStatuses` | `RadioGroupApi`, `RadioGroupInstance`, `RadioChoice`, `RadioGroupOptionsType`, `RadioGroupChangeType`, `RadioGroupResultStatusType`, `RadioGroupResultType` |
| `/select` | `Select`, `selectResultStatuses` | `SelectApi`, `SelectInstance`, `SelectOption`, `SelectOptionsType`, `SelectionAuthority`, `SelectChangeType`, `SelectResultStatusType`, `SelectResultType` |
| `/sidebar` | `Sidebar` | `SidebarApi`, `SidebarInstance`, `SidebarOptionsType` |
| `/tabs` | `Tabs`, `tabsResultStatuses` | `TabsApi`, `TabsInstance`, `TabOption`, `TabsOptionsType`, `TabsChangeType`, `TabsResultStatusType`, `TabsResultType` |
| `/text-field` | `TextField` | `TextFieldApi`, `TextFieldInstance`, `TextFieldOptionsType`, `TextFieldValueChangeType`, `TextFieldResultType` |
| `/definitions/accordion` | `AccordionDefinition` | — |
| `/definitions/accordion/multiple` | `MultipleAccordionDefinition` | — |
| `/definitions/button` | `ButtonDefinition` | — |
| `/definitions/button/toggle` | `ToggleButtonDefinition` | — |
| `/definitions/checkbox` | `CheckboxDefinition` | — |
| `/definitions/modal` | `ModalDefinition` | — |
| `/definitions/number-field` | `NumberFieldDefinition` | — |
| `/definitions/radio-group` | `RadioGroupDefinition` | — |
| `/definitions/select` | `SelectDefinition` | — |
| `/definitions/sidebar` | `SidebarDefinition` | — |
| `/definitions/tabs` | `TabsDefinition` | — |
| `/definitions/text-field` | `TextFieldDefinition` | — |

Each factory keeps the same object identity across the root, `/families` and its individual
entry. Its `definition` is the same prepared value exported by `/definitions` and the
corresponding definition entry. Each Button and Accordion variant has its own factory and recipe
entry, so the individual entries load their own construction graphs.
Use `typeof ButtonDefinition` or the corresponding value's type when a definition type is needed.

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
The [Components shared guide](shared/index.md) describes these contracts and how each
feature composes its public vocabulary.
