import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { RadioGroupChangeType } from "../../types/radio-group-change.type.js";
import type { RadioGroupResultType } from "../../types/radio-group-result.type.js";
import type { RadioChoice } from "../radio-choice.contract.js";

/**
 * @description The public RadioGroup surface for fixed choices and an observable optional selection.
 * @remarks RadioGroup owns its selection. Callers supply the logical keys for its choices.
 * @see [RadioGroup requests](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/radio-group/index.md#requests-and-observations)
 */
export interface IRadioGroupSurface {
  /** @description Frozen choice records captured in their configured order. */
  readonly choices: readonly RadioChoice[];
  /** @description The committed choice key or null if empty, retained after finalisation. */
  readonly selectedKey: string | null;

  /**
   * @description Requests a choice by its logical key.
   * @remarks Lifetime and occupation checks precede key validation. A repeat returns unchanged
   * and a disabled choice is denied. Changes commit before synchronous delivery. Invalid keys
   * and observer failures throw.
   * @param key - The exact key of the requested choice.
   * @returns The synchronous selection outcome.
   */
  requestSelection(key: string): RadioGroupResultType;

  /**
   * @description Observes effective selection changes without an initial replay.
   * @remarks Registration after finalisation throws.
   * @param listener - Borrowed observer of frozen changes between committed keys.
   * @returns An idempotent release for this registration.
   */
  subscribeSelectionChange(listener: (change: RadioGroupChangeType) => void): CapabilityUnsubscribeType;
}
