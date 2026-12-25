import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { SelectOption } from "../../shared/contracts/select-option.contract.js";
import type { MultipleSelectChangeType } from "../types/multiple-select-change.type.js";
import type { MultipleSelectResultType } from "../types/multiple-select-result.type.js";

/** @description Owns an ordered selection of zero or more options over an independent lifetime. */
export interface MultipleSelectInstance extends ComponentInstance {
  /** @description Frozen option records captured in catalogue order at creation. */
  readonly options: readonly SelectOption[];
  /** @description The frozen effective selection in catalogue order, retained after finalisation. */
  readonly selectedValues: readonly string[];

  /**
   * @description Replaces the entire selection synchronously and publishes one committed change.
   * @remarks Equality follows membership. A request may retain or remove selected disabled
   * options. Adding a disabled option denies the entire request. Invalid values throw.
   * @param nextValues - Distinct option values, with an empty list clearing selection.
   * @returns The normal selection request outcome.
   */
  requestSelection(nextValues: readonly string[]): MultipleSelectResultType;

  /**
   * @description Observes effective selection changes without an initial replay.
   * @remarks Registration after finalisation throws. Observers receive frozen snapshots.
   * @param listener - Observer of later committed selection changes.
   * @returns An idempotent release for this registration.
   */
  subscribeSelectionChange(listener: (change: MultipleSelectChangeType) => void): CapabilityUnsubscribeType;
}
