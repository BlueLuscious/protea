import type { Inputtable } from "../../../../capabilities/inputting/primary/contracts/inputtable.contract.js";
import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { NumberInputResultType } from "../types/number-input-result.type.js";
import type { NumberInputValueChangeType } from "../types/number-input-value-change.type.js";

/**
 * @description A numeric input instance with an independent lifetime and observable confirmed value.
 * @remarks Disposal releases observers and retains the last confirmed value.
 * @see [NumberInput](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/number/index.md)
 */
export interface NumberInputInstance extends ComponentInstance, Inputtable<number> {
  /**
   * @description Requests an admitted number and synchronously delivers any effective change.
   * @remarks Checks lifetime, delivery occupation and input in that order. Equality is tested
   * after normalising negative zero. The value is committed before delivery and survives
   * observer failures.
   * @param next - The requested number.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} If an eligible request supplies a value other than a primitive number.
   * @throws {RangeError} If an eligible request supplies a number outside the configured domain or sign.
   */
  readonly requestValue: (next: number) => NumberInputResultType;

  /**
   * @description Observes future effective value changes without an initial replay.
   * @remarks Registrations are independent and synchronous. Terminal registration throws.
   * Delivery uses registration order, defers additions and skips registrations released before their turn.
   * @param listener - Borrowed observer of the previous and confirmed values.
   * @returns An idempotent release for only this registration.
   */
  readonly subscribeValueChange: (listener: (change: NumberInputValueChangeType) => void) => CapabilityUnsubscribeType;
}
