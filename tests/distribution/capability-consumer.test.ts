import { Component, ComponentBase, Scope, type ComponentLifetime, type ComponentContext } from "@luscious-garden/protea-core";
import {
  Activation,
  Checking,
  DiscoverableProgress,
  ExclusiveOpening,
  Inputting,
  Meter,
  MultipleOpening,
  Opening,
  Progress,
  activatableResultStatuses,
  capabilityRejectionReasons,
  checkableResultStatuses,
  discoverableProgressRejectionReasons,
  exclusiveOpenableGroupResultStatuses,
  inputtableResultStatuses,
  openableResultStatuses,
  progressReadingModes,
  progressibleResultStatuses,
} from "@luscious-garden/protea-components";
import * as capabilityEntries from "@luscious-garden/protea-components/capabilities";
import * as activationEntry from "@luscious-garden/protea-components/capabilities/activation";
import * as checkingEntry from "@luscious-garden/protea-components/capabilities/checking";
import * as exclusiveOpeningEntry from "@luscious-garden/protea-components/capabilities/opening/exclusive";
import * as multipleOpeningEntry from "@luscious-garden/protea-components/capabilities/opening/multiple";
import * as inputtingEntry from "@luscious-garden/protea-components/capabilities/inputting";
import * as meterEntry from "@luscious-garden/protea-components/capabilities/meter";
import * as openingEntry from "@luscious-garden/protea-components/capabilities/opening";
import * as progressEntry from "@luscious-garden/protea-components/capabilities/progress";
import * as discoverableProgressEntry from "@luscious-garden/protea-components/capabilities/progress/discoverable";
import type {
  Activatable,
  ActivationApi,
  ActivatableOptionsType,
  ActivatableResultStatusType,
  ActivatableResultType,
  CapabilityFactoryApi,
  CapabilityRejectionReasonType,
  CapabilityUnsubscribeType,
  Checkable,
  CheckableChangeType,
  CheckableOptionsType,
  CheckableResultStatusType,
  CheckableResultType,
  CheckedStateAuthority,
  CheckingApi,
  DiscoverableProgressApi,
  DiscoverableProgressible,
  DiscoverableProgressResultType,
  ExclusiveOpenableGroup,
  ExclusiveOpenableGroupChangeType,
  ExclusiveOpenableGroupOptionsType,
  ExclusiveOpenableGroupResultStatusType,
  ExclusiveOpenableGroupResultType,
  ExclusiveOpeningApi,
  Inputtable,
  InputtableOptionsType,
  InputtableResultStatusType,
  InputtableResultType,
  InputtableValueChangeType,
  InputtableValueType,
  InputtingApi,
  ConfirmedValueResultType,
  MeterApi,
  MeterChangeType,
  MeterOptionsType,
  MeterReading,
  MeterResultType,
  MultipleOpenableGroup,
  MultipleOpenableGroupChangeType,
  MultipleOpenableGroupOptionsType,
  MultipleOpenableGroupResultType,
  MultipleOpeningApi,
  Openable,
  OpenableChangeType,
  OpeningApi,
  OpenableOptionsType,
  OpenableResultStatusType,
  OpenableResultType,
  OpenStateAuthority,
  ProgressApi,
  ProgressReadingChangeType,
  ProgressReadingType,
  Progressible,
  ProgressibleChangeType,
  ProgressibleOptionsType,
  ProgressibleResultStatusType,
  ProgressibleResultType,
} from "@luscious-garden/protea-components";

// @ts-expect-error The built Opening module is private to the package.
import { Opening as InternalOpening } from "@luscious-garden/protea-components/dist/capabilities/opening/index.js";
// @ts-expect-error The built Inputtable runtime is private to the package.
import { Inputtable as InternalInputtable } from "@luscious-garden/protea-components/dist/capabilities/inputting/primary/runtime/inputtable.js";
// @ts-expect-error The former exclusive opening capability route has been retired.
import { ExclusiveOpening as RetiredExclusiveOpening } from "@luscious-garden/protea-components/capabilities/exclusive-opening";
// @ts-expect-error Individual opening does not expose exclusive opening.
import { ExclusiveOpening as OpeningEntryExclusiveOpening } from "@luscious-garden/protea-components/capabilities/opening";
// @ts-expect-error Exclusive opening does not expose the individual opening factory.
import { Opening as ExclusiveOpeningEntryOpening } from "@luscious-garden/protea-components/capabilities/opening/exclusive";

void [InternalOpening, InternalInputtable, RetiredExclusiveOpening, OpeningEntryExclusiveOpening, ExclusiveOpeningEntryOpening];

declare const authority: OpenStateAuthority;
declare const owner: ComponentLifetime & Openable & Activatable;
declare const minimumComponent: ComponentLifetime;
declare const asynchronousGuard: () => Promise<boolean>;
declare const asynchronousAuthority: Omit<OpenStateAuthority, "requestOpen"> & {
  requestOpen(nextOpen: boolean): Promise<boolean>;
};
declare const missingReason: { readonly status: "rejected" };
declare const change: OpenableChangeType;
declare const mixedInternal: { readonly control: "internal"; readonly authority: OpenStateAuthority };
declare const mixedExternal: { readonly control: "external"; readonly authority: OpenStateAuthority; readonly initialOpen: boolean };
declare const undefinedExternalInitial: { readonly control: "external"; readonly authority: OpenStateAuthority; readonly initialOpen: undefined };

