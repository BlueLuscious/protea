import type { ToggleButtonDefinition } from "../../api/button/toggle/recipe.definition.js";
import type { ToggleButtonOptionsType } from "../types/toggle-button-options.type.js";
import type { ToggleButtonInstance } from "./toggle-button-instance.contract.js";

/** @description Creates independent ToggleButton instances with caller-owned lifetimes. */
export interface ToggleButtonApi {
  /** @description The prepared ToggleButton definition retained by instances from both creation entries. */
  readonly definition: typeof ToggleButtonDefinition;
  /**
   * @description Creates an active ToggleButton instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - Initial pressed state and availability. Omission or undefined starts unpressed and enabled.
   * @returns A new ToggleButton instance whose caller owns disposal.
   */
  readonly create: (options?: ToggleButtonOptionsType) => ToggleButtonInstance;
}
