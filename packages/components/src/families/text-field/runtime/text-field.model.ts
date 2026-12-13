import { componentLifecycleStates, type ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../shared/types/capability-unsubscribe.type.js";
import type { TextFieldOptionsType } from "../types/text-field-options.type.js";
import type { TextFieldResultType } from "../types/text-field-result.type.js";
import type { TextFieldValueChangeType } from "../types/text-field-value-change.type.js";

/** @description The internal TextField model that owns an exact string value and its observers. */
export class TextFieldModel {
  /** @description The Core-owned scope for eligibility and registration cleanup. */
  readonly #scope: ComponentScope;
  /** @description Independent observers of effective value changes. */
  readonly #listeners: ObservationListeners<[TextFieldValueChangeType]>;
  /** @description The last committed string. */
  #value: string;
  /** @description Whether a value change is being delivered. */
  #delivering = false;

  /**
   * @description Captures the initial string and registers observation cleanup on the supplied scope.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - Initial string configuration. Omission or undefined starts with an empty string.
   * @throws {TypeError} If the options shape or initial value is invalid.
   */
  constructor(scope: ComponentScope, options?: TextFieldOptionsType) {
    if (options !== undefined && (options === null || typeof options !== "object" || Array.isArray(options))) {
      throw new TypeError("TextField options must be an object.");
    }

    const initialValue = options?.initialValue;
    if (initialValue !== undefined && typeof initialValue !== "string") {
      throw new TypeError("Initial TextField value must be a string.");
    }

    this.#scope = scope;
    this.#value = initialValue ?? "";
    this.#listeners = new ObservationListeners(() => this.#isActive());
    scope.addCleanup(() => this.#listeners.clear());
  }

  /**
   * @description Reads the last committed value.
   * @returns The exact string, retained after finalisation.
   */
  get value(): string {
    return this.#value;
  }

  /**
   * @description Commits a differing string and delivers its frozen change snapshot.
   * @remarks Checks lifetime, delivery occupation and input in that order. Commitment precedes
   * delivery and survives observer failures.
   * @param next - The exact requested string.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} If an eligible request supplies a value other than a primitive string.
   */
  requestValue(next: string): TextFieldResultType {
    if (!this.#isActive()) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#delivering) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    if (typeof next !== "string") {
      throw new TypeError("TextField value must be a string.");
    }
    if (next === this.#value) {
      return { status: operationResultStatuses.unchanged };
    }

    const change = Object.freeze({ previous: this.#value, current: next });
    this.#value = next;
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
  subscribeValueChange(listener: (change: TextFieldValueChangeType) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Checks the owning lifetime before value requests or observation delivery.
   * @returns Whether the instance remains logically active.
   */
  #isActive(): boolean {
    return this.#scope.lifecycle === componentLifecycleStates.active;
  }
}
