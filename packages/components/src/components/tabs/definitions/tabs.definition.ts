import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import type { ITabsSurface } from "../contracts/internal/tabs-surface.contract.js";
import type { TabsInstance } from "../contracts/tabs-instance.contract.js";
import { TabsModel } from "../runtime/tabs.model.js";
import type { TabsOptionsType } from "../types/tabs-options.type.js";

/**
 * @description The prepared Tabs definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a TabsModel on the supplied scope and projects its flat surface.
 * @see [Tabs construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/tabs/index.md#construction-and-ownership)
 */
export const TabsDefinition: TabsInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "tabs" },

  setup({ scope, options }: ComponentSetupContext<TabsOptionsType>): ITabsSurface {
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
