import type { ComponentContext, ComponentIdentity } from "@luscious-garden/protea-core";
import { NumericInputBase } from "../../shared/runtime/internal/numeric-input.base.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";

/** @description An editor for one confirmed number with configurable domain and sign. */
export class NumberInputComponent extends NumericInputBase<NumberInputOptionsType> {
  /** @description The shared logical identity of NumberInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "number-input" });

  /**
   * @description Validates the options and captures the initial number on the supplied scope.
   * @param context - The instance scope and numeric configuration.
   * @throws {TypeError} If the options, selectors or required initial value have an invalid type.
   * @throws {RangeError} If the initial number violates the configured domain or sign.
   */
  constructor(context: ComponentContext<NumberInputOptionsType>) {
    super(context, "NumberInput");
  }

  /**
   * @description Reads the last confirmed value, including after finalisation.
   * @returns The last committed number.
   */
  override get value(): number {
    return super.value;
  }
}

Object.freeze(NumberInputComponent);
