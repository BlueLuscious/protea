import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import type { ButtonInstance } from "../contracts/button-instance.contract.js";
import type { IButtonSurface } from "../contracts/internal/button-surface.contract.js";
import { ButtonModel } from "../runtime/button.model.js";
import type { ButtonOptionsType } from "../types/button-options.type.js";

/**
 * @description The prepared Button definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a ButtonModel on the supplied scope and projects its flat surface.
 * @see [Button construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/button/index.md#construction-and-ownership)
 */
export const ButtonDefinition: ButtonInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "button" },

  setup({ scope, options }: ComponentSetupContext<ButtonOptionsType | undefined>): IButtonSurface {
    const model = new ButtonModel(scope, options);

    return {
      get isDisabled() {
        return model.isDisabled;
      },

      setDisabled: model.setDisabled.bind(model),
      subscribeDisabledChange: model.subscribeDisabledChange.bind(model),

      activate: model.activate.bind(model),
      subscribeActivation: model.subscribeActivation.bind(model),
    };
  },
});
