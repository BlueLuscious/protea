import { Component } from "@luscious-garden/protea-core";
import { NumberInputDefinition } from "./recipe.definition.js";
import type { NumberInputApi } from "../../../input/contracts/number-input-api.contract.js";

/** @description Immutable public API for creating independent NumberInput instances. */
export const NumberInput = Object.freeze<NumberInputApi>({
  definition: NumberInputDefinition,
  create(options) {
    return Component.create(NumberInputDefinition, options);
  },
});

export type { NumberInputApi };
export type { NumberInputInstance } from "../../../input/contracts/number-input-instance.contract.js";
export type { NumberInputOptionsType } from "../../../input/types/number-input-options.type.js";
export type { NumberInputResultType } from "../../../input/types/number-input-result.type.js";
export type { NumberInputValueChangeType } from "../../../input/types/number-input-value-change.type.js";
