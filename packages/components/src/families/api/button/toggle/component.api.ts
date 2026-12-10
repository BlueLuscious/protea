import { Component } from "@luscious-garden/protea-core";
import { ToggleButtonDefinition } from "./recipe.definition.js";
import type { ToggleButtonApi } from "../../../button/contracts/toggle-button-api.contract.js";

/** @description Immutable public API for creating independent ToggleButton instances. */
export const ToggleButton = Object.freeze<ToggleButtonApi>({
  definition: ToggleButtonDefinition,

  create(options) {
    return Component.create(ToggleButtonDefinition, options);
  },
});

export type { ToggleButtonApi };
export type { ToggleButtonInstance } from "../../../button/contracts/toggle-button-instance.contract.js";
export type { ButtonDisabledChangeType } from "../../../button/types/button-disabled-change.type.js";
export type { ToggleButtonOptionsType } from "../../../button/types/toggle-button-options.type.js";
export type { ToggleButtonPressedChangeType } from "../../../button/types/toggle-button-pressed-change.type.js";
export type { ToggleButtonResultType } from "../../../button/types/toggle-button-result.type.js";
