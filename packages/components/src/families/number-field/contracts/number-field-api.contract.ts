import type { NumberFieldDefinition } from "../../api/number-field/recipe.definition.js";
import type { NumberFieldOptionsType } from "../types/number-field-options.type.js";
import type { NumberFieldInstance } from "./number-field-instance.contract.js";

/** @description Creates independent NumberField instances with caller-owned lifetimes. */
export interface NumberFieldApi {
  /** @description The prepared NumberField definition retained by instances from both creation entries. */
  readonly definition: typeof NumberFieldDefinition;
  /**
   * @description Creates an active NumberField instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - Required configuration with an initial safe integer.
   * @returns A new NumberField instance whose caller owns disposal.
   * @throws {TypeError} If the options shape is invalid or the initial value is missing or non-numeric.
   * @throws {RangeError} If the initial number is not a safe integer.
   */
  readonly create: (options: NumberFieldOptionsType) => NumberFieldInstance;
}
