import { ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../capabilities/inputting/primary/runtime/internal/confirmed-value.js";
import type { TInputtableDenial } from "../../../../capabilities/inputting/primary/types/internal/inputtable-denial.type.js";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { ColourInputInstance } from "../contracts/colour-input-instance.contract.js";
import type { ColourInputOptionsType } from "../types/colour-input-options.type.js";
import { ColourInputValidator } from "./internal/colour-input.validator.js";

/** @description An editor for one confirmed opaque sRGB colour. */
export class ColourInputComponent extends ComponentBase<ColourInputOptionsType> implements ColourInputInstance {
  /** @description The shared logical identity of ColourInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "colour-input" });
  /** @description The owned canonical colour and observers on the Core scope. */
  readonly #confirmed: ConfirmedValue<string, TInputtableDenial>;

  /** @description Requests a colour and synchronously notifies observers of an effective change. */
  readonly requestValue: ColourInputInstance["requestValue"];

  /** @description Registers an independent observation of future confirmed colours. */
  readonly subscribeValueChange: ColourInputInstance["subscribeValueChange"];

  /**
   * @description Captures the initial colour before acquiring observation state.
   * @param context - The Core scope, identity and caller-supplied options.
   * @throws {TypeError} If the options are invalid or the initial value is not a string.
   * @throws {RangeError} If the initial string lies outside the colour domain.
   */
  constructor(context: ComponentContext<ColourInputOptionsType>) {
    super(context);

    const { scope, options } = context;
    const initialValue = ColourInputValidator.initial(options);
    const lifetime = new CapabilityLifetime(scope, "ColourInput");

    this.#confirmed = new ConfirmedValue(scope, lifetime, initialValue, ColourInputValidator.prepare);
    this.requestValue = this.#confirmed.requestValue.bind(this.#confirmed);
    this.subscribeValueChange = this.#confirmed.subscribeValueChange.bind(this.#confirmed);
  }

  /**
   * @description Reads the last confirmed colour, including after finalisation.
   * @returns The canonical lower-case hexadecimal colour.
   */
  get value(): string {
    return this.#confirmed.value;
  }
}

Object.freeze(ColourInputComponent);
