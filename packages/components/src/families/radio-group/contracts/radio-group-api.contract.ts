import type { RadioGroupDefinition } from "../../api/radio-group/recipe.definition.js";
import type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";
import type { RadioGroupInstance } from "./radio-group-instance.contract.js";

/** @description Creates independent RadioGroup instances with caller-owned lifetimes. */
export interface RadioGroupApi {
  /** @description The prepared RadioGroup definition retained by instances from both creation entries. */
  readonly definition: typeof RadioGroupDefinition;
  /**
   * @description Creates an active RadioGroup instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - The ordered choices and optional initial selection.
   * @returns A new RadioGroup instance whose caller owns disposal.
   */
  readonly create: (options: RadioGroupOptionsType) => RadioGroupInstance;
}
