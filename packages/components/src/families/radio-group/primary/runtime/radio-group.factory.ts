import type { RadioGroupFactoryApi } from "../contracts/radio-group-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { RadioGroupComponent } from "./radio-group.component.js";
import type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";

/** @description Convenience factory for RadioGroupComponent. */
export class RadioGroupFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent RadioGroup on a Core-owned scope.
   * @param options - Fixed options and the initial choice.
   * @returns The active RadioGroup component with its own lifetime.
   */
  static readonly create = (options: RadioGroupOptionsType): RadioGroupComponent => {
    return Component.create(RadioGroupComponent, options);
  };
}

Object.freeze(RadioGroupFactory satisfies RadioGroupFactoryApi);
