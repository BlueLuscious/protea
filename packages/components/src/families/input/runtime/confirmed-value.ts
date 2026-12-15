import { componentLifecycleStates, type ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../shared/constants/operation-result-statuses.constant.js";
import type { CapabilityUnsubscribeType } from "../../../shared/types/capability-unsubscribe.type.js";
import type { TConfirmedValueChange } from "../types/internal/confirmed-value-change.type.js";
import type { TConfirmedValueResult } from "../types/internal/confirmed-value-result.type.js";
import { ObservationListeners } from "../../../shared/runtime/observation-listeners.js";

/**
 * @description Owns a confirmed input value and synchronous observation of effective changes.
 * @remarks The family supplies the value domain and uses the same scope for its instance lifetime.
 * @typeParam Value - The primitive value accepted by the family.
 */
export class ConfirmedValue<Value extends string | number> {
  /** @description The borrowed scope for eligibility and registration cleanup. */
  readonly #scope: ComponentScope;
  /** @description Validates requests and returns a value in the family's canonical form. */
  readonly #normalise: (candidate: unknown) => Value;
  /** @description Independent observers of effective value changes. */
  readonly #listeners: ObservationListeners<[TConfirmedValueChange<Value>]>;
  /** @description The last committed value. */
  #value: Value;
  /** @description Whether a change is being delivered. */
  #delivering = false;

  /**
   * @description Holds the initial value and registers observation cleanup with the scope.
   * @param scope - The active scope supplied by Core for this instance.
   * @param initialValue - The value already validated and normalised by the family.
   * @param normalise - Family rule that validates and normalises a requested value.
   */
  constructor(scope: ComponentScope, initialValue: Value, normalise: (candidate: unknown) => Value) {
    this.#scope = scope;
    this.#normalise = normalise;
    this.#value = initialValue;
    this.#listeners = new ObservationListeners(() => this.#isActive());
    scope.addCleanup(() => this.#listeners.clear());
  }

  /**
   * @description Reads the confirmed value.
   * @returns The last committed value, retained after finalisation.
   */
  get value(): Value {
    return this.#value;
  }

  /**
   * @description Commits a differing value and delivers its frozen change snapshot.
   * @remarks Checks lifetime, delivery occupation and input in that order. Commitment precedes
   * delivery and survives observer failures.
   * @param next - The value requested by the caller.
   * @returns A changed, unchanged or rejected outcome.
   * @throws If family validation or observer delivery fails.
   */
  requestValue(next: Value): TConfirmedValueResult {
    if (!this.#isActive()) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#delivering) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    const value = this.#normalise(next);
    if (value === this.#value) {
      return { status: operationResultStatuses.unchanged };
    }

    const change = Object.freeze({ previous: this.#value, current: value });
    this.#value = value;
    this.#delivering = true;

    try {
      this.#listeners.deliver(change);
      return { status: operationResultStatuses.changed };
    } finally {
      this.#delivering = false;
    }
  }

  /**
   * @description Registers independent observation of future effective value changes.
   * @param listener - Borrowed synchronous observer, without an initial replay.
   * @returns An idempotent operation releasing only this registration.
   */
  subscribeValueChange(listener: (change: TConfirmedValueChange<Value>) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Checks the owning lifetime for requests and observation delivery.
   * @returns Whether the owner remains logically active.
   */
  #isActive(): boolean {
    return this.#scope.lifecycle === componentLifecycleStates.active;
  }
}
