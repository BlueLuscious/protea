import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { SelectChangeType } from "../types/select-change.type.js";
import type { SelectResultType } from "../types/select-result.type.js";
import type { SelectOption } from "../../shared/contracts/select-option.contract.js";

/**
 * @description A Select instance with an independent lifetime and a borrowed selection authority.
 * @remarks The application retains selection authority. Select owns the observation connection.
 * @see [Select](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/select/index.md)
 */
export interface SelectInstance extends ComponentInstance {
  /** @description Frozen ordered option records captured at creation. */
  readonly options: readonly SelectOption[];
  /** @description The effective value, retaining the last valid reading after finalisation. */
  readonly selectedValue: string;

  /**
   * @description Requests a listed value through the application authority.
   * @remarks Lifetime and occupation checks precede target validation. A repeat of the effective
   * value returns unchanged without delegating. A differing disabled target is denied. Invalid
   * targets and collaborator failures throw.
   * @param nextValue - The requested option value.
   * @returns The synchronous request outcome.
   */
  requestSelection(nextValue: string): SelectResultType;

  /**
   * @description Observes effective selection changes without an initial replay.
   * @remarks Registration after finalisation throws.
   * @param listener - Borrowed observer of frozen snapshots after commitment.
   * @returns An idempotent release for this registration.
   */
  subscribeSelectionChange(listener: (change: SelectChangeType) => void): CapabilityUnsubscribeType;
}
