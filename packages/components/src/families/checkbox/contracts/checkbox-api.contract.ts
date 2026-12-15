import type { CheckboxDefinition } from "../../api/checkbox/recipe.definition.js";
import type { CheckboxOptionsType } from "../types/checkbox-options.type.js";
import type { CheckboxInstance } from "./checkbox-instance.contract.js";

/** @description Creates independent Checkbox instances with caller-owned lifetimes. */
export interface CheckboxApi {
  /** @description The prepared Checkbox definition retained by instances from both creation entries. */
  readonly definition: typeof CheckboxDefinition;
  /**
   * @description Creates an active Checkbox instance with its own scope.
   * @remarks On setup failure, Core finalises the new scope and preserves the borrowed authority.
   * @param options - Checked-state configuration. The control mode is required.
   * @returns A new Checkbox instance whose caller owns disposal.
   */
  readonly create: (options: CheckboxOptionsType) => CheckboxInstance;
}