declare function consumeOpening(value: Openable): void;
declare function consumeActivation(value: Activatable): void;
declare function consumeComponent(value: ComponentLifetime): void;
declare function consumeAuthority(value: OpenStateAuthority): void;
declare function consumeOpeningResult(value: OpenableResultType): void;
declare function consumeActivationResult(value: ActivatableResultType): void;
declare function consumeOpeningStatus(value: OpenableResultStatusType): void;
declare function consumeActivationStatus(value: ActivatableResultStatusType): void;
declare function consumeReason(value: CapabilityRejectionReasonType): void;
declare function consumeChange(value: OpenableChangeType): void;
declare function consumeVoid(value: void): void;

const scope = Scope.create();
const openingApi: OpeningApi = Opening;
const activationApi: ActivationApi = Activation;
const internalOptions: OpenableOptionsType = { control: "internal", initialOpen: true };
const externalOptions: OpenableOptionsType = { control: "external", authority };
const activationOptions: ActivatableOptionsType = { canActivate: () => true };

const opening = openingApi.create(scope, internalOptions);
consumeOpening(openingApi.create(scope, { control: "internal" }));
consumeOpening(openingApi.create(scope, externalOptions));

const activation = activationApi.create(scope, activationOptions);
consumeActivation(activationApi.create(scope));
consumeActivation(activationApi.create(scope, {}));

const unsubscribeOpening: CapabilityUnsubscribeType = opening.subscribeOpenChange((value) => consumeChange(value));
const unsubscribeActivation: CapabilityUnsubscribeType = activation.subscribeActivation(() => {});
consumeVoid(unsubscribeOpening());
consumeVoid(unsubscribeActivation());

consumeOpeningResult(opening.open());
consumeOpeningResult(opening.close());
consumeActivationResult(activation.activate());

consumeOpeningStatus(openableResultStatuses.changed);
consumeOpeningStatus(openableResultStatuses.unchanged);
consumeOpeningStatus(openableResultStatuses.rejected);

consumeActivationStatus(activatableResultStatuses.activated);
consumeActivationStatus(activatableResultStatuses.rejected);

consumeReason(capabilityRejectionReasons.disposed);
consumeReason(capabilityRejectionReasons.busy);
consumeReason(capabilityRejectionReasons.denied);

consumeOpeningResult({ status: "changed" });
consumeOpeningResult({ status: "unchanged" });
consumeOpeningResult({ status: "rejected", reason: "denied" });
consumeActivationResult({ status: "activated" });
consumeActivationResult({ status: "rejected", reason: "busy" });

consumeChange({ previous: false, current: true });
consumeChange({ previous: true, current: false });

consumeComponent(owner);
consumeOpening(owner);
consumeActivation(owner);

function consumeChecking(authority: CheckedStateAuthority): void {
  const checkingApi: CheckingApi = Checking;
  const internal: CheckableOptionsType = { control: "internal" };
  const external: CheckableOptionsType = { control: "external", authority };

  const checking: Checkable = checkingApi.create(scope, internal);
  checkingApi.create(scope, { control: "internal", initialChecked: true });
  const borrowed: Checkable = checkingApi.create(scope, external);
  const current: boolean = borrowed.isChecked;

  const result: CheckableResultType = borrowed.requestChecked(!current);
  if (result.status === checkableResultStatuses.rejected) {
    consumeReason(result.reason);
  } else {
    const status: CheckableResultStatusType = result.status;
    void status;
    // @ts-expect-error A successful request has no rejection reason.
    result.reason;
  }

  const release: CapabilityUnsubscribeType = checking.subscribeCheckedChange((change) => {
    const snapshot: CheckableChangeType = change;
    // @ts-expect-error An effective change snapshot is readonly.
    snapshot.current = true;
  });
  consumeVoid(release());

  const mixedInternal = { ...internal, authority };
  const mixedExternal = { ...external, initialChecked: undefined };
  // @ts-expect-error Internal control excludes an authority through structurally typed inputs.
  checkingApi.create(scope, mixedInternal);
  // @ts-expect-error The excluded initial value cannot be present as undefined.
  checkingApi.create(scope, mixedExternal);
  // @ts-expect-error An explicitly supplied internal initial value must be boolean.
  checkingApi.create(scope, { control: "internal", initialChecked: undefined });
  // @ts-expect-error External control requires its authority.
  checkingApi.create(scope, { control: "external" });
  // @ts-expect-error The construction requires a cleanup owner.
  checkingApi.create(minimumComponent, internal);
  // @ts-expect-error An authority may not acknowledge requests asynchronously.
  checkingApi.create(scope, { control: "external", authority: { ...authority, async requestChecked() { return true; } } });
  // @ts-expect-error The checked reading is readonly.
  checking.isChecked = false;
  // @ts-expect-error Request targets are explicit booleans.
  checking.requestChecked();
  // @ts-expect-error A borrowed capability grants no authority to dispose its owner.
  checking.dispose();
  // @ts-expect-error Unchanged pairs are not effective changes.
  const noChange: CheckableChangeType = { previous: true, current: true };
  // @ts-expect-error Rejections carry a reason.
  const missingRejectionReason: CheckableResultType = { status: "rejected" };
  void [noChange, missingRejectionReason];
}

