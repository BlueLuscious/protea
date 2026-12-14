import { Component } from "@luscious-garden/protea-core";
import { NumberFieldDefinition } from "./recipe.definition.js";
import type { NumberFieldApi } from "../../number-field/contracts/number-field-api.contract.js";

/** @description Immutable public API for creating independent NumberField instances. */
export const NumberField = Object.freeze<NumberFieldApi>({
  definition: NumberFieldDefinition,
  create(options) {
    return Component.create(NumberFieldDefinition, options);
  },
});

export type { NumberFieldApi };
export type { NumberFieldInstance } from "../../number-field/contracts/number-field-instance.contract.js";
export type { NumberFieldOptionsType } from "../../number-field/types/number-field-options.type.js";
export type { NumberFieldResultType } from "../../number-field/types/number-field-result.type.js";
export type { NumberFieldValueChangeType } from "../../number-field/types/number-field-value-change.type.js";
