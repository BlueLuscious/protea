import { Component } from "@luscious-garden/protea-core";
import type { TabsInstance } from "../contracts/tabs-instance.contract.js";
import { TabsDefinition } from "../../../definitions/tabs/recipe.definition.js";
import type { TabsApi } from "../contracts/tabs-api.contract.js";

/** @description Immutable public API for creating independent Tabs instances. */
export const Tabs = Object.freeze<TabsApi>({
  definition: TabsDefinition,

  create(options): TabsInstance {
    return Component.create(TabsDefinition, options);
  },
});

export type { TabsApi, TabsInstance };
export { tabsResultStatuses } from "../constants/tabs-result-statuses.constant.js";
export type { TabOption } from "../contracts/tab-option.contract.js";
export type { TabsChangeType } from "../types/tabs-change.type.js";
export type { TabsOptionsType } from "../types/tabs-options.type.js";
export type { TabsResultStatusType } from "../types/tabs-result-status.type.js";
export type { TabsResultType } from "../types/tabs-result.type.js";
