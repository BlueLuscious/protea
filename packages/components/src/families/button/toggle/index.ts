import type { ToggleButtonApi } from "./contracts/toggle-button-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { ToggleButtonComponent } from "./runtime/toggle-button.component.js";
import type { ToggleButtonOptionsType } from "./types/toggle-button-options.type.js";

/** @description Immutable public API for creating independent ToggleButton instances. */
export const ToggleButton = Object.freeze({
  /**
   * @description Creates an independent ToggleButton on a Core-owned scope.
   * @param options - Optional initial availability and pressed state.
   * @returns The active ToggleButton component with its own lifetime.
   */
  create(options?: ToggleButtonOptionsType): ToggleButtonComponent {
    return Component.create(ToggleButtonComponent, options);
  },
} satisfies ToggleButtonApi);

export { ToggleButtonComponent } from "./runtime/toggle-button.component.js";
export type { ToggleButtonApi } from "./contracts/toggle-button-api.contract.js";
export type { ToggleButtonInstance } from "./contracts/toggle-button-instance.contract.js";
export type { ButtonDisabledChangeType } from "../shared/types/button-disabled-change.type.js";
export type { ToggleButtonOptionsType } from "./types/toggle-button-options.type.js";
export type { ToggleButtonPressedChangeType } from "./types/toggle-button-pressed-change.type.js";
export type { ToggleButtonResultType } from "./types/toggle-button-result.type.js";
