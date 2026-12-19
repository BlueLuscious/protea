import type { ComponentScope } from "@luscious-garden/protea-core";
import type { IButtonSurface } from "../contracts/internal/button-surface.contract.js";
import { Activation } from "../../../capabilities/activation/api/index.js";
import type { Activatable } from "../../../capabilities/activation/contracts/activatable.contract.js";
import type { ActivatableResultType } from "../../../capabilities/activation/types/activatable-result.type.js";
import type { CapabilityUnsubscribeType } from "../../../shared/types/capability-unsubscribe.type.js";
import type { ButtonOptionsType } from "../types/button-options.type.js";
import { ButtonAvailability } from "../shared/runtime/button-availability.js";

/** @description The internal Button model that coordinates availability and activation. */
export class ButtonModel implements IButtonSurface {
  /** @description The instance's observable disabled policy on its Core-owned scope. */
  readonly #availability: ButtonAvailability;
  /** @description Requests a new disabled state. */
  readonly setDisabled: IButtonSurface["setDisabled"];
  /** @description Observes committed availability changes. */
  readonly subscribeDisabledChange: IButtonSurface["subscribeDisabledChange"];
  /** @description Activation bound to this model's lifetime and current disabled policy. */
  readonly #activation: Activatable;

  /**
   * @description Initialises the Button model on the supplied scope.
   * @remarks Activation reads the current disabled state through its guard.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - The initial availability configuration. Omission or undefined starts enabled.
   */
  constructor(scope: ComponentScope, options?: ButtonOptionsType) {
    if (options !== undefined && (options === null || typeof options !== "object" || Array.isArray(options))) {
      throw new TypeError("Button options must be an object.");
    }

    this.#availability = new ButtonAvailability(scope, options?.initialDisabled);
    this.setDisabled = this.#availability.setDisabled.bind(this.#availability);
    this.subscribeDisabledChange = this.#availability.subscribeDisabledChange.bind(this.#availability);
    this.#activation = Activation.create(scope, { canActivate: () => !this.#availability.isDisabled });
  }

  /**
   * @description Reads the current observable availability.
   * @returns Whether activation is disabled.
   */
  get isDisabled(): boolean {
    return this.#availability.isDisabled;
  }

  /**
   * @description Requests activation under the existing lifetime, occupation and disabled guard.
   * @returns An accepted activation or an expected rejection.
   */
  readonly activate = (): ActivatableResultType => {
    return this.#activation.activate();
  };

  /**
   * @description Registers observation of accepted activations through the owned capability.
   * @param listener - Borrowed observer of future acceptance, without an initial replay.
   * @returns An idempotent operation releasing only this registration.
   */
  readonly subscribeActivation = (listener: () => void): CapabilityUnsubscribeType => {
    return this.#activation.subscribeActivation(listener);
  };
}
