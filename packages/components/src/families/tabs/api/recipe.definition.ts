import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { ITabsSurface } from "../contracts/internal/tabs-surface.contract.js";
import { TabsModel } from "../runtime/tabs.model.js";
import type { TabsOptionsType } from "../types/tabs-options.type.js";

/**
 * @description The prepared Tabs definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [Tabs construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/tabs/index.md#construction-and-ownership)
 */
export const TabsDefinition: ComponentDefinition<TabsOptionsType, ITabsSurface> = Component.define({
  identity: { namespace: "protea", name: "tabs" },

  model: TabsModel,
});
