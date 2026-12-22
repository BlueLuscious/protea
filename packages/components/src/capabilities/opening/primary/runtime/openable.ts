import type { ComponentScope } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { IBooleanStatePolicy } from "../../../shared/contracts/internal/boolean-state-policy.contract.js";
import { BooleanState } from "../../../shared/runtime/boolean-state.js";
import type { Openable as OpenableContract } from "../contracts/openable.contract.js";
import type { OpenStateAuthority } from "../contracts/open-state-authority.contract.js";
import type { OpenableOptionsType } from "../types/openable-options.type.js";
import type { OpenableChangeType } from "../types/openable-change.type.js";
import type { OpenableResultType } from "../types/openable-result.type.js";

/** @description Maps opening vocabulary to the shared boolean state owner. */
const openingPolicy: IBooleanStatePolicy<OpenableOptionsType, OpenStateAuthority> = Object.freeze<IBooleanStatePolicy<OpenableOptionsType, OpenStateAuthority>>({
  name: "Opening",
  action: "opening",
  stateLabel: "openness",
  authorityLabel: "opening",
  changeLabel: "An opening",
  readInitial: (options) => "initialOpen" in options ? options.initialOpen : false,
  hasInitial: (options) => "initialOpen" in options,
  readAuthority: (authority) => authority.isOpen,
  requestOperation: (authority) => authority.requestOpen,
  subscribeOperation: (authority) => authority.subscribeOpenChange,
  invalidTargetMessage: "The requested open value must be a boolean.",
});

/** @description Adapts the opening contract to the shared boolean state runtime. */
export class Openable implements OpenableContract {
  /** @description The owned boolean coordination runtime on the borrowed scope. */
  readonly #state: BooleanState<OpenableOptionsType, OpenStateAuthority>;

  /**
   * @description Acquires one independent opening state runtime.
   * @param scope - The active borrowed scope.
   * @param options - The initial open state or external authority configuration.
   */
  constructor(scope: ComponentScope, options: OpenableOptionsType) {
    this.#state = new BooleanState(scope, options, openingPolicy);
  }

  /**
   * @description Reads the effective value or terminal projection.
   * @returns Whether the capability is open.
   */
  get isOpen(): boolean {
    return this.#state.value;
  }

  /**
   * @description Requests the logically open state through the configured authority.
   * @returns A changed, unchanged or rejected outcome.
   */
  open(): OpenableResultType {
    return this.#state.request(true);
  }

  /**
   * @description Requests the logically closed state through the configured authority.
   * @returns A changed, unchanged or rejected outcome.
   */
  close(): OpenableResultType {
    return this.#state.request(false);
  }

  /**
   * @description Registers one independently releasable observation.
   * @param listener - The borrowed synchronous observer of opening changes.
   * @returns An idempotent release for this registration.
   */
  subscribeOpenChange(listener: (change: OpenableChangeType) => void): CapabilityUnsubscribeType {
    return this.#state.subscribe(listener);
  }
}
