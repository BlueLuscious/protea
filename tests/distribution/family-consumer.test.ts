import * as core from "@luscious-garden/protea-core";
import { Component, type ComponentInstance, type ComponentLifetime, type ComponentScope } from "@luscious-garden/protea-core";
import {
  Accordion,
  Button,
  Checkbox,
  Input,
  Modal,
  MultipleAccordion,
  NumberInput,
  RadioGroup,
  Select,
  Sidebar,
  Tabs,
  TextInput,
  ToggleButton,
  radioGroupResultStatuses,
  selectResultStatuses,
  tabsResultStatuses,
} from "@luscious-garden/protea-components";
import type {
  AccordionApi,
  AccordionInstance,
  AccordionOptionsType,
  Activatable,
  ActivatableResultType,
  ButtonApi,
  ButtonDisabledChangeType,
  ButtonInstance,
  ButtonOptionsType,
  CapabilityRejectionReasonType,
  CapabilityUnsubscribeType,
  Checkable,
  CheckableResultType,
  CheckboxApi,
  CheckboxInstance,
  CheckboxOptionsType,
  CheckedStateAuthority,
  ExclusiveOpenableGroupChangeType,
  ExclusiveOpenableGroupResultType,
  InputApi,
  InputInstance,
  InputOptionsType,
  Inputtable,
  InputtableResultType,
  InputtableValueChangeType,
  InputtableValueType,
  ModalApi,
  ModalInstance,
  ModalOptionsType,
  MultipleAccordionApi,
  MultipleAccordionChangeType,
  MultipleAccordionInstance,
  MultipleAccordionOptionsType,
  MultipleAccordionResultType,
  NumberInputApi,
  NumberInputInstance,
  NumberInputOptionsType,
  NumberInputResultType,
  NumberInputValueChangeType,
  Openable,
  OpenableResultType,
  OpenStateAuthority,
  RadioChoice,
  RadioGroupApi,
  RadioGroupChangeType,
  RadioGroupInstance,
  RadioGroupOptionsType,
  RadioGroupResultStatusType,
  RadioGroupResultType,
  SelectApi,
  SelectChangeType,
  SelectInstance,
  SelectOption,
  SelectOptionsType,
  SelectResultStatusType,
  SelectResultType,
  SelectionAuthority,
  SidebarApi,
  SidebarInstance,
  SidebarOptionsType,
  TabOption,
  TabsApi,
  TabsChangeType,
  TabsInstance,
  TabsOptionsType,
  TabsResultStatusType,
  TabsResultType,
  TextInputApi,
  TextInputInstance,
  TextInputOptionsType,
  TextInputResultType,
  TextInputValueChangeType,
  ToggleButtonInstance,
} from "@luscious-garden/protea-components";
import {
  Accordion as SubpathAccordion,
  type AccordionApi as SubpathAccordionApi,
  type AccordionInstance as SubpathAccordionInstance,
  type AccordionOptionsType as SubpathAccordionOptionsType,
} from "@luscious-garden/protea-components/accordion";
import {
  MultipleAccordion as SubpathMultipleAccordion,
  type MultipleAccordionApi as SubpathMultipleAccordionApi,
  type MultipleAccordionChangeType as SubpathMultipleAccordionChangeType,
  type MultipleAccordionInstance as SubpathMultipleAccordionInstance,
  type MultipleAccordionOptionsType as SubpathMultipleAccordionOptionsType,
  type MultipleAccordionResultType as SubpathMultipleAccordionResultType,
} from "@luscious-garden/protea-components/accordion/multiple";
import {
  Button as SubpathButton,
  type ButtonApi as SubpathButtonApi,
  type ButtonDisabledChangeType as SubpathButtonDisabledChangeType,
  type ButtonInstance as SubpathButtonInstance,
  type ButtonOptionsType as SubpathButtonOptionsType,
} from "@luscious-garden/protea-components/button";
import {
  ToggleButton as SubpathToggleButton,
  type ButtonDisabledChangeType as ToggleButtonDisabledChangeType,
  type ToggleButtonApi,
  type ToggleButtonInstance as SubpathToggleButtonInstance,
  type ToggleButtonOptionsType,
  type ToggleButtonPressedChangeType,
  type ToggleButtonResultType,
} from "@luscious-garden/protea-components/button/toggle";
import {
  Checkbox as SubpathCheckbox,
  type CheckboxApi as SubpathCheckboxApi,
  type CheckboxInstance as SubpathCheckboxInstance,
  type CheckboxOptionsType as SubpathCheckboxOptionsType,
} from "@luscious-garden/protea-components/checkbox";
import {
  Input as SubpathInput,
  type InputApi as SubpathInputApi,
  type InputInstance as SubpathInputInstance,
  type InputOptionsType as SubpathInputOptionsType,
} from "@luscious-garden/protea-components/input";
import {
  Modal as SubpathModal,
  type ModalApi as SubpathModalApi,
  type ModalInstance as SubpathModalInstance,
  type ModalOptionsType as SubpathModalOptionsType,
} from "@luscious-garden/protea-components/modal";
import {
  NumberInput as SubpathNumberInput,
  type NumberInputApi as SubpathNumberInputApi,
  type NumberInputInstance as SubpathNumberInputInstance,
  type NumberInputOptionsType as SubpathNumberInputOptionsType,
  type NumberInputResultType as SubpathNumberInputResultType,
  type NumberInputValueChangeType as SubpathNumberInputValueChangeType,
} from "@luscious-garden/protea-components/input/number";
import {
  RadioGroup as SubpathRadioGroup,
  radioGroupResultStatuses as subpathRadioGroupResultStatuses,
  type RadioChoice as SubpathRadioChoice,
  type RadioGroupApi as SubpathRadioGroupApi,
  type RadioGroupChangeType as SubpathRadioGroupChangeType,
  type RadioGroupInstance as SubpathRadioGroupInstance,
  type RadioGroupOptionsType as SubpathRadioGroupOptionsType,
  type RadioGroupResultStatusType as SubpathRadioGroupResultStatusType,
  type RadioGroupResultType as SubpathRadioGroupResultType,
} from "@luscious-garden/protea-components/radio-group";
import {
  Sidebar as SubpathSidebar,
  type SidebarApi as SubpathSidebarApi,
  type SidebarInstance as SubpathSidebarInstance,
  type SidebarOptionsType as SubpathSidebarOptionsType,
} from "@luscious-garden/protea-components/sidebar";
import {
  Select as SubpathSelect,
  selectResultStatuses as subpathSelectResultStatuses,
  type SelectApi as SubpathSelectApi,
  type SelectChangeType as SubpathSelectChangeType,
  type SelectInstance as SubpathSelectInstance,
  type SelectOption as SubpathSelectOption,
  type SelectOptionsType as SubpathSelectOptionsType,
  type SelectResultStatusType as SubpathSelectResultStatusType,
  type SelectResultType as SubpathSelectResultType,
  type SelectionAuthority as SubpathSelectionAuthority,
} from "@luscious-garden/protea-components/select";
import {
  Tabs as SubpathTabs,
  tabsResultStatuses as subpathTabsResultStatuses,
  type TabOption as SubpathTabOption,
  type TabsApi as SubpathTabsApi,
  type TabsChangeType as SubpathTabsChangeType,
  type TabsInstance as SubpathTabsInstance,
  type TabsOptionsType as SubpathTabsOptionsType,
  type TabsResultStatusType as SubpathTabsResultStatusType,
  type TabsResultType as SubpathTabsResultType,
} from "@luscious-garden/protea-components/tabs";
import {
  TextInput as SubpathTextInput,
  type TextInputApi as SubpathTextInputApi,
  type TextInputInstance as SubpathTextInputInstance,
  type TextInputOptionsType as SubpathTextInputOptionsType,
  type TextInputResultType as SubpathTextInputResultType,
  type TextInputValueChangeType as SubpathTextInputValueChangeType,
} from "@luscious-garden/protea-components/input/text";
import * as FamiliesAggregate from "@luscious-garden/protea-components/families";
import * as InputFamily from "@luscious-garden/protea-components/families/input";
import { Accordion as FamilyAccordion, MultipleAccordion as FamilyMultipleAccordion } from "@luscious-garden/protea-components/families/accordion";
import { Button as FamilyButton, ToggleButton as FamilyToggleButton } from "@luscious-garden/protea-components/families/button";
import { Checkbox as FamilyCheckbox } from "@luscious-garden/protea-components/families/checkbox";
import { Modal as FamilyModal } from "@luscious-garden/protea-components/families/modal";
import { RadioGroup as FamilyRadioGroup } from "@luscious-garden/protea-components/families/radio-group";
import { Select as FamilySelect } from "@luscious-garden/protea-components/families/select";
import { Sidebar as FamilySidebar } from "@luscious-garden/protea-components/families/sidebar";
import { Tabs as FamilyTabs } from "@luscious-garden/protea-components/families/tabs";
import * as DefinitionsAggregate from "@luscious-garden/protea-components/definitions";
import { AccordionDefinition } from "@luscious-garden/protea-components/definitions/accordion";
import { MultipleAccordionDefinition } from "@luscious-garden/protea-components/definitions/accordion/multiple";
import { ButtonDefinition } from "@luscious-garden/protea-components/definitions/button";
import { ToggleButtonDefinition } from "@luscious-garden/protea-components/definitions/button/toggle";
import { CheckboxDefinition } from "@luscious-garden/protea-components/definitions/checkbox";
import { InputDefinition } from "@luscious-garden/protea-components/definitions/input";
import { ModalDefinition } from "@luscious-garden/protea-components/definitions/modal";
import { NumberInputDefinition } from "@luscious-garden/protea-components/definitions/input/number";
import { RadioGroupDefinition } from "@luscious-garden/protea-components/definitions/radio-group";
import { SidebarDefinition } from "@luscious-garden/protea-components/definitions/sidebar";
import { SelectDefinition } from "@luscious-garden/protea-components/definitions/select";
import { TabsDefinition } from "@luscious-garden/protea-components/definitions/tabs";
import { TextInputDefinition } from "@luscious-garden/protea-components/definitions/input/text";

