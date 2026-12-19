import type { ComponentScope } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../capabilities/inputting/runtime/internal/confirmed-value.js";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { ITextInputSurface } from "../contracts/internal/text-input-surface.contract.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";

/** @description The internal TextInput model for an exact string value. */
export class TextInputModel implements ITextInputSurface {
  /** @description The private confirmed value and its observation lifecycle. */
  readonly #confirmed: ConfirmedValue<string>;
  /** @description Requests an accepted domain value. */
  readonly requestValue: ITextInputSurface["requestValue"];
  /** @description Registers observation of confirmed value changes. */
  readonly subscribeValueChange: ITextInputSurface["subscribeValueChange"];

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

    this.#confirmed = new ConfirmedValue<string>(
      scope,
      new CapabilityLifetime(scope, "TextInput"),
      initialValue ?? "",
      TextInputModel.#validateValue,
    );
    this.requestValue = this.#confirmed.requestValue.bind(this.#confirmed);
    this.subscribeValueChange = this.#confirmed.subscribeValueChange.bind(this.#confirmed);
  }

  /**
   * @description Reads the last confirmed value, including after finalisation.
   * @returns The last committed string.
   */
  get value(): string {
    return this.#confirmed.value;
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
