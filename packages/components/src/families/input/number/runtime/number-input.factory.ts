import type { NumberInputFactoryApi } from "../contracts/number-input-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { NumberInputComponent } from "./number-input.component.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";

/** @description Convenience factory for NumberInputComponent. */
export class NumberInputFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent NumberInput on a Core-owned scope.
   * @param options - The initial safe-integer value.
   * @returns The active NumberInput component with its own lifetime.
   */
  static readonly create = (options: NumberInputOptionsType): NumberInputComponent => {
    return Component.create(NumberInputComponent, options);
  };
}

Object.freeze(NumberInputFactory satisfies NumberInputFactoryApi);
