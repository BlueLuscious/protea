# Components API and Exports

Status: **Public family and capability construction implemented**

Each family owns a concrete component class and its public contracts. Family APIs
live at `src/families/<key>/api/index.ts` and re-export the class implemented in that member's
`runtime/`. The key can include a variant, as in `accordion/multiple` or `input/text`.
Capability APIs live at `src/capabilities/<key>/api/index.ts` and import their runtimes directly.
The capability key can include a nested mode, as in `opening/exclusive`.
The family and capability aggregates re-export those owners, and the root reuses both
aggregates. Capability constructors receive an active scope from the caller. Each family
instance receives its own scope from [Core](../core/api/index.md). This guide owns the public
entry catalogue. See the [family](families/index.md) and [capability](capabilities/index.md)
guides for semantics.

## Contracts and values

Named API contracts live in their family or capability's `contracts/` directory alongside
the other public contracts. `AccordionApi` lives in `src/families/accordion/contracts/` and
`MultipleAccordionApi` lives in `src/families/accordion/multiple/contracts/`. Each is exported
through its respective factory entry.

| Contract | Operation | Result |
| --- | --- | --- |
| `ActivationApi` | `Activation.create(scope, options?)` | `Activatable`, bound to the borrowed scope. |
| `CheckingApi` | `Checking.create(scope, options)` | `Checkable`, bound to the borrowed scope and selected state authority. |
| `ExclusiveOpeningApi` | `ExclusiveOpening.create(scope, options)` | `ExclusiveOpenableGroup`, bound to the borrowed scope over captured member keys. |
| `InputtingApi` | `Inputting.create(scope, options)` | `Inputtable<Value>`, bound to the borrowed scope with a caller-supplied admission rule. |
| `OpeningApi` | `Opening.create(scope, options)` | `Openable`, bound to the borrowed scope and selected authority. |
| `ProgressApi` | `Progress.create(scope, options)` | `Progressible`, bound to the borrowed scope with a fixed total and accepted value. |
| `AccordionApi` | `Accordion.create(options)` | A fresh `AccordionInstance` with fixed sections and exclusive opening. |
| `MultipleAccordionApi` | `MultipleAccordion.create(options)` | A fresh `MultipleAccordionInstance` with fixed sections and an ordered collection of open keys. |
| `ButtonApi` | `Button.create(options?)` | A fresh `ButtonInstance` with independent availability. |
| `ToggleButtonApi` | `ToggleButton.create(options?)` | A fresh `ToggleButtonInstance` with retained pressed state and observable availability. |
| `CheckboxApi` | `Checkbox.create(options)` | A fresh `CheckboxInstance` with an explicit checked-state authority. |
| `InputApi` | `Input.create(options)` | A fresh `InputInstance<Value>` with a caller-supplied admission rule. |
| `TextInputApi` | `TextInput.create(options?)` | A fresh `TextInputInstance` with a component-owned string value. |
| `NumberInputApi` | `NumberInput.create(options)` | A fresh `NumberInputInstance` with a component-owned safe integer. |
| `ModalApi` | `Modal.create(options)` | A fresh `ModalInstance` with an explicit opening authority. |
| `RadioGroupApi` | `RadioGroup.create(options)` | A fresh `RadioGroupInstance` with fixed choices and an optional local selection. |
| `SelectApi` | `Select.create(config)` | A fresh `SelectInstance` with fixed options and an application-owned selection authority. |
| `SidebarApi` | `Sidebar.create(options)` | A fresh `SidebarInstance` with an explicit opening authority. |
| `TabsApi` | `Tabs.create(options)` | A fresh `TabsInstance` with fixed tab-to-panel associations and component-owned selection. |

## Usage

```ts
import { Component } from "@luscious-garden/protea-core";
import { Button } from "@luscious-garden/protea-components/button";

const save = Button.create();
const submit = Component.create(Button, { initialDisabled: true });

save.identity === submit.identity;
save instanceof Button;
save.activate();
save.dispose();
submit.dispose();
```

