import type { ComponentScope } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../shared/runtime/confirmed-value.js";
import type { NumberFieldOptionsType } from "../types/number-field-options.type.js";

/** @description The internal NumberField model for one confirmed safe integer. */
export class NumberFieldModel extends ConfirmedValue<number> {
  /**
   * @description Validates the options and captures the initial integer on the supplied scope.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - Configuration with a required initial value.
   * @throws {TypeError} If the options shape is invalid or the initial value is missing or non-numeric.
   * @throws {RangeError} If the initial number is not a safe integer.
   */
  constructor(scope: ComponentScope, options: NumberFieldOptionsType) {
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("NumberField options must be an object with an initial value.");
    }

    const initialValue = NumberFieldModel.#normaliseValue(options.initialValue);
    super(scope, initialValue, NumberFieldModel.#normaliseValue);
  }

  /**
   * @description Validates a NumberField value and normalises signed zero.
   * @param candidate - The supplied value.
   * @returns A safe integer with zero represented as positive zero.
   * @throws {TypeError} If the supplied value is not a primitive number.
   * @throws {RangeError} If the supplied number is not a safe integer.
   */
  static #normaliseValue(candidate: unknown): number {
    if (typeof candidate !== "number") {
      throw new TypeError("NumberField value must be a number.");
    }

    if (!Number.isSafeInteger(candidate)) {
      throw new RangeError("NumberField value must be a safe integer.");
    }

    return candidate === 0 ? 0 : candidate;
  }
}
