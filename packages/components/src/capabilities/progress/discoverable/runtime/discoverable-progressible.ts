import type { ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import { CapabilityLifetime } from "../../../shared/runtime/capability-lifetime.js";
import { progressibleResultStatuses } from "../../primary/constants/progressible-result-statuses.constant.js";
import { discoverableProgressRejectionReasons } from "../constants/discoverable-progress-rejection-reasons.constant.js";
import { progressReadingModes } from "../constants/progress-reading-modes.constant.js";
import type { DiscoverableProgressible as DiscoverableProgressibleContract } from "../contracts/discoverable-progressible.contract.js";
import type { DiscoverableProgressResultType } from "../types/discoverable-progress-result.type.js";
import type { ProgressReadingChangeType } from "../types/progress-reading-change.type.js";
import type { ProgressReadingType } from "../types/progress-reading.type.js";

/** @description Owns one initially indeterminate progress reading and publishes its effective changes. */
export class DiscoverableProgressible implements DiscoverableProgressibleContract {
  /** @description The capability's eligibility within its borrowed scope. */
  readonly #lifetime: CapabilityLifetime;
  /** @description Independent registrations across discovery and subsequent reports. */
  readonly #listeners: ObservationListeners<[ProgressReadingChangeType]>;
  /** @description The last committed reading. */
  #reading: ProgressReadingType = Object.freeze({ mode: progressReadingModes.indeterminate });
  /** @description Whether a change is being delivered. */
  #busy = false;

  /**
   * @description Starts indeterminate and connects observer cleanup to an active scope.
   * @param scope - An active lifetime and cleanup owner.
   */
  constructor(scope: ComponentScope) {
    this.#lifetime = new CapabilityLifetime(scope, "DiscoverableProgress");
    this.#listeners = new ObservationListeners(() => this.#lifetime.isActive);

    try {
      scope.addCleanup(() => this.#release());

      if (!this.#lifetime.isActive) {
        throw new Error("The discoverable progress owner ended during setup.");
      }
    } catch (error) {
      this.#release();

      throw error;
    }
  }

  /**
   * @description Reads the committed snapshot during and after the borrowed lifetime.
   * @returns The immutable progress reading.
   */
  get reading(): ProgressReadingType {
    return this.#reading;
  }

  /**
   * @description Validates and establishes one total with its initial measured value.
   * @param total - A finite positive total.
   * @param initialValue - A finite measurement in the new range, defaulting to zero.
   * @returns A changed outcome or a refusal when discovery is unavailable.
   */
  discoverTotal(total: number, initialValue = 0): DiscoverableProgressResultType {
    const reason = this.#getWriteRejection();
    if (reason !== undefined) {
      return { status: progressibleResultStatuses.rejected, reason };
    }

    if (this.#reading.mode === progressReadingModes.determinate) {
      return { status: progressibleResultStatuses.rejected, reason: discoverableProgressRejectionReasons.totalAlreadyKnown };
    }

    if (typeof total !== "number") {
      throw new TypeError("The progress total must be a number.");
    }

    if (!Number.isFinite(total) || total <= 0) {
      throw new RangeError("The progress total must be finite and greater than zero.");
    }

    const value = this.#validateValue(initialValue, total);

    return this.#commit(total, value);
  }

  /**
   * @description Accepts a validated absolute report within the discovered range.
   * @param value - A finite measurement between zero and the total, inclusive.
   * @returns A changed, unchanged or rejected outcome.
   */
  report(value: number): DiscoverableProgressResultType {
    const reason = this.#getWriteRejection();
    if (reason !== undefined) {
      return { status: progressibleResultStatuses.rejected, reason };
    }

    const previous = this.#reading;
    if (previous.mode === progressReadingModes.indeterminate) {
      return { status: progressibleResultStatuses.rejected, reason: discoverableProgressRejectionReasons.totalUnknown };
    }

    const { total } = previous;
    const current = this.#validateValue(value, total);
    if (current === previous.value) {
      return { status: progressibleResultStatuses.unchanged };
    }

    return this.#commit(total, current);
  }

  /**
   * @description Observes later effective changes across both reading modes without initial replay.
   * @param listener - A borrowed synchronous observer.
   * @returns An idempotent release for this registration.
   */
  subscribeProgressChange(listener: (change: ProgressReadingChangeType) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Checks lifetime before checking whether a delivery occupies this capability.
   * @returns The refusal reason, or undefined when an operation can continue.
   */
  #getWriteRejection(): typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy | undefined {
    if (!this.#lifetime.isActive) {
      return capabilityRejectionReasons.disposed;
    }

    return this.#busy ? capabilityRejectionReasons.busy : undefined;
  }

  /**
   * @description Stores a determinate reading before delivering the effective change synchronously.
   * @param total - The validated positive total.
   * @param value - The validated measurement that became effective.
   * @returns A changed outcome after successful delivery.
   */
  #commit(total: number, value: number): DiscoverableProgressResultType {
    const previous = this.#reading;
    const current = Object.freeze({ mode: progressReadingModes.determinate, total, value });
    this.#busy = true;
    this.#reading = current;

    try {
      this.#listeners.deliver(Object.freeze({ previous, current }));

      return { status: progressibleResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  }

  /**
   * @description Validates a measurement within a known range.
   * @param value - The supplied measurement.
   * @param total - The finite positive total bounding the reading.
   * @returns A finite in-range number with zero represented positively.
   */
  #validateValue(value: unknown, total: number): number {
    if (typeof value !== "number") {
      throw new TypeError("The progress value must be a number.");
    }

    if (!Number.isFinite(value) || value < 0 || value > total) {
      throw new RangeError("The progress value must be finite and between zero and the total.");
    }

    return value === 0 ? 0 : value;
  }

  /**
   * @description Invalidates the capability before retiring its registrations.
   * @returns No value.
   */
  #release(): void {
    this.#lifetime.invalidate();
    this.#listeners.clear();
  }
}
