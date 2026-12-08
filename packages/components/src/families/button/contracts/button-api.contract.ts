import type { ButtonDefinition } from "../../../definitions/button/recipe.definition.js";
import type { ButtonOptionsType } from "../types/button-options.type.js";
import type { ButtonInstance } from "./button-instance.contract.js";

/** @description Creates independent Button instances with caller-owned lifetimes. */
export interface ButtonApi {
  /** @description The prepared Button definition retained by instances from both creation entries. */
  readonly definition: typeof ButtonDefinition;
  /**
   * @description Creates an active Button instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope, attempts
   * all registered releases and preserves borrowed lifetimes.
   * @param options - Initial availability. Omission or undefined starts enabled.
   * @returns A new Button instance whose caller owns disposal.
   */
  readonly create: (options?: ButtonOptionsType) => ButtonInstance;
}
