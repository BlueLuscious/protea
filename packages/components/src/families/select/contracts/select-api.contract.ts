import type { SelectDefinition } from "../../../definitions/select/recipe.definition.js";
import type { SelectOptionsType } from "../types/select-options.type.js";
import type { SelectInstance } from "./select-instance.contract.js";

/** @description Creates independent Select instances with caller-owned lifetimes. */
export interface SelectApi {
  /** @description The prepared Select definition retained by instances from both creation entries. */
  readonly definition: typeof SelectDefinition;
  /**
   * @description Creates an active Select instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope, attempts
   * all registered releases and preserves the application-owned authority.
   * @param config - The ordered choices and application-owned authority.
   * @returns A new Select instance whose caller owns disposal.
   */
  readonly create: (config: SelectOptionsType) => SelectInstance;
}
