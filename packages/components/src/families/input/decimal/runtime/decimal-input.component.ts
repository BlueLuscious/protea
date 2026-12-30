import { ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../capabilities/inputting/primary/runtime/internal/confirmed-value.js";
import { CapabilityLifetime } from "../../../../capabilities/shared/runtime/capability-lifetime.js";
import type { DecimalInputInstance } from "../contracts/decimal-input-instance.contract.js";
import { DecimalValueValidator } from "../rules/runtime/internal/decimal-value.validator.js";
import type { DecimalInputOptionsType } from "../types/decimal-input-options.type.js";

/** @description An editor for one confirmed exact decimal value. */
export class DecimalInputComponent extends ComponentBase<DecimalInputOptionsType> implements DecimalInputInstance {
  /** @description The shared logical identity of DecimalInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "decimal-input" });
  /** @description The owned decimal text and its observation lifecycle on the Core scope. */
  readonly #confirmed: ConfirmedValue<string>;

  /** @description Requests admitted decimal text and delivers future changes. */
  readonly requestValue: DecimalInputInstance["requestValue"];

  /** @description Registers an independent observation of future effective changes. */
  readonly subscribeValueChange: DecimalInputInstance["subscribeValueChange"];

  /**
   * @description Captures the decimal policy and initial value on the supplied scope.
   * @param context - The Core scope, identity and caller-supplied options.
   * @throws {TypeError} If the options, selectors or required value have an invalid type.
   * @throws {RangeError} If the initial string fails the decimal syntax, scale or sign rule.
   */
  constructor(context: ComponentContext<DecimalInputOptionsType>) {
    super(context);

    const { scope, options } = context;
    const prepareDecimal = DecimalValueValidator.prepare(options);
    const prepare = (value: unknown): string => {
      if (typeof value !== "string") {
        throw new TypeError("DecimalInput value must be a string.");
      }

      const prepared = prepareDecimal(value);
      if (prepared === undefined) {
        throw new RangeError("DecimalInput value does not satisfy the decimal rules.");
      }

      return prepared;
    };

    const initialValue = prepare(options.initialValue);
    const lifetime = new CapabilityLifetime(scope, "DecimalInput");
    this.#confirmed = new ConfirmedValue<string>(scope, lifetime, initialValue, prepare);
    this.requestValue = this.#confirmed.requestValue.bind(this.#confirmed);
    this.subscribeValueChange = this.#confirmed.subscribeValueChange.bind(this.#confirmed);
  }

  /**
   * @description Reads the last confirmed decimal, including after finalisation.
   * @returns The committed decimal text with its scale.
   */
  get value(): string {
    return this.#confirmed.value;
  }
}

Object.freeze(DecimalInputComponent);
