import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { ITabsSurface } from "../../families/tabs/contracts/internal/tabs-surface.contract.js";
import { TabsModel } from "../../families/tabs/runtime/tabs.model.js";
import type { TabsOptionsType } from "../../families/tabs/types/tabs-options.type.js";

/**
 * @description The prepared Tabs definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a TabsModel on the supplied scope and projects its flat surface.
 * @see [Tabs construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/tabs/index.md#construction-and-ownership)
 */
export const TabsDefinition: ComponentDefinition<TabsOptionsType, ITabsSurface> = Component.define({
  identity: { namespace: "protea", name: "tabs" },

  setup({ scope, options }) {
    const model = new TabsModel(scope, options);

    return {
      get tabs() {
        return model.tabs;
      },
      get activeTab() {
        return model.activeTab;
      },

      requestSelection: model.requestSelection.bind(model),
      subscribeSelectionChange: model.subscribeSelectionChange.bind(model),
    };
  },
});
