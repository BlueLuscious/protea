import type { TabsDefinition } from "../../../definitions/tabs/recipe.definition.js";
import type { TabsOptionsType } from "../types/tabs-options.type.js";
import type { TabsInstance } from "./tabs-instance.contract.js";

/** @description Creates independent Tabs instances with caller-owned lifetimes. */
export interface TabsApi {
  /** @description The prepared Tabs definition retained by instances from both creation entries. */
  readonly definition: typeof TabsDefinition;
  /**
   * @description Creates an active Tabs instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope and attempts
   * all registered releases.
   * @param options - The ordered associations and initial enabled tab key.
   * @returns A new Tabs instance whose caller owns disposal.
   */
  readonly create: (options: TabsOptionsType) => TabsInstance;
}
