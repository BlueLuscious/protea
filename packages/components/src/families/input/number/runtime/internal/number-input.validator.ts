import { OptionsValidator } from "../../../../../shared/runtime/options.validator.js";
import type { NumberInputOptionsType } from "../../types/number-input-options.type.js";

/** @description Validates and prepares the safe-integer input domain. */
export class NumberInputValidator {
  /**
   * @description Validates the supplied options and prepares their required initial value.
   * @param options - The borrowed options for NumberInput.
   * @returns The safe integer with zero normalised.
   */
  static initial(options: NumberInputOptionsType): number {
    OptionsValidator.requireNonArrayObject(options, "NumberInput options must be an object with an initial value.");

    return NumberInputValidator.validate(options.initialValue);
  }

  /**
   * @description Confirms that the candidate is within the safe-integer input domain.
   * @param candidate - The untrusted requested value.
   * @returns The safe integer with zero normalised.
   * @throws {TypeError} The candidate is not a number.
   * @throws {RangeError} The candidate is not a safe integer.
   */
  static validate(candidate: unknown): number {
    if (typeof candidate !== "number") {
      throw new TypeError("NumberInput value must be a number.");
    }

    if (!Number.isSafeInteger(candidate)) {
      throw new RangeError("NumberInput value must be a safe integer.");
    }

    return candidate === 0 ? 0 : candidate;
  }
}
