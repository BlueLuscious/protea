import type { ComponentContext, ComponentIdentity } from "@luscious-garden/protea-core";
import { numberSigns } from "../../shared/constants/number-signs.constant.js";
import { NumericInputBase } from "../../shared/runtime/internal/numeric-input.base.js";
import type { PositiveNumberInputOptionsType } from "../types/positive-number-input-options.type.js";

/** @description An editor for one confirmed number strictly greater than zero. */
export class PositiveNumberInputComponent extends NumericInputBase<PositiveNumberInputOptionsType> {
  /** @description The shared logical identity of PositiveNumberInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "positive-number-input" });

  /**
   * @description Captures the initial number with a fixed strictly positive sign.
   * @param context - The instance scope and numeric configuration.
   * @throws {TypeError} If the options are invalid or attempt to set a sign.
   * @throws {RangeError} If the initial number violates the selected domain or is zero or negative.
   */
  constructor(context: ComponentContext<PositiveNumberInputOptionsType>) {
    super(context, "PositiveNumberInput", numberSigns.positive);
  }
}

Object.freeze(PositiveNumberInputComponent);