The Button factory delegates to Core with its own class. Both instances share the immutable
class identity and have independent state and lifetimes. Every concrete class provides its own
static `identity` and `create` operation. See
[Button](families/button/index.md#construction-and-ownership) for configuration and disposal.

All concrete [families and variants](families/index.md) support both creation routes with their own options.
The public class preserves the concrete type through either route. Its named `*Api` and
`*Instance` contracts let integrations consume behaviour structurally. Direct Core creation
always takes its second argument, so use `Component.create(Button, undefined)` for default
Button options. The generic Input class supports specialised construction with `Input<number>`.
The [capabilities guide](capabilities/index.md#construction-and-composition) shows composition with a
standalone scope.

## Package exports

The public `"."` entry of `@luscious-garden/protea-components` exposes these runtime values:

- `Accordion`
- `Activation`
- `Button`
- `Checkbox`
- `Checking`
- `ExclusiveOpening`
- `Input`
- `Inputting`
- `Modal`
- `MultipleAccordion`
- `NumberInput`
- `Opening`
- `Progress`
- `RadioGroup`
- `Select`
- `Sidebar`
- `Tabs`
- `TextInput`
- `ToggleButton`
- `activatableResultStatuses`
- `capabilityRejectionReasons`
- `checkableResultStatuses`
- `exclusiveOpenableGroupResultStatuses`
- `inputtableResultStatuses`
- `openableResultStatuses`
- `progressibleResultStatuses`
- `radioGroupResultStatuses`
- `selectResultStatuses`
- `tabsResultStatuses`

The root re-exports the public contracts and types from the
[family entries](#family-entries) and the [capability aggregate](#capability-entries).

### Aggregate entries

The exact `/families` entry collects the construction APIs listed below with their public types,
`radioGroupResultStatuses`, `selectResultStatuses` and `tabsResultStatuses`. It resolves to
`dist/families/index.js`, with its matching declaration. The root re-exports that same
aggregate alongside `/capabilities`.

Each `/families/<family>` entry collects the factories and public types of that family, including
its variants. The general `/families` aggregate re-exports the Accordion, Button and Input
family aggregates and the individual entries of the other six families.

These aggregates forward the same classes as their individual entries. Importing them acquires
no scope. Instance creation constructs an independent component through Core.

### Family entries

The `./*` wildcard resolves each family or variant key to `dist/families/*/api/index.js`.
The `./families/*` wildcard resolves each family aggregate to
`dist/families/*/api/family.api.js`. Both patterns provide matching declarations and capture
the whole key, such as `input/number`.

The available entries use suffixes of `@luscious-garden/protea-components`.

| Suffix | Named runtime export | Named type exports |
| --- | --- | --- |
| `/accordion` | `Accordion` | `AccordionApi`, `AccordionInstance`, `AccordionOptionsType` |
| `/accordion/multiple` | `MultipleAccordion` | `MultipleAccordionApi`, `MultipleAccordionInstance`, `MultipleAccordionOptionsType`, `MultipleAccordionChangeType`, `MultipleAccordionResultType` |
| `/button` | `Button` | `ButtonApi`, `ButtonInstance`, `ButtonOptionsType`, `ButtonDisabledChangeType` |
| `/button/toggle` | `ToggleButton` | `ToggleButtonApi`, `ToggleButtonInstance`, `ToggleButtonOptionsType`, `ToggleButtonPressedChangeType`, `ToggleButtonResultType`, `ButtonDisabledChangeType` |
| `/checkbox` | `Checkbox` | `CheckboxApi`, `CheckboxInstance`, `CheckboxOptionsType` |
| `/input` | `Input` | `InputApi`, `InputOptionsType`, `InputInstance`, `InputtableValueType` |
| `/input/number` | `NumberInput` | `NumberInputApi`, `NumberInputInstance`, `NumberInputOptionsType`, `NumberInputValueChangeType`, `NumberInputResultType` |
| `/input/text` | `TextInput` | `TextInputApi`, `TextInputInstance`, `TextInputOptionsType`, `TextInputValueChangeType`, `TextInputResultType` |
| `/modal` | `Modal` | `ModalApi`, `ModalInstance`, `ModalOptionsType` |
| `/radio-group` | `RadioGroup`, `radioGroupResultStatuses` | `RadioGroupApi`, `RadioGroupInstance`, `RadioChoice`, `RadioGroupOptionsType`, `RadioGroupChangeType`, `RadioGroupResultStatusType`, `RadioGroupResultType` |
| `/select` | `Select`, `selectResultStatuses` | `SelectApi`, `SelectInstance`, `SelectOption`, `SelectOptionsType`, `SelectionAuthority`, `SelectChangeType`, `SelectResultStatusType`, `SelectResultType` |
| `/sidebar` | `Sidebar` | `SidebarApi`, `SidebarInstance`, `SidebarOptionsType` |
| `/tabs` | `Tabs`, `tabsResultStatuses` | `TabsApi`, `TabsInstance`, `TabOption`, `TabsOptionsType`, `TabsChangeType`, `TabsResultStatusType`, `TabsResultType` |
| `/families/accordion` | `Accordion`, `MultipleAccordion` | Public types from `/accordion` and `/accordion/multiple`. |
| `/families/button` | `Button`, `ToggleButton` | Public types from `/button` and `/button/toggle`. |
| `/families/checkbox` | `Checkbox` | Public types from `/checkbox`. |
| `/families/input` | `Input`, `TextInput`, `NumberInput` | Public types from `/input`, `/input/text` and `/input/number`. |
| `/families/modal` | `Modal` | Public types from `/modal`. |
| `/families/radio-group` | `RadioGroup`, `radioGroupResultStatuses` | Public types from `/radio-group`. |
| `/families/select` | `Select`, `selectResultStatuses` | Public types from `/select`. |
| `/families/sidebar` | `Sidebar` | Public types from `/sidebar`. |
| `/families/tabs` | `Tabs`, `tabsResultStatuses` | Public types from `/tabs`. |

Each class keeps the same object identity across the root, `/families`, its family aggregate
and its individual entry. Each Button, Accordion and Input variant has its own class and immutable
identity. The instance contracts expose structural behaviour and lifetime for integrations.

### Capability entries

Use the following suffixes of `@luscious-garden/protea-components` for individual capabilities
and their contracts.

| Suffix | Named runtime exports | Named type exports |
| --- | --- | --- |
| `/capabilities/activation` | `Activation`, `activatableResultStatuses` | `ActivationApi`, `Activatable`, `ActivatableOptionsType`, `ActivatableResultStatusType`, `ActivatableResultType` |
| `/capabilities/checking` | `Checking`, `checkableResultStatuses` | `CheckingApi`, `Checkable`, `CheckedStateAuthority`, `CheckableChangeType`, `CheckableOptionsType`, `CheckableResultStatusType`, `CheckableResultType` |
| `/capabilities/inputting` | `Inputting`, `inputtableResultStatuses` | `InputtingApi`, `Inputtable`, `InputtableValueType`, `InputtableOptionsType`, `InputtableValueChangeType`, `InputtableResultStatusType`, `InputtableResultType` |
| `/capabilities/opening` | `Opening`, `openableResultStatuses` | `OpeningApi`, `Openable`, `OpenStateAuthority`, `OpenableChangeType`, `OpenableOptionsType`, `OpenableResultStatusType`, `OpenableResultType` |
| `/capabilities/opening/exclusive` | `ExclusiveOpening`, `exclusiveOpenableGroupResultStatuses` | `ExclusiveOpeningApi`, `ExclusiveOpenableGroup`, `ExclusiveOpenableGroupOptionsType`, `ExclusiveOpenableGroupChangeType`, `ExclusiveOpenableGroupResultStatusType`, `ExclusiveOpenableGroupResultType` |
| `/capabilities/progress` | `Progress`, `progressibleResultStatuses` | `ProgressApi`, `Progressible`, `ProgressibleOptionsType`, `ProgressibleChangeType`, `ProgressibleResultStatusType`, `ProgressibleResultType` |

The `/capabilities` entry collects these exports and adds `capabilityRejectionReasons`,
`CapabilityRejectionReasonType` and `CapabilityUnsubscribeType`. A factory or vocabulary
keeps the same object identity wherever it is exported.
The aggregate resolves to `dist/capabilities/index.js`, with its matching declaration.
The `./capabilities/*` pattern resolves each entry directly to
`dist/capabilities/*/api/index.js` and its matching declaration. It captures nested keys such as
`opening/exclusive`, preserving independent entry points for individual and exclusive opening.
The [Components shared guide](shared/index.md) describes these contracts and how each
feature composes its public vocabulary.
