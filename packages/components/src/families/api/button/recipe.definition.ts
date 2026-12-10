import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { IButtonSurface } from "../../button/contracts/internal/button-surface.contract.js";
import { ButtonModel } from "../../button/runtime/button.model.js";
import type { ButtonOptionsType } from "../../button/types/button-options.type.js";

/**
 * @description The prepared Button definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a ButtonModel on the supplied scope and projects its flat surface.
 * @see [Button construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md#construction-and-ownership)
 */
export const ButtonDefinition: ComponentDefinition<
  ButtonOptionsType | undefined,
  IButtonSurface
> = Component.define({
  identity: { namespace: "protea", name: "button" },

  setup({ scope, options }) {
    const model = new ButtonModel(scope, options);
    const availability = model.availability;

    return {
      get isDisabled() {
        return availability.isDisabled;
      },

      setDisabled: availability.setDisabled.bind(availability),
      subscribeDisabledChange: availability.subscribeDisabledChange.bind(availability),
      activate: model.activate.bind(model),
      subscribeActivation: model.subscribeActivation.bind(model),
    };
  },
});