// @ts-expect-error Named definitions are available through their explicit routes, not the root.
import { ButtonDefinition as RootButtonDefinition } from "@luscious-garden/protea-components";
// @ts-expect-error AccordionDefinition is available through its definition route.
import { AccordionDefinition as RootAccordionDefinition } from "@luscious-garden/protea-components";
// @ts-expect-error The family entry exposes Accordion and its contracts.
import { AccordionDefinition as FamilyAccordionDefinition } from "@luscious-garden/protea-components/accordion";
// @ts-expect-error The nested definition has its own explicit route.
import { MultipleAccordionDefinition as ExclusiveRouteMultipleDefinition } from "@luscious-garden/protea-components/definitions/accordion";
// @ts-expect-error The exclusive entry does not expose the multiple definition.
import { MultipleAccordionDefinition as FamilyMultipleAccordionDefinition } from "@luscious-garden/protea-components/accordion";
// @ts-expect-error The root exposes the multiple API, with its definition on the API object.
import { MultipleAccordionDefinition as RootMultipleAccordionDefinition } from "@luscious-garden/protea-components";
// @ts-expect-error TabsDefinition is available through its definition route, not the root.
import { TabsDefinition as RootTabsDefinition } from "@luscious-garden/protea-components";
// @ts-expect-error A definition route exposes its definition rather than the construction API.
import { Modal as DefinitionModal } from "@luscious-garden/protea-components/definitions/modal";
// @ts-expect-error A family route does not expose its definition under a second named export.
import { SidebarDefinition as FamilySidebarDefinition } from "@luscious-garden/protea-components/sidebar";
// @ts-expect-error The built Checkbox recipe is private to the package.
import { CheckboxDefinition as InternalCheckboxDefinition } from "@luscious-garden/protea-components/dist/families/checkbox/api/recipe.definition.js";
// @ts-expect-error The former Switch construction route has been retired.
import { Switch as RetiredSwitch } from "@luscious-garden/protea-components/switch";
// @ts-expect-error The former Switch definition route has been retired.
import { SwitchDefinition as RetiredSwitchDefinition } from "@luscious-garden/protea-components/definitions/switch";
// @ts-expect-error The former TextField construction route has been retired.
import { TextField as RetiredTextField } from "@luscious-garden/protea-components/text-field";
// @ts-expect-error The former NumberField construction route has been retired.
import { NumberField as RetiredNumberField } from "@luscious-garden/protea-components/number-field";
// @ts-expect-error The former TextField definition route has been retired.
import { TextFieldDefinition as RetiredTextFieldDefinition } from "@luscious-garden/protea-components/definitions/text-field";
// @ts-expect-error The former NumberField definition route has been retired.
import { NumberFieldDefinition as RetiredNumberFieldDefinition } from "@luscious-garden/protea-components/definitions/number-field";
// @ts-expect-error InputDefinition is available through its explicit definition route.
import { InputDefinition as RootInputDefinition } from "@luscious-garden/protea-components";
// @ts-expect-error The Input factory entry does not re-export its definition by name.
import { InputDefinition as FamilyInputDefinition } from "@luscious-garden/protea-components/input";
// @ts-expect-error The generic construction entry excludes the text variant.
import { TextInput as GenericEntryTextInput } from "@luscious-garden/protea-components/input";
// @ts-expect-error The isolated text variant excludes the generic factory.
import { Input as TextEntryInput } from "@luscious-garden/protea-components/input/text";
// @ts-expect-error The built generic Input recipe is private to the package.
import { InputDefinition as InternalInputDefinition } from "@luscious-garden/protea-components/dist/families/input/api/recipe.definition.js";
// @ts-expect-error The grouped construction contract was retired.
export type { AccordionFamilyApi } from "@luscious-garden/protea-components";
// @ts-expect-error The exclusive entry does not expose the multiple options.
export type { MultipleAccordionOptionsType as ExclusiveEntryMultipleOptions } from "@luscious-garden/protea-components/accordion";
// @ts-expect-error A family aggregate excludes unrelated family factories.
export { Input as AccordionFamilyInput } from "@luscious-garden/protea-components/families/accordion";
// @ts-expect-error The family aggregate exposes the prepared definition only through the factory.
export { ButtonDefinition as ButtonFamilyDefinition } from "@luscious-garden/protea-components/families/button";
// @ts-expect-error Variants expose their own construction routes rather than child family aggregates.
export { ToggleButton as ToggleButtonFamily } from "@luscious-garden/protea-components/families/button/toggle";
// @ts-expect-error The definitions aggregate is independent of the family wildcard.
export * as UnintendedDefinitionFamily from "@luscious-garden/protea-components/families/definitions";

