import { ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import { ConfirmedValue } from "../../../../capabilities/inputting/primary/runtime/internal/confirmed-value.js";
import type { NumberInputInstance } from "../contracts/number-input-instance.contract.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";
import { NumberInputValidator } from "./internal/number-input.validator.js";

/** @description An editor for one confirmed safe integer. */
export class NumberInputComponent extends ComponentBase<NumberInputOptionsType> implements NumberInputInstance {
  /** @description The shared logical identity of NumberInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "number-input" });

  /** @description The private confirmed value and its observation lifecycle. */
  readonly #confirmed: ConfirmedValue<number>;

  /** @description Requests an accepted domain value. */
  readonly requestValue: NumberInputInstance["requestValue"];

  /** @description Registers observation of confirmed value changes. */
  readonly subscribeValueChange: NumberInputInstance["subscribeValueChange"];

  /**
   * @description Validates the options and captures the initial integer on the supplied scope.
   * @param context - The instance scope and configuration with a required initial value.
   * @throws {TypeError} If the options shape is invalid or the initial value is missing or non-numeric.
   * @throws {RangeError} If the initial number is not a safe integer.
   */
  constructor(context: ComponentContext<NumberInputOptionsType>) {
    super(context);

    const { scope, options } = context;
    const initialValue = NumberInputValidator.initial(options);
    const lifetime = new CapabilityLifetime(scope, "NumberInput");

    this.#confirmed = new ConfirmedValue<number>(scope, lifetime, initialValue, NumberInputValidator.validate);
    this.requestValue = this.#confirmed.requestValue.bind(this.#confirmed);
    this.subscribeValueChange = this.#confirmed.subscribeValueChange.bind(this.#confirmed);
  }

  /**
   * @description Reads the last confirmed value, including after finalisation.
   * @returns The last committed safe integer.
   */
  get value(): number {
    return this.#confirmed.value;
  }

}

Object.freeze(NumberInputComponent);