void consumeChecking;

const openingResult = opening.open();
if (openingResult.status === openableResultStatuses.rejected) {
  consumeReason(openingResult.reason);
} else {
  consumeOpeningStatus(openingResult.status);
  // @ts-expect-error A successful result has no rejection reason.
  openingResult.reason;
}

const activationResult = activation.activate();
if (activationResult.status === activatableResultStatuses.rejected) {
  consumeReason(activationResult.reason);
} else {
  consumeActivationStatus(activationResult.status);
  // @ts-expect-error A committed activation has no rejection reason.
  activationResult.reason;
}

// @ts-expect-error Internal control excludes a borrowed authority through variables too.
openingApi.create(scope, mixedInternal);
// @ts-expect-error External control excludes a separate initial value through variables too.
openingApi.create(scope, mixedExternal);
// @ts-expect-error An excluded initial value cannot be present as undefined.
openingApi.create(scope, undefinedExternalInitial);
// @ts-expect-error External control requires its authority.
openingApi.create(scope, { control: "external" });
// @ts-expect-error Opening construction requires the selected control options.
openingApi.create(scope);
// @ts-expect-error A component consumer does not have cleanup-registration authority.
openingApi.create(minimumComponent, internalOptions);
// @ts-expect-error The opening view is readonly.
opening.isOpen = false;
// @ts-expect-error The borrowed authority view is readonly.
authority.isOpen = false;
// @ts-expect-error Change snapshots are readonly.
change.current = true;
// @ts-expect-error An unchanged pair is not an effective opening change.
consumeChange({ previous: false, current: false });
// @ts-expect-error An unchanged pair is not an effective closing change.
consumeChange({ previous: true, current: true });
// @ts-expect-error Expected rejection reasons form a closed vocabulary.
consumeReason("pending");
// @ts-expect-error Rejected opening results require their reason.
consumeOpeningResult(missingReason);
// @ts-expect-error Rejected activation results require their reason.
consumeActivationResult(missingReason);
// @ts-expect-error Activation does not expose an unchanged outcome.
consumeActivationResult({ status: "unchanged" });
// @ts-expect-error A guard must synchronously return a boolean.
activationApi.create(scope, { canActivate: asynchronousGuard });
// @ts-expect-error An authority must synchronously commit its request.
consumeAuthority(asynchronousAuthority);
// @ts-expect-error Opening grants no activation operation.
opening.activate();
// @ts-expect-error Opening selects explicit requests, without toggle.
opening.toggle();
// @ts-expect-error A capability grants no parent disposal authority.
opening.dispose();
// @ts-expect-error Activation grants no opening operation.
activation.open();
// @ts-expect-error Activation has no persistent opening state.
activation.isOpen;
// @ts-expect-error A capability alone is not a component lifetime.
consumeComponent(activation);
// @ts-expect-error Activation success is not an opening outcome.
consumeOpeningStatus(activatableResultStatuses.activated);
// @ts-expect-error Opening change is not an activation outcome.
consumeActivationStatus(openableResultStatuses.changed);
// @ts-expect-error Named opening choices cannot be replaced.
openableResultStatuses.changed = "changed";
// @ts-expect-error Named activation choices cannot be replaced.
activatableResultStatuses.activated = "activated";
// @ts-expect-error Named rejection reasons cannot be replaced.
capabilityRejectionReasons.busy = "busy";
// @ts-expect-error A creation operation cannot be replaced.
openingApi.create = openingApi.create;
// @ts-expect-error A creation operation cannot be replaced.
activationApi.create = activationApi.create;

function consumeCapabilityFactoryContracts(): void {
  const rootActivation: CapabilityFactoryApi<Activatable, [options?: ActivatableOptionsType]> = Activation;
  const aggregateActivation: capabilityEntries.CapabilityFactoryApi<Activatable, [options?: ActivatableOptionsType]> = rootActivation;
  const checking: CapabilityFactoryApi<Checkable, [options: CheckableOptionsType]> = capabilityEntries.Checking;

  consumeActivation(aggregateActivation.create(scope));
  consumeActivation(aggregateActivation.create(scope, undefined));
  const checked: Checkable = checking.create(scope, { control: "internal" });

  // @ts-expect-error A scope is required even when the options are optional.
  aggregateActivation.create();
  // @ts-expect-error The shared contract preserves required creation options.
  checking.create(scope);
  // @ts-expect-error The shared creation operation is readonly.
  checking.create = checking.create;
  // @ts-expect-error The common factory contract is a type-only export.
  capabilityEntries.CapabilityFactoryApi;
  // @ts-expect-error The shared contract permits at most one configuration argument.
  const extraOptions: CapabilityFactoryApi<Activatable, [options: ActivatableOptionsType, retry: boolean]> = Activation;
  void [
    checked,
    extraOptions,
    Opening satisfies CapabilityFactoryApi<Openable, [options: OpenableOptionsType]>,
    ExclusiveOpening satisfies CapabilityFactoryApi<ExclusiveOpenableGroup, [options: ExclusiveOpenableGroupOptionsType]>,
    MultipleOpening satisfies CapabilityFactoryApi<MultipleOpenableGroup, [options: MultipleOpenableGroupOptionsType]>,
    Progress satisfies CapabilityFactoryApi<Progressible, [options: ProgressibleOptionsType]>,
    DiscoverableProgress satisfies CapabilityFactoryApi<DiscoverableProgressible, []>,
    Meter satisfies CapabilityFactoryApi<MeterReading, [options: MeterOptionsType]>,
  ];
}

