import type { SidebarDefinition } from "../../../definitions/sidebar/recipe.definition.js";
import type { SidebarOptionsType } from "../types/sidebar-options.type.js";
import type { SidebarInstance } from "./sidebar-instance.contract.js";

/** @description Creates independent Sidebar instances with caller-owned lifetimes. */
export interface SidebarApi {
  /** @description The prepared Sidebar definition retained by instances from both creation entries. */
  readonly definition: typeof SidebarDefinition;
  /**
   * @description Creates an active Sidebar instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope, attempts
   * all registered releases and preserves borrowed lifetimes.
   * @param options - Logical opening configuration. The control mode is required.
   * @returns A new Sidebar instance whose caller owns disposal.
   */
  readonly create: (options: SidebarOptionsType) => SidebarInstance;
}
