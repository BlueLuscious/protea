import type { InputFactoryApi } from "../contracts/input-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { InputComponent } from "./input.component.js";
import type { InputOptionsType } from "../types/input-options.type.js";
import type { InputtableValueType } from "../../../../capabilities/inputting/primary/types/inputtable-value.type.js";

/** @description Convenience factory for InputComponent. */
export class InputFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Input on a Core-owned scope.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param options - The initial value and its synchronous admission predicate.
   * @returns The active Input component with its own lifetime.
   */
  static readonly create = <Value extends InputtableValueType>(options: InputOptionsType<Value>): InputComponent<Value> => {
    return Component.create<InputOptionsType<Value>, InputComponent<Value>>(InputComponent, options);
  };
}

Object.freeze(InputFactory satisfies InputFactoryApi);
