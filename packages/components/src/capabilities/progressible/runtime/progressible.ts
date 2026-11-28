import { componentLifecycleStates, type ComponentScope } from "@luscious-garden/protea-core";
import { ObservationListeners } from "../../../shared/runtime/observation-listeners.js";
import { capabilityRejectionReasons } from "../../shared/constants/capability-rejection-reasons.constant.js";
import type { CapabilityUnsubscribeType } from "../../shared/types/capability-unsubscribe.type.js";
import { progressibleResultStatuses } from "../constants/progressible-result-statuses.constant.js";
import type { Progressible as ProgressibleContract } from "../contracts/progressible.contract.js";
import type { ProgressibleChangeType } from "../types/progressible-change.type.js";
import type { ProgressibleOptionsType } from "../types/progressible-options.type.js";
import type { ProgressibleResultType } from "../types/progressible-result.type.js";

/** @description Retains one fixed-range measurement and publishes its effective changes. */
export class Progressible implements ProgressibleContract {
  /** @description The borrowed lifetime and cleanup owner. */
  readonly #scope: ComponentScope;
  /** @description Independent registrations for effective progress changes. */
  readonly #listeners: ObservationListeners<[ProgressibleChangeType]>;
  /** @description The captured upper bound of the measurement. */
  readonly #total: number;
  /** @description The last accepted measurement. */
  #value: number;
  /** @description Whether this capability still accepts work. */
  #alive = true;
  /** @description Whether a change is being delivered. */
  #busy = false;

  /**
   * @description Captures a valid range and connects observation cleanup to an active scope.
   * @param scope - An active lifetime and cleanup owner.
   * @param options - The fixed total and optional initial measurement.
   */
  constructor(scope: ComponentScope, options: ProgressibleOptionsType) {
    if (scope === null || (typeof scope !== "object" && typeof scope !== "function") ||
      scope.lifecycle !== componentLifecycleStates.active || typeof scope.addCleanup !== "function") {
      throw new TypeError("Progress requires an active component scope.");
    }
    if (options === null || typeof options !== "object") {
      throw new TypeError("Progress requires measurement options.");
    }

    const total = options.total;
    if (typeof total !== "number") {
      throw new TypeError("The progress total must be a number.");
    }
    if (!Number.isFinite(total) || total <= 0) {
      throw new RangeError("The progress total must be finite and greater than zero.");
    }

    this.#total = total;
    this.#value = this.#validateValue("initialValue" in options ? options.initialValue : 0);
    this.#scope = scope;
    this.#listeners = new ObservationListeners(() => this.#isActive());

    try {
      scope.addCleanup(() => this.#release());
      if (!this.#isActive()) {
        throw new Error("The progress owner ended during setup.");
      }
    } catch (error) {
      this.#release();
      throw error;
    }
  }

  /**
   * @description Reads the total captured at creation.
   * @returns The fixed positive total.
   */
  get total(): number {
    return this.#total;
  }

  /**
   * @description Reads the accepted value during and after the borrowed lifetime.
   * @returns The last committed value.
   */
  get value(): number {
    return this.#value;
  }

  /**
   * @description Checks lifetime, occupation and range before accepting a report.
   * @param value - An absolute measurement within the captured range.
   * @returns A changed, unchanged or rejected outcome.
   */
  report(value: number): ProgressibleResultType {
    if (!this.#isActive()) {
      return { status: progressibleResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }
    if (this.#busy) {
      return { status: progressibleResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    const current = this.#validateValue(value);
    const previous = this.#value;
    if (current === previous) {
      return { status: progressibleResultStatuses.unchanged };
    }

    this.#busy = true;
    this.#value = current;
    try {
      this.#listeners.deliver(Object.freeze({ previous, current }));
      return { status: progressibleResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  }

  /**
   * @description Observes effective changes without replaying the initial value.
   * @param listener - A borrowed synchronous observer.
   * @returns An idempotent release for this registration.
   */
  subscribeProgressChange(listener: (change: ProgressibleChangeType) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Checks an input against the captured measurement range.
   * @param value - The supplied measurement.
   * @returns A finite in-range number with zero represented positively.
   */
  #validateValue(value: unknown): number {
    if (typeof value !== "number") {
      throw new TypeError("The progress value must be a number.");
    }
    if (!Number.isFinite(value) || value < 0 || value > this.#total) {
      throw new RangeError("The progress value must be finite and between zero and the total.");
    }
    return value === 0 ? 0 : value;
  }

  /**
   * @description Checks whether this capability can accept work or deliver observations.
   * @returns Whether the capability and its borrowed scope are active.
   */
  #isActive(): boolean {
    return this.#alive && this.#scope.lifecycle === componentLifecycleStates.active;
  }

  /**
   * @description Invalidates the measurement before retiring its registrations.
   * @returns No value.
   */
  #release(): void {
    this.#alive = false;
    this.#listeners.clear();
  }
}
