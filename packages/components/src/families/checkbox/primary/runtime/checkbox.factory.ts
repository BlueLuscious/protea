import type { CheckboxFactoryApi } from "../contracts/checkbox-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { CheckboxComponent } from "./checkbox.component.js";
import type { CheckboxOptionsType } from "../types/checkbox-options.type.js";

/** @description Convenience factory for CheckboxComponent. */
export class CheckboxFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Checkbox on a Core-owned scope.
   * @param options - Internal or external checked-state configuration.
   * @returns The active Checkbox component with its own lifetime.
   */
  static readonly create = (options: CheckboxOptionsType): CheckboxComponent => {
    return Component.create(CheckboxComponent, options);
  };
}

Object.freeze(CheckboxFactory satisfies CheckboxFactoryApi);