void consumeCapabilityFactoryContracts;

function consumeCapabilityEntries(openAuthority: OpenStateAuthority, checkedAuthority: CheckedStateAuthority): void {
  const leafActivationApi: activationEntry.ActivationApi = capabilityEntries.Activation;
  const leafActivationOptions: activationEntry.ActivatableOptionsType = activationOptions;
  const leafActivation: activationEntry.Activatable = leafActivationApi.create(scope, leafActivationOptions);
  const leafActivationResult: activationEntry.ActivatableResultType = leafActivation.activate();
  const leafActivationStatus: activationEntry.ActivatableResultStatusType = activationEntry.activatableResultStatuses.activated;
  const aggregateActivation: [
    capabilityEntries.ActivationApi, capabilityEntries.ActivatableOptionsType, capabilityEntries.Activatable,
    capabilityEntries.ActivatableResultType, capabilityEntries.ActivatableResultStatusType,
  ] = [leafActivationApi, leafActivationOptions, leafActivation, leafActivationResult, leafActivationStatus];
  const rootActivation: [ActivationApi, ActivatableOptionsType, Activatable, ActivatableResultType, ActivatableResultStatusType] = aggregateActivation;

  const leafOpeningApi: openingEntry.OpeningApi = capabilityEntries.Opening;
  const leafOpenAuthority: openingEntry.OpenStateAuthority = openAuthority;
  const leafOpeningOptions: openingEntry.OpenableOptionsType = { control: "external", authority: leafOpenAuthority };
  const leafOpening: openingEntry.Openable = leafOpeningApi.create(scope, leafOpeningOptions);
  const leafOpeningResult: openingEntry.OpenableResultType = leafOpening.open();
  const leafOpeningStatus: openingEntry.OpenableResultStatusType = openingEntry.openableResultStatuses.changed;
  const leafOpeningChange: openingEntry.OpenableChangeType = { previous: false, current: true };
  const aggregateOpening: [
    capabilityEntries.OpeningApi, capabilityEntries.OpenStateAuthority, capabilityEntries.OpenableOptionsType,
    capabilityEntries.Openable, capabilityEntries.OpenableResultType, capabilityEntries.OpenableResultStatusType,
    capabilityEntries.OpenableChangeType,
  ] = [leafOpeningApi, leafOpenAuthority, leafOpeningOptions, leafOpening, leafOpeningResult, leafOpeningStatus, leafOpeningChange];
  const rootOpening: [
    OpeningApi, OpenStateAuthority, OpenableOptionsType, Openable, OpenableResultType, OpenableResultStatusType, OpenableChangeType,
  ] = aggregateOpening;

  const leafCheckingApi: checkingEntry.CheckingApi = capabilityEntries.Checking;
  const leafCheckedAuthority: checkingEntry.CheckedStateAuthority = checkedAuthority;
  const leafCheckingOptions: checkingEntry.CheckableOptionsType = { control: "external", authority: leafCheckedAuthority };
  const leafChecking: checkingEntry.Checkable = leafCheckingApi.create(scope, leafCheckingOptions);
  const leafCheckingResult: checkingEntry.CheckableResultType = leafChecking.requestChecked(true);
  const leafCheckingStatus: checkingEntry.CheckableResultStatusType = checkingEntry.checkableResultStatuses.changed;
  const leafCheckingChange: checkingEntry.CheckableChangeType = { previous: false, current: true };
  const aggregateChecking: [
    capabilityEntries.CheckingApi, capabilityEntries.CheckedStateAuthority, capabilityEntries.CheckableOptionsType,
    capabilityEntries.Checkable, capabilityEntries.CheckableResultType, capabilityEntries.CheckableResultStatusType,
    capabilityEntries.CheckableChangeType,
  ] = [leafCheckingApi, leafCheckedAuthority, leafCheckingOptions, leafChecking, leafCheckingResult, leafCheckingStatus, leafCheckingChange];
  const rootChecking: [
    CheckingApi, CheckedStateAuthority, CheckableOptionsType, Checkable, CheckableResultType, CheckableResultStatusType, CheckableChangeType,
  ] = aggregateChecking;

  const aggregateRelease: capabilityEntries.CapabilityUnsubscribeType = leafOpening.subscribeOpenChange(() => {});
  const rootRelease: CapabilityUnsubscribeType = aggregateRelease;
  const reason: capabilityEntries.CapabilityRejectionReasonType = capabilityEntries.capabilityRejectionReasons.denied;
  consumeReason(reason);
  rootRelease();
  void [rootActivation, rootOpening, rootChecking];

  // @ts-expect-error Capability aggregates do not expose family construction.
  capabilityEntries.Button;
  // @ts-expect-error The generic Input construction API belongs to the family entries.
  capabilityEntries.Input;
  // @ts-expect-error An opening leaf does not expose another capability's construction API.
  openingEntry.Activation;
  // @ts-expect-error Shared rejection vocabulary belongs to the aggregate rather than each leaf.
  checkingEntry.capabilityRejectionReasons;
  // @ts-expect-error Leaf result vocabularies retain their readonly choices.
  activationEntry.activatableResultStatuses.activated = "activated";
  // @ts-expect-error The leaf API preserves required opening options.
  leafOpeningApi.create(scope);
  // @ts-expect-error The leaf API excludes a competing initial checked value.
  leafCheckingApi.create(scope, { control: "external", authority: checkedAuthority, initialChecked: true });
}

