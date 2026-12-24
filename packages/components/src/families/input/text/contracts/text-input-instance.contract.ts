import type { Inputtable } from "../../../../capabilities/inputting/primary/contracts/inputtable.contract.js";
import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { TextInputResultType } from "../types/text-input-result.type.js";
import type { TextInputValueChangeType } from "../types/text-input-value-change.type.js";

/**
 * @description A TextInput instance with an independent lifetime and observable string value.
 * @remarks Disposal releases observers and retains the last committed value.
 * @see [TextInput](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/text/index.md)
 */
export interface TextInputInstance extends ComponentInstance, Inputtable<string> {
  /**
   * @description Requests a string value and synchronously delivers any effective change.
   * @remarks Checks lifetime, delivery occupation and input in that order. Exact equality needs
   * no delivery. The new value is committed before delivery and survives observer failures.
   * @param next - The exact requested string.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} If an eligible request supplies a value other than a primitive string.
   */
  readonly requestValue: (next: string) => TextInputResultType;

  /**
   * @description Observes future effective value changes without an initial replay.
   * @remarks Registrations are independent and synchronous. Terminal registration throws.
   * Delivery uses registration order, defers additions and skips registrations released before their turn.
   * @param listener - Borrowed observer of the previous and committed strings.
   * @returns An idempotent release for only this registration.
   */
  readonly subscribeValueChange: (listener: (change: TextInputValueChangeType) => void) => CapabilityUnsubscribeType;
}