void [
  RootButtonDefinition, RootAccordionDefinition, FamilyAccordionDefinition, RootTabsDefinition,
  DefinitionModal, FamilySidebarDefinition, InternalCheckboxDefinition, RetiredSwitch, RetiredSwitchDefinition,
  ExclusiveRouteMultipleDefinition, FamilyMultipleAccordionDefinition, RootMultipleAccordionDefinition,
  RetiredTextField, RetiredNumberField, RetiredTextFieldDefinition, RetiredNumberFieldDefinition,
  RootInputDefinition, FamilyInputDefinition, GenericEntryTextInput, TextEntryInput, InternalInputDefinition,
];
// @ts-expect-error The family pattern does not expose the opening capability API.
import { Opening as SubpathOpening } from "@luscious-garden/protea-components/opening";
// @ts-expect-error The family pattern does not expose the checking capability API.
import { Checking as SubpathChecking } from "@luscious-garden/protea-components/checking";
// @ts-expect-error The family pattern does not expose the activation capability API.
import { Activation as SubpathActivation } from "@luscious-garden/protea-components/activation";

void [SubpathOpening, SubpathChecking, SubpathActivation];

// @ts-expect-error The multiple Accordion model module is private.
import * as MultipleAccordionRuntime from "@luscious-garden/protea-components/dist/families/accordion/multiple/runtime/multiple-accordion.model.js";
// @ts-expect-error The Button model module is private.
import * as ButtonRuntime from "@luscious-garden/protea-components/dist/families/button/runtime/button.model.js";
// @ts-expect-error The Select model module is private.
import * as SelectRuntime from "@luscious-garden/protea-components/dist/families/select/runtime/select.model.js";
// @ts-expect-error The Tabs model module is private.
import * as TabsRuntime from "@luscious-garden/protea-components/dist/families/tabs/runtime/tabs.model.js";
// @ts-expect-error The Accordion surface contract module is private.
import * as AccordionSurface from "@luscious-garden/protea-components/dist/families/accordion/contracts/internal/accordion-surface.contract.js";
// @ts-expect-error The multiple Accordion surface contract module is private.
import * as MultipleAccordionSurface from "@luscious-garden/protea-components/dist/families/accordion/multiple/contracts/internal/multiple-accordion-surface.contract.js";
// @ts-expect-error The Button surface contract module is private.
import * as ButtonSurface from "@luscious-garden/protea-components/dist/families/button/contracts/internal/button-surface.contract.js";
// @ts-expect-error The Select surface contract module is private.
import * as SelectSurface from "@luscious-garden/protea-components/dist/families/select/contracts/internal/select-surface.contract.js";
// @ts-expect-error The Tabs surface contract module is private.
import * as TabsSurface from "@luscious-garden/protea-components/dist/families/tabs/contracts/internal/tabs-surface.contract.js";

void [MultipleAccordionRuntime, ButtonRuntime, SelectRuntime, TabsRuntime];
void [AccordionSurface, MultipleAccordionSurface, ButtonSurface, SelectSurface, TabsSurface];

function consumeAggregates(): void {
  const buttonApi: FamiliesAggregate.ButtonApi = FamiliesAggregate.Button;
  const accordionApi: FamiliesAggregate.AccordionApi = FamiliesAggregate.Accordion;
  const multipleApi: FamiliesAggregate.MultipleAccordionApi = FamiliesAggregate.MultipleAccordion;
  const defaultDefinition: typeof ButtonDefinition = DefinitionsAggregate.ButtonDefinition;
  const statuses: typeof selectResultStatuses = FamiliesAggregate.selectResultStatuses;

  const button: ButtonInstance = buttonApi.create();
  const options: FamiliesAggregate.MultipleAccordionOptionsType = { sectionKeys: ["one"] };
  const multiple: MultipleAccordionInstance = multipleApi.create(options);
  const multipleDefinition: typeof DefinitionsAggregate.MultipleAccordionDefinition = multiple.definition;

  // @ts-expect-error The family aggregate does not expose standalone capabilities.
  FamiliesAggregate.Opening;
  // @ts-expect-error Prepared definitions have their own aggregate.
  FamiliesAggregate.ButtonDefinition;
  // @ts-expect-error The definition aggregate does not provide family APIs.
  DefinitionsAggregate.Button;
  // @ts-expect-error A definition obtained through the aggregate still requires its options.
  Component.create(DefinitionsAggregate.MultipleAccordionDefinition);

  button.dispose();
  multiple.dispose();
  void [accordionApi, defaultDefinition, multipleDefinition, statuses];
}

