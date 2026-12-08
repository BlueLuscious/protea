import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { ISelectSurface } from "../../families/select/contracts/internal/select-surface.contract.js";
import { SelectModel } from "../../families/select/runtime/select.model.js";
import type { SelectOptionsType } from "../../families/select/types/select-options.type.js";

/**
 * @description The prepared Select definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a SelectModel on the supplied scope and projects its flat surface.
 * @see [Select construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/select/index.md#construction-and-ownership)
 */
export const SelectDefinition: ComponentDefinition<SelectOptionsType, ISelectSurface> = Component.define({
  identity: { namespace: "protea", name: "select" },

  setup({ scope, options }) {
    const model = new SelectModel(scope, options);

    return {
      get options() {
        return model.options;
      },
      get selectedValue() {
        return model.selectedValue;
      },

      requestSelection: model.requestSelection.bind(model),
      subscribeSelectionChange: model.subscribeSelectionChange.bind(model),
    };
  },
});
