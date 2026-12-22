import type { TabsApi } from "./primary/contracts/tabs-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { TabsComponent } from "./primary/runtime/tabs.component.js";
import type { TabsOptionsType } from "./primary/types/tabs-options.type.js";

/** @description Immutable public API for creating independent Tabs instances. */
export const Tabs = Object.freeze({
  /**
   * @description Creates an independent Tabs on a Core-owned scope.
   * @param options - Fixed tab and panel associations and initial selection.
   * @returns The active Tabs component with its own lifetime.
   */
  create(options: TabsOptionsType): TabsComponent {
    return Component.create(TabsComponent, options);
  },
} satisfies TabsApi);

export { TabsComponent } from "./primary/runtime/tabs.component.js";
export type { TabsApi } from "./primary/contracts/tabs-api.contract.js";
export type { TabsInstance } from "./primary/contracts/tabs-instance.contract.js";
export { tabsResultStatuses } from "./primary/constants/tabs-result-statuses.constant.js";
export type { TabOption } from "./primary/contracts/tab-option.contract.js";
export type { TabsChangeType } from "./primary/types/tabs-change.type.js";
export type { TabsOptionsType } from "./primary/types/tabs-options.type.js";
export type { TabsResultStatusType } from "./primary/types/tabs-result-status.type.js";
export type { TabsResultType } from "./primary/types/tabs-result.type.js";