void consumeAggregates;

function consumeAccordion(): void {
  const api: AccordionApi = Accordion;
  const subpathApi: SubpathAccordionApi = SubpathAccordion;

  const options: AccordionOptionsType = { sectionKeys: ["one", "two"] as const };
  const subpathOptions: SubpathAccordionOptionsType = { ...options, initialOpenKey: "one" };

  const accordion: AccordionInstance = api.create(options);
  const subpathInstance: SubpathAccordionInstance = subpathApi.create(subpathOptions);
  const direct: AccordionInstance = Component.create(AccordionDefinition, options);
  const lifetime: ComponentLifetime = direct;
  const definition: typeof AccordionDefinition = subpathInstance.definition;
  const openKey: string | null = accordion.openKey;
  const sectionKeys: readonly string[] = direct.sectionKeys;

  const result: ExclusiveOpenableGroupResultType = direct.requestOpen("two", true);

  const release: CapabilityUnsubscribeType = accordion.subscribeOpenChange((change: ExclusiveOpenableGroupChangeType) => {
    void [change.previous, change.current];
  });
  release();
  lifetime.dispose();
  void [definition, openKey, sectionKeys, result];

  // @ts-expect-error Accordion construction requires section keys.
  Accordion.create({});
  // @ts-expect-error The public family names the captured keys sectionKeys.
  Accordion.create({ memberKeys: ["one"] });
  // @ts-expect-error The definition route requires the same options as the family.
  Component.create(AccordionDefinition, { sectionKeys: ["one"], initialOpenKey: undefined });
  // @ts-expect-error Captured section keys cannot be mutated.
  accordion.sectionKeys.push("three");
  // @ts-expect-error Requests own changes to the effective key.
  accordion.openKey = "one";
  // @ts-expect-error The family does not expose the capability's membership name.
  accordion.memberKeys;
  // @ts-expect-error The exclusive instance reads one key.
  accordion.openKeys;
  // @ts-expect-error An exclusive instance retains the exclusive definition's options.
  Component.create(accordion.definition, { sectionKeys: ["one"], initialOpenKeys: ["one"] });
  // @ts-expect-error The root Accordion only exposes its own construction.
  Accordion.multiple;
  // @ts-expect-error The individual Accordion entry shares the same contract.
  SubpathAccordion.multiple;
  // @ts-expect-error Exclusive construction requires the singular initial key field when supplied.
  subpathApi.create({ sectionKeys: ["one"], initialOpenKeys: ["one"] });
}

void consumeAccordion;

function consumeMultipleAccordion(): void {
  const api: MultipleAccordionApi = MultipleAccordion;
  const subpathApi: SubpathMultipleAccordionApi = SubpathMultipleAccordion;

  const options: MultipleAccordionOptionsType = { sectionKeys: ["one", "two"], initialOpenKeys: ["two"] };
  const subpathOptions: SubpathMultipleAccordionOptionsType = { sectionKeys: options.sectionKeys };
  const multiple: MultipleAccordionInstance = api.create(options);
  const subpathMultiple: SubpathMultipleAccordionInstance = subpathApi.create(subpathOptions);
  const direct = Component.create(subpathApi.definition, options);
  const retainedDefinition: typeof MultipleAccordionDefinition = multiple.definition;
  const reading: readonly string[] = direct.openKeys;

  const result: MultipleAccordionResultType = direct.requestOpen("two", false);
  const subpathResult: SubpathMultipleAccordionResultType = subpathMultiple.requestOpen("one", true);
  const release: CapabilityUnsubscribeType = subpathMultiple.subscribeOpenChange((change: MultipleAccordionChangeType) => {
    const subpathChange: SubpathMultipleAccordionChangeType = change;

    void [subpathChange.previous, subpathChange.current];
  });
  release();
  void [retainedDefinition, reading, result, subpathResult];

  // @ts-expect-error The multiple instance reads an array of keys.
  multiple.openKey;
  // @ts-expect-error An opening snapshot cannot be mutated.
  direct.openKeys.push("three");
  // @ts-expect-error The multiple recipe accepts a list of initial open keys.
  subpathApi.create({ sectionKeys: ["one"], initialOpenKey: "one" });
  // @ts-expect-error The multiple recipe distinguishes omission from explicit undefined.
  api.create({ sectionKeys: ["one"], initialOpenKeys: undefined });
  // @ts-expect-error Explicit Core construction still requires the multiple options.
  Component.create(MultipleAccordionDefinition);
  // @ts-expect-error The prepared definition governs the initial opening field.
  Component.create(MultipleAccordionDefinition, { sectionKeys: ["one"], initialOpenKey: "one" });
}

void consumeMultipleAccordion;

