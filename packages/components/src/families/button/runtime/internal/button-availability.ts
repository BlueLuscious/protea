import { componentLifecycleStates, type ComponentScope } from "@luscious-garden/protea-core";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { IButtonAvailability } from "../../contracts/internal/button-availability.contract.js";
import type { ButtonDisabledChangeType } from "../../types/button-disabled-change.type.js";

/** @description Owns the disabled policy and availability observations for one Button instance. */
export class ButtonAvailability implements IButtonAvailability {
  /** @description The Core-owned scope for eligibility and registration cleanup. */
  readonly #scope: ComponentScope;
  /** @description Independent observers of effective availability changes. */
  readonly #listeners: ObservationListeners<[ButtonDisabledChangeType]>;
  /** @description The last committed application-set disabled policy. */
  #isDisabled: boolean;
  /** @description Whether availability delivery currently excludes nested writes. */
  #notifying = false;

  /**
   * @description Sets initial availability and registers observation cleanup on the supplied scope.
   * @param scope - The active scope supplied by Core for this instance.
   * @param initialDisabled - The captured initial value. Undefined starts enabled.
   * @throws {TypeError} If the supplied value is neither boolean nor undefined.
   */
  constructor(scope: ComponentScope, initialDisabled: boolean | undefined) {
    if (initialDisabled !== undefined && typeof initialDisabled !== "boolean") {
      throw new TypeError("Initial Button availability must be a boolean.");
    }

    this.#scope = scope;
    this.#isDisabled = initialDisabled ?? false;
    this.#listeners = new ObservationListeners(() => this.#isActive());
    scope.addCleanup(() => this.#listeners.clear());
  }

  /**
   * @description Reads this instance's last committed disabled policy.
   * @returns The current policy, retained after finalisation.
   */
  get isDisabled(): boolean {
    return this.#isDisabled;
  }

  /**
   * @description Commits a differing disabled policy and delivers one frozen transition.
   * @remarks Terminal, invalid and reentrant writes throw before mutation. Commitment survives
   * callback failure. Occupation clears after delivery even when an observer throws.
   * @param disabled - The application's next disabled policy.
   * @returns No value.
   */
  setDisabled(disabled: boolean): void {
    if (!this.#isActive()) {
      throw new Error("Cannot change availability after Button finalisation.");
    }

    if (typeof disabled !== "boolean") {
      throw new TypeError("Button availability must be a boolean.");
    }

    if (this.#notifying) {
      throw new Error("Cannot change availability during its notification delivery.");
    }

    if (disabled === this.#isDisabled) {
      return;
    }

    const change: ButtonDisabledChangeType = disabled
      ? Object.freeze({ previous: false, current: true })
      : Object.freeze({ previous: true, current: false });
    this.#isDisabled = disabled;
    this.#notifying = true;

    try {
      this.#listeners.deliver(change);
    } finally {
      this.#notifying = false;
    }
  }

  /**
   * @description Registers independent observation of future effective disabled changes.
   * @param listener - Borrowed synchronous observer, without an initial replay.
   * @returns An idempotent operation releasing only this registration.
   */
  subscribeDisabledChange(listener: (change: ButtonDisabledChangeType) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Checks the owning lifetime before availability work or observation delivery.
   * @returns Whether the instance remains logically active.
   */
  #isActive(): boolean {
    return this.#scope.lifecycle === componentLifecycleStates.active;
  }
}
