import type { CapabilityUnsubscribeType } from "../../../../../shared/types/capability-unsubscribe.type.js";
import type { TextInputResultType } from "../../types/text-input-result.type.js";
import type { TextInputValueChangeType } from "../../types/text-input-value-change.type.js";

/** @description The public TextInput surface for one exact string value and its changes. */
export interface ITextInputSurface {
  /** @description The committed string, retaining its last value after finalisation. */
  readonly value: string;
  /**
   * @description Requests a string value and synchronously delivers any effective change.
   * @remarks Checks lifetime, delivery occupation and input in that order. Exact equality needs
   * no delivery. The new value is committed before delivery and survives observer failures.
   * @param next - The exact requested string.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} If an eligible request supplies a value other than a primitive string.
   */
  requestValue(next: string): TextInputResultType;
  /**
   * @description Observes future effective value changes without an initial replay.
   * @remarks Registrations are independent and synchronous. Terminal registration throws.
   * Delivery uses registration order, defers additions and skips registrations released before their turn.
   * @param listener - Borrowed observer of the previous and committed strings.
   * @returns An idempotent release for only this registration.
   */
  subscribeValueChange(listener: (change: TextInputValueChangeType) => void): CapabilityUnsubscribeType;
}
