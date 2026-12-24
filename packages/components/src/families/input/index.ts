import type { InputApi } from "./primary/contracts/input-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { InputComponent } from "./primary/runtime/input.component.js";
import type { InputOptionsType } from "./primary/types/input-options.type.js";
import type { InputtableValueType } from "../../capabilities/inputting/primary/types/inputtable-value.type.js";

/** @description Immutable public API for creating independent Input instances. */
export const Input = Object.freeze({
  /**
   * @description Creates an independent Input on a Core-owned scope.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param options - The initial value and its synchronous admission predicate.
   * @returns The active Input component with its own lifetime.
   */
  create<Value extends InputtableValueType>(options: InputOptionsType<Value>): InputComponent<Value> {
    return Component.create<InputOptionsType<Value>, InputComponent<Value>>(InputComponent, options);
  },
} satisfies InputApi);

export { InputComponent } from "./primary/runtime/input.component.js";
export type { InputApi } from "./primary/contracts/input-api.contract.js";
export type { InputInstance } from "./primary/contracts/input-instance.contract.js";
export type { InputOptionsType } from "./primary/types/input-options.type.js";
export type { InputtableValueType } from "../../capabilities/inputting/primary/types/inputtable-value.type.js";