void consumeCapabilityEntries;

function consumeProgress(): void {
  const rootApi: ProgressApi = Progress;
  const aggregateApi: capabilityEntries.ProgressApi = capabilityEntries.Progress;
  const leafApi: progressEntry.ProgressApi = progressEntry.Progress;

  const options: ProgressibleOptionsType = { total: 2, initialValue: 0.5 };
  const aggregateOptions: capabilityEntries.ProgressibleOptionsType = options;
  const leafOptions: progressEntry.ProgressibleOptionsType = aggregateOptions;

  const progress: Progressible = rootApi.create(scope, options);
  const aggregateProgress: capabilityEntries.Progressible = aggregateApi.create(scope, aggregateOptions);
  const leafProgress: progressEntry.Progressible = leafApi.create(scope, leafOptions);

  const result: ProgressibleResultType = progress.report(1);
  const aggregateResult: capabilityEntries.ProgressibleResultType = aggregateProgress.report(1);
  const leafResult: progressEntry.ProgressibleResultType = leafProgress.report(1);

  const status: ProgressibleResultStatusType = progressibleResultStatuses.changed;
  const aggregateStatus: capabilityEntries.ProgressibleResultStatusType = capabilityEntries.progressibleResultStatuses.unchanged;
  const leafStatus: progressEntry.ProgressibleResultStatusType = progressEntry.progressibleResultStatuses.rejected;

  const release: CapabilityUnsubscribeType = progress.subscribeProgressChange((change) => {
    const rootChange: ProgressibleChangeType = change;
    const aggregateChange: capabilityEntries.ProgressibleChangeType = rootChange;
    const leafChange: progressEntry.ProgressibleChangeType = aggregateChange;
    const readings: [number, number] = [leafChange.previous, leafChange.current];
    // @ts-expect-error Observers cannot change captured readings.
    change.current = 2;
    void readings;
  });
  release();

  if (result.status === "rejected") {
    const reason: "busy" | "disposed" = result.reason;
    void reason;
  } else {
    // @ts-expect-error A successful result has no refusal reason.
    result.reason;
  }
  void [progress.total, progress.value, aggregateResult, leafResult, status, aggregateStatus, leafStatus];

  // @ts-expect-error Progress requires a captured total.
  Progress.create(scope, {});
  // @ts-expect-error Explicit undefined is not an initial value.
  Progress.create(scope, { total: 2, initialValue: undefined });
  // @ts-expect-error Construction borrows a scope, which owns cleanup registration.
  Progress.create(minimumComponent, options);
  // @ts-expect-error Reports accept numeric samples.
  progress.report("1");
  // @ts-expect-error The captured total cannot be assigned.
  progress.total = 3;
  // @ts-expect-error Reports are the only way to propose a new measured value.
  progress.value = 1;
  // @ts-expect-error The capability cannot finalise its borrowed scope.
  progress.dispose();
  // @ts-expect-error Progressible is a public contract with no exported runtime value.
  progressEntry.Progressible;
}

void consumeProgress;

function consumeDiscoverableProgress(): void {
  const api: DiscoverableProgressApi = discoverableProgressEntry.DiscoverableProgress;
  api satisfies capabilityEntries.DiscoverableProgressApi;
  capabilityEntries.DiscoverableProgress satisfies DiscoverableProgressApi;

  const progress = api.create(scope);
  const release: CapabilityUnsubscribeType = progress.subscribeProgressChange((change) => {
    const update: ProgressReadingChangeType = change;
    const reading: ProgressReadingType = update.current;

    if (reading.mode === progressReadingModes.determinate) {
      reading.value satisfies number;
      reading.total satisfies number;
      // @ts-expect-error Committed readings are readonly.
      reading.total = 8;
    } else {
      // @ts-expect-error Unknown totals carry no numeric value.
      reading.value;
    }
  });
  release();

  const result: DiscoverableProgressResultType = progress.discoverTotal(120, 30);

  if (result.status === "rejected" && result.reason === discoverableProgressRejectionReasons.totalAlreadyKnown) {
    result.reason satisfies "total-already-known";
  }

  // @ts-expect-error Discoverable progress always starts with an unknown total.
  api.create(scope, { total: 120 });
  // @ts-expect-error Construction requires cleanup registration from the borrowed scope.
  api.create(minimumComponent);
  // @ts-expect-error A declared total is numeric.
  progress.discoverTotal("120");
  // @ts-expect-error A report accepts a numeric sample.
  progress.report("30");
  // @ts-expect-error The fixed-total entry keeps its independent surface.
  progressEntry.DiscoverableProgress;
  // @ts-expect-error The discoverable entry keeps its independent surface.
  discoverableProgressEntry.Progress;
}

void consumeDiscoverableProgress;

