import type { CapabilityUnsubscribeType } from "../../../../../shared/types/capability-unsubscribe.type.js";
import type { NumberInputResultType } from "../../types/number-input-result.type.js";
import type { NumberInputValueChangeType } from "../../types/number-input-value-change.type.js";

/** @description The public NumberInput surface for one confirmed safe integer and its changes. */
export interface INumberInputSurface {
  /** @description The confirmed safe integer, retaining its last value after finalisation. */
  readonly value: number;
  /**
   * @description Requests a safe integer and synchronously delivers any effective change.
   * @remarks Checks lifetime, delivery occupation and input in that order. Equality is tested
   * after normalising negative zero. The value is committed before delivery and survives
   * observer failures.
   * @param next - The requested number.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} If an eligible request supplies a value other than a primitive number.
   * @throws {RangeError} If an eligible request supplies a number outside the safe integer domain.
   */
  requestValue(next: number): NumberInputResultType;
  /**
   * @description Observes future effective value changes without an initial replay.
   * @remarks Registrations are independent and synchronous. Terminal registration throws.
   * Delivery uses registration order, defers additions and skips registrations released before their turn.
   * @param listener - Borrowed observer of the previous and confirmed integers.
   * @returns An idempotent release for only this registration.
   */
  subscribeValueChange(listener: (change: NumberInputValueChangeType) => void): CapabilityUnsubscribeType;
}
