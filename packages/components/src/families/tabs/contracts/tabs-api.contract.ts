import type { TabsDefinition } from "../../../definitions/tabs/recipe.definition.js";
import type { TabsOptionsType } from "../types/tabs-options.type.js";
import type { TabsInstance } from "./tabs-instance.contract.js";

/** @description Creates independent Tabs instances with caller-owned lifetimes. */
export interface TabsApi {
  /** @description The prepared Tabs definition retained by instances from both creation entries. */
  readonly definition: typeof TabsDefinition;
  /**
   * @description Creates an active Tabs instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - The ordered associations and initial enabled tab key.
   * @returns A new Tabs instance whose caller owns disposal.
   */
  readonly create: (options: TabsOptionsType) => TabsInstance;
}
