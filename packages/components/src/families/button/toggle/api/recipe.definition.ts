import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { IToggleButtonSurface } from "../contracts/internal/toggle-button-surface.contract.js";
import { ToggleButtonModel } from "../runtime/toggle-button.model.js";
import type { ToggleButtonOptionsType } from "../types/toggle-button-options.type.js";

/**
 * @description The prepared ToggleButton definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [ToggleButton construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md#toggle-construction)
 */
export const ToggleButtonDefinition: ComponentDefinition<
  ToggleButtonOptionsType | undefined,
  IToggleButtonSurface
> = Component.define({
  identity: { namespace: "protea", name: "toggle-button" },

  model: ToggleButtonModel,
});
