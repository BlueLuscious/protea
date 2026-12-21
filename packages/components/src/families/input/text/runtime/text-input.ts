import { Component, ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../capabilities/inputting/runtime/internal/confirmed-value.js";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { TextInputInstance } from "../contracts/text-input-instance.contract.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";

/** @description An editor for an exact string value. */
export class TextInput extends ComponentBase<TextInputOptionsType | undefined> implements TextInputInstance {
  /** @description The shared logical identity of TextInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "text-input" });

  /**
   * @description Creates an active TextInput instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - Initial string configuration. Omission or undefined starts with an empty string.
   * @returns A new TextInput instance whose caller owns disposal.
   */
  static readonly create = (options?: TextInputOptionsType): TextInput => {
    return Component.create(TextInput, options);
  };

  /** @description The private confirmed value and its observation lifecycle. */
  readonly #confirmed: ConfirmedValue<string>;

  /** @description Requests an accepted domain value. */
  readonly requestValue: TextInputInstance["requestValue"];

  /** @description Registers observation of confirmed value changes. */
  readonly subscribeValueChange: TextInputInstance["subscribeValueChange"];

  /**
   * @description Captures the initial string and registers observation cleanup on the supplied scope.
   * @param context - The instance scope and initial string configuration.
   * Omitted options start with an empty string.
   * @throws {TypeError} If the options shape or initial value is invalid.
   */
  constructor(context: ComponentContext<TextInputOptionsType | undefined>) {
    super(context);

    const { scope, options } = context;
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
      TextInput.#validateValue,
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

Object.freeze(TextInput);
