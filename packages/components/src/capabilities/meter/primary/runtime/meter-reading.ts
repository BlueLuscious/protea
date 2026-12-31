import type { ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import { CapabilityLifetime } from "../../../shared/runtime/capability-lifetime.js";
import type { MeterReading as MeterReadingContract } from "../contracts/meter-reading.contract.js";
import type { MeterChangeType } from "../types/meter-change.type.js";
import type { MeterOptionsType } from "../types/meter-options.type.js";
import type { MeterResultType } from "../types/meter-result.type.js";

/** @description Retains a scalar reading within fixed bounds and publishes its effective changes. */
export class MeterReading implements MeterReadingContract {
  /** @description The capability's eligibility within its borrowed scope. */
  readonly #lifetime: CapabilityLifetime;
  /** @description Independent registrations for effective value changes. */
  readonly #listeners: ObservationListeners<[MeterChangeType]>;
  /** @description The captured lower bound of the measurement. */
  readonly #min: number;
  /** @description The captured upper bound of the measurement. */
  readonly #max: number;
  /** @description The last accepted reading. */
  #value: number;
  /** @description Whether a change is being delivered. */
  #busy = false;

  /**
   * @description Captures valid options and connects observation cleanup to an active scope.
   * @param scope - An active lifetime and cleanup owner.
   * @param options - The fixed bounds and first measured value.
   */
  constructor(scope: ComponentScope, options: MeterOptionsType) {
    this.#lifetime = new CapabilityLifetime(scope, "Meter");

    OptionsValidator.requireNonArrayObject(options, "Meter requires measurement options.");

    const { min, max } = options;
    if (typeof min !== "number" || typeof max !== "number") {
      throw new TypeError("The meter bounds must be numbers.");
    }

    if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
      throw new RangeError("The meter bounds must be finite and the minimum must be less than the maximum.");
    }

    this.#min = min === 0 ? 0 : min;
    this.#max = max === 0 ? 0 : max;
    this.#value = this.#validateValue(options.initialValue);
    this.#listeners = new ObservationListeners(() => this.#lifetime.isActive);

    try {
      scope.addCleanup(() => this.#release());

      if (!this.#lifetime.isActive) {
        throw new Error("The meter owner ended during setup.");
      }
    } catch (error) {
      this.#release();

      throw error;
    }
  }

  /**
   * @description Reads the lower bound captured at creation.
   * @returns The finite lower bound.
   */
  get min(): number {
    return this.#min;
  }

  /**
   * @description Reads the upper bound captured at creation.
   * @returns The finite upper bound.
   */
  get max(): number {
    return this.#max;
  }

  /**
   * @description Reads the committed measurement during and after the borrowed lifetime.
   * @returns The last accepted reading.
   */
  get value(): number {
    return this.#value;
  }

  /**
   * @description Checks lifetime, occupation and range before accepting a report.
   * @param value - A finite reading within the captured bounds.
   * @returns A changed, unchanged or rejected outcome.
   */
  report(value: number): MeterResultType {
    if (!this.#lifetime.isActive) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    const current = this.#validateValue(value);
    const previous = this.#value;
    if (current === previous) {
      return { status: operationResultStatuses.unchanged };
    }

    this.#busy = true;
    this.#value = current;

    try {
      this.#listeners.deliver(Object.freeze({ previous, current }));

      return { status: operationResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  }

  /**
   * @description Observes effective changes without replaying the current reading.
   * @param listener - A borrowed synchronous observer.
   * @returns An idempotent release for this registration.
   */
  subscribeValueChange(listener: (change: MeterChangeType) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Validates a measurement within the captured bounds.
   * @param value - The supplied measurement.
   * @returns A finite in-range number with zero represented positively.
   */
  #validateValue(value: unknown): number {
    if (typeof value !== "number") {
      throw new TypeError("The meter value must be a number.");
    }

    if (!Number.isFinite(value) || value < this.#min || value > this.#max) {
      throw new RangeError("The meter value must be finite and between the minimum and maximum.");
    }

    return value === 0 ? 0 : value;
  }

  /**
   * @description Invalidates the reading before retiring its registrations.
   * @returns No value.
   */
  #release(): void {
    this.#lifetime.invalidate();
    this.#listeners.clear();
  }
}
