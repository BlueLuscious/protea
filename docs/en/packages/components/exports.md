# Components API and Exports

Status: **Public family and capability construction implemented**

Each family member owns a concrete component class, a separate factory class and its public
contracts. Family APIs live at `src/families/<key>/index.ts` and re-export those classes from
the member's runtime. The principal member keeps its implementation under `primary/`. Variants
use their own named directories, such as `accordion/multiple` or `input/text`. Capability APIs
live at `src/capabilities/<key>/index.ts` and import their runtimes directly. Opening includes
individual, exclusive and multiple modes using the same structure.
The family and capability aggregates re-export those owners, and the root reuses both
aggregates. Capability constructors receive an active scope from the caller. Each family
instance receives its own scope from [Core](../core/api/index.md). This guide owns the public
entry catalogue. See the [family](families/index.md) and [capability](capabilities/index.md)
guides for semantics.

## Contracts and values

Named API contracts live in their family or capability's `contracts/` directory alongside
the other public contracts. `AccordionFactoryApi` lives in `src/families/accordion/primary/contracts/` and
`MultipleAccordionFactoryApi` lives in `src/families/accordion/multiple/contracts/`. Each is exported
through its respective factory entry.

| Contract | Operation | Result |
| --- | --- | --- |
| `ActivationApi` | `Activation.create(scope, options?)` | `Activatable`, bound to the borrowed scope. |
| `CheckingApi` | `Checking.create(scope, options)` | `Checkable`, bound to the borrowed scope and selected state authority. |
| `ExclusiveOpeningApi` | `ExclusiveOpening.create(scope, options)` | `ExclusiveOpenableGroup`, bound to the borrowed scope over captured member keys. |
| `InputtingApi` | `Inputting.create(scope, options)` | `Inputtable<Value>`, bound to the borrowed scope with a caller-supplied admission rule. |
| `MultipleOpeningApi` | `MultipleOpening.create(scope, options)` | `MultipleOpenableGroup`, bound to the borrowed scope over captured member keys. |
| `OpeningApi` | `Opening.create(scope, options)` | `Openable`, bound to the borrowed scope and selected authority. |
| `ProgressApi` | `Progress.create(scope, options)` | `Progressible`, bound to the borrowed scope with a fixed total and accepted value. |
| `AccordionFactoryApi` | `AccordionFactory.create(options)` | A fresh `AccordionInstance` with fixed sections and exclusive opening. |
| `MultipleAccordionFactoryApi` | `MultipleAccordionFactory.create(options)` | A fresh `MultipleAccordionInstance` with fixed sections and an ordered collection of open keys. |
| `ButtonFactoryApi` | `ButtonFactory.create(options?)` | A fresh `ButtonInstance` with independent availability. |
| `ToggleButtonFactoryApi` | `ToggleButtonFactory.create(options?)` | A fresh `ToggleButtonInstance` with retained pressed state and observable availability. |
| `CheckboxFactoryApi` | `CheckboxFactory.create(options)` | A fresh `CheckboxInstance` with an explicit checked-state authority. |
| `InputFactoryApi` | `InputFactory.create(options)` | A fresh `InputInstance<Value>` with a caller-supplied admission rule. |
| `TextInputFactoryApi` | `TextInputFactory.create(options?)` | A fresh `TextInputInstance` with a component-owned string value. |
| `NumberInputFactoryApi` | `NumberInputFactory.create(options)` | A fresh `NumberInputInstance` with a component-owned safe integer. |
| `ModalFactoryApi` | `ModalFactory.create(options)` | A fresh `ModalInstance` with an explicit opening authority. |
| `RadioGroupFactoryApi` | `RadioGroupFactory.create(options)` | A fresh `RadioGroupInstance` with fixed choices and an optional local selection. |
| `SelectFactoryApi` | `SelectFactory.create(config)` | A fresh `SelectInstance` with fixed options and an application-owned selection authority. |
| `SidebarFactoryApi` | `SidebarFactory.create(options)` | A fresh `SidebarInstance` with an explicit opening authority. |
| `TabsFactoryApi` | `TabsFactory.create(options)` | A fresh `TabsInstance` with fixed tab-to-panel associations and component-owned selection. |

## Usage

```ts
import { Component } from "@luscious-garden/protea-core";
import { ButtonComponent, ButtonFactory } from "@luscious-garden/protea-components/button";

const save = ButtonFactory.create();
const submit = Component.create(ButtonComponent, { initialDisabled: true });

save.identity === submit.identity;
save instanceof ButtonComponent;
save.activate();
save.dispose();
submit.dispose();
```

