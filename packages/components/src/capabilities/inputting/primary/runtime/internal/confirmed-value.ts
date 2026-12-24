import type { ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../../../shared/types/capability-unsubscribe.type.js";
import type { CapabilityLifetime } from "../../../../shared/runtime/capability-lifetime.js";
import type { InputtableValueChangeType } from "../../types/inputtable-value-change.type.js";
import type { InputtableValueType } from "../../types/inputtable-value.type.js";
import type { ConfirmedValueResultType } from "../../types/confirmed-value-result.type.js";
import type { TInputtableDenial } from "../../types/internal/inputtable-denial.type.js";

/**
 * @description Owns a confirmed value, request occupation and synchronous observation.
 * @typeParam Value - The primitive value accepted by the domain.
 * @typeParam Refusal - The optional pre-commitment denial returned by the domain policy.
 */
export class ConfirmedValue<
  Value extends InputtableValueType,
  Refusal extends TInputtableDenial = never,
> {
  /** @description Eligibility of this runtime within its borrowed scope. */
  readonly #lifetime: CapabilityLifetime;
  /**
   * @description Applies the domain's admission and preparation rules before commitment.
   * @param candidate - The value supplied by the request.
   * @returns A prepared value or a domain refusal.
   */
  readonly #prepare: (candidate: unknown) => Value | Refusal;
  /** @description Independent observers of effective value changes. */
  readonly #listeners: ObservationListeners<[InputtableValueChangeType<Value>]>;
  /** @description The last committed value. */
  #value: Value;
  /** @description Whether a request is evaluating its domain policy or notifying observers. */
  #busy = false;

  /**
   * @description Holds the prepared initial value and registers observation cleanup.
   * @param scope - The borrowed scope supplying cleanup registration.
   * @param lifetime - Eligibility bound to the same scope.
   * @param initialValue - The initial value already prepared by the domain.
   * @param prepare - Domain policy for later requests.
   */
  constructor(
    scope: ComponentScope,
    lifetime: CapabilityLifetime,
    initialValue: Value,
    prepare: (candidate: unknown) => Value | Refusal,
  ) {
    this.#lifetime = lifetime;
    this.#prepare = prepare;
    this.#value = initialValue;
    this.#listeners = new ObservationListeners(() => this.#lifetime.isActive);

    try {
      if (!this.#lifetime.isActive) {
        throw new Error("The component scope ended during confirmed-value setup.");
      }

      scope.addCleanup(() => this.#release());

      if (!this.#lifetime.isActive) {
        throw new Error("The component scope ended during confirmed-value setup.");
      }
    } catch (error) {
      this.#release();

      throw error;
    }
  }

  /**
   * @description Reads the last confirmed value.
   * @returns The last committed value, retained after finalisation.
   */
  get value(): Value {
    return this.#value;
  }

  /**
   * @description Prepares a requested value and commits and delivers any effective change.
   * @remarks Occupation spans preparation and delivery. Eligibility is checked after the
   * domain policy. Commitment precedes delivery and survives observer failures.
   * @param next - The requested value.
   * @returns A changed, unchanged or rejected outcome.
   * @throws If domain validation or observation delivery fails.
   */
  requestValue(next: Value): ConfirmedValueResultType | Refusal {
    if (!this.#lifetime.isActive) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    this.#busy = true;

    try {
      const value = this.#prepare(next);

      if (!this.#lifetime.isActive) {
        return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
      }

      if (typeof value === "object") {
        return value;
      }

      if (Object.is(value, this.#value)) {
        return { status: operationResultStatuses.unchanged };
      }

      const change = Object.freeze({ previous: this.#value, current: value });
      this.#value = value;
      this.#listeners.deliver(change);

      return { status: operationResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  }

  /**
   * @description Registers independent observation of future effective value changes.
   * @param listener - Borrowed synchronous observer, without an initial replay.
   * @returns An idempotent release for only this registration.
   */
  subscribeValueChange(listener: (change: InputtableValueChangeType<Value>) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Invalidates the runtime and releases its owned observations.
   * @returns No value.
   */
  #release(): void {
    this.#lifetime.invalidate();
    this.#listeners.clear();
  }
}
