import type { ComponentType } from "@luscious-garden/protea-core";
import type { TabsOptionsType } from "../types/tabs-options.type.js";
import type { TabsInstance } from "./tabs-instance.contract.js";

/** @description Creates independent Tabs instances with caller-owned lifetimes. */
export interface TabsApi extends ComponentType<TabsOptionsType, TabsInstance> {
  /**
   * @description Creates an active Tabs instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - The ordered associations and initial enabled tab key.
   * @returns A new Tabs instance whose caller owns disposal.
   */
  readonly create: (options: TabsOptionsType) => TabsInstance;
}
