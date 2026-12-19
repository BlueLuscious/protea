import { Component } from "@luscious-garden/protea-core";
import { ToggleButtonDefinition } from "./recipe.definition.js";
import type { ToggleButtonApi } from "../contracts/toggle-button-api.contract.js";

/** @description Immutable public API for creating independent ToggleButton instances. */
export const ToggleButton = Object.freeze<ToggleButtonApi>({
  definition: ToggleButtonDefinition,

  create(options) {
    return Component.create(ToggleButtonDefinition, options);
  },
});

export type { ToggleButtonApi };
export type { ToggleButtonInstance } from "../contracts/toggle-button-instance.contract.js";
export type { ButtonDisabledChangeType } from "../../shared/types/button-disabled-change.type.js";
export type { ToggleButtonOptionsType } from "../types/toggle-button-options.type.js";
export type { ToggleButtonPressedChangeType } from "../types/toggle-button-pressed-change.type.js";
export type { ToggleButtonResultType } from "../types/toggle-button-result.type.js";
