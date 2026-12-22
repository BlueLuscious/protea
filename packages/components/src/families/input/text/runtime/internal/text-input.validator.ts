import { OptionsValidator } from "../../../../../shared/runtime/options.validator.js";
import type { TextInputOptionsType } from "../../types/text-input-options.type.js";

/** @description Validates and prepares the string input domain. */
export class TextInputValidator {
  /**
   * @description Validates optional options and supplies an empty string when the initial value is omitted.
   * @param options - The borrowed options for TextInput.
   * @returns The exact string supplied by the caller.
   */
  static initial(options?: TextInputOptionsType): string {
    if (options !== undefined) {
      OptionsValidator.requireNonArrayObject(options, "TextInput options must be an object.");
    }

    const initialValue = options?.initialValue;
    if (initialValue !== undefined && typeof initialValue !== "string") {
      throw new TypeError("Initial TextInput value must be a string.");
    }

    return initialValue ?? "";
  }

  /**
   * @description Confirms that the candidate is within the string input domain.
   * @param candidate - The untrusted requested value.
   * @returns The exact string supplied by the caller.
   * @throws {TypeError} The candidate is not a string.
   */
  static validate(candidate: unknown): string {
    if (typeof candidate !== "string") {
      throw new TypeError("TextInput value must be a string.");
    }

    return candidate;
  }
}
