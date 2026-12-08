import type { SwitchDefinition } from "../../../definitions/switch/recipe.definition.js";
import type { SwitchOptionsType } from "../types/switch-options.type.js";
import type { SwitchInstance } from "./switch-instance.contract.js";

/** @description Creates independent Switch instances with caller-owned lifetimes. */
export interface SwitchApi {
  /** @description The prepared Switch definition retained by instances from both creation entries. */
  readonly definition: typeof SwitchDefinition;
  /**
   * @description Creates an active Switch instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope, attempts
   * all registered releases and preserves borrowed lifetimes.
   * @param options - Checked-state configuration. The control mode is required.
   * @returns A new Switch instance whose caller owns disposal.
   */
  readonly create: (options: SwitchOptionsType) => SwitchInstance;
}
