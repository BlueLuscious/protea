import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { IToggleButtonSurface } from "../../../button/contracts/internal/toggle-button-surface.contract.js";
import { ToggleButtonModel } from "../../../button/runtime/toggle-button.model.js";
import type { ToggleButtonOptionsType } from "../../../button/types/toggle-button-options.type.js";

/**
 * @description The prepared ToggleButton definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a ToggleButtonModel on the supplied scope and projects its flat surface.
 * @see [ToggleButton construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md#toggle-construction)
 */
export const ToggleButtonDefinition: ComponentDefinition<
  ToggleButtonOptionsType | undefined,
  IToggleButtonSurface
> = Component.define({
  identity: { namespace: "protea", name: "toggle-button" },

  setup({ scope, options }) {
    const model = new ToggleButtonModel(scope, options);
    const availability = model.availability;

    return {
      get isPressed() {
        return model.isPressed;
      },
      get isDisabled() {
        return availability.isDisabled;
      },

      toggle: model.toggle.bind(model),
      subscribePressedChange: model.subscribePressedChange.bind(model),
      setDisabled: availability.setDisabled.bind(availability),
      subscribeDisabledChange: availability.subscribeDisabledChange.bind(availability),
    };
  },
});
