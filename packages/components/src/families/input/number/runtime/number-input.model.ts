import type { ComponentScope } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../capabilities/inputting/runtime/internal/confirmed-value.js";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { INumberInputSurface } from "../contracts/internal/number-input-surface.contract.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";

/** @description The internal NumberInput model for one confirmed safe integer. */
export class NumberInputModel implements INumberInputSurface {
  /** @description The private confirmed value and its observation lifecycle. */
  readonly #confirmed: ConfirmedValue<number>;
  /** @description Requests an accepted domain value. */
  readonly requestValue: INumberInputSurface["requestValue"];
  /** @description Registers observation of confirmed value changes. */
  readonly subscribeValueChange: INumberInputSurface["subscribeValueChange"];

  /**
   * @description Validates the options and captures the initial integer on the supplied scope.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - Configuration with a required initial value.
   * @throws {TypeError} If the options shape is invalid or the initial value is missing or non-numeric.
   * @throws {RangeError} If the initial number is not a safe integer.
   */
  constructor(scope: ComponentScope, options: NumberInputOptionsType) {
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("NumberInput options must be an object with an initial value.");
    }

    const initialValue = NumberInputModel.#normaliseValue(options.initialValue);
    this.#confirmed = new ConfirmedValue<number>(
      scope,
      new CapabilityLifetime(scope, "NumberInput"),
      initialValue,
      NumberInputModel.#normaliseValue,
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
