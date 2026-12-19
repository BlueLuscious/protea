import { componentLifecycleStates, type ComponentScope } from "@luscious-garden/protea-core";
import type { IToggleButtonSurface } from "../contracts/internal/toggle-button-surface.contract.js";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { ToggleButtonOptionsType } from "../types/toggle-button-options.type.js";
import type { ToggleButtonPressedChangeType } from "../types/toggle-button-pressed-change.type.js";
import type { ToggleButtonResultType } from "../types/toggle-button-result.type.js";
import { ButtonAvailability } from "../../shared/runtime/button-availability.js";

/** @description The internal ToggleButton model that owns pressed state and coordinates availability. */
export class ToggleButtonModel implements IToggleButtonSurface {
  /** @description The instance's observable disabled policy on its Core-owned scope. */
  readonly #availability: ButtonAvailability;
  /** @description Requests a new disabled state. */
  readonly setDisabled: IToggleButtonSurface["setDisabled"];
  /** @description Observes committed availability changes. */
  readonly subscribeDisabledChange: IToggleButtonSurface["subscribeDisabledChange"];
  /** @description The Core-owned scope for eligibility and registration cleanup. */
  readonly #scope: ComponentScope;
  /** @description Independent observers of effective pressed changes. */
  readonly #pressedListeners: ObservationListeners<[ToggleButtonPressedChangeType]>;
  /** @description The last committed pressed state. */
  #isPressed: boolean;
  /** @description Whether a toggle request owns the pressed transition and its delivery. */
  #toggling = false;

  /**
   * @description Initialises the ToggleButton model on the supplied scope.
   * @remarks Validates both initial states before registering cleanup.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - Initial pressed state and availability. Omission or undefined starts unpressed and enabled.
   */
  constructor(scope: ComponentScope, options?: ToggleButtonOptionsType) {
    if (options !== undefined && (options === null || typeof options !== "object" || Array.isArray(options))) {
      throw new TypeError("ToggleButton options must be an object.");
    }

    const initialPressed = options?.initialPressed;
    if (initialPressed !== undefined && typeof initialPressed !== "boolean") {
      throw new TypeError("Initial ToggleButton pressed state must be a boolean.");
    }

    this.#availability = new ButtonAvailability(scope, options?.initialDisabled);
    this.setDisabled = this.#availability.setDisabled.bind(this.#availability);
    this.subscribeDisabledChange = this.#availability.subscribeDisabledChange.bind(this.#availability);
    this.#scope = scope;
    this.#isPressed = initialPressed ?? false;
    this.#pressedListeners = new ObservationListeners(() => this.#isActive());
    scope.addCleanup(() => this.#pressedListeners.clear());
  }

  /**
   * @description Reads the current observable availability.
   * @returns Whether toggling is disabled.
   */
  get isDisabled(): boolean {
    return this.#availability.isDisabled;
  }

  /**
   * @description Reads this model's last committed pressed state.
   * @returns The current pressed value, retained after finalisation.
   */
  get isPressed(): boolean {
    return this.#isPressed;
  }

  /**
   * @description Inverts pressed state for an eligible request and delivers its frozen transition.
   * @remarks Terminal, occupied and disabled requests are rejected in that order. Commitment
   * precedes delivery and survives observer failure. Occupation clears after delivery.
   * @returns A changed outcome or an expected rejection.
   */
  readonly toggle = (): ToggleButtonResultType => {
    if (!this.#isActive()) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#toggling) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    if (this.#availability.isDisabled) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.denied };
    }

    const pressed = !this.#isPressed;
    const change: ToggleButtonPressedChangeType = pressed
      ? Object.freeze({ previous: false, current: true })
      : Object.freeze({ previous: true, current: false });
    this.#isPressed = pressed;
    this.#toggling = true;

    try {
      this.#pressedListeners.deliver(change);
      return { status: operationResultStatuses.changed };
    } finally {
      this.#toggling = false;
    }
  };

  /**
   * @description Registers independent observation of future effective pressed changes.
   * @param listener - Borrowed synchronous observer, without an initial replay.
   * @returns An idempotent operation releasing only this registration.
   */
  readonly subscribePressedChange = (
    listener: (change: ToggleButtonPressedChangeType) => void,
  ): CapabilityUnsubscribeType => {
    return this.#pressedListeners.subscribe(listener);
  };

  /**
   * @description Checks the owning lifetime before a toggle request or observation delivery.
   * @returns Whether the instance remains logically active.
   */
  #isActive(): boolean {
    return this.#scope.lifecycle === componentLifecycleStates.active;
  }
}