function consumeFamilies(authority: OpenStateAuthority): void {
  const construction: ButtonApi = Button;
  void construction;

  const buttonOptions: ButtonOptionsType = { initialDisabled: undefined };
  const button: ButtonInstance = Button.create(buttonOptions);
  const explicit: ButtonInstance = Component.create(Button.definition, buttonOptions);
  const inferred = Component.create(Button.definition);
  const inferredDisabled: boolean = inferred.isDisabled;
  const definition: typeof Button.definition = explicit.definition;
  void [inferredDisabled, definition];
  Button.create();
  Button.create(undefined);
  Button.create({ initialDisabled: false });

  const modalInternal: ModalOptionsType = { control: "internal", initialOpen: true };
  const modalExternal: ModalOptionsType = { control: "external", authority };
  const modalApi: ModalApi = Modal;
  const modal: ModalInstance = modalApi.create(modalInternal);
  const explicitModal: ModalInstance = Component.create(Modal.definition, modalExternal);
  const inferredModal = Component.create(Modal.definition, { control: "internal" });
  const modalDefinition: typeof Modal.definition = inferredModal.definition;
  const modalOpen: boolean = inferredModal.isOpen;
  const modalOutcome: OpenableResultType = explicitModal.close();
  Modal.create(modalExternal);
  void [modalDefinition, modalOpen, modalOutcome];

  const sidebarInternal: SidebarOptionsType = { control: "internal" };
  const sidebarExternal: SidebarOptionsType = { control: "external", authority };
  const sidebarApi: SidebarApi = Sidebar;
  const sidebar: SidebarInstance = sidebarApi.create(sidebarInternal);
  const explicitSidebar: SidebarInstance = Component.create(Sidebar.definition, sidebarExternal);
  const inferredSidebar = Component.create(Sidebar.definition, sidebarInternal);
  const sidebarDefinition: typeof Sidebar.definition = inferredSidebar.definition;
  const sidebarOpen: boolean = inferredSidebar.isOpen;
  const sidebarOutcome: OpenableResultType = explicitSidebar.close();
  Sidebar.create(sidebarExternal);
  void [sidebarDefinition, sidebarOpen, sidebarOutcome];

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
  Button.create({ initialDisabled: "disabled" });
  // @ts-expect-error Null is not Button configuration.
  Button.create(null);
  // @ts-expect-error An array is not Button configuration.
  Button.create([]);
  // @ts-expect-error Button does not expose a second authorisation configuration.
  Button.create({ canActivate: () => true });
  // @ts-expect-error The construction operation is read-only.
  Button.create = () => button;
  // @ts-expect-error The public API is not a callable function.
  Button();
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

  const definitionInstance: ComponentInstance = button;
  const modalInstance: ComponentInstance = modal;
  const sidebarInstance: ComponentInstance = sidebar;
  void [definitionInstance, modalInstance, sidebarInstance];
  // @ts-expect-error The built-in definition is read-only on its API.
  Button.definition = button.definition;
  // @ts-expect-error The definition is read-only on the instance as well.
  button.definition = Button.definition;
  // @ts-expect-error Explicit construction checks the same options as the Button API.
  Component.create(Button.definition, { initialDisabled: "disabled" });

  // @ts-expect-error Modal construction requires an explicit state-authority mode.
  modalApi.create();
  // @ts-expect-error A control mode is required in Modal options.
  modalApi.create({});
  // @ts-expect-error Internal Modal state excludes an external authority.
  modalApi.create({ control: "internal", authority });
  // @ts-expect-error External Modal state excludes a second initial value.
  modalApi.create({ control: "external", authority, initialOpen: false });
  // @ts-expect-error Internal Modal state does not accept an explicit undefined initial value.
  Modal.create({ control: "internal", initialOpen: undefined });
  // @ts-expect-error Modal construction does not consume Button options.
  modalApi.create(buttonOptions);
  // @ts-expect-error Explicit Modal creation also requires options.
  Component.create(Modal.definition);
  // @ts-expect-error Explicit Modal creation requires a source for external opening.
  Component.create(Modal.definition, { control: "external" });
  // @ts-expect-error Button-to-Modal composition is registered by the application.
  Modal.create({ control: "internal", closeControl: button });
  // @ts-expect-error Modal does not acquire activation merely by being a component.
  modal.activate();
  // @ts-expect-error Modal projects its selected opening authority through a read-only view.
  modal.isOpen = true;
  // @ts-expect-error Modal owns cleanup privately rather than exposing a resource-owner extension.
  modal.addCleanup(() => {});
  // @ts-expect-error The Modal construction operation cannot be replaced.
  modalApi.create = () => modal;
  // @ts-expect-error The built-in Modal definition cannot be replaced.
  Modal.definition = modal.definition;
  // @ts-expect-error The instance retains a readonly reference to its definition.
  explicitModal.definition = Modal.definition;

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
  Sidebar.create({ control: "internal", positioning: "floating" });
  // @ts-expect-error Explicit Sidebar creation also requires options.
  Component.create(Sidebar.definition);
  // @ts-expect-error Explicit creation requires the same authority as the Sidebar API.
  Component.create(Sidebar.definition, { control: "external" });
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
  // @ts-expect-error The built-in Sidebar definition cannot be replaced.
  Sidebar.definition = sidebar.definition;
  // @ts-expect-error The instance retains a readonly reference to its definition.
  explicitSidebar.definition = Sidebar.definition;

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
  // @ts-expect-error The Button API is not an implementation constructor.
  new Button();
  // @ts-expect-error The Modal API is not an implementation constructor.
  new Modal();
  // @ts-expect-error The Sidebar API is not an implementation constructor.
  new Sidebar();
}

void consumeFamilies;

function consumeCheckbox(authority: CheckedStateAuthority): void {
  const api: CheckboxApi = Checkbox;
  const internal: CheckboxOptionsType = { control: "internal", initialChecked: true };
  const external: CheckboxOptionsType = { control: "external", authority };

  const local: CheckboxInstance = api.create(internal);
  const delegated: CheckboxInstance = api.create(external);
  const explicitLocal = Component.create(Checkbox.definition, internal);
  const explicitDelegated = Component.create(Checkbox.definition, external);
  const definition: typeof Checkbox.definition = explicitDelegated.definition;
  const instance: ComponentInstance = explicitLocal;
  const checking: Checkable = explicitDelegated;
  const checked: boolean = local.isChecked;

  const result: CheckableResultType = delegated.requestChecked(checked);

  const release: CapabilityUnsubscribeType = local.subscribeCheckedChange(() => {});
  release();
  void [definition, instance, checking, result];

  // @ts-expect-error Checkbox requires an explicit control mode.
  Checkbox.create();
  // @ts-expect-error Core creation requires the same explicit control mode.
  Component.create(Checkbox.definition);
  // @ts-expect-error External control cannot add a separate initial value.
  Checkbox.create({ control: "external", authority, initialChecked: true });
  // @ts-expect-error External control requires an authority through Core construction too.
  Component.create(Checkbox.definition, { control: "external" });
  // @ts-expect-error Options for logical opening are not checked-state options.
  Component.create(Checkbox.definition, { control: "internal", initialOpen: true });
  // @ts-expect-error Checkbox exposes an explicit checked-state request rather than opening.
  local.open();
  // @ts-expect-error The borrowed authority does not make the family view writable.
  delegated.isChecked = true;
  // @ts-expect-error The prepared family definition is readonly.
  api.definition = definition;
  // @ts-expect-error The foundation does not export a Checkbox family.
  core.Checkbox;
  // @ts-expect-error The Checkbox API is a factory object.
  new Checkbox();
}