function consumeMeter(): void {
  const api: MeterApi = meterEntry.Meter;
  capabilityEntries.Meter satisfies meterEntry.MeterApi;

  const options: MeterOptionsType = { min: -10, max: 10, initialValue: -3.5 };
  const meter: MeterReading = api.create(scope, options);
  const release: CapabilityUnsubscribeType = meter.subscribeValueChange((change: MeterChangeType) => {
    change.previous satisfies number;
    change.current satisfies number;
    // @ts-expect-error Observers receive readonly measurements.
    change.current = 0;
  });
  release();

  const result: MeterResultType = meter.report(0);
  if (result.status === "rejected") {
    result.reason satisfies "busy" | "disposed";
  }

  // @ts-expect-error Meter needs an explicit initial value.
  api.create(scope, { min: 0, max: 10 });
  // @ts-expect-error Meter requires a scope with cleanup registration.
  api.create(minimumComponent, options);
  // @ts-expect-error A bounded reading is numeric.
  meter.report("5");
  // @ts-expect-error Captured bounds are readonly.
  meter.max = 12;
  // @ts-expect-error Effective measurements change through reports.
  meter.value = 5;
  // @ts-expect-error The capability borrows its lifetime.
  meter.dispose();
  // @ts-expect-error The reading is a type-only export of the leaf.
  meterEntry.MeterReading;
}

void consumeMeter;

function consumeExclusiveOpening(): void {
  const rootApi: ExclusiveOpeningApi = ExclusiveOpening;
  const aggregateApi: capabilityEntries.ExclusiveOpeningApi = capabilityEntries.ExclusiveOpening;
  const leafApi: exclusiveOpeningEntry.ExclusiveOpeningApi = exclusiveOpeningEntry.ExclusiveOpening;

  const options: ExclusiveOpenableGroupOptionsType = { memberKeys: ["first", "second"] as const };
  const aggregateOptions: capabilityEntries.ExclusiveOpenableGroupOptionsType = options;
  const leafOptions: exclusiveOpeningEntry.ExclusiveOpenableGroupOptionsType = { ...aggregateOptions, initialOpenKey: "first" };

  const rootGroup: ExclusiveOpenableGroup = rootApi.create(scope, options);
  const aggregateGroup: capabilityEntries.ExclusiveOpenableGroup = aggregateApi.create(scope, aggregateOptions);
  const leafGroup: exclusiveOpeningEntry.ExclusiveOpenableGroup = leafApi.create(scope, leafOptions);

  const result: ExclusiveOpenableGroupResultType = rootGroup.requestOpen("second", true);
  const aggregateResult: capabilityEntries.ExclusiveOpenableGroupResultType = aggregateGroup.requestOpen("second", true);
  const leafResult: exclusiveOpeningEntry.ExclusiveOpenableGroupResultType = leafGroup.requestOpen("first", false);

  const status: ExclusiveOpenableGroupResultStatusType = exclusiveOpenableGroupResultStatuses.changed;
  const aggregateStatus: capabilityEntries.ExclusiveOpenableGroupResultStatusType =
    capabilityEntries.exclusiveOpenableGroupResultStatuses.unchanged;
  const leafStatus: exclusiveOpeningEntry.ExclusiveOpenableGroupResultStatusType =
    exclusiveOpeningEntry.exclusiveOpenableGroupResultStatuses.rejected;

  const release: CapabilityUnsubscribeType = rootGroup.subscribeOpenChange((change) => {
    const rootChange: ExclusiveOpenableGroupChangeType = change;
    const aggregateChange: capabilityEntries.ExclusiveOpenableGroupChangeType = rootChange;
    const leafChange: exclusiveOpeningEntry.ExclusiveOpenableGroupChangeType = aggregateChange;
    const keys: [string | null, string | null] = [leafChange.previous, leafChange.current];
    // @ts-expect-error A committed snapshot has readonly keys.
    change.current = null;
    void keys;
  });
  release();

  if (result.status === "rejected") {
    const reason: "busy" | "disposed" = result.reason;
    void reason;
  } else {
    // @ts-expect-error An accepted result has no rejection reason.
    result.reason;
  }
  const openKey: string | null = rootGroup.openKey;
  void [openKey, aggregateResult, leafResult, status, aggregateStatus, leafStatus];

  // @ts-expect-error Creation requires member keys.
  ExclusiveOpening.create(scope, {});
  // @ts-expect-error Only omission selects an initially closed group.
  ExclusiveOpening.create(scope, { memberKeys: ["first"], initialOpenKey: undefined });
  // @ts-expect-error A supplied initial key must be a string.
  ExclusiveOpening.create(scope, { memberKeys: ["first"], initialOpenKey: null });
  // @ts-expect-error A lifetime without cleanup registration cannot own the group.
  ExclusiveOpening.create(minimumComponent, options);
  // @ts-expect-error Requests require an explicit boolean target.
  rootGroup.requestOpen("first");
  // @ts-expect-error Captured keys cannot be changed by consumers.
  rootGroup.memberKeys.push("third");
  // @ts-expect-error The effective key is readonly.
  rootGroup.openKey = "first";
  // @ts-expect-error The group borrows its lifetime.
  rootGroup.dispose();
  // @ts-expect-error ExclusiveOpenableGroup is a public contract with no exported runtime value.
  exclusiveOpeningEntry.ExclusiveOpenableGroup;
}

void consumeExclusiveOpening;

