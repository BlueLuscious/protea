import type { ComponentScope } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { IBooleanStatePolicy } from "../../../shared/contracts/internal/boolean-state-policy.contract.js";
import { BooleanState } from "../../../shared/runtime/boolean-state.js";
import type { Checkable as CheckableContract } from "../contracts/checkable.contract.js";
import type { CheckedStateAuthority } from "../contracts/checked-state-authority.contract.js";
import type { CheckableOptionsType } from "../types/checkable-options.type.js";
import type { CheckableChangeType } from "../types/checkable-change.type.js";
import type { CheckableResultType } from "../types/checkable-result.type.js";

/** @description Maps checking vocabulary to the shared boolean state owner. */
const checkingPolicy: IBooleanStatePolicy<CheckableOptionsType, CheckedStateAuthority> = Object.freeze<IBooleanStatePolicy<CheckableOptionsType, CheckedStateAuthority>>({
  name: "Checking",
  action: "checking",
  stateLabel: "checked state",
  authorityLabel: "checked",
  changeLabel: "A checked",
  readInitial: (options) => "initialChecked" in options ? options.initialChecked : false,
  hasInitial: (options) => "initialChecked" in options,
  readAuthority: (authority) => authority.isChecked,
  requestOperation: (authority) => authority.requestChecked,
  subscribeOperation: (authority) => authority.subscribeCheckedChange,
  invalidTargetMessage: "The requested checked value must be a boolean.",
});

/** @description Adapts the checking contract to the shared boolean state runtime. */
export class Checkable implements CheckableContract {
  /** @description The owned boolean coordination runtime on the borrowed scope. */
  readonly #state: BooleanState<CheckableOptionsType, CheckedStateAuthority>;

  /**
   * @description Acquires one independent checking state runtime.
   * @param scope - The active borrowed scope.
   * @param options - The initial checked state or external authority configuration.
   */
  constructor(scope: ComponentScope, options: CheckableOptionsType) {
    this.#state = new BooleanState(scope, options, checkingPolicy);
  }

  /**
   * @description Reads the effective value or terminal projection.
   * @returns Whether the capability is checked.
   */
  get isChecked(): boolean {
    return this.#state.value;
  }

  /**
   * @description Requests the logical state through the configured authority.
   * @param target - The requested checked state.
   * @returns A changed, unchanged or rejected outcome.
   */
  requestChecked(target: boolean): CheckableResultType {
    return this.#state.request(target);
  }

  /**
   * @description Registers one independently releasable observation.
   * @param listener - The borrowed synchronous observer of checked-state changes.
   * @returns An idempotent release for this registration.
   */
  subscribeCheckedChange(listener: (change: CheckableChangeType) => void): CapabilityUnsubscribeType {
    return this.#state.subscribe(listener);
  }
}
