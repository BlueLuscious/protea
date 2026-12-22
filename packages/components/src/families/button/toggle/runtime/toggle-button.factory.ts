import type { ToggleButtonFactoryApi } from "../contracts/toggle-button-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { ToggleButtonComponent } from "./toggle-button.component.js";
import type { ToggleButtonOptionsType } from "../types/toggle-button-options.type.js";

/** @description Convenience factory for ToggleButtonComponent. */
export class ToggleButtonFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent ToggleButton on a Core-owned scope.
   * @param options - Optional initial availability and pressed state.
   * @returns The active ToggleButton component with its own lifetime.
   */
  static readonly create = (options?: ToggleButtonOptionsType): ToggleButtonComponent => {
    return Component.create(ToggleButtonComponent, options);
  };
}

Object.freeze(ToggleButtonFactory satisfies ToggleButtonFactoryApi);
