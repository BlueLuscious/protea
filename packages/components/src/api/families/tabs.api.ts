import { Component } from "@luscious-garden/protea-core";
import type { TabsInstance } from "../../families/tabs/contracts/tabs-instance.contract.js";
import { TabsDefinition } from "../../families/tabs/definitions/tabs.definition.js";
import type { TabsApi } from "../contracts/families/tabs-api.contract.js";

/** @description Immutable public API for creating independent Tabs instances. */
export const Tabs = Object.freeze<TabsApi>({
  definition: TabsDefinition,

  create(options): TabsInstance {
    return Component.create(TabsDefinition, options);
  },
});

export type { TabsApi, TabsInstance };
export { tabsResultStatuses } from "../../families/tabs/constants/tabs-result-statuses.constant.js";
export type { TabOption } from "../../families/tabs/contracts/tab-option.contract.js";
export type { TabsChangeType } from "../../families/tabs/types/tabs-change.type.js";
export type { TabsOptionsType } from "../../families/tabs/types/tabs-options.type.js";
export type { TabsResultStatusType } from "../../families/tabs/types/tabs-result-status.type.js";
export type { TabsResultType } from "../../families/tabs/types/tabs-result.type.js";
