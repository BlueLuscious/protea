import { ComponentBase, type ComponentContext } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../../capabilities/inputting/primary/runtime/internal/confirmed-value.js";
import { CapabilityLifetime } from "../../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { NumberInputInstance } from "../../../number/contracts/number-input-instance.contract.js";
import type { NumberInputOptionsType } from "../../../number/types/number-input-options.type.js";
import type { NumberSignType } from "../../types/number-sign.type.js";
import { NumericInputValidator } from "./numeric-input.validator.js";

/**
 * @description Owns confirmed state and observation for numeric input members.
 * @typeParam Options - The concrete member's creation options.
 */
export abstract class NumericInputBase<Options extends NumberInputOptionsType>
  extends ComponentBase<Options>
  implements NumberInputInstance
{
  /** @description The confirmed number and its observation lifecycle on the instance scope. */
  readonly #confirmed: ConfirmedValue<number>;

  /** @description Requests an admitted number with the configured domain and sign. */
  readonly requestValue: NumberInputInstance["requestValue"];

  /** @description Registers independent observation of future confirmed changes. */
  readonly subscribeValueChange: NumberInputInstance["subscribeValueChange"];

  /**
   * @description Captures the initial number and its admission rules on the supplied scope.
   * @param context - The scope, identity and creation options supplied by Core.
   * @param name - The member's diagnostic name.
   * @param fixedSign - The sign restriction fixed by the member's contract, if present.
   */
  protected constructor(context: ComponentContext<Options>, name: string, fixedSign?: NumberSignType) {
    super(context);

    const { scope, options } = context;
    const prepare = NumericInputValidator.prepare(options, name, fixedSign);
    const initialValue = prepare(options.initialValue);
    const lifetime = new CapabilityLifetime(scope, name);

    this.#confirmed = new ConfirmedValue<number>(scope, lifetime, initialValue, prepare);
    this.requestValue = this.#confirmed.requestValue.bind(this.#confirmed);
    this.subscribeValueChange = this.#confirmed.subscribeValueChange.bind(this.#confirmed);
  }

  /**
   * @description Reads the confirmed number, including after finalisation.
   * @returns The last committed value.
   */
  get value(): number {
    return this.#confirmed.value;
  }
}
