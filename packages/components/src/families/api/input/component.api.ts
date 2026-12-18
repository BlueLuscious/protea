import { Component } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../capabilities/inputting/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputApi } from "../../input/contracts/input-api.contract.js";
import type { InputOptionsType } from "../../input/types/input-options.type.js";
import { InputDefinition } from "./recipe.definition.js";

/** @description Immutable public API for creating independent generic Input instances. */
export const Input = Object.freeze<InputApi>({
  definition: InputDefinition,

  create<Value extends InputtableValueType>(options: InputOptionsType<Value>) {
    return Component.create<
      InputOptionsType<Value>,
      Inputtable<Value>
    >(InputDefinition, options);
  },
});

export type { InputApi };
export type { InputInstance } from "../../input/contracts/input-instance.contract.js";
export type { InputOptionsType };