`ButtonFactory.create` delegates to Core with `ButtonComponent`. Both instances share the
immutable class identity and have independent state and lifetimes. Each concrete component
class provides a static `identity`, and each factory provides a static `create` operation. See
[Button](families/button/index.md#construction-and-ownership) for configuration and disposal.

All concrete [families and variants](families/index.md) support both creation routes with their own options.
The public class preserves the concrete type through either route. The named `*FactoryApi`
contracts extend `FamilyFactoryApi` with their creation signatures, and `*Instance` contracts
let integrations consume behaviour structurally. Direct Core creation
always takes its second argument, so use `Component.create(ButtonComponent, undefined)` for default
Button options. The generic Input component supports specialised construction with `InputComponent<number>`.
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

- `AccordionComponent`
- `AccordionFactory`
- `Activation`
- `ButtonComponent`
- `ButtonFactory`
- `CheckboxComponent`
- `CheckboxFactory`
- `Checking`
- `ExclusiveOpening`
- `InputComponent`
- `InputFactory`
- `Inputting`
- `ModalComponent`
- `ModalFactory`
- `MultipleAccordionComponent`
- `MultipleAccordionFactory`
- `MultipleOpening`
- `NumberInputComponent`
- `NumberInputFactory`
- `Opening`
- `Progress`
- `RadioGroupComponent`
- `RadioGroupFactory`
- `SelectComponent`
- `SelectFactory`
- `SidebarComponent`
- `SidebarFactory`
- `TabsComponent`
- `TabsFactory`
- `TextInputComponent`
- `TextInputFactory`
- `ToggleButtonComponent`
- `ToggleButtonFactory`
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
including `FamilyFactoryApi`. It also exports `radioGroupResultStatuses`,
`selectResultStatuses` and `tabsResultStatuses`. It resolves to
`dist/families/index.js`, with its matching declaration. The root re-exports that same
aggregate alongside `/capabilities`.

Each `/families/<family>` entry collects the factories, component classes and public types of that family, including
its variants. The general `/families` aggregate re-exports the Accordion, Button and Input
family aggregates and the individual entries of the other six families.

These aggregates forward the same factory and component classes as their individual entries. Importing them acquires
no scope. Instance creation constructs an independent component through Core.

### Family entries

The `./*` wildcard resolves each family or variant key to `dist/families/*/index.js`.
The `./families/*` wildcard resolves each family aggregate to
`dist/families/*/family.api.js`. Both patterns provide matching declarations and capture
the whole key, such as `input/number`.

The available entries use suffixes of `@luscious-garden/protea-components`.

| Suffix | Named runtime exports | Named type exports |
| --- | --- | --- |
| `/accordion` | `AccordionFactory`, `AccordionComponent` | `AccordionFactoryApi`, `AccordionInstance`, `AccordionOptionsType` |
| `/accordion/multiple` | `MultipleAccordionFactory`, `MultipleAccordionComponent` | `MultipleAccordionFactoryApi`, `MultipleAccordionInstance`, `MultipleAccordionChangeType`, `MultipleAccordionOptionsType`, `MultipleAccordionResultType` |
| `/button` | `ButtonFactory`, `ButtonComponent` | `ButtonFactoryApi`, `ButtonInstance`, `ButtonDisabledChangeType`, `ButtonOptionsType` |
| `/button/toggle` | `ToggleButtonFactory`, `ToggleButtonComponent` | `ToggleButtonFactoryApi`, `ToggleButtonInstance`, `ButtonDisabledChangeType`, `ToggleButtonOptionsType`, `ToggleButtonPressedChangeType`, `ToggleButtonResultType` |
| `/checkbox` | `CheckboxFactory`, `CheckboxComponent` | `CheckboxFactoryApi`, `CheckboxInstance`, `CheckboxOptionsType` |
| `/input` | `InputFactory`, `InputComponent` | `InputFactoryApi`, `InputInstance`, `InputOptionsType`, `InputtableValueType` |
| `/input/number` | `NumberInputFactory`, `NumberInputComponent` | `NumberInputFactoryApi`, `NumberInputInstance`, `NumberInputOptionsType`, `NumberInputResultType`, `NumberInputValueChangeType`, `ConfirmedValueResultType` |
| `/input/text` | `TextInputFactory`, `TextInputComponent` | `TextInputFactoryApi`, `TextInputInstance`, `TextInputOptionsType`, `TextInputResultType`, `TextInputValueChangeType`, `ConfirmedValueResultType` |
| `/modal` | `ModalFactory`, `ModalComponent` | `ModalFactoryApi`, `ModalInstance`, `ModalOptionsType` |
| `/radio-group` | `RadioGroupFactory`, `RadioGroupComponent`, `radioGroupResultStatuses` | `RadioGroupFactoryApi`, `RadioChoice`, `RadioGroupInstance`, `RadioGroupChangeType`, `RadioGroupOptionsType`, `RadioGroupResultStatusType`, `RadioGroupResultType` |
| `/select` | `SelectFactory`, `SelectComponent`, `selectResultStatuses` | `SelectFactoryApi`, `SelectInstance`, `SelectOption`, `SelectionAuthority`, `SelectChangeType`, `SelectOptionsType`, `SelectResultStatusType`, `SelectResultType` |
| `/sidebar` | `SidebarFactory`, `SidebarComponent` | `SidebarFactoryApi`, `SidebarInstance`, `SidebarOptionsType` |
| `/tabs` | `TabsFactory`, `TabsComponent`, `tabsResultStatuses` | `TabsFactoryApi`, `TabsInstance`, `TabOption`, `TabsChangeType`, `TabsOptionsType`, `TabsResultStatusType`, `TabsResultType` |
| `/families/accordion` | `AccordionFactory`, `AccordionComponent`, `MultipleAccordionFactory`, `MultipleAccordionComponent` | Public types from `/accordion` and `/accordion/multiple`. |
| `/families/button` | `ButtonFactory`, `ButtonComponent`, `ToggleButtonFactory`, `ToggleButtonComponent` | Public types from `/button` and `/button/toggle`. |
| `/families/checkbox` | `CheckboxFactory`, `CheckboxComponent` | Public types from `/checkbox`. |
| `/families/input` | `InputFactory`, `InputComponent`, `NumberInputFactory`, `NumberInputComponent`, `TextInputFactory`, `TextInputComponent` | Public types from `/input`, `/input/text` and `/input/number`. |
| `/families/modal` | `ModalFactory`, `ModalComponent` | Public types from `/modal`. |
| `/families/radio-group` | `RadioGroupFactory`, `RadioGroupComponent`, `radioGroupResultStatuses` | Public types from `/radio-group`. |
| `/families/select` | `SelectFactory`, `SelectComponent`, `selectResultStatuses` | Public types from `/select`. |
| `/families/sidebar` | `SidebarFactory`, `SidebarComponent` | Public types from `/sidebar`. |
| `/families/tabs` | `TabsFactory`, `TabsComponent`, `tabsResultStatuses` | Public types from `/tabs`. |

Each factory and component class keeps the same object identity across the root, `/families`, its family aggregate
and its individual entry. Each Button, Accordion and Input variant has its own class and immutable
identity. The instance contracts expose structural behaviour and lifetime for integrations.

### Capability entries

Use the following suffixes of `@luscious-garden/protea-components` for individual capabilities
and their contracts.

| Suffix | Named runtime exports | Named type exports |
| --- | --- | --- |
| `/capabilities/activation` | `activatableResultStatuses`, `Activation` | `ActivationApi`, `Activatable`, `ActivatableOptionsType`, `ActivatableResultStatusType`, `ActivatableResultType` |
| `/capabilities/checking` | `checkableResultStatuses`, `Checking` | `CheckingApi`, `Checkable`, `CheckedStateAuthority`, `CheckableChangeType`, `CheckableOptionsType`, `CheckableResultStatusType`, `CheckableResultType` |
| `/capabilities/inputting` | `inputtableResultStatuses`, `Inputting` | `InputtingApi`, `Inputtable`, `InputtableOptionsType`, `InputtableResultStatusType`, `InputtableResultType`, `InputtableValueChangeType`, `InputtableValueType`, `ConfirmedValueResultType` |
| `/capabilities/opening` | `openableResultStatuses`, `Opening` | `OpeningApi`, `OpenStateAuthority`, `Openable`, `OpenableChangeType`, `OpenableOptionsType`, `OpenableResultStatusType`, `OpenableResultType` |
| `/capabilities/opening/exclusive` | `exclusiveOpenableGroupResultStatuses`, `ExclusiveOpening` | `ExclusiveOpeningApi`, `ExclusiveOpenableGroup`, `ExclusiveOpenableGroupChangeType`, `ExclusiveOpenableGroupOptionsType`, `ExclusiveOpenableGroupResultStatusType`, `ExclusiveOpenableGroupResultType` |
| `/capabilities/opening/multiple` | `MultipleOpening` | `MultipleOpeningApi`, `MultipleOpenableGroup`, `MultipleOpenableGroupChangeType`, `MultipleOpenableGroupOptionsType`, `MultipleOpenableGroupResultType` |
| `/capabilities/progress` | `progressibleResultStatuses`, `Progress` | `ProgressApi`, `Progressible`, `ProgressibleChangeType`, `ProgressibleOptionsType`, `ProgressibleResultStatusType`, `ProgressibleResultType` |

The `/capabilities` entry collects these exports and adds `capabilityRejectionReasons`,
`CapabilityRejectionReasonType` and `CapabilityUnsubscribeType`. A factory or vocabulary
keeps the same object identity wherever it is exported.
The aggregate resolves to `dist/capabilities/index.js`, with its matching declaration.
The `./capabilities/*` pattern resolves each entry directly to
`dist/capabilities/*/index.js` and its matching declaration. It captures nested keys such as
`opening/exclusive` and `opening/multiple`, preserving independent entry points for each mode.
The [Components shared guide](shared/index.md) describes these contracts and how each
feature composes its public vocabulary.