void consumeCheckbox;

function consumeSubpaths(opening: OpenStateAuthority, checking: CheckedStateAuthority): void {
  const buttonApi: SubpathButtonApi = Button;
  const buttonOptions: SubpathButtonOptionsType = { initialDisabled: true };
  const button: SubpathButtonInstance = SubpathButton.create(buttonOptions);
  const rootButton: ButtonInstance = button;
  const explicitButton: SubpathButtonInstance = Component.create(ButtonDefinition, buttonOptions);
  const inferredButton = Component.create(ButtonDefinition);
  const disabled: boolean = inferredButton.isDisabled;
  const activation: ActivatableResultType = inferredButton.activate();
  const change: SubpathButtonDisabledChangeType = { previous: true, current: false };
  const buttonDefinition: typeof ButtonDefinition = button.definition;
  SubpathButton.create();
  SubpathButton.create(undefined);
  Component.create(ButtonDefinition, undefined);

  const modalApi: SubpathModalApi = Modal;
  const modalOptions: SubpathModalOptionsType = { control: "external", authority: opening };
  const modal: SubpathModalInstance = SubpathModal.create(modalOptions);
  const rootModal: ModalInstance = modal;
  const inferredModal = Component.create(ModalDefinition, { control: "internal" });
  const modalDefinition: typeof ModalDefinition = modal.definition;
  const modalOpen: boolean = inferredModal.isOpen;
  const modalResult: OpenableResultType = inferredModal.close();

  const sidebarApi: SubpathSidebarApi = Sidebar;
  const sidebarOptions: SubpathSidebarOptionsType = { control: "internal", initialOpen: true };
  const sidebar: SubpathSidebarInstance = SubpathSidebar.create(sidebarOptions);
  const rootSidebar: SidebarInstance = sidebar;
  const inferredSidebar = Component.create(SidebarDefinition, { control: "external", authority: opening });
  const sidebarDefinition: typeof SidebarDefinition = sidebar.definition;
  const sidebarOpen: boolean = inferredSidebar.isOpen;
  const sidebarResult: OpenableResultType = inferredSidebar.open();

  const checkboxApi: SubpathCheckboxApi = Checkbox;
  const checkboxOptions: SubpathCheckboxOptionsType = { control: "external", authority: checking };
  const model: SubpathCheckboxInstance = SubpathCheckbox.create(checkboxOptions);
  const rootCheckbox: CheckboxInstance = model;
  const inferredCheckbox = Component.create(CheckboxDefinition, { control: "internal" });
  const checkboxDefinition: typeof CheckboxDefinition = model.definition;
  const checked: boolean = inferredCheckbox.isChecked;
  const checkboxResult: CheckableResultType = inferredCheckbox.requestChecked(true);

  // Equivalent opening surfaces retain structural compatibility across the new routes.
  const modalFromSidebar: SubpathModalInstance = inferredSidebar;
  const sidebarFromModal: SubpathSidebarInstance = inferredModal;
  const modalFromSidebarDefinition: typeof ModalDefinition = SidebarDefinition;
  const sidebarFromModalDefinition: typeof SidebarDefinition = ModalDefinition;
  void [buttonApi, rootButton, explicitButton, disabled, activation, change, buttonDefinition,
    modalApi, rootModal, modalDefinition, modalOpen, modalResult,
    sidebarApi, rootSidebar, sidebarDefinition, sidebarOpen, sidebarResult,
    checkboxApi, rootCheckbox, checkboxDefinition, checked, checkboxResult,
    modalFromSidebar, sidebarFromModal, modalFromSidebarDefinition, sidebarFromModalDefinition];

  // @ts-expect-error The extracted definition preserves Button's boolean configuration.
  Component.create(ButtonDefinition, { initialDisabled: "disabled" });
  // @ts-expect-error Button's family route accepts the same boolean configuration as the root.
  SubpathButton.create({ initialDisabled: "disabled" });
  // @ts-expect-error The extracted Button definition retains availability as readonly state.
  inferredButton.isDisabled = false;
  // @ts-expect-error The prepared identity remains readonly through its definition route.
  ButtonDefinition.identity.name = "other";
  // @ts-expect-error Modal requires explicit options through its family route.
  SubpathModal.create();
  // @ts-expect-error Modal requires explicit options through its definition route.
  Component.create(ModalDefinition);
  // @ts-expect-error External Modal state requires its sole authority.
  Component.create(ModalDefinition, { control: "external" });
  // @ts-expect-error Internal Modal state cannot add an external authority.
  SubpathModal.create({ control: "internal", authority: opening });
  // @ts-expect-error Sidebar requires explicit options through its family route.
  SubpathSidebar.create();
  // @ts-expect-error Sidebar requires explicit options through its definition route.
  Component.create(SidebarDefinition);
  // @ts-expect-error External Sidebar state excludes a competing initial value.
  Component.create(SidebarDefinition, { control: "external", authority: opening, initialOpen: true });
  // @ts-expect-error External Sidebar control cannot omit its authority.
  SubpathSidebar.create({ control: "external" });
  // @ts-expect-error Checkbox requires explicit options through its family route.
  SubpathCheckbox.create();
  // @ts-expect-error Checkbox requires explicit options through its definition route.
  Component.create(CheckboxDefinition);
  // @ts-expect-error External Checkbox state cannot add a competing initial value.
  Component.create(CheckboxDefinition, { control: "external", authority: checking, initialChecked: true });
  // @ts-expect-error Internal Checkbox state excludes an external authority.
  SubpathCheckbox.create({ control: "internal", authority: checking });
  // @ts-expect-error Extracting the definition does not add opening to Checkbox's surface.
  inferredCheckbox.open();
}

void consumeSubpaths;

