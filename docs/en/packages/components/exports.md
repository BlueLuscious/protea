# Components API and Exports

Status: **Public family and capability construction implemented**

Each family member owns a concrete component class, a frozen public creation API and its
contracts. Family APIs live at `src/families/<key>/index.ts`, delegate creation directly to
Core and re-export those classes from the member's runtime. The principal member keeps its
implementation under `primary/`. Variants use their own named directories, such as
`accordion/multiple` or `input/text`. Capability APIs
live at `src/capabilities/<key>/index.ts` and import their runtimes directly. Opening includes
individual, exclusive and multiple modes using the same structure.
The family and capability aggregates re-export those owners, and the root reuses both
aggregates. Capability constructors receive an active scope from the caller. Each family
instance receives its own scope from [Core](../core/api/index.md). This guide owns the public
entry catalogue. See the [family](families/index.md) and [capability](capabilities/index.md)
guides for semantics.

## Contracts and values

Member API contracts live in their member's `contracts/` directory and are exported through that
member's entry. For example, `AccordionApi` lives in `src/families/accordion/primary/contracts/`
and `MultipleAccordionApi` lives in `src/families/accordion/multiple/contracts/`.
[Shared family creation contracts](shared/index.md#component-creation-signatures) and
[shared capability creation contracts](capabilities/shared/index.md#capability-creation-signatures)
are available from their respective aggregates and the package root.

| Contract | Operation | Result |
| --- | --- | --- |
| `ActivationApi` | `Activation.create(scope, options?)` | `Activatable`, bound to the borrowed scope. |
| `CheckingApi` | `Checking.create(scope, options)` | `Checkable`, bound to the borrowed scope and selected state authority. |
| `DiscoverableProgressApi` | `DiscoverableProgress.create(scope)` | `DiscoverableProgressible`, bound to the borrowed scope with an initially unknown total. |
| `ExclusiveOpeningApi` | `ExclusiveOpening.create(scope, options)` | `ExclusiveOpenableGroup`, bound to the borrowed scope over captured member keys. |
| `InputtingApi` | `Inputting.create(scope, options)` | `Inputtable<Value>`, bound to the borrowed scope with a caller-supplied admission rule. |
| `MeterApi` | `Meter.create(scope, options)` | `MeterReading`, bound to the borrowed scope with a captured range and accepted value. |
| `MultipleOpeningApi` | `MultipleOpening.create(scope, options)` | `MultipleOpenableGroup`, bound to the borrowed scope over captured member keys. |
| `OpeningApi` | `Opening.create(scope, options)` | `Openable`, bound to the borrowed scope and selected authority. |
| `ProgressApi` | `Progress.create(scope, options)` | `Progressible`, bound to the borrowed scope with a fixed total and accepted value. |
| `AccordionApi` | `Accordion.create(options)` | A fresh `AccordionInstance` with fixed sections and exclusive opening. |
| `MultipleAccordionApi` | `MultipleAccordion.create(options)` | A fresh `MultipleAccordionInstance` with fixed sections and an ordered collection of open keys. |
| `ButtonApi` | `Button.create(options?)` | A fresh `ButtonInstance` with independent availability. |
| `ToggleButtonApi` | `ToggleButton.create(options?)` | A fresh `ToggleButtonInstance` with retained pressed state and observable availability. |
| `CheckboxApi` | `Checkbox.create(options)` | A fresh `CheckboxInstance` with an explicit checked-state authority. |
| `DialogApi` | `Dialog.create<Value>(options?)` | A fresh `DialogInstance<Value>` with logical opening and a typed outcome. |
| `InputApi` | `Input.create(options)` | A fresh `InputInstance<Value>` with a caller-supplied admission rule. |
| `TextInputApi` | `TextInput.create(options?)` | A fresh `TextInputInstance` with a component-owned string value. |
| `NumberInputApi` | `NumberInput.create(options)` | A fresh `NumberInputInstance` with a finite number under its selected rules. |
| `PositiveNumberInputApi` | `PositiveNumberInput.create(options)` | A fresh `NumberInputInstance` with a fixed strictly positive rule. |
| `DecimalInputApi` | `DecimalInput.create(options)` | A fresh `DecimalInputInstance` retaining an exact decimal string under its selected scale and sign rules. |
| `TemporalInputApi` | `DateInput.create(options?)`, `TimeInput.create(options?)`, `LocalDateTimeInput.create(options?)` | A fresh `TemporalInputInstance` with a canonical string in the selected domain. |
| `ColourInputApi` | `ColourInput.create(options)` | A fresh `ColourInputInstance` with a component-owned opaque sRGB colour. |
| `FileInputApi` | `FileInput.create(options?)` | A fresh `FileInputInstance` with a component-owned ordered selection of file references. |
| `ModalApi` | `Modal.create(options)` | A fresh `ModalInstance` with an explicit opening authority. |
| `RadioGroupApi` | `RadioGroup.create(options)` | A fresh `RadioGroupInstance` with fixed choices and an optional local selection. |
| `SelectApi` | `Select.create(config)` | A fresh `SelectInstance` with fixed options and an application-owned selection authority. |
| `MultipleSelectApi` | `MultipleSelect.create(options)` | A fresh `MultipleSelectInstance` with fixed options and a component-owned selection set. |
| `SidebarApi` | `Sidebar.create(options)` | A fresh `SidebarInstance` with an explicit opening authority. |
| `TabsApi` | `Tabs.create(options)` | A fresh `TabsInstance` with fixed tab-to-panel associations and component-owned selection. |

## Usage

```ts
import { Component } from "@luscious-garden/protea-core";
import { Button, ButtonComponent } from "@luscious-garden/protea-components/button";

const save = Button.create();
const submit = Component.create(ButtonComponent, { initialDisabled: true });

save.identity === submit.identity;
save instanceof ButtonComponent;
save.activate();
save.dispose();
submit.dispose();
```

`Button.create` delegates to Core with `ButtonComponent`. Both instances share the
immutable class identity and have independent state and lifetimes. Each concrete component
class provides a static `identity`, and each frozen family API provides a `create` operation. See
[Button](families/button/index.md#construction-and-ownership) for configuration and disposal.

All concrete [families and variants](families/index.md) support both creation routes with their
own options and preserve the concrete instance type. The named family `*Api` and `*Instance`
contracts let integrations consume [creation signatures](shared/index.md#component-creation-signatures)
and behaviour structurally. Direct Core creation always takes its second argument, so use
`Component.create(ButtonComponent, undefined)` for default Button options. The generic Input
component supports specialised construction with `InputComponent<number>`.
The [capabilities guide](capabilities/index.md#construction-and-composition) shows composition with a
standalone scope.

## Package exports

The [manifest](../../../../packages/components/package.json) resolves six export keys,
each with matching JavaScript and TypeScript declarations.

| Key | Runtime target |
| --- | --- |
| `.` | `dist/index.js` |
| `./families` | `dist/families/index.js` |
| `./families/*` | `dist/families/*/family.api.js` |
| `./*` | `dist/families/*/index.js` |
| `./capabilities` | `dist/capabilities/index.js` |
| `./capabilities/*` | `dist/capabilities/*/index.js` |

The public `"."` entry of `@luscious-garden/protea-components` exposes these runtime values.

- `Accordion`
- `AccordionComponent`
- `Activation`
- `Button`
- `ButtonComponent`
- `Checkbox`
- `CheckboxComponent`
- `Checking`
- `ColourInput`
- `ColourInputComponent`
- `DateInput`
- `DateInputComponent`
- `DecimalInput`
- `DecimalInputComponent`
- `Dialog`
- `DialogComponent`
- `DiscoverableProgress`
- `ExclusiveOpening`
- `FileInput`
- `FileInputComponent`
- `Input`
- `InputComponent`
- `Inputting`
- `LocalDateTimeInput`
- `LocalDateTimeInputComponent`
- `Meter`
- `Modal`
- `ModalComponent`
- `MultipleAccordion`
- `MultipleAccordionComponent`
- `MultipleOpening`
- `MultipleSelect`
- `MultipleSelectComponent`
- `NumberInput`
- `NumberInputComponent`
- `Opening`
- `PositiveNumberInput`
- `PositiveNumberInputComponent`
- `Progress`
- `RadioGroup`
- `RadioGroupComponent`
- `Select`
- `SelectComponent`
- `Sidebar`
- `SidebarComponent`
- `Tabs`
- `TabsComponent`
- `TextInput`
- `TextInputComponent`
- `TimeInput`
- `TimeInputComponent`
- `ToggleButton`
- `ToggleButtonComponent`
- `activatableResultStatuses`
- `capabilityRejectionReasons`
- `checkableResultStatuses`
- `discoverableProgressRejectionReasons`
- `exclusiveOpenableGroupResultStatuses`
- `inputtableResultStatuses`
- `multipleSelectResultStatuses`
- `openableResultStatuses`
- `progressReadingModes`
- `progressibleResultStatuses`
- `radioGroupResultStatuses`
- `selectResultStatuses`
- `tabsResultStatuses`

The root re-exports the public contracts and types from the
[family entries](#family-entries) and the [capability aggregate](#capability-entries).

### Aggregate entries

The exact `/families` entry collects the construction APIs listed below with their public types,
including `ComponentFactoryApi`. It also exports `multipleSelectResultStatuses`,
`radioGroupResultStatuses`, `selectResultStatuses` and `tabsResultStatuses`. It resolves to
`dist/families/index.js`, with its matching declaration. The root re-exports that same
aggregate alongside `/capabilities`.

Each `/families/<family>` entry collects the member APIs, component classes and public types
of that family, including its variants. The general `/families` aggregate re-exports the
Accordion, Button, Input and Select family aggregates and the individual entries of single-member
families.

These aggregates forward the same API objects and component classes as their individual
entries. Importing them acquires no scope. Instance creation constructs an independent component through Core.

### Family entries

The `./*` wildcard resolves each family or variant key to `dist/families/*/index.js`.
The `./families/*` wildcard resolves each family aggregate to
`dist/families/*/family.api.js`. Both patterns provide matching declarations and capture
the whole key, such as `input/number`.

The available entries use suffixes of `@luscious-garden/protea-components`.

| Suffix | Named runtime exports | Named type exports |
| --- | --- | --- |
| `/accordion` | `Accordion`, `AccordionComponent` | `AccordionApi`, `AccordionInstance`, `AccordionOptionsType` |
| `/accordion/multiple` | `MultipleAccordion`, `MultipleAccordionComponent` | `MultipleAccordionApi`, `MultipleAccordionInstance`, `MultipleAccordionChangeType`, `MultipleAccordionOptionsType`, `MultipleAccordionResultType` |
| `/button` | `Button`, `ButtonComponent` | `ButtonApi`, `ButtonInstance`, `ButtonDisabledChangeType`, `ButtonOptionsType` |
| `/button/toggle` | `ToggleButton`, `ToggleButtonComponent` | `ToggleButtonApi`, `ToggleButtonInstance`, `ButtonDisabledChangeType`, `ToggleButtonOptionsType`, `ToggleButtonPressedChangeType`, `ToggleButtonResultType` |
| `/checkbox` | `Checkbox`, `CheckboxComponent` | `CheckboxApi`, `CheckboxInstance`, `CheckboxOptionsType` |
| `/dialog` | `Dialog`, `DialogComponent` | `DialogApi`, `DialogInstance`, `DialogOpenChangeType`, `DialogOptionsType`, `DialogOutcomeType` |
| `/input` | `Input`, `InputComponent` | `InputApi`, `InputInstance`, `InputOptionsType`, `InputtableValueType` |
| `/input/colour` | `ColourInput`, `ColourInputComponent` | `ColourInputApi`, `ColourInputInstance`, `ColourInputOptionsType` |
| `/input/date` | `DateInput`, `DateInputComponent` | `TemporalInputApi`, `TemporalInputInstance`, `TemporalInputOptionsType` |
| `/input/decimal` | `DecimalInput`, `DecimalInputComponent` | `DecimalInputApi`, `DecimalInputInstance`, `DecimalInputOptionsType`, `DecimalInputResultType`, `DecimalInputValueChangeType` |
| `/input/file` | `FileInput`, `FileInputComponent` | `FileInputApi`, `FileInputInstance`, `FileInputOptionsType`, `FileReference`, `FileSelectionChangeType`, `FileSelectionResultType` |
| `/input/local-date-time` | `LocalDateTimeInput`, `LocalDateTimeInputComponent` | `TemporalInputApi`, `TemporalInputInstance`, `TemporalInputOptionsType` |
| `/input/number` | `NumberInput`, `NumberInputComponent` | `NumberDomainType`, `NumberSignType`, `NumberInputApi`, `NumberInputInstance`, `NumberInputOptionsType`, `NumberInputResultType`, `NumberInputValueChangeType`, `ConfirmedValueResultType` |
| `/input/positive-number` | `PositiveNumberInput`, `PositiveNumberInputComponent` | `PositiveNumberInputApi`, `PositiveNumberInputOptionsType`, `NumberInputInstance`, `NumberInputResultType`, `NumberInputValueChangeType` |
| `/input/text` | `TextInput`, `TextInputComponent` | `TextInputApi`, `TextInputInstance`, `TextInputOptionsType`, `TextInputResultType`, `TextInputValueChangeType`, `ConfirmedValueResultType` |
| `/input/time` | `TimeInput`, `TimeInputComponent` | `TemporalInputApi`, `TemporalInputInstance`, `TemporalInputOptionsType` |
| `/modal` | `Modal`, `ModalComponent` | `ModalApi`, `ModalInstance`, `ModalOptionsType` |
| `/radio-group` | `RadioGroup`, `RadioGroupComponent`, `radioGroupResultStatuses` | `RadioGroupApi`, `RadioChoice`, `RadioGroupInstance`, `RadioGroupChangeType`, `RadioGroupOptionsType`, `RadioGroupResultStatusType`, `RadioGroupResultType` |
| `/select` | `Select`, `SelectComponent`, `selectResultStatuses` | `SelectApi`, `SelectInstance`, `SelectOption`, `SelectionAuthority`, `SelectChangeType`, `SelectOptionsType`, `SelectResultStatusType`, `SelectResultType` |
| `/select/multiple` | `MultipleSelect`, `MultipleSelectComponent`, `multipleSelectResultStatuses` | `MultipleSelectApi`, `MultipleSelectInstance`, `MultipleSelectChangeType`, `MultipleSelectOptionsType`, `MultipleSelectResultStatusType`, `MultipleSelectResultType`, `SelectOption` |
| `/sidebar` | `Sidebar`, `SidebarComponent` | `SidebarApi`, `SidebarInstance`, `SidebarOptionsType` |
| `/tabs` | `Tabs`, `TabsComponent`, `tabsResultStatuses` | `TabsApi`, `TabsInstance`, `TabOption`, `TabsChangeType`, `TabsOptionsType`, `TabsResultStatusType`, `TabsResultType` |
| `/families/accordion` | `Accordion`, `AccordionComponent`, `MultipleAccordion`, `MultipleAccordionComponent` | Public types from `/accordion` and `/accordion/multiple`. |
| `/families/button` | `Button`, `ButtonComponent`, `ToggleButton`, `ToggleButtonComponent` | Public types from `/button` and `/button/toggle`. |
| `/families/checkbox` | `Checkbox`, `CheckboxComponent` | Public types from `/checkbox`. |
| `/families/dialog` | `Dialog`, `DialogComponent` | Public types from `/dialog`. |
| `/families/input` | `Input`, `InputComponent`, `ColourInput`, `ColourInputComponent`, `DateInput`, `DateInputComponent`, `DecimalInput`, `DecimalInputComponent`, `FileInput`, `FileInputComponent`, `LocalDateTimeInput`, `LocalDateTimeInputComponent`, `NumberInput`, `NumberInputComponent`, `PositiveNumberInput`, `PositiveNumberInputComponent`, `TextInput`, `TextInputComponent`, `TimeInput`, `TimeInputComponent` | Public types from `/input` and its member entries. |
| `/families/modal` | `Modal`, `ModalComponent` | Public types from `/modal`. |
| `/families/radio-group` | `RadioGroup`, `RadioGroupComponent`, `radioGroupResultStatuses` | Public types from `/radio-group`. |
| `/families/select` | `Select`, `SelectComponent`, `selectResultStatuses`, `MultipleSelect`, `MultipleSelectComponent`, `multipleSelectResultStatuses` | Public types from `/select` and `/select/multiple`. |
| `/families/sidebar` | `Sidebar`, `SidebarComponent` | Public types from `/sidebar`. |
| `/families/tabs` | `Tabs`, `TabsComponent`, `tabsResultStatuses` | Public types from `/tabs`. |

Each API object and component class keeps the same identity across the root, `/families`,
its family aggregate and its individual entry. Each variant has its own class and immutable
identity. The instance contracts expose structural behaviour and lifetime for integrations.

### Numeric rule entries

The `./*` wildcard also resolves each standalone rule entry to its own JavaScript and
declaration files. The rules load independently of Core and family creation APIs.

| Suffix | Named runtime exports | Named type exports |
| --- | --- | --- |
| `/input/number/rules` | [`NumberRules`](families/input/number/index.md#standalone-rules) | None. |
| `/input/decimal/rules` | [`DecimalRules`](families/input/decimal/index.md#standalone-rules) | `DecimalRulesOptionsType` |

### Capability entries

Use the following suffixes of `@luscious-garden/protea-components` for individual capabilities
and their contracts.

| Suffix | Named runtime exports | Named type exports |
| --- | --- | --- |
| `/capabilities/activation` | `activatableResultStatuses`, `Activation` | `ActivationApi`, `Activatable`, `ActivatableOptionsType`, `ActivatableResultStatusType`, `ActivatableResultType` |
| `/capabilities/checking` | `checkableResultStatuses`, `Checking` | `CheckingApi`, `Checkable`, `CheckedStateAuthority`, `CheckableChangeType`, `CheckableOptionsType`, `CheckableResultStatusType`, `CheckableResultType` |
| `/capabilities/inputting` | `inputtableResultStatuses`, `Inputting` | `InputtingApi`, `Inputtable`, `InputtableOptionsType`, `InputtableResultStatusType`, `InputtableResultType`, `InputtableValueChangeType`, `InputtableValueType`, `ConfirmedValueResultType` |
| `/capabilities/meter` | `Meter` | `MeterApi`, `MeterChangeType`, `MeterOptionsType`, `MeterReading`, `MeterResultType` |
| `/capabilities/opening` | `openableResultStatuses`, `Opening` | `OpeningApi`, `OpenStateAuthority`, `Openable`, `OpenableChangeType`, `OpenableOptionsType`, `OpenableResultStatusType`, `OpenableResultType` |
| `/capabilities/opening/exclusive` | `exclusiveOpenableGroupResultStatuses`, `ExclusiveOpening` | `ExclusiveOpeningApi`, `ExclusiveOpenableGroup`, `ExclusiveOpenableGroupChangeType`, `ExclusiveOpenableGroupOptionsType`, `ExclusiveOpenableGroupResultStatusType`, `ExclusiveOpenableGroupResultType` |
| `/capabilities/opening/multiple` | `MultipleOpening` | `MultipleOpeningApi`, `MultipleOpenableGroup`, `MultipleOpenableGroupChangeType`, `MultipleOpenableGroupOptionsType`, `MultipleOpenableGroupResultType` |
| `/capabilities/progress` | `progressibleResultStatuses`, `Progress` | `ProgressApi`, `Progressible`, `ProgressibleChangeType`, `ProgressibleOptionsType`, `ProgressibleResultStatusType`, `ProgressibleResultType` |
| `/capabilities/progress/discoverable` | `DiscoverableProgress`, `discoverableProgressRejectionReasons`, `progressReadingModes` | `DiscoverableProgressApi`, `DiscoverableProgressible`, `DiscoverableProgressResultType`, `ProgressReadingChangeType`, `ProgressReadingType` |

The `/capabilities` entry collects these exports and adds `capabilityRejectionReasons`,
`CapabilityRejectionReasonType`, `CapabilityUnsubscribeType` and the type-only
[CapabilityFactoryApi](capabilities/shared/index.md#capability-creation-signatures). The Components
root re-exports all of them. Each creation API or vocabulary object keeps the same identity
wherever it is exported.
The aggregate resolves to `dist/capabilities/index.js`, with its matching declaration.
The `./capabilities/*` pattern resolves each entry directly to
`dist/capabilities/*/index.js` and its matching declaration. It captures nested keys such as
`opening/exclusive`, `opening/multiple` and `progress/discoverable`, preserving independent
entry points for each mode.
The [Components shared guide](shared/index.md) describes these contracts and how each
feature composes its public vocabulary.