function consumeMultipleOpening(): void {
  const rootApi: MultipleOpeningApi = MultipleOpening;
  const aggregateApi: capabilityEntries.MultipleOpeningApi = capabilityEntries.MultipleOpening;
  const leafApi: multipleOpeningEntry.MultipleOpeningApi = multipleOpeningEntry.MultipleOpening;

  const options: MultipleOpenableGroupOptionsType = { memberKeys: ["first", "second"] };
  const aggregateOptions: capabilityEntries.MultipleOpenableGroupOptionsType = options;
  const leafOptions: multipleOpeningEntry.MultipleOpenableGroupOptionsType = {
    ...options, initialOpenKeys: ["second"],
  };

  const rootGroup: MultipleOpenableGroup = rootApi.create(scope, options);
  const aggregateGroup: capabilityEntries.MultipleOpenableGroup = aggregateApi.create(scope, aggregateOptions);
  const leafGroup: multipleOpeningEntry.MultipleOpenableGroup = leafApi.create(scope, leafOptions);
  const result: MultipleOpenableGroupResultType = rootGroup.requestOpen("first", true);
  const aggregateResult: capabilityEntries.MultipleOpenableGroupResultType = aggregateGroup.requestOpen("second", true);
  const leafResult: multipleOpeningEntry.MultipleOpenableGroupResultType = leafGroup.requestOpen("second", false);
  const openKeys: readonly string[] = rootGroup.openKeys;
  const release: CapabilityUnsubscribeType = rootGroup.subscribeOpenChange((change) => {
    const aggregateChange: capabilityEntries.MultipleOpenableGroupChangeType = change;
    const leafChange: multipleOpeningEntry.MultipleOpenableGroupChangeType = aggregateChange;
    const rootChange: MultipleOpenableGroupChangeType = leafChange;
    const current: readonly string[] = rootChange.current;
    // @ts-expect-error Committed snapshots cannot be modified.
    rootChange.current = [];
    // @ts-expect-error The captured open-key list is readonly.
    rootChange.previous.push("third");
    void current;
  });
  release();

  if (result.status === "rejected") {
    const reason: "busy" | "disposed" = result.reason;
    void reason;
  } else {
    // @ts-expect-error An accepted result has no rejection reason.
    result.reason;
  }

  // @ts-expect-error Creation requires fixed member keys.
  rootApi.create(scope, {});
  // @ts-expect-error The optional initial open keys cannot be explicitly undefined.
  rootApi.create(scope, { memberKeys: ["first"], initialOpenKeys: undefined });
  // @ts-expect-error A lifetime without cleanup registration cannot own the group.
  rootApi.create(minimumComponent, options);
  // @ts-expect-error Requests require an explicit boolean target.
  rootGroup.requestOpen("first");
  // @ts-expect-error Captured keys cannot be changed by consumers.
  rootGroup.memberKeys.push("third");
  // @ts-expect-error The group exposes an array of open keys.
  rootGroup.openKey;
  // @ts-expect-error The group borrows its lifetime.
  rootGroup.dispose();
  // @ts-expect-error The multiple-opening contract is not a runtime export.
  multipleOpeningEntry.MultipleOpenableGroup;
  // @ts-expect-error Individual opening does not export the group factory.
  openingEntry.MultipleOpening;

  void [aggregateResult, leafResult, openKeys];
}

void consumeMultipleOpening;