function consumeToggleButton(): void {
  const variantApi: ToggleButtonApi = ToggleButton;
  const aggregateApi: FamiliesAggregate.ToggleButtonApi = SubpathToggleButton;
  const definition: typeof ToggleButtonDefinition = DefinitionsAggregate.ToggleButtonDefinition;
  const options: ToggleButtonOptionsType = { initialPressed: true, initialDisabled: undefined };
  const convenient: SubpathToggleButtonInstance = variantApi.create(options);
  const direct = Component.create(definition, { initialPressed: undefined, initialDisabled: true });
  const defaultVariant: ToggleButtonInstance = aggregateApi.create();
  const defaultDirect: ToggleButtonInstance = Component.create(ToggleButtonDefinition);
  const directDefinition: typeof ToggleButtonDefinition = direct.definition;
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
  SubpathButton.toggle;
  // @ts-expect-error Core creation requires boolean initial pressed values.
  Component.create(ToggleButtonDefinition, { initialPressed: "pressed" });
  // @ts-expect-error Variant creation requires boolean initial disabled values.
  SubpathToggleButton.create({ initialDisabled: "disabled" });

  unsubscribePressed();
  unsubscribeDisabled();
  convenient.dispose();
  direct.dispose();
  defaultVariant.dispose();
  defaultDirect.dispose();
  void [directDefinition, pressed, disabled, unchanged, repeated];
}

void consumeToggleButton;

function consumeSelect(authority: SelectionAuthority): void {
  const leafAuthority: SubpathSelectionAuthority = authority;
  const option: SubpathSelectOption = { value: "light" };
  const disabledOption: SelectOption = { value: "dark", disabled: true };
  const options: readonly SelectOption[] = [option, disabledOption, { value: "system" }];
  const config: SubpathSelectOptionsType = { options, authority: leafAuthority };
  const rootConfig: SelectOptionsType = config;
  const api: SubpathSelectApi = Select;
  const rootApi: SelectApi = SubpathSelect;

  const select: SubpathSelectInstance = api.create(config);
  const rootSelect: SelectInstance = select;
  const explicit: SelectInstance = Component.create(SelectDefinition, rootConfig);
  const inferred = Component.create(SelectDefinition, config);
  const selected: string = inferred.selectedValue;
  const captured: readonly SubpathSelectOption[] = inferred.options;
  const definition: typeof SelectDefinition = select.definition;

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
  void [rootApi, rootSelect, explicit, selected, captured, definition, leafStatus, status, rootChange];

  // @ts-expect-error Select requires its fixed options and external authority.
  SubpathSelect.create();
  // @ts-expect-error Core creation requires the same Select configuration.
  Component.create(SelectDefinition);
  // @ts-expect-error The selected authority is required.
  Select.create({ options });
  // @ts-expect-error The catalogue is required.
  Select.create({ authority });
  // @ts-expect-error The first Select does not offer a locally owned selection mode.
  SubpathSelect.create({ options, control: "internal", initialValue: "light" });
  // @ts-expect-error An external authority excludes an additional initial selection field.
  Component.create(SelectDefinition, { options, authority, initialValue: "light" });
  // @ts-expect-error Option values are strings.
  SubpathSelect.create({ options: [{ value: 1 }], authority });
  // @ts-expect-error Explicit option availability must be boolean.
  SubpathSelect.create({ options: [{ value: "light", disabled: "yes" }], authority });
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
  // @ts-expect-error Definition references cannot be replaced.
  select.definition = SelectDefinition;
  // @ts-expect-error The family result vocabulary is immutable.
  subpathSelectResultStatuses.changed = "changed";
  // @ts-expect-error Selection authority outcomes must be synchronous booleans.
  Select.create({ options, authority: { ...authority, async requestSelection() { return true; } } });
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
  const api: TabsApi = SubpathTabs;
  const subpathApi: SubpathTabsApi = Tabs;

  const tabs: TabsInstance = api.create(options);
  const subpathTabs: SubpathTabsInstance = subpathApi.create(subpathOptions);
  const direct = Component.create(TabsDefinition, options);
  const definition: typeof TabsDefinition = direct.definition;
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
  void [definition, captured, activePanel, status, subpathStatus];

  // @ts-expect-error Both creation routes require a configuration.
  Tabs.create();
  // @ts-expect-error The prepared definition retains required configuration.
  Component.create(TabsDefinition);
  // @ts-expect-error The initial tab key is required.
  SubpathTabs.create({ tabs: [preview, history] });
  // @ts-expect-error Each tab declares its logical panel key.
  SubpathTabs.create({ tabs: [{ key: "preview" }], initialTabKey: "preview" });
  // @ts-expect-error An explicitly supplied disabled flag must be boolean.
  SubpathTabs.create({ tabs: [{ ...preview, disabled: undefined }], initialTabKey: "preview" });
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
  Tabs.create({ ...options, authority: {} });
  // @ts-expect-error Tabs does not expose its private cleanup-registration owner.
  tabs.addCleanup(() => {});

  release();
  tabs.dispose();
  direct.dispose();
  subpathTabs.dispose();
}

void consumeTabs;

