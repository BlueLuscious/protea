import * as core from "@luscious-garden/protea-core";
import { Component, type ComponentInstance, type ComponentLifetime, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import {
  AccordionComponent,
  AccordionFactory,
  ButtonComponent,
  ButtonFactory,
  CheckboxComponent,
  CheckboxFactory,
  InputComponent,
  InputFactory,
  ModalComponent,
  ModalFactory,
  MultipleAccordionComponent,
  MultipleAccordionFactory,
  NumberInputComponent,
  NumberInputFactory,
  RadioGroupComponent,
  RadioGroupFactory,
  SelectComponent,
  SelectFactory,
  SidebarComponent,
  SidebarFactory,
  TabsComponent,
  TabsFactory,
  TextInputComponent,
  TextInputFactory,
  ToggleButtonComponent,
  ToggleButtonFactory,
  radioGroupResultStatuses,
  selectResultStatuses,
  tabsResultStatuses,
} from "@luscious-garden/protea-components";
import type {
  AccordionFactoryApi,
  AccordionInstance,
  AccordionOptionsType,
  Activatable,
  ActivatableResultType,
  ButtonFactoryApi,
  ButtonDisabledChangeType,
  ButtonInstance,
  ButtonOptionsType,
  CapabilityRejectionReasonType,
  CapabilityUnsubscribeType,
  Checkable,
  CheckableResultType,
  CheckboxFactoryApi,
  CheckboxInstance,
  CheckboxOptionsType,
  CheckedStateAuthority,
  ExclusiveOpenableGroupChangeType,
  ExclusiveOpenableGroupResultType,
  FamilyFactoryApi,
  InputFactoryApi,
  InputInstance,
  InputOptionsType,
  Inputtable,
  InputtableResultType,
  InputtableValueChangeType,
  InputtableValueType,
  ModalFactoryApi,
  ModalInstance,
  ModalOptionsType,
  MultipleAccordionFactoryApi,
  MultipleAccordionChangeType,
  MultipleAccordionInstance,
  MultipleAccordionOptionsType,
  MultipleAccordionResultType,
  NumberInputFactoryApi,
  NumberInputInstance,
  NumberInputOptionsType,
  NumberInputResultType,
  NumberInputValueChangeType,
  Openable,
  OpenableResultType,
  OpenStateAuthority,
  RadioChoice,
  RadioGroupFactoryApi,
  RadioGroupChangeType,
  RadioGroupInstance,
  RadioGroupOptionsType,
  RadioGroupResultStatusType,
  RadioGroupResultType,
  SelectFactoryApi,
  SelectChangeType,
  SelectInstance,
  SelectOption,
  SelectOptionsType,
  SelectResultStatusType,
  SelectResultType,
  SelectionAuthority,
  SidebarFactoryApi,
  SidebarInstance,
  SidebarOptionsType,
  TabOption,
  TabsFactoryApi,
  TabsChangeType,
  TabsInstance,
  TabsOptionsType,
  TabsResultStatusType,
  TabsResultType,
  TextInputFactoryApi,
  TextInputInstance,
  TextInputOptionsType,
  TextInputResultType,
  TextInputValueChangeType,
  ToggleButtonInstance,
} from "@luscious-garden/protea-components";
import {
  AccordionComponent as SubpathAccordionComponent,
  AccordionFactory as SubpathAccordionFactory,
  type AccordionFactoryApi as SubpathAccordionFactoryApi,
  type AccordionInstance as SubpathAccordionInstance,
  type AccordionOptionsType as SubpathAccordionOptionsType,
} from "@luscious-garden/protea-components/accordion";
import {
  MultipleAccordionComponent as SubpathMultipleAccordionComponent,
  MultipleAccordionFactory as SubpathMultipleAccordionFactory,
  type MultipleAccordionFactoryApi as SubpathMultipleAccordionFactoryApi,
  type MultipleAccordionChangeType as SubpathMultipleAccordionChangeType,
  type MultipleAccordionInstance as SubpathMultipleAccordionInstance,
  type MultipleAccordionOptionsType as SubpathMultipleAccordionOptionsType,
  type MultipleAccordionResultType as SubpathMultipleAccordionResultType,
} from "@luscious-garden/protea-components/accordion/multiple";
import {
  ButtonComponent as SubpathButtonComponent,
  ButtonFactory as SubpathButtonFactory,
  type ButtonFactoryApi as SubpathButtonFactoryApi,
  type ButtonDisabledChangeType as SubpathButtonDisabledChangeType,
  type ButtonInstance as SubpathButtonInstance,
  type ButtonOptionsType as SubpathButtonOptionsType,
} from "@luscious-garden/protea-components/button";
import {
  ToggleButtonComponent as SubpathToggleButtonComponent,
  ToggleButtonFactory as SubpathToggleButtonFactory,
  type ButtonDisabledChangeType as ToggleButtonDisabledChangeType,
  type ToggleButtonFactoryApi,
  type ToggleButtonInstance as SubpathToggleButtonInstance,
  type ToggleButtonOptionsType,
  type ToggleButtonPressedChangeType,
  type ToggleButtonResultType,
} from "@luscious-garden/protea-components/button/toggle";
import {
  CheckboxComponent as SubpathCheckboxComponent,
  CheckboxFactory as SubpathCheckboxFactory,
  type CheckboxFactoryApi as SubpathCheckboxFactoryApi,
  type CheckboxInstance as SubpathCheckboxInstance,
  type CheckboxOptionsType as SubpathCheckboxOptionsType,
} from "@luscious-garden/protea-components/checkbox";
import {
  InputComponent as SubpathInputComponent,
  InputFactory as SubpathInputFactory,
  type InputFactoryApi as SubpathInputFactoryApi,
  type InputInstance as SubpathInputInstance,
  type InputOptionsType as SubpathInputOptionsType,
} from "@luscious-garden/protea-components/input";
import {
  ModalComponent as SubpathModalComponent,
  ModalFactory as SubpathModalFactory,
  type ModalFactoryApi as SubpathModalFactoryApi,
  type ModalInstance as SubpathModalInstance,
  type ModalOptionsType as SubpathModalOptionsType,
} from "@luscious-garden/protea-components/modal";
import {
  NumberInputComponent as SubpathNumberInputComponent,
  NumberInputFactory as SubpathNumberInputFactory,
  type NumberInputFactoryApi as SubpathNumberInputFactoryApi,
  type NumberInputInstance as SubpathNumberInputInstance,
  type NumberInputOptionsType as SubpathNumberInputOptionsType,
  type NumberInputResultType as SubpathNumberInputResultType,
  type NumberInputValueChangeType as SubpathNumberInputValueChangeType,
} from "@luscious-garden/protea-components/input/number";
import {
  RadioGroupComponent as SubpathRadioGroupComponent,
  RadioGroupFactory as SubpathRadioGroupFactory,
  radioGroupResultStatuses as subpathRadioGroupResultStatuses,
  type RadioChoice as SubpathRadioChoice,
  type RadioGroupFactoryApi as SubpathRadioGroupFactoryApi,
  type RadioGroupChangeType as SubpathRadioGroupChangeType,
  type RadioGroupInstance as SubpathRadioGroupInstance,
  type RadioGroupOptionsType as SubpathRadioGroupOptionsType,
  type RadioGroupResultStatusType as SubpathRadioGroupResultStatusType,
  type RadioGroupResultType as SubpathRadioGroupResultType,
} from "@luscious-garden/protea-components/radio-group";
import {
  SidebarComponent as SubpathSidebarComponent,
  SidebarFactory as SubpathSidebarFactory,
  type SidebarFactoryApi as SubpathSidebarFactoryApi,
  type SidebarInstance as SubpathSidebarInstance,
  type SidebarOptionsType as SubpathSidebarOptionsType,
} from "@luscious-garden/protea-components/sidebar";
import {
  SelectComponent as SubpathSelectComponent,
  SelectFactory as SubpathSelectFactory,
  selectResultStatuses as subpathSelectResultStatuses,
  type SelectFactoryApi as SubpathSelectFactoryApi,
  type SelectChangeType as SubpathSelectChangeType,
  type SelectInstance as SubpathSelectInstance,
  type SelectOption as SubpathSelectOption,
  type SelectOptionsType as SubpathSelectOptionsType,
  type SelectResultStatusType as SubpathSelectResultStatusType,
  type SelectResultType as SubpathSelectResultType,
  type SelectionAuthority as SubpathSelectionAuthority,
} from "@luscious-garden/protea-components/select";
import {
  TabsComponent as SubpathTabsComponent,
  TabsFactory as SubpathTabsFactory,
  tabsResultStatuses as subpathTabsResultStatuses,
  type TabOption as SubpathTabOption,
  type TabsFactoryApi as SubpathTabsFactoryApi,
  type TabsChangeType as SubpathTabsChangeType,
  type TabsInstance as SubpathTabsInstance,
  type TabsOptionsType as SubpathTabsOptionsType,
  type TabsResultStatusType as SubpathTabsResultStatusType,
  type TabsResultType as SubpathTabsResultType,
} from "@luscious-garden/protea-components/tabs";
import {
  TextInputComponent as SubpathTextInputComponent,
  TextInputFactory as SubpathTextInputFactory,
  type TextInputFactoryApi as SubpathTextInputFactoryApi,
  type TextInputInstance as SubpathTextInputInstance,
  type TextInputOptionsType as SubpathTextInputOptionsType,
  type TextInputResultType as SubpathTextInputResultType,
  type TextInputValueChangeType as SubpathTextInputValueChangeType,
} from "@luscious-garden/protea-components/input/text";
import * as FamiliesAggregate from "@luscious-garden/protea-components/families";
import * as InputFamily from "@luscious-garden/protea-components/families/input";
import { AccordionComponent as FamilyAccordion, MultipleAccordionComponent as FamilyMultipleAccordion } from "@luscious-garden/protea-components/families/accordion";
import { ButtonComponent as FamilyButton, ToggleButtonComponent as FamilyToggleButton } from "@luscious-garden/protea-components/families/button";
import { CheckboxComponent as FamilyCheckbox } from "@luscious-garden/protea-components/families/checkbox";
import { ModalComponent as FamilyModal } from "@luscious-garden/protea-components/families/modal";
import { RadioGroupComponent as FamilyRadioGroup } from "@luscious-garden/protea-components/families/radio-group";
import { SelectComponent as FamilySelect } from "@luscious-garden/protea-components/families/select";
import { SidebarComponent as FamilySidebar } from "@luscious-garden/protea-components/families/sidebar";
import { TabsComponent as FamilyTabs } from "@luscious-garden/protea-components/families/tabs";
// @ts-expect-error The definitions aggregate is retired.
import * as RetiredDefinitions from "@luscious-garden/protea-components/definitions";
// @ts-expect-error The individual definition routes are retired.
import { ButtonDefinition as RetiredButtonDefinition } from "@luscious-garden/protea-components/definitions/button";
// @ts-expect-error The generic Input definition route is retired.
import { InputDefinition as RetiredInputDefinition } from "@luscious-garden/protea-components/definitions/input";
// @ts-expect-error The root exports the component classes and factories.
import { AccordionDefinition as RootAccordionDefinition } from "@luscious-garden/protea-components";
// @ts-expect-error The individual route excludes the multiple variant.
import { MultipleAccordionComponent as ExclusiveEntryMultipleAccordion } from "@luscious-garden/protea-components/accordion";
// @ts-expect-error The former Switch construction route has been retired.
import { Switch as RetiredSwitch } from "@luscious-garden/protea-components/switch";
// @ts-expect-error The former TextField construction route has been retired.
import { TextField as RetiredTextField } from "@luscious-garden/protea-components/text-field";
// @ts-expect-error The former NumberField construction route has been retired.
import { NumberField as RetiredNumberField } from "@luscious-garden/protea-components/number-field";
// @ts-expect-error The generic construction entry excludes the text variant.
import { TextInputFactory as GenericEntryTextInput } from "@luscious-garden/protea-components/input";
// @ts-expect-error The isolated text variant excludes the generic factory.
import { InputFactory as TextEntryInput } from "@luscious-garden/protea-components/input/text";
// @ts-expect-error The grouped construction contract was retired.
export type { AccordionFamilyApi } from "@luscious-garden/protea-components";
// @ts-expect-error The exclusive entry does not expose the multiple options.
export type { MultipleAccordionOptionsType as ExclusiveEntryMultipleOptions } from "@luscious-garden/protea-components/accordion";
// @ts-expect-error A family aggregate excludes unrelated family factories.
export { InputFactory as AccordionFamilyInput } from "@luscious-garden/protea-components/families/accordion";
// @ts-expect-error Variants expose their own construction routes rather than child family aggregates.
export { ToggleButtonFactory as ToggleButtonFamily } from "@luscious-garden/protea-components/families/button/toggle";
// @ts-expect-error The retired definitions aggregate is not reachable through the family wildcard.
export * as UnintendedDefinitionFamily from "@luscious-garden/protea-components/families/definitions";

void [
  RetiredDefinitions, RetiredButtonDefinition, RetiredInputDefinition, RootAccordionDefinition,
  ExclusiveEntryMultipleAccordion, RetiredSwitch, RetiredTextField, RetiredNumberField,
  GenericEntryTextInput, TextEntryInput,
];
// @ts-expect-error The family pattern does not expose the opening capability API.
import { Opening as SubpathOpening } from "@luscious-garden/protea-components/opening";
// @ts-expect-error The family pattern does not expose the checking capability API.
import { Checking as SubpathChecking } from "@luscious-garden/protea-components/checking";
// @ts-expect-error The family pattern does not expose the activation capability API.
import { Activation as SubpathActivation } from "@luscious-garden/protea-components/activation";

void [SubpathOpening, SubpathChecking, SubpathActivation];

// @ts-expect-error The multiple Accordion component module is private.
import * as MultipleAccordionRuntime from "@luscious-garden/protea-components/dist/families/accordion/multiple/runtime/multiple-accordion.component.js";
// @ts-expect-error The Button component module is private.
import * as ButtonRuntime from "@luscious-garden/protea-components/dist/families/button/primary/runtime/button.component.js";
// @ts-expect-error The Select component module is private.
import * as SelectRuntime from "@luscious-garden/protea-components/dist/families/select/primary/runtime/select.component.js";
// @ts-expect-error The Tabs component module is private.
import * as TabsRuntime from "@luscious-garden/protea-components/dist/families/tabs/primary/runtime/tabs.component.js";
// @ts-expect-error The Accordion instance contract module is private.
import * as AccordionInstanceContractModule from "@luscious-garden/protea-components/dist/families/accordion/primary/contracts/accordion-instance.contract.js";
// @ts-expect-error The multiple Accordion instance contract module is private.
import * as MultipleAccordionInstanceContractModule from "@luscious-garden/protea-components/dist/families/accordion/multiple/contracts/multiple-accordion-instance.contract.js";
// @ts-expect-error The Button instance contract module is private.
import * as ButtonInstanceContractModule from "@luscious-garden/protea-components/dist/families/button/primary/contracts/button-instance.contract.js";
// @ts-expect-error The Select instance contract module is private.
import * as SelectInstanceContractModule from "@luscious-garden/protea-components/dist/families/select/primary/contracts/select-instance.contract.js";
// @ts-expect-error The Tabs instance contract module is private.
import * as TabsInstanceContractModule from "@luscious-garden/protea-components/dist/families/tabs/primary/contracts/tabs-instance.contract.js";

// @ts-expect-error The built Checkbox component is private to the package.
import * as CheckboxRuntime from "@luscious-garden/protea-components/dist/families/checkbox/primary/runtime/checkbox.component.js";
// @ts-expect-error The built generic Input component is private to the package.
import * as InputRuntime from "@luscious-garden/protea-components/dist/families/input/primary/runtime/input.component.js";

void [MultipleAccordionRuntime, ButtonRuntime, SelectRuntime, TabsRuntime, CheckboxRuntime, InputRuntime];
void [AccordionInstanceContractModule, MultipleAccordionInstanceContractModule, ButtonInstanceContractModule, SelectInstanceContractModule, TabsInstanceContractModule];

function consumeAggregates(): void {
  const buttonApi: FamiliesAggregate.ButtonFactoryApi = FamiliesAggregate.ButtonFactory;
  const accordionApi: FamiliesAggregate.AccordionFactoryApi = FamiliesAggregate.AccordionFactory;
  const multipleApi: FamiliesAggregate.MultipleAccordionFactoryApi = FamiliesAggregate.MultipleAccordionFactory;
  const defaultComponent: typeof ButtonComponent = FamiliesAggregate.ButtonComponent;
  const statuses: typeof selectResultStatuses = FamiliesAggregate.selectResultStatuses;
  const baseFactory: FamilyFactoryApi<typeof ButtonFactory.create> = ButtonFactory;
  const aggregateBase: FamiliesAggregate.FamilyFactoryApi<typeof ButtonFactory.create> = baseFactory;

  const button: ButtonInstance = buttonApi.create();
  const options: FamiliesAggregate.MultipleAccordionOptionsType = { sectionKeys: ["one"] };
  const multiple: MultipleAccordionInstance = multipleApi.create(options);
  const multipleIdentity: ComponentIdentity = multiple.identity;

  // @ts-expect-error The family aggregate does not expose standalone capabilities.
  FamiliesAggregate.Opening;
  // @ts-expect-error Obsolete definitions are excluded from the family aggregate.
  FamiliesAggregate.ButtonDefinition;
  // @ts-expect-error A component obtained through the aggregate still requires its options.
  Component.create(FamiliesAggregate.MultipleAccordionComponent);

  button.dispose();
  multiple.dispose();
  void [accordionApi, defaultComponent, multipleIdentity, statuses, aggregateBase];
}

void consumeAggregates;

// @ts-expect-error Generic construction is provided directly by Core.
export { ComponentFactory } from "@luscious-garden/protea-components";
// @ts-expect-error Components has no duplicate global factory route.
export * as GlobalFactory from "@luscious-garden/protea-components/factory";
// @ts-expect-error The former class name is retired.
export { Button as RetiredButton } from "@luscious-garden/protea-components/button";


function consumeAccordion(): void {
  const api: AccordionFactoryApi = AccordionFactory;
  const subpathApi: SubpathAccordionFactoryApi = SubpathAccordionFactory;

  const options: AccordionOptionsType = { sectionKeys: ["one", "two"] as const };
  const subpathOptions: SubpathAccordionOptionsType = { ...options, initialOpenKey: "one" };

  const accordion: AccordionInstance = api.create(options);
  const subpathInstance: SubpathAccordionInstance = subpathApi.create(subpathOptions);
  const direct: AccordionInstance = Component.create(AccordionComponent, options);
  const lifetime: ComponentLifetime = direct;
  const identity: ComponentIdentity = subpathInstance.identity;
  const openKey: string | null = accordion.openKey;
  const sectionKeys: readonly string[] = direct.sectionKeys;

  const result: ExclusiveOpenableGroupResultType = direct.requestOpen("two", true);

  const release: CapabilityUnsubscribeType = accordion.subscribeOpenChange((change: ExclusiveOpenableGroupChangeType) => {
    void [change.previous, change.current];
  });
  release();
  lifetime.dispose();
  void [identity, openKey, sectionKeys, result];

  // @ts-expect-error Accordion construction requires section keys.
  AccordionFactory.create({});
  // @ts-expect-error The public family names the captured keys sectionKeys.
  AccordionFactory.create({ memberKeys: ["one"] });
  // @ts-expect-error The component constructor requires the same options as the family.
  Component.create(AccordionComponent, { sectionKeys: ["one"], initialOpenKey: undefined });
  // @ts-expect-error Captured section keys cannot be mutated.
  accordion.sectionKeys.push("three");
  // @ts-expect-error Requests own changes to the effective key.
  accordion.openKey = "one";
  // @ts-expect-error The family does not expose the capability's membership name.
  accordion.memberKeys;
  // @ts-expect-error The exclusive instance reads one key.
  accordion.openKeys;
  // @ts-expect-error An exclusive constructor retains its own options.
  Component.create(AccordionComponent, { sectionKeys: ["one"], initialOpenKeys: ["one"] });
  // @ts-expect-error The root Accordion only exposes its own construction.
  AccordionComponent.multiple;
  // @ts-expect-error The individual Accordion entry shares the same contract.
  SubpathAccordionComponent.multiple;
  // @ts-expect-error Exclusive construction requires the singular initial key field when supplied.
  subpathApi.create({ sectionKeys: ["one"], initialOpenKeys: ["one"] });
}

void consumeAccordion;

function consumeMultipleAccordion(): void {
  const api: MultipleAccordionFactoryApi = MultipleAccordionFactory;
  const subpathApi: SubpathMultipleAccordionFactoryApi = SubpathMultipleAccordionFactory;

  const options: MultipleAccordionOptionsType = { sectionKeys: ["one", "two"], initialOpenKeys: ["two"] };
  const subpathOptions: SubpathMultipleAccordionOptionsType = { sectionKeys: options.sectionKeys };
  const multiple: MultipleAccordionInstance = api.create(options);
  const subpathMultiple: SubpathMultipleAccordionInstance = subpathApi.create(subpathOptions);
  const direct = Component.create(SubpathMultipleAccordionComponent, options);
  const retainedIdentity: ComponentIdentity = multiple.identity;
  const reading: readonly string[] = direct.openKeys;

  const result: MultipleAccordionResultType = direct.requestOpen("two", false);
  const subpathResult: SubpathMultipleAccordionResultType = subpathMultiple.requestOpen("one", true);
  const release: CapabilityUnsubscribeType = subpathMultiple.subscribeOpenChange((change: MultipleAccordionChangeType) => {
    const subpathChange: SubpathMultipleAccordionChangeType = change;

    void [subpathChange.previous, subpathChange.current];
  });
  release();
  void [retainedIdentity, reading, result, subpathResult];

  // @ts-expect-error The multiple instance reads an array of keys.
  multiple.openKey;
  // @ts-expect-error An opening snapshot cannot be mutated.
  direct.openKeys.push("three");
  // @ts-expect-error The multiple constructor accepts a list of initial open keys.
  subpathApi.create({ sectionKeys: ["one"], initialOpenKey: "one" });
  // @ts-expect-error The multiple constructor distinguishes omission from explicit undefined.
  api.create({ sectionKeys: ["one"], initialOpenKeys: undefined });
  // @ts-expect-error Explicit Core construction still requires the multiple options.
  Component.create(MultipleAccordionComponent);
  // @ts-expect-error The constructor governs the initial opening field.
  Component.create(MultipleAccordionComponent, { sectionKeys: ["one"], initialOpenKey: "one" });
}

void consumeMultipleAccordion;

function consumeFamilies(authority: OpenStateAuthority): void {
  const construction: ButtonFactoryApi = ButtonFactory;
  void construction;

  const buttonOptions: ButtonOptionsType = { initialDisabled: undefined };
  const button: ButtonInstance = ButtonFactory.create(buttonOptions);
  const explicit: ButtonInstance = Component.create(ButtonComponent, buttonOptions);
  const inferred = Component.create(ButtonComponent, undefined);
  const inferredDisabled: boolean = inferred.isDisabled;
  const identity: ComponentIdentity = explicit.identity;
  void [inferredDisabled, identity];
  ButtonFactory.create();
  ButtonFactory.create(undefined);
  // @ts-expect-error Core requires an explicit options argument even for Button.
  Component.create(ButtonComponent);
  ButtonFactory.create({ initialDisabled: false });

  class SaveButton extends ButtonComponent {
    static override readonly identity = Object.freeze({ name: "save-button" });

    readonly action = "save";
  }

  const save: SaveButton = Component.create(SaveButton, undefined);
  const action: string = save.action;
  void action;
  save.dispose();

  const modalInternal: ModalOptionsType = { control: "internal", initialOpen: true };
  const modalExternal: ModalOptionsType = { control: "external", authority };
  const modalApi: ModalFactoryApi = ModalFactory;
  const modal: ModalInstance = modalApi.create(modalInternal);
  const explicitModal: ModalInstance = Component.create(ModalComponent, modalExternal);
  const inferredModal: ModalComponent = Component.create(ModalComponent, { control: "internal" });
  const modalIdentity: ComponentIdentity = inferredModal.identity;
  const modalOpen: boolean = inferredModal.isOpen;
  const modalOutcome: OpenableResultType = explicitModal.close();
  ModalFactory.create(modalExternal);
  void [modalIdentity, modalOpen, modalOutcome];

  const sidebarInternal: SidebarOptionsType = { control: "internal" };
  const sidebarExternal: SidebarOptionsType = { control: "external", authority };
  const sidebarApi: SidebarFactoryApi = SidebarFactory;
  const sidebar: SidebarInstance = sidebarApi.create(sidebarInternal);
  const explicitSidebar: SidebarInstance = Component.create(SidebarComponent, sidebarExternal);
  const inferredSidebar = Component.create(SidebarComponent, sidebarInternal);
  const sidebarIdentity: ComponentIdentity = inferredSidebar.identity;
  const sidebarOpen: boolean = inferredSidebar.isOpen;
  const sidebarOutcome: OpenableResultType = explicitSidebar.close();
  SidebarFactory.create(sidebarExternal);
  void [sidebarIdentity, sidebarOpen, sidebarOutcome];

  const component: ComponentLifetime = button;
  const modalComponent: ComponentLifetime = modal;
  const sidebarComponent: ComponentLifetime = sidebar;
  const activation: Activatable = button;
  const modalOpening: Openable = modal;
  const sidebarOpening: Openable = sidebar;
  const disabled: boolean = button.isDisabled;
  const update: void = button.setDisabled(false);
  void [component, modalComponent, sidebarComponent, activation, modalOpening, sidebarOpening, disabled, update];

  // Structural compatibility supplies no nominal family identity or ownership proof.
  const modalFromSidebar: ModalInstance = sidebar;
  const sidebarFromModal: SidebarInstance = modal;
  void [modalFromSidebar, sidebarFromModal];

  const disabling: ButtonDisabledChangeType = { previous: false, current: true };
  const enabling: ButtonDisabledChangeType = { previous: true, current: false };
  const unsubscribeDisabled: CapabilityUnsubscribeType = button.subscribeDisabledChange((change) => {
    const snapshot: ButtonDisabledChangeType = change;
    const previous: boolean = snapshot.previous;
    const current: boolean = snapshot.current;
    void [previous, current];
  });
  void [disabling, enabling];

  const disconnect: CapabilityUnsubscribeType = button.subscribeActivation(() => {
    const targetOutcome: OpenableResultType = modal.close();

    if (targetOutcome.status === "rejected") {
      const reason: CapabilityRejectionReasonType = targetOutcome.reason;
      void reason;
    }
  });
  const accepted: ActivatableResultType = button.activate();
  const openingOutcome: OpenableResultType = sidebar.open();
  void [accepted, openingOutcome];
  disconnect();
  unsubscribeDisabled();

  // @ts-expect-error Availability is read-only through the consumer property.
  button.isDisabled = true;
  // @ts-expect-error Lifecycle cannot be assigned through a family contract.
  button.lifecycle = "disposed";
  // @ts-expect-error Availability writes require a boolean.
  button.setDisabled("disabled");
  // @ts-expect-error Availability writes require an argument.
  button.setDisabled();
  // @ts-expect-error Disabled-change subscription requires a callable listener.
  button.subscribeDisabledChange(false);
  // @ts-expect-error Disabled-change snapshots are read-only.
  disabling.current = true;
  // @ts-expect-error A disabled-change snapshot cannot describe an unchanged state.
  const unchanged: ButtonDisabledChangeType = { previous: false, current: false };
  void unchanged;
  // @ts-expect-error Family options are read-only configuration.
  buttonOptions.initialDisabled = false;
  // @ts-expect-error Button configuration accepts no non-boolean initial value.
  ButtonFactory.create({ initialDisabled: "disabled" });
  // @ts-expect-error Null is not Button configuration.
  ButtonFactory.create(null);
  // @ts-expect-error An array is not Button configuration.
  ButtonFactory.create([]);
  // @ts-expect-error Button does not expose a second authorisation configuration.
  ButtonFactory.create({ canActivate: () => true });
  // @ts-expect-error The construction operation is read-only.
  ButtonFactory.create = () => button;
  // @ts-expect-error The public API is not a callable function.
  ButtonFactory();
  // @ts-expect-error Component classes no longer own static creation.
  ButtonComponent.create;
  // @ts-expect-error Factories are not component constructors.
  Component.create(ButtonFactory, undefined);
  // @ts-expect-error Concrete factory construction is private.
  new ButtonFactory();
  // @ts-expect-error Identity belongs to the component class.
  ButtonFactory.identity;

  // @ts-expect-error Button exposes no public resource-owner extension.
  button.addCleanup(() => {});
  // @ts-expect-error The family's private scope is not part of the public contract.
  button.scope;
  // @ts-expect-error A borrowed family does not expose its internal capability instance.
  button.activation;
  // @ts-expect-error Button provides activation rather than a duplicate click operation.
  button.click();
  // @ts-expect-error Opening is not part of the Button contract.
  button.open();

  const componentInstance: ComponentInstance = button;
  const modalInstance: ComponentInstance = modal;
  const sidebarInstance: ComponentInstance = sidebar;
  void [componentInstance, modalInstance, sidebarInstance];
  // @ts-expect-error The built-in identity is read-only on its API.
  ButtonComponent.identity = button.identity;
  // @ts-expect-error The identity is read-only on the instance as well.
  button.identity = ButtonComponent.identity;
  // @ts-expect-error Explicit construction checks the same options as the Button API.
  Component.create(ButtonComponent, { initialDisabled: "disabled" });

  // @ts-expect-error Modal construction requires an explicit state-authority mode.
  modalApi.create();
  // @ts-expect-error A control mode is required in Modal options.
  modalApi.create({});
  // @ts-expect-error Internal Modal state excludes an external authority.
  modalApi.create({ control: "internal", authority });
  // @ts-expect-error External Modal state excludes a second initial value.
  modalApi.create({ control: "external", authority, initialOpen: false });
  // @ts-expect-error Internal Modal state does not accept an explicit undefined initial value.
  ModalFactory.create({ control: "internal", initialOpen: undefined });
  // @ts-expect-error Modal construction does not consume Button options.
  modalApi.create(buttonOptions);
  // @ts-expect-error Explicit Modal creation also requires options.
  Component.create(ModalComponent);
  // @ts-expect-error Explicit Modal creation requires a source for external opening.
  Component.create(ModalComponent, { control: "external" });
  // @ts-expect-error Button-to-Modal composition is registered by the application.
  ModalFactory.create({ control: "internal", closeControl: button });
  // @ts-expect-error Modal does not acquire activation merely by being a component.
  modal.activate();
  // @ts-expect-error Modal projects its selected opening authority through a read-only view.
  modal.isOpen = true;
  // @ts-expect-error Modal owns cleanup privately rather than exposing a resource-owner extension.
  modal.addCleanup(() => {});
  // @ts-expect-error The Modal construction operation cannot be replaced.
  modalApi.create = () => modal;
  // @ts-expect-error The built-in Modal identity cannot be replaced.
  ModalComponent.identity = modal.identity;
  // @ts-expect-error The instance retains a readonly identity.
  explicitModal.identity = ModalComponent.identity;

  // @ts-expect-error Sidebar construction requires explicit options.
  sidebarApi.create();
  // @ts-expect-error External Sidebar control requires its sole authority.
  sidebarApi.create({ control: "external" });
  // @ts-expect-error Explicit undefined does not introduce an initial value for external control.
  sidebarApi.create({ control: "external", authority, initialOpen: undefined });
  // @ts-expect-error Internal initialOpen accepts omission rather than explicit undefined.
  sidebarApi.create({ control: "internal", initialOpen: undefined });
  // @ts-expect-error The reviewed Sidebar contract has no presentation-based control mode.
  sidebarApi.create({ control: "floating" });
  // @ts-expect-error Constructing a Sidebar does not select its presentation.
  SidebarFactory.create({ control: "internal", positioning: "floating" });
  // @ts-expect-error Explicit Sidebar creation also requires options.
  Component.create(SidebarComponent);
  // @ts-expect-error Explicit creation requires the same authority as the Sidebar API.
  Component.create(SidebarComponent, { control: "external" });
  // @ts-expect-error Sidebar has no inherited activation operation.
  sidebar.activate();
  // @ts-expect-error Sidebar exposes explicit requests through open and close.
  sidebar.toggle();
  // @ts-expect-error Sidebar projects its selected opening authority through a read-only view.
  sidebar.isOpen = true;
  // @ts-expect-error Sidebar owns cleanup privately rather than exposing a resource-owner extension.
  sidebar.addCleanup(() => {});
  // @ts-expect-error The Sidebar construction operation cannot be replaced.
  sidebarApi.create = () => sidebar;
  // @ts-expect-error The built-in Sidebar identity cannot be replaced.
  SidebarComponent.identity = sidebar.identity;
  // @ts-expect-error The instance retains a readonly identity.
  explicitSidebar.identity = SidebarComponent.identity;

  // @ts-expect-error Activation acceptance is not an opening result.
  const openingFromActivation: OpenableResultType = accepted;
  // @ts-expect-error An opening result is not activation acceptance.
  const activationFromOpening: ActivatableResultType = openingOutcome;
  void [openingFromActivation, activationFromOpening];

  // @ts-expect-error Core no longer exports a family API.
  core.Button;
  // @ts-expect-error Core does not export the Modal family.
  core.Modal;
  // @ts-expect-error Core does not export the Sidebar family.
  core.Sidebar;
  // @ts-expect-error Concrete component factories are exported by Components.
  core.ButtonFactory;  // @ts-expect-error The Button constructor requires a construction context.
  new ButtonFactory();
  // @ts-expect-error The Modal constructor requires a construction context.
  new ModalComponent();
  // @ts-expect-error The Sidebar constructor requires a construction context.
  new SidebarComponent();
}

void consumeFamilies;

function consumeCheckbox(authority: CheckedStateAuthority): void {
  const api: CheckboxFactoryApi = CheckboxFactory;
  const internal: CheckboxOptionsType = { control: "internal", initialChecked: true };
  const external: CheckboxOptionsType = { control: "external", authority };

  const local: CheckboxInstance = api.create(internal);
  const delegated: CheckboxInstance = api.create(external);
  const explicitLocal = Component.create(CheckboxComponent, internal);
  const explicitDelegated = Component.create(CheckboxComponent, external);
  const identity: ComponentIdentity = explicitDelegated.identity;
  const instance: ComponentInstance = explicitLocal;
  const checking: Checkable = explicitDelegated;
  const checked: boolean = local.isChecked;

  const result: CheckableResultType = delegated.requestChecked(checked);

  const release: CapabilityUnsubscribeType = local.subscribeCheckedChange(() => {});
  release();
  void [identity, instance, checking, result];

  // @ts-expect-error Checkbox requires an explicit control mode.
  CheckboxFactory.create();
  // @ts-expect-error Core creation requires the same explicit control mode.
  Component.create(CheckboxComponent);
  // @ts-expect-error External control cannot add a separate initial value.
  CheckboxFactory.create({ control: "external", authority, initialChecked: true });
  // @ts-expect-error External control requires an authority through Core construction too.
  Component.create(CheckboxComponent, { control: "external" });
  // @ts-expect-error Options for logical opening are not checked-state options.
  Component.create(CheckboxComponent, { control: "internal", initialOpen: true });
  // @ts-expect-error Checkbox exposes an explicit checked-state request rather than opening.
  local.open();
  // @ts-expect-error The borrowed authority does not make the family view writable.
  delegated.isChecked = true;
  // @ts-expect-error Identity belongs to the component class rather than the factory contract.
  api.identity;
  // @ts-expect-error The foundation does not export a Checkbox family.
  core.Checkbox;
  // @ts-expect-error The Checkbox constructor requires a construction context.
  new CheckboxComponent();
}

void consumeCheckbox;

function consumeSubpaths(opening: OpenStateAuthority, checking: CheckedStateAuthority): void {
  const buttonApi: SubpathButtonFactoryApi = ButtonFactory;
  const buttonOptions: SubpathButtonOptionsType = { initialDisabled: true };
  const button: SubpathButtonInstance = SubpathButtonFactory.create(buttonOptions);
  const rootButton: ButtonInstance = button;
  const explicitButton: SubpathButtonInstance = Component.create(ButtonComponent, buttonOptions);
  const inferredButton: SubpathButtonComponent = Component.create(SubpathButtonComponent, undefined);
  const disabled: boolean = inferredButton.isDisabled;
  const activation: ActivatableResultType = inferredButton.activate();
  const change: SubpathButtonDisabledChangeType = { previous: true, current: false };
  const buttonIdentity: ComponentIdentity = button.identity;
  SubpathButtonFactory.create();
  SubpathButtonFactory.create(undefined);
  Component.create(ButtonComponent, undefined);

  const modalApi: SubpathModalFactoryApi = ModalFactory;
  const modalOptions: SubpathModalOptionsType = { control: "external", authority: opening };
  const modal: SubpathModalInstance = SubpathModalFactory.create(modalOptions);
  const rootModal: ModalInstance = modal;
  const inferredModal: ModalComponent = Component.create(ModalComponent, { control: "internal" });
  const modalIdentity: ComponentIdentity = modal.identity;
  const modalOpen: boolean = inferredModal.isOpen;
  const modalResult: OpenableResultType = inferredModal.close();

  const sidebarApi: SubpathSidebarFactoryApi = SidebarFactory;
  const sidebarOptions: SubpathSidebarOptionsType = { control: "internal", initialOpen: true };
  const sidebar: SubpathSidebarInstance = SubpathSidebarFactory.create(sidebarOptions);
  const rootSidebar: SidebarInstance = sidebar;
  const inferredSidebar: SidebarComponent = Component.create(SidebarComponent, { control: "external", authority: opening });
  const sidebarIdentity: ComponentIdentity = sidebar.identity;
  const sidebarOpen: boolean = inferredSidebar.isOpen;
  const sidebarResult: OpenableResultType = inferredSidebar.open();

  const checkboxApi: SubpathCheckboxFactoryApi = CheckboxFactory;
  const checkboxOptions: SubpathCheckboxOptionsType = { control: "external", authority: checking };
  const checkbox: SubpathCheckboxInstance = SubpathCheckboxFactory.create(checkboxOptions);
  const rootCheckbox: CheckboxInstance = checkbox;
  const inferredCheckbox: CheckboxComponent = Component.create(CheckboxComponent, { control: "internal" });
  const checkboxIdentity: ComponentIdentity = checkbox.identity;
  const checked: boolean = inferredCheckbox.isChecked;
  const checkboxResult: CheckableResultType = inferredCheckbox.requestChecked(true);

  // Equivalent opening surfaces retain structural compatibility across the new routes.
  const modalFromSidebar: SubpathModalInstance = inferredSidebar;
  const sidebarFromModal: SubpathSidebarInstance = inferredModal;
  const modalFromSidebarApi: ModalFactoryApi = SidebarFactory;
  const sidebarFromModalApi: SidebarFactoryApi = ModalFactory;
  // @ts-expect-error Concrete classes have their own private opening state.
  const modalClassFromSidebar: ModalComponent = inferredSidebar;
  void [buttonApi, rootButton, explicitButton, disabled, activation, change, buttonIdentity,
    modalApi, rootModal, modalIdentity, modalOpen, modalResult,
    sidebarApi, rootSidebar, sidebarIdentity, sidebarOpen, sidebarResult,
    checkboxApi, rootCheckbox, checkboxIdentity, checked, checkboxResult,
    modalFromSidebar, sidebarFromModal, modalFromSidebarApi, sidebarFromModalApi, modalClassFromSidebar];

  // @ts-expect-error The component constructor preserves Button's boolean configuration.
  Component.create(ButtonComponent, { initialDisabled: "disabled" });
  // @ts-expect-error Button's family route accepts the same boolean configuration as the root.
  SubpathButtonFactory.create({ initialDisabled: "disabled" });
  // @ts-expect-error Direct Button creation retains availability as readonly state.
  inferredButton.isDisabled = false;
  // @ts-expect-error The component identity remains readonly.
  ButtonComponent.identity.name = "other";
  // @ts-expect-error Modal requires explicit options through its family route.
  SubpathModalFactory.create();
  // @ts-expect-error Modal requires explicit options through its component constructor.
  Component.create(ModalComponent);
  // @ts-expect-error External Modal state requires its sole authority.
  Component.create(ModalComponent, { control: "external" });
  // @ts-expect-error Internal Modal state cannot add an external authority.
  SubpathModalFactory.create({ control: "internal", authority: opening });
  // @ts-expect-error Sidebar requires explicit options through its family route.
  SubpathSidebarFactory.create();
  // @ts-expect-error Sidebar requires explicit options through its component constructor.
  Component.create(SidebarComponent);
  // @ts-expect-error External Sidebar state excludes a competing initial value.
  Component.create(SidebarComponent, { control: "external", authority: opening, initialOpen: true });
  // @ts-expect-error External Sidebar control cannot omit its authority.
  SubpathSidebarFactory.create({ control: "external" });
  // @ts-expect-error Checkbox requires explicit options through its family route.
  SubpathCheckboxFactory.create();
  // @ts-expect-error Checkbox requires explicit options through its component constructor.
  Component.create(CheckboxComponent);
  // @ts-expect-error External Checkbox state cannot add a competing initial value.
  Component.create(CheckboxComponent, { control: "external", authority: checking, initialChecked: true });
  // @ts-expect-error Internal Checkbox state excludes an external authority.
  SubpathCheckboxFactory.create({ control: "internal", authority: checking });
  // @ts-expect-error Direct creation does not add opening to Checkbox's contract.
  inferredCheckbox.open();
}

void consumeSubpaths;

function consumeToggleButton(): void {
  const variantApi: ToggleButtonFactoryApi = ToggleButtonFactory;
  const aggregateApi: FamiliesAggregate.ToggleButtonFactoryApi = SubpathToggleButtonFactory;
  const component: typeof ToggleButtonComponent = FamiliesAggregate.ToggleButtonComponent;
  const options: ToggleButtonOptionsType = { initialPressed: true, initialDisabled: undefined };
  const convenient: SubpathToggleButtonInstance = variantApi.create(options);
  const direct = Component.create(component, { initialPressed: undefined, initialDisabled: true });
  const defaultVariant: ToggleButtonInstance = aggregateApi.create();
  const defaultDirect: ToggleButtonInstance = Component.create(ToggleButtonComponent, undefined);
  const directIdentity: ComponentIdentity = direct.identity;
  const pressed: boolean = direct.isPressed;
  const disabled: boolean = direct.isDisabled;

  const unsubscribePressed: CapabilityUnsubscribeType = direct.subscribePressedChange((change) => {
    const transition: ToggleButtonPressedChangeType = change;

    // @ts-expect-error Pressed changes are readonly.
    transition.current = false;
  });
  const unsubscribeDisabled: CapabilityUnsubscribeType = direct.subscribeDisabledChange((change) => {
    const transition: ToggleButtonDisabledChangeType = change;
    const familyTransition: ButtonDisabledChangeType = transition;

    void familyTransition;
  });
  direct.setDisabled(false);
  const result: ToggleButtonResultType = direct.toggle();
  if (result.status === "rejected") {
    const reason: CapabilityRejectionReasonType = result.reason;

    void reason;
  } else {
    const status: "changed" = result.status;

    void status;
  }

  // @ts-expect-error A toggle always changes its boolean when accepted.
  const unchanged: ToggleButtonResultType = { status: "unchanged" };
  // @ts-expect-error Pressed changes describe opposite values.
  const repeated: ToggleButtonPressedChangeType = { previous: true, current: true };
  // @ts-expect-error Variant options are readonly configuration.
  options.initialPressed = true;
  // @ts-expect-error The pressed state changes through a request.
  direct.isPressed = false;
  // @ts-expect-error ToggleButton exposes a state-changing toggle instead of activation.
  direct.activate();
  // @ts-expect-error The base Button API does not offer toggle construction.
  SubpathButtonComponent.toggle;
  // @ts-expect-error Core creation requires boolean initial pressed values.
  Component.create(ToggleButtonComponent, { initialPressed: "pressed" });
  // @ts-expect-error Variant creation requires boolean initial disabled values.
  SubpathToggleButtonFactory.create({ initialDisabled: "disabled" });

  unsubscribePressed();
  unsubscribeDisabled();
  convenient.dispose();
  direct.dispose();
  defaultVariant.dispose();
  defaultDirect.dispose();
  void [directIdentity, pressed, disabled, unchanged, repeated];
}

void consumeToggleButton;

function consumeSelect(authority: SelectionAuthority): void {
  const leafAuthority: SubpathSelectionAuthority = authority;
  const option: SubpathSelectOption = { value: "light" };
  const disabledOption: SelectOption = { value: "dark", disabled: true };
  const options: readonly SelectOption[] = [option, disabledOption, { value: "system" }];
  const config: SubpathSelectOptionsType = { options, authority: leafAuthority };
  const rootConfig: SelectOptionsType = config;
  const api: SubpathSelectFactoryApi = SelectFactory;
  const rootApi: SelectFactoryApi = SubpathSelectFactory;

  const select: SubpathSelectInstance = api.create(config);
  const rootSelect: SelectInstance = select;
  const explicit: SelectInstance = Component.create(SelectComponent, rootConfig);
  const inferred = Component.create(SelectComponent, config);
  const selected: string = inferred.selectedValue;
  const captured: readonly SubpathSelectOption[] = inferred.options;
  const identity: ComponentIdentity = select.identity;

  const leafResult: SubpathSelectResultType = inferred.requestSelection("light");
  const result: SelectResultType = leafResult;

  const leafStatus: SubpathSelectResultStatusType = selectResultStatuses.changed;
  const status: SelectResultStatusType = subpathSelectResultStatuses.changed;
  const change: SubpathSelectChangeType = { previous: "system", current: "light" };
  const rootChange: SelectChangeType = change;

  const release: CapabilityUnsubscribeType = select.subscribeSelectionChange((snapshot) => {
    const current: string = snapshot.current;
    const previous: string = snapshot.previous;
    void [current, previous];
  });

  if (result.status === subpathSelectResultStatuses.rejected) {
    const reason: CapabilityRejectionReasonType = result.reason;
    void reason;
  } else {
    // @ts-expect-error Successful selection outcomes carry no rejection reason.
    result.reason;
  }

  // Membership is a runtime guarantee; both creation routes retain string keys.
  select.requestSelection("another-application-key");
  release();
  void [rootApi, rootSelect, explicit, selected, captured, identity, leafStatus, status, rootChange];

  // @ts-expect-error Select requires its fixed options and external authority.
  SubpathSelectFactory.create();
  // @ts-expect-error Core creation requires the same Select configuration.
  Component.create(SelectComponent);
  // @ts-expect-error The selected authority is required.
  SelectFactory.create({ options });
  // @ts-expect-error The catalogue is required.
  SelectFactory.create({ authority });
  // @ts-expect-error The first Select does not offer a locally owned selection mode.
  SubpathSelectFactory.create({ options, control: "internal", initialValue: "light" });
  // @ts-expect-error An external authority excludes an additional initial selection field.
  Component.create(SelectComponent, { options, authority, initialValue: "light" });
  // @ts-expect-error Option values are strings.
  SubpathSelectFactory.create({ options: [{ value: 1 }], authority });
  // @ts-expect-error Explicit option availability must be boolean.
  SubpathSelectFactory.create({ options: [{ value: "light", disabled: "yes" }], authority });
  // @ts-expect-error Selection requests require string keys.
  inferred.requestSelection(false);
  // @ts-expect-error A selection request requires a target.
  select.requestSelection();
  // @ts-expect-error Selection state is readonly to consumers.
  select.selectedValue = "dark";
  // @ts-expect-error Captured option arrays are readonly.
  select.options.push(option);
  // @ts-expect-error Captured option properties are readonly.
  option.value = "other";
  // @ts-expect-error Change snapshots are readonly.
  change.current = "dark";
  // @ts-expect-error Instance identity cannot be replaced.
  select.identity = SelectComponent.identity;
  // @ts-expect-error The family result vocabulary is immutable.
  subpathSelectResultStatuses.changed = "changed";
  // @ts-expect-error Selection authority outcomes must be synchronous booleans.
  SelectFactory.create({ options, authority: { ...authority, async requestSelection() { return true; } } });
  // @ts-expect-error A rejected selection result includes its reason.
  const rejection: SelectResultType = { status: "rejected" };
  void rejection;
  // @ts-expect-error Selection does not supply opening operations.
  select.open();
  // @ts-expect-error Selection does not expose its private cleanup-registration owner.
  select.addCleanup(() => {});
  // @ts-expect-error Core does not export the Select family.
  core.Select;
}

void consumeSelect;

function consumeTabs(): void {
  const preview: TabOption = { key: "preview", panelKey: "note-preview" };
  const history: SubpathTabOption = { key: "history", panelKey: "note-history" };
  const options: TabsOptionsType = { tabs: [preview, history], initialTabKey: preview.key };
  const subpathOptions: SubpathTabsOptionsType = options;
  const api: TabsFactoryApi = SubpathTabsFactory;
  const subpathApi: SubpathTabsFactoryApi = TabsFactory;

  const tabs: TabsInstance = api.create(options);
  const subpathTabs: SubpathTabsInstance = subpathApi.create(subpathOptions);
  const direct = Component.create(TabsComponent, options);
  const identity: ComponentIdentity = direct.identity;
  const captured: readonly SubpathTabOption[] = direct.tabs;
  const activePanel: string = direct.activeTab.panelKey;

  const result: TabsResultType = direct.requestSelection(history.key);
  const subpathResult: SubpathTabsResultType = result;

  const status: TabsResultStatusType = subpathTabsResultStatuses.changed;
  const subpathStatus: SubpathTabsResultStatusType = tabsResultStatuses.unchanged;

  const release: CapabilityUnsubscribeType = subpathTabs.subscribeSelectionChange((snapshot) => {
    const rootChange: TabsChangeType = snapshot;
    const leafChange: SubpathTabsChangeType = rootChange;
    const previousTab: TabOption = leafChange.previous;
    const currentPanel: string = leafChange.current.panelKey;
    void [previousTab, currentPanel];
  });

  if (subpathResult.status === tabsResultStatuses.rejected) {
    const reason: CapabilityRejectionReasonType = subpathResult.reason;
    void reason;
  } else {
    // @ts-expect-error An accepted or unchanged selection does not carry a rejection reason.
    subpathResult.reason;
  }
  void [identity, captured, activePanel, status, subpathStatus];

  // @ts-expect-error Both creation routes require a configuration.
  TabsFactory.create();
  // @ts-expect-error The constructor retains required configuration.
  Component.create(TabsComponent);
  // @ts-expect-error The initial tab key is required.
  SubpathTabsFactory.create({ tabs: [preview, history] });
  // @ts-expect-error Each tab declares its logical panel key.
  SubpathTabsFactory.create({ tabs: [{ key: "preview" }], initialTabKey: "preview" });
  // @ts-expect-error An explicitly supplied disabled flag must be boolean.
  SubpathTabsFactory.create({ tabs: [{ ...preview, disabled: undefined }], initialTabKey: "preview" });
  // @ts-expect-error Selection requests take logical string keys.
  direct.requestSelection(1);
  // @ts-expect-error The active tab is a readonly projection.
  tabs.activeTab = history;
  // @ts-expect-error Captured lists and records are readonly.
  tabs.tabs.push(history);
  // @ts-expect-error A captured panel key cannot be replaced.
  tabs.activeTab.panelKey = "other-panel";
  // @ts-expect-error The family result vocabulary is readonly.
  subpathTabsResultStatuses.changed = "changed";
  // @ts-expect-error Tabs does not provide an external state authority.
  TabsFactory.create({ ...options, authority: {} });
  // @ts-expect-error Tabs does not expose its private cleanup-registration owner.
  tabs.addCleanup(() => {});

  release();
  tabs.dispose();
  direct.dispose();
  subpathTabs.dispose();
}

void consumeTabs;

function consumeInput(): void {
  const api: InputFactoryApi = SubpathInputFactory;
  const subpathApi: SubpathInputFactoryApi = InputFactory;
  const aggregateApi: FamiliesAggregate.InputFactoryApi = FamiliesAggregate.InputFactory;
  const familyApi: InputFamily.InputFactoryApi = InputFamily.InputFactory;
  const constructor: new <Value extends InputtableValueType>(
    context: ComponentContext<InputOptionsType<Value>>,
  ) => InputInstance<Value> = InputComponent;
  const options: InputOptionsType<number> = {
    initialValue: 50,
    accepts: (candidate: unknown): candidate is number =>
      typeof candidate === "number" && Number.isInteger(candidate) && candidate >= 0 && candidate <= 100,
  };
  const subpathOptions: SubpathInputOptionsType<number> = { ...options, initialValue: 25 };
  const aggregateOptions: FamiliesAggregate.InputOptionsType<number> = options;
  const familyOptions: InputFamily.InputOptionsType<number> = options;

  const volume: InputInstance<number> = api.create(options);
  const anotherVolume: SubpathInputInstance<number> = subpathApi.create(subpathOptions);
  const aggregateVolume: FamiliesAggregate.InputInstance<number> = aggregateApi.create(aggregateOptions);
  const familyVolume: InputFamily.InputInstance<number> = familyApi.create(familyOptions);
  const direct: InputInstance<number> = Component.create<InputOptionsType<number>, InputComponent<number>>(InputComponent, options);
  const typedComponent = InputComponent<number>;
  const inferredDirect: InputComponent<number> = Component.create(typedComponent, options);
  const unionInstance = Component.create(InputComponent, options);
  const unionValue: string | number = unionInstance.value;

  const inferred = InputFactory.create({
    initialValue: 0,
    accepts: (candidate: unknown): candidate is number => typeof candidate === "number" && candidate >= 0,
  });
  const inferredText = SubpathInputFactory.create({
    initialValue: "initial",
    accepts: (candidate: unknown) => typeof candidate === "string",
  });
  const numericValue: number = inferred.value;
  const textValue: string = inferredText.value;
  const editingSurface: Inputtable<number> = inferred;

  const result: InputtableResultType = inferred.requestValue(75);
  inferredText.requestValue("next");
  const release: CapabilityUnsubscribeType = volume.subscribeValueChange((change) => {
    const captured: InputtableValueChangeType<number> = change;
    const current: number = captured.current;

    // @ts-expect-error The confirmed change snapshot is readonly.
    change.previous = current;
  });
  if (result.status === "rejected") {
    const reason: "busy" | "disposed" | "denied" = result.reason;
    void reason;
  } else {
    // @ts-expect-error A successful request carries no rejection reason.
    result.reason;
  }

  // @ts-expect-error Numeric inference must allow only numeric requests.
  inferred.requestValue("75");
  // @ts-expect-error String inference must allow only string requests.
  inferredText.requestValue(75);
  // @ts-expect-error Explicit Core creation preserves its selected numeric domain.
  direct.requestValue("75");
  // @ts-expect-error A specialised component preserves its numeric domain in Core.
  inferredDirect.requestValue("75");
  // @ts-expect-error Bare Core creation from the polymorphic constructor has a union reading.
  const concreteValue: number = unionInstance.value;
  // @ts-expect-error The editor cannot be widened to another request domain.
  const widened: Inputtable<string | number> = inferred;
  // @ts-expect-error The confirmed value cannot be assigned directly.
  volume.value = 25;
  // @ts-expect-error The public request operation is readonly.
  volume.requestValue = volume.requestValue;
  // @ts-expect-error Identity belongs to the component class rather than the factory contract.
  api.identity;
  // @ts-expect-error The instance's identity cannot be replaced.
  volume.identity = InputComponent.identity;
  // @ts-expect-error The public creation operation is readonly.
  familyApi.create = familyApi.create;
  // @ts-expect-error An Input requires initial configuration.
  InputFactory.create();
  // @ts-expect-error The editor no longer accepts kind-based construction.
  InputFactory.create("number", { initialValue: 50 });
  // @ts-expect-error Creation requires an admission predicate.
  SubpathInputFactory.create({ initialValue: 50 });
  // @ts-expect-error Creation requires an initial value.
  SubpathInputFactory.create({ accepts: options.accepts });
  // @ts-expect-error The initial value and predicate must agree on the domain.
  SubpathInputFactory.create({ initialValue: "50", accepts: options.accepts });
  // @ts-expect-error An asynchronous predicate cannot decide commitment.
  InputFactory.create({ initialValue: 50, accepts: async () => true });
  // @ts-expect-error Boolean values are outside the editor's supported value domain.
  InputFactory.create({ initialValue: true, accepts: (candidate: unknown) => typeof candidate === "boolean" });

  void [numericValue, textValue, editingSurface, unionValue, concreteValue, widened, constructor];
  release();
  volume.dispose();
  anotherVolume.dispose();
  aggregateVolume.dispose();
  familyVolume.dispose();
  direct.dispose();
  inferredDirect.dispose();
  unionInstance.dispose();
  inferred.dispose();
  inferredText.dispose();
}

void consumeInput;

function consumeTextInput(): void {
  const api: TextInputFactoryApi = SubpathTextInputFactory;
  const subpathApi: SubpathTextInputFactoryApi = TextInputFactory;
  const aggregateApi: FamiliesAggregate.TextInputFactoryApi = FamiliesAggregate.TextInputFactory;
  const familyApi: InputFamily.TextInputFactoryApi = InputFamily.TextInputFactory;
  const component: typeof TextInputComponent = FamiliesAggregate.TextInputComponent;
  const options: TextInputOptionsType = { initialValue: "Title" };
  const subpathOptions: SubpathTextInputOptionsType = { initialValue: undefined };
  const title: TextInputInstance = api.create(options);
  const body: SubpathTextInputInstance = subpathApi.create(subpathOptions);
  const aggregateField: FamiliesAggregate.TextInputInstance = aggregateApi.create();
  const familyInput: InputFamily.TextInputInstance = familyApi.create();
  const direct = Component.create(component, undefined);
  const directIdentity: ComponentIdentity = direct.identity;
  const value: string = direct.value;
  const editingSurface: Inputtable<string> = direct;

  const result: TextInputResultType = direct.requestValue("New value");
  const subpathResult: SubpathTextInputResultType = result;
  if (subpathResult.status === "rejected") {
    const reason: "busy" | "disposed" = subpathResult.reason;

    void reason;
  } else {
    // @ts-expect-error Successful and equal-value requests do not carry a rejection reason.
    subpathResult.reason;
  }

  const release: CapabilityUnsubscribeType = body.subscribeValueChange((change) => {
    const rootChange: TextInputValueChangeType = change;
    const subpathChange: SubpathTextInputValueChangeType = rootChange;
    const editingChange: InputtableValueChangeType<string> = subpathChange;
    const previous: string = subpathChange.previous;
    const current: string = subpathChange.current;

    // @ts-expect-error Committed value snapshots are readonly.
    subpathChange.current = previous;
    void [current, editingChange];
  });

  // @ts-expect-error The logical value changes through a request.
  direct.value = "Replacement";
  // @ts-expect-error Value requests require primitive strings.
  direct.requestValue(1);
  // @ts-expect-error Core creation requires a string initial value when supplied.
  Component.create(TextInputComponent, { initialValue: false });
  // @ts-expect-error TextInput only rejects requests for lifetime or reentrancy.
  const denied: TextInputResultType = { status: "rejected", reason: "denied" };
  void [directIdentity, value, editingSurface, denied];

  release();
  title.dispose();
  body.dispose();
  aggregateField.dispose();
  familyInput.dispose();
  direct.dispose();
}

void consumeTextInput;

function consumeNumberInput(): void {
  const api: NumberInputFactoryApi = SubpathNumberInputFactory;
  const subpathApi: SubpathNumberInputFactoryApi = NumberInputFactory;
  const aggregateApi: FamiliesAggregate.NumberInputFactoryApi = FamiliesAggregate.NumberInputFactory;
  const familyApi: InputFamily.NumberInputFactoryApi = InputFamily.NumberInputFactory;
  const component: typeof NumberInputComponent = FamiliesAggregate.NumberInputComponent;
  const options: NumberInputOptionsType = { initialValue: -7 };
  const subpathOptions: SubpathNumberInputOptionsType = { initialValue: 0 };
  const field: NumberInputInstance = api.create(options);
  const subpathField: SubpathNumberInputInstance = subpathApi.create(subpathOptions);
  const aggregateField: FamiliesAggregate.NumberInputInstance = aggregateApi.create(options);
  const familyInput: InputFamily.NumberInputInstance = familyApi.create(options);
  const direct = Component.create(component, options);
  const directIdentity: ComponentIdentity = direct.identity;
  const value: number = direct.value;
  const editingSurface: Inputtable<number> = direct;

  const result: NumberInputResultType = direct.requestValue(4);
  const subpathResult: SubpathNumberInputResultType = result;
  if (subpathResult.status === "rejected") {
    const reason: "busy" | "disposed" = subpathResult.reason;

    void reason;
  } else {
    // @ts-expect-error Successful and equal-value requests do not carry a rejection reason.
    subpathResult.reason;
  }

  const release: CapabilityUnsubscribeType = subpathField.subscribeValueChange((change) => {
    const rootChange: NumberInputValueChangeType = change;
    const subpathChange: SubpathNumberInputValueChangeType = rootChange;
    const editingChange: InputtableValueChangeType<number> = subpathChange;
    const previous: number = subpathChange.previous;
    const current: number = subpathChange.current;

    // @ts-expect-error Confirmed value snapshots are readonly.
    subpathChange.current = previous;
    void [current, editingChange];
  });

  // @ts-expect-error The confirmed value changes through a request.
  direct.value = 5;
  // @ts-expect-error Value requests require a number.
  direct.requestValue("5");
  // @ts-expect-error The family factory requires explicit creation options.
  api.create();
  // @ts-expect-error Core creation requires explicit options for this component.
  Component.create(NumberInputComponent);
  // @ts-expect-error A NumberInput options object requires an initial value.
  api.create({});
  // @ts-expect-error The initial value cannot be undefined.
  Component.create(NumberInputComponent, { initialValue: undefined });
  // @ts-expect-error NumberInput only rejects requests for lifetime or reentrancy.
  const denied: NumberInputResultType = { status: "rejected", reason: "denied" };
  void [directIdentity, value, editingSurface, denied];

  release();
  field.dispose();
  subpathField.dispose();
  aggregateField.dispose();
  familyInput.dispose();
  direct.dispose();
}

void consumeNumberInput;

function consumeRadioGroup(): void {
  const title: RadioChoice = { key: "title" };
  const recent: SubpathRadioChoice = { key: "recent", disabled: false };
  const api: RadioGroupFactoryApi = SubpathRadioGroupFactory;
  const subpathApi: SubpathRadioGroupFactoryApi = RadioGroupFactory;
  const aggregateApi: FamiliesAggregate.RadioGroupFactoryApi = FamiliesAggregate.RadioGroupFactory;
  const component: typeof RadioGroupComponent = FamiliesAggregate.RadioGroupComponent;
  const options: RadioGroupOptionsType = { choices: [title, recent] };
  const subpathOptions: SubpathRadioGroupOptionsType = { ...options, initialSelectedKey: recent.key };
  const group: RadioGroupInstance = api.create(options);
  const subpathGroup: SubpathRadioGroupInstance = subpathApi.create(subpathOptions);
  const aggregateGroup: FamiliesAggregate.RadioGroupInstance = aggregateApi.create(options);
  const direct: RadioGroupInstance = Component.create(component, options);
  const directIdentity: ComponentIdentity = direct.identity;
  const selectedKey: string | null = direct.selectedKey;
  const captured: readonly SubpathRadioChoice[] = direct.choices;

  const result: RadioGroupResultType = direct.requestSelection(title.key);
  const subpathResult: SubpathRadioGroupResultType = result;
  const status: RadioGroupResultStatusType = subpathRadioGroupResultStatuses.changed;
  const subpathStatus: SubpathRadioGroupResultStatusType = radioGroupResultStatuses.unchanged;

  if (subpathResult.status === radioGroupResultStatuses.rejected) {
    const reason: CapabilityRejectionReasonType = subpathResult.reason;

    void reason;
  } else {
    // @ts-expect-error Only rejected results carry a reason.
    subpathResult.reason;
  }

  const release: CapabilityUnsubscribeType = subpathGroup.subscribeSelectionChange((change) => {
    const rootChange: RadioGroupChangeType = change;
    const subpathChange: SubpathRadioGroupChangeType = rootChange;
    const previous: string | null = subpathChange.previous;
    const current: string = subpathChange.current;

    // @ts-expect-error Selection snapshots are readonly.
    subpathChange.current = title.key;
    void [previous, current];
  });

  // @ts-expect-error The family factory requires choices.
  api.create();
  // @ts-expect-error Core creation requires options for this component.
  Component.create(RadioGroupComponent);
  // @ts-expect-error The options object requires choices.
  api.create({});
  // @ts-expect-error Omit the initial key to start empty.
  api.create({ ...options, initialSelectedKey: undefined });
  // @ts-expect-error A supplied disabled flag must be boolean.
  api.create({ choices: [{ key: "title", disabled: undefined }] });
  // @ts-expect-error Selection requests require a string.
  group.requestSelection(null);
  // @ts-expect-error The committed key changes through a request.
  group.selectedKey = recent.key;
  // @ts-expect-error The captured list is readonly.
  group.choices.push(recent);
  // @ts-expect-error The captured records are readonly.
  title.disabled = true;
  // @ts-expect-error The family result vocabulary is readonly.
  subpathRadioGroupResultStatuses.changed = "changed";
  void [directIdentity, selectedKey, captured, status, subpathStatus];

  release();
  group.dispose();
  subpathGroup.dispose();
  aggregateGroup.dispose();
  direct.dispose();
}

void consumeRadioGroup;

const changedOutcome = { status: "changed" } as const;
const unchangedOutcome = { status: "unchanged" } as const;
void [
  changedOutcome satisfies Extract<SelectResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<SelectResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<TabsResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<TabsResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<TextInputResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<TextInputResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<NumberInputResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<NumberInputResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<RadioGroupResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<RadioGroupResultType, { status: "unchanged" }>,
];

const aggregateComponents: [
  typeof AccordionComponent, typeof MultipleAccordionComponent, typeof ButtonComponent, typeof ToggleButtonComponent,
  typeof CheckboxComponent, typeof ModalComponent, typeof RadioGroupComponent, typeof SelectComponent, typeof SidebarComponent, typeof TabsComponent,
] = [
  FamilyAccordion, FamilyMultipleAccordion, FamilyButton, FamilyToggleButton,
  FamilyCheckbox, FamilyModal, FamilyRadioGroup, FamilySelect, FamilySidebar, FamilyTabs,
];
void aggregateComponents;

const independentComponents: [
  typeof AccordionComponent,
  typeof ButtonComponent,
  typeof CheckboxComponent,
  typeof InputComponent,
  typeof ModalComponent,
  typeof MultipleAccordionComponent,
  typeof NumberInputComponent,
  typeof RadioGroupComponent,
  typeof SelectComponent,
  typeof SidebarComponent,
  typeof TabsComponent,
  typeof TextInputComponent,
  typeof ToggleButtonComponent,
] = [
  SubpathAccordionComponent,
  SubpathButtonComponent,
  SubpathCheckboxComponent,
  SubpathInputComponent,
  SubpathModalComponent,
  SubpathMultipleAccordionComponent,
  SubpathNumberInputComponent,
  SubpathRadioGroupComponent,
  SubpathSelectComponent,
  SubpathSidebarComponent,
  SubpathTabsComponent,
  SubpathTextInputComponent,
  SubpathToggleButtonComponent,
];
void independentComponents;
