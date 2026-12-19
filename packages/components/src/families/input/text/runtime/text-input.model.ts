import type { ComponentScope } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../capabilities/inputting/runtime/internal/confirmed-value.js";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";

/** @description The internal TextInput model for an exact string value. */
export class TextInputModel extends ConfirmedValue<string> {
  /**
   * @description Captures the initial string and registers observation cleanup on the supplied scope.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - Initial string configuration. Omission or undefined starts with an empty string.
   * @throws {TypeError} If the options shape or initial value is invalid.
   */
  constructor(scope: ComponentScope, options?: TextInputOptionsType) {
    if (options !== undefined && (options === null || typeof options !== "object" || Array.isArray(options))) {
      throw new TypeError("TextInput options must be an object.");
    }

    const initialValue = options?.initialValue;
    if (initialValue !== undefined && typeof initialValue !== "string") {
      throw new TypeError("Initial TextInput value must be a string.");
    }

    super(scope, new CapabilityLifetime(scope, "TextInput"), initialValue ?? "", TextInputModel.#validateValue);
  }

  /**
   * @description Validates a text value request.
   * @param candidate - The supplied value.
   * @returns The exact string.
   * @throws {TypeError} If the supplied value is not a primitive string.
   */
  static #validateValue(candidate: unknown): string {
    if (typeof candidate !== "string") {
      throw new TypeError("TextInput value must be a string.");
    }

    return candidate;
  }
}
