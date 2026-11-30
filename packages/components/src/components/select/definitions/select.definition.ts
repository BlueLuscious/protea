import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import type { ISelectSurface } from "../contracts/internal/select-surface.contract.js";
import type { SelectInstance } from "../contracts/select-instance.contract.js";
import { SelectModel } from "../runtime/select.model.js";
import type { SelectOptionsType } from "../types/select-options.type.js";

/**
 * @description The prepared Select definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a SelectModel on the supplied scope and projects its flat surface.
 * @see [Select construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/select/index.md#construction-and-ownership)
 */
export const SelectDefinition: SelectInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "select" },

  setup({ scope, options }: ComponentSetupContext<SelectOptionsType>): ISelectSurface {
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
