import type { ComponentScope } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../shared/runtime/confirmed-value.js";
import type { TextFieldOptionsType } from "../types/text-field-options.type.js";

/** @description The internal TextField model for an exact string value. */
export class TextFieldModel extends ConfirmedValue<string> {
  /**
   * @description Captures the initial string and registers observation cleanup on the supplied scope.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - Initial string configuration. Omission or undefined starts with an empty string.
   * @throws {TypeError} If the options shape or initial value is invalid.
   */
  constructor(scope: ComponentScope, options?: TextFieldOptionsType) {
    if (options !== undefined && (options === null || typeof options !== "object" || Array.isArray(options))) {
      throw new TypeError("TextField options must be an object.");
    }

    const initialValue = options?.initialValue;
    if (initialValue !== undefined && typeof initialValue !== "string") {
      throw new TypeError("Initial TextField value must be a string.");
    }

    super(scope, initialValue ?? "", TextFieldModel.#validateValue);
  }

  /**
   * @description Validates a text value request.
   * @param candidate - The supplied value.
   * @returns The exact string.
   * @throws {TypeError} If the supplied value is not a primitive string.
   */
  static #validateValue(candidate: unknown): string {
    if (typeof candidate !== "string") {
      throw new TypeError("TextField value must be a string.");
    }

    return candidate;
  }
}
