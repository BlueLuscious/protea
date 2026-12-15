import type { NumberInputDefinition } from "../../api/input/number/recipe.definition.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";
import type { NumberInputInstance } from "./number-input-instance.contract.js";

/** @description Creates independent NumberInput instances with caller-owned lifetimes. */
export interface NumberInputApi {
  /** @description The prepared NumberInput definition retained by instances from both creation entries. */
  readonly definition: typeof NumberInputDefinition;
  /**
   * @description Creates an active NumberInput instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - Required configuration with an initial safe integer.
   * @returns A new NumberInput instance whose caller owns disposal.
   * @throws {TypeError} If the options shape is invalid or the initial value is missing or non-numeric.
   * @throws {RangeError} If the initial number is not a safe integer.
   */
  readonly create: (options: NumberInputOptionsType) => NumberInputInstance;
}