function consumeInput(): void {
  const api: InputApi = SubpathInput;
  const subpathApi: SubpathInputApi = Input;
  const aggregateApi: FamiliesAggregate.InputApi = FamiliesAggregate.Input;
  const familyApi: InputFamily.InputApi = InputFamily.Input;
  const definition: typeof InputDefinition = DefinitionsAggregate.InputDefinition;
  const model: new <Value extends InputtableValueType>(
    scope: ComponentScope,
    options: InputOptionsType<Value>,
  ) => Inputtable<Value> = definition.model;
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
  const direct: InputInstance<number> = Component.create<InputOptionsType<number>, Inputtable<number>>(definition, options);
  const typedDefinition = volume.definition;
  const inferredDirect: InputInstance<number> = Component.create(typedDefinition, options);
  const unionSurface = Component.create(InputDefinition, options);
  const unionValue: string | number = unionSurface.value;

  const inferred = Input.create({
    initialValue: 0,
    accepts: (candidate: unknown): candidate is number => typeof candidate === "number" && candidate >= 0,
  });
  const inferredText = SubpathInput.create({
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
  // @ts-expect-error An instance's typed definition preserves its numeric domain in Core.
  inferredDirect.requestValue("75");
  // @ts-expect-error Bare Core creation from the polymorphic definition has a union reading.
  const concreteValue: number = unionSurface.value;
  // @ts-expect-error The editor cannot be widened to another request domain.
  const widened: Inputtable<string | number> = inferred;
  // @ts-expect-error The confirmed value cannot be assigned directly.
  volume.value = 25;
  // @ts-expect-error The public request operation is readonly.
  volume.requestValue = volume.requestValue;
  // @ts-expect-error The prepared definition is readonly on the construction API.
  api.definition = definition;
  // @ts-expect-error The prepared model constructor is readonly.
  definition.model = model;
  // @ts-expect-error The public creation operation is readonly.
  familyApi.create = familyApi.create;
  // @ts-expect-error An Input requires initial configuration.
  Input.create();
  // @ts-expect-error The editor no longer accepts kind-based construction.
  Input.create("number", { initialValue: 50 });
  // @ts-expect-error Creation requires an admission predicate.
  SubpathInput.create({ initialValue: 50 });
  // @ts-expect-error Creation requires an initial value.
  SubpathInput.create({ accepts: options.accepts });
  // @ts-expect-error The initial value and predicate must agree on the domain.
  SubpathInput.create({ initialValue: "50", accepts: options.accepts });
  // @ts-expect-error An asynchronous predicate cannot decide commitment.
  Input.create({ initialValue: 50, accepts: async () => true });
  // @ts-expect-error Boolean values are outside the editor's supported value domain.
  Input.create({ initialValue: true, accepts: (candidate: unknown) => typeof candidate === "boolean" });

  void [numericValue, textValue, editingSurface, unionValue, concreteValue, widened];
  release();
  volume.dispose();
  anotherVolume.dispose();
  aggregateVolume.dispose();
  familyVolume.dispose();
  direct.dispose();
  inferredDirect.dispose();
  unionSurface.dispose();
  inferred.dispose();
  inferredText.dispose();
}

void consumeInput;

function consumeTextInput(): void {
  const api: TextInputApi = SubpathTextInput;
  const subpathApi: SubpathTextInputApi = TextInput;
  const aggregateApi: FamiliesAggregate.TextInputApi = FamiliesAggregate.TextInput;
  const familyApi: InputFamily.TextInputApi = InputFamily.TextInput;
  const definition: typeof TextInputDefinition = DefinitionsAggregate.TextInputDefinition;
  const options: TextInputOptionsType = { initialValue: "Title" };
  const subpathOptions: SubpathTextInputOptionsType = { initialValue: undefined };
  const title: TextInputInstance = api.create(options);
  const body: SubpathTextInputInstance = subpathApi.create(subpathOptions);
  const aggregateField: FamiliesAggregate.TextInputInstance = aggregateApi.create();
  const familyInput: InputFamily.TextInputInstance = familyApi.create();
  const direct = Component.create(definition);
  const directDefinition: typeof TextInputDefinition = direct.definition;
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
  Component.create(TextInputDefinition, { initialValue: false });
  // @ts-expect-error TextInput only rejects requests for lifetime or reentrancy.
  const denied: TextInputResultType = { status: "rejected", reason: "denied" };
  void [directDefinition, value, editingSurface, denied];

  release();
  title.dispose();
  body.dispose();
  aggregateField.dispose();
  familyInput.dispose();
  direct.dispose();
}

void consumeTextInput;

function consumeNumberInput(): void {
  const api: NumberInputApi = SubpathNumberInput;
  const subpathApi: SubpathNumberInputApi = NumberInput;
  const aggregateApi: FamiliesAggregate.NumberInputApi = FamiliesAggregate.NumberInput;
  const familyApi: InputFamily.NumberInputApi = InputFamily.NumberInput;
  const definition: typeof NumberInputDefinition = DefinitionsAggregate.NumberInputDefinition;
  const options: NumberInputOptionsType = { initialValue: -7 };
  const subpathOptions: SubpathNumberInputOptionsType = { initialValue: 0 };
  const field: NumberInputInstance = api.create(options);
  const subpathField: SubpathNumberInputInstance = subpathApi.create(subpathOptions);
  const aggregateField: FamiliesAggregate.NumberInputInstance = aggregateApi.create(options);
  const familyInput: InputFamily.NumberInputInstance = familyApi.create(options);
  const direct = Component.create(definition, options);
  const directDefinition: typeof NumberInputDefinition = direct.definition;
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
  // @ts-expect-error Core creation requires explicit options for this definition.
  Component.create(NumberInputDefinition);
  // @ts-expect-error A NumberInput options object requires an initial value.
  api.create({});
  // @ts-expect-error The initial value cannot be undefined.
  Component.create(NumberInputDefinition, { initialValue: undefined });
  // @ts-expect-error NumberInput only rejects requests for lifetime or reentrancy.
  const denied: NumberInputResultType = { status: "rejected", reason: "denied" };
  void [directDefinition, value, editingSurface, denied];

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
  const api: RadioGroupApi = SubpathRadioGroup;
  const subpathApi: SubpathRadioGroupApi = RadioGroup;
  const aggregateApi: FamiliesAggregate.RadioGroupApi = FamiliesAggregate.RadioGroup;
  const definition: typeof RadioGroupDefinition = DefinitionsAggregate.RadioGroupDefinition;
  const options: RadioGroupOptionsType = { choices: [title, recent] };
  const subpathOptions: SubpathRadioGroupOptionsType = { ...options, initialSelectedKey: recent.key };
  const group: RadioGroupInstance = api.create(options);
  const subpathGroup: SubpathRadioGroupInstance = subpathApi.create(subpathOptions);
  const aggregateGroup: FamiliesAggregate.RadioGroupInstance = aggregateApi.create(options);
  const direct: RadioGroupInstance = Component.create(definition, options);
  const directDefinition: typeof RadioGroupDefinition = direct.definition;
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
  // @ts-expect-error Core creation requires options for this definition.
  Component.create(RadioGroupDefinition);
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
  void [directDefinition, selectedKey, captured, status, subpathStatus];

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

const aggregateFactories: [
  typeof Accordion, typeof MultipleAccordion, typeof Button, typeof ToggleButton,
  typeof Checkbox, typeof Modal, typeof RadioGroup, typeof Select, typeof Sidebar, typeof Tabs,
] = [
  FamilyAccordion, FamilyMultipleAccordion, FamilyButton, FamilyToggleButton,
  FamilyCheckbox, FamilyModal, FamilyRadioGroup, FamilySelect, FamilySidebar, FamilyTabs,
];
void aggregateFactories;