function consumeInputting(): void {
  const rootApi: InputtingApi = Inputting;
  const aggregateApi: capabilityEntries.InputtingApi = capabilityEntries.Inputting;
  const leafApi: inputtingEntry.InputtingApi = inputtingEntry.Inputting;
  const options: InputtableOptionsType<number> = {
    initialValue: 50,
    accepts: (candidate: unknown): candidate is number =>
      typeof candidate === "number" && Number.isInteger(candidate) && candidate >= 0 && candidate <= 100,
  };
  const aggregateOptions: capabilityEntries.InputtableOptionsType<number> = options;
  const leafOptions: inputtingEntry.InputtableOptionsType<number> = aggregateOptions;
  const numericFactory: CapabilityFactoryApi<Inputtable<number>, [options: InputtableOptionsType<number>]> = leafApi;

  const editable: Inputtable<number> = rootApi.create(scope, options);
  const aggregateEditable: capabilityEntries.Inputtable<number> = aggregateApi.create(scope, aggregateOptions);
  const leafEditable: inputtingEntry.Inputtable<number> = numericFactory.create(scope, leafOptions);
  const value: InputtableValueType = editable.value;
  const aggregateValue: capabilityEntries.InputtableValueType = value;
  const leafValue: inputtingEntry.InputtableValueType = aggregateValue;

  const result: InputtableResultType = editable.requestValue(75);
  const aggregateResult: capabilityEntries.InputtableResultType = aggregateEditable.requestValue(75);
  const leafResult: inputtingEntry.InputtableResultType = leafEditable.requestValue(120);
  const status: InputtableResultStatusType = inputtableResultStatuses.changed;
  const aggregateStatus: capabilityEntries.InputtableResultStatusType = capabilityEntries.inputtableResultStatuses.unchanged;
  const leafStatus: inputtingEntry.InputtableResultStatusType = inputtingEntry.inputtableResultStatuses.rejected;

  const release: CapabilityUnsubscribeType = editable.subscribeValueChange((change) => {
    const rootChange: InputtableValueChangeType<number> = change;
    const aggregateChange: capabilityEntries.InputtableValueChangeType<number> = rootChange;
    const leafChange: inputtingEntry.InputtableValueChangeType<number> = aggregateChange;
    const readings: [number, number] = [leafChange.previous, leafChange.current];
    // @ts-expect-error The capability exposes a readonly committed change.
    change.current = 100;
    void readings;
  });
  release();

  if (result.status === "rejected") {
    const reason: "busy" | "disposed" | "denied" = result.reason;
    void reason;
  } else {
    // @ts-expect-error A successful result has no rejection reason.
    result.reason;
  }

  const inferred = Inputting.create(scope, {
    initialValue: 0,
    accepts: (candidate: unknown): candidate is number => typeof candidate === "number" && candidate >= 0,
  });
  inferred.requestValue(75);
  const inferredValue: number = inferred.value;
  const text = Inputting.create(scope, { initialValue: "", accepts: (candidate: unknown) => typeof candidate === "string" });
  text.requestValue("Second");

  class Volume extends ComponentBase {
    static readonly identity = Object.freeze({ name: "volume" });
    readonly #editable: Inputtable<number>;
    readonly unit = "%" as const;

    readonly requestValue: Inputtable<number>["requestValue"];

    readonly subscribeValueChange: Inputtable<number>["subscribeValueChange"];

    constructor(context: ComponentContext) {
      super(context);

      this.#editable = leafApi.create(context.scope, options);
      this.requestValue = this.#editable.requestValue.bind(this.#editable);
      this.subscribeValueChange = this.#editable.subscribeValueChange.bind(this.#editable);
    }

    get value(): number { return this.#editable.value; }
  }

  const volume = Component.create(Volume, undefined);
  const volumeValue: number = volume.value;
  const volumeUnit: "%" = volume.unit;
  const volumeRelease = volume.subscribeValueChange(({ current }) => {
    const committed: number = current;
    void committed;
  });
  volume.requestValue(75);
  volumeRelease();
  volume.dispose();

  // @ts-expect-error Numeric requests cannot accept strings.
  inferred.requestValue("75");
  // @ts-expect-error String requests cannot accept numbers.
  text.requestValue(75);
  // @ts-expect-error A numeric editor cannot be widened to an editor that accepts strings too.
  const widened: Inputtable<InputtableValueType> = editable;
  // @ts-expect-error The custom volume surface retains its numeric request domain.
  volume.requestValue("75");
  // @ts-expect-error The confirmed value cannot be assigned directly.
  editable.value = 100;
  // @ts-expect-error The capability exposes readonly operations.
  editable.requestValue = editable.requestValue;
  // @ts-expect-error The capability cannot finalise its borrowed scope.
  editable.dispose();
  // @ts-expect-error A type contract has no exported runtime value.
  inputtingEntry.Inputtable;
  // @ts-expect-error The named result vocabulary is immutable.
  inputtingEntry.inputtableResultStatuses.changed = "changed";
  // @ts-expect-error A creation operation cannot be replaced.
  leafApi.create = leafApi.create;
  // @ts-expect-error A capability requires a caller-owned scope with cleanup registration.
  leafApi.create(minimumComponent, options);
  // @ts-expect-error Creation requires an admission predicate.
  Inputting.create(scope, { initialValue: 50 });
  // @ts-expect-error Creation requires an initial value.
  Inputting.create(scope, { accepts: options.accepts });
  // @ts-expect-error The predicate must admit the configured type.
  Inputting.create(scope, { initialValue: "50", accepts: options.accepts });
  // @ts-expect-error An asynchronous predicate cannot decide synchronous commitment.
  Inputting.create(scope, { initialValue: 50, accepts: async () => true });
  // @ts-expect-error Boolean values are outside this capability's initial value domain.
  Inputting.create(scope, { initialValue: false, accepts: (candidate: unknown) => typeof candidate === "boolean" });
  // @ts-expect-error Objects are outside this capability's initial value domain.
  Inputting.create(scope, { initialValue: {}, accepts: (candidate: unknown) => typeof candidate === "object" });
  void [leafValue, inferredValue, volumeValue, volumeUnit, widened, aggregateResult, leafResult, status, aggregateStatus, leafStatus];
}

void consumeInputting;

const changedOutcome = { status: "changed" } as const;
const unchangedOutcome = { status: "unchanged" } as const;
void [
  changedOutcome satisfies Extract<OpenableResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<OpenableResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<CheckableResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<CheckableResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<ProgressibleResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<ProgressibleResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<ExclusiveOpenableGroupResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<ExclusiveOpenableGroupResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<MultipleOpenableGroupResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<MultipleOpenableGroupResultType, { status: "unchanged" }>,
  changedOutcome satisfies Extract<ConfirmedValueResultType, { status: "changed" }>,
  changedOutcome satisfies Extract<inputtingEntry.ConfirmedValueResultType, { status: "changed" }>,
  changedOutcome satisfies Extract<capabilityEntries.ConfirmedValueResultType, { status: "changed" }>,
  changedOutcome satisfies Extract<InputtableResultType, { status: "changed" }>,
  unchangedOutcome satisfies Extract<InputtableResultType, { status: "unchanged" }>,
];
