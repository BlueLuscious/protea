import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { IRadioGroupSurface } from "../../radio-group/contracts/internal/radio-group-surface.contract.js";
import { RadioGroupModel } from "../../radio-group/runtime/radio-group.model.js";
import type { RadioGroupOptionsType } from "../../radio-group/types/radio-group-options.type.js";

/**
 * @description The prepared RadioGroup definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a RadioGroupModel on the supplied scope and projects its flat surface.
 * @see [RadioGroup construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/radio-group/index.md#construction-and-ownership)
 */
export const RadioGroupDefinition: ComponentDefinition<RadioGroupOptionsType, IRadioGroupSurface> = Component.define({
  identity: { namespace: "protea", name: "radio-group" },

  setup({ scope, options }) {
    const model = new RadioGroupModel(scope, options);

    return {
      get choices() {
        return model.choices;
      },
      get selectedKey() {
        return model.selectedKey;
      },

      requestSelection: model.requestSelection.bind(model),
      subscribeSelectionChange: model.subscribeSelectionChange.bind(model),
    };
  },
});
