import type { ButtonFactoryApi } from "../contracts/button-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { ButtonComponent } from "./button.component.js";
import type { ButtonOptionsType } from "../types/button-options.type.js";

/** @description Convenience factory for ButtonComponent. */
export class ButtonFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Button on a Core-owned scope.
   * @param options - Optional initial availability. Omission starts enabled.
   * @returns The active Button component with its own lifetime.
   */
  static readonly create = (options?: ButtonOptionsType): ButtonComponent => {
    return Component.create(ButtonComponent, options);
  };
}

Object.freeze(ButtonFactory satisfies ButtonFactoryApi);
