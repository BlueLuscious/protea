import { Component } from "@luscious-garden/protea-core";
import type { TabsInstance } from "../../tabs/contracts/tabs-instance.contract.js";
import { TabsDefinition } from "./recipe.definition.js";
import type { TabsApi } from "../../tabs/contracts/tabs-api.contract.js";

/** @description Immutable public API for creating independent Tabs instances. */
export const Tabs = Object.freeze<TabsApi>({
  definition: TabsDefinition,

  create(options): TabsInstance {
    return Component.create(TabsDefinition, options);
  },
});

export type { TabsApi, TabsInstance };
export { tabsResultStatuses } from "../../tabs/constants/tabs-result-statuses.constant.js";
export type { TabOption } from "../../tabs/contracts/tab-option.contract.js";
export type { TabsChangeType } from "../../tabs/types/tabs-change.type.js";
export type { TabsOptionsType } from "../../tabs/types/tabs-options.type.js";
export type { TabsResultStatusType } from "../../tabs/types/tabs-result-status.type.js";
export type { TabsResultType } from "../../tabs/types/tabs-result.type.js";
