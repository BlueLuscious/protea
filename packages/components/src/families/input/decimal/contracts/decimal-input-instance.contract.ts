import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../../capabilities/inputting/primary/contracts/inputtable.contract.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { DecimalInputResultType } from "../types/decimal-input-result.type.js";
import type { DecimalInputValueChangeType } from "../types/decimal-input-value-change.type.js";

/**
 * @description An independently owned editor of an exact decimal value.
 * @remarks Disposal releases observers and retains the last confirmed decimal text.
 */
export interface DecimalInputInstance extends ComponentInstance, Inputtable<string> {
  /**
   * @description Requests a decimal text value and synchronously delivers an effective change.
   * @remarks Lifetime and occupation take priority. Equality compares text after normalising
   * the sign of zero while preserving scale. The commitment survives observer failures.
   * @param next - The requested decimal text in the configured domain.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} If an eligible request supplies a value other than a primitive string.
   * @throws {RangeError} If the string fails the decimal syntax, scale or sign rule.
   */
  readonly requestValue: (next: string) => DecimalInputResultType;

  /**
   * @description Observes future effective changes without an initial replay.
   * @param listener - Borrowed observer of the previous and confirmed decimal text.
   * @returns An idempotent release for only this registration.
   */
  readonly subscribeValueChange: (listener: (change: DecimalInputValueChangeType) => void) => CapabilityUnsubscribeType;
}
