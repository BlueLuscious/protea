import { ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import { ConfirmedValue } from "../../../../capabilities/inputting/primary/runtime/internal/confirmed-value.js";
import type { TextInputInstance } from "../contracts/text-input-instance.contract.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";
import { TextInputValidator } from "./internal/text-input.validator.js";

/** @description An editor for an exact string value. */
export class TextInputComponent extends ComponentBase<TextInputOptionsType | undefined> implements TextInputInstance {
  /** @description The shared logical identity of TextInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "text-input" });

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
    const initialValue = TextInputValidator.initial(options);
    const lifetime = new CapabilityLifetime(scope, "TextInput");

    this.#confirmed = new ConfirmedValue<string>(scope, lifetime, initialValue, TextInputValidator.validate);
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

}

Object.freeze(TextInputComponent);
