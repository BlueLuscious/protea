import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { InputtableResultType } from "../types/inputtable-result.type.js";
import type { InputtableValueChangeType } from "../types/inputtable-value-change.type.js";
import type { InputtableValueType } from "../types/inputtable-value.type.js";

/**
 * @description An observable confirmed value within a borrowed component lifetime.
 * @typeParam Value - The value domain admitted by the owner.
 */
export interface Inputtable<
  Value extends InputtableValueType,
> {
  /** @description The confirmed value, retaining its last reading after finalisation. */
  readonly value: Value;

  /**
   * @description Requests a value and synchronously delivers any effective change.
   * @remarks The request stays occupied during validation and notification. Commitment precedes
   * notification and survives observer failures.
   * @param next - The requested value.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} If the value type or synchronous predicate result is invalid.
   */
  readonly requestValue: (next: Value) => InputtableResultType;

  /**
   * @description Observes future effective changes without an initial replay.
   * @param listener - Borrowed synchronous observer of the previous and current values.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeValueChange: (
    listener: (change: InputtableValueChangeType<Value>) => void,
  ) => CapabilityUnsubscribeType;
}
