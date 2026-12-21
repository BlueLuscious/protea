import { Component, ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../capabilities/inputting/runtime/internal/confirmed-value.js";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { NumberInputInstance } from "../contracts/number-input-instance.contract.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";

/** @description An editor for one confirmed safe integer. */
export class NumberInput extends ComponentBase<NumberInputOptionsType> implements NumberInputInstance {
  /** @description The shared logical identity of NumberInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "number-input" });

  /**
   * @description Creates an active NumberInput instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - Required configuration with an initial safe integer.
   * @returns A new NumberInput instance whose caller owns disposal.
   * @throws {TypeError} If the options shape is invalid or the initial value is missing or non-numeric.
   * @throws {RangeError} If the initial number is not a safe integer.
   */
  static readonly create = (options: NumberInputOptionsType): NumberInput => {
    return Component.create(NumberInput, options);
  };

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
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("NumberInput options must be an object with an initial value.");
    }

    const initialValue = NumberInput.#normaliseValue(options.initialValue);
    this.#confirmed = new ConfirmedValue<number>(
      scope,
      new CapabilityLifetime(scope, "NumberInput"),
      initialValue,
      NumberInput.#normaliseValue,
    );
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

  /**
   * @description Validates a NumberInput value and normalises signed zero.
   * @param candidate - The supplied value.
   * @returns A safe integer with zero represented as positive zero.
   * @throws {TypeError} If the supplied value is not a primitive number.
   * @throws {RangeError} If the supplied number is not a safe integer.
   */
  static #normaliseValue(candidate: unknown): number {
    if (typeof candidate !== "number") {
      throw new TypeError("NumberInput value must be a number.");
    }

    if (!Number.isSafeInteger(candidate)) {
      throw new RangeError("NumberInput value must be a safe integer.");
    }

    return candidate === 0 ? 0 : candidate;
  }
}

Object.freeze(NumberInput);
