import { Component } from "@luscious-garden/protea-core";
import type { RadioGroupApi } from "../contracts/radio-group-api.contract.js";
import { RadioGroupDefinition } from "./recipe.definition.js";

/** @description Immutable public API for creating independent RadioGroup instances. */
export const RadioGroup = Object.freeze<RadioGroupApi>({
  definition: RadioGroupDefinition,
  create(options) {
    return Component.create(RadioGroupDefinition, options);
  },
});

export type { RadioGroupApi };
export { radioGroupResultStatuses } from "../constants/radio-group-result-statuses.constant.js";
export type { RadioChoice } from "../contracts/radio-choice.contract.js";
export type { RadioGroupInstance } from "../contracts/radio-group-instance.contract.js";
export type { RadioGroupChangeType } from "../types/radio-group-change.type.js";
export type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";
export type { RadioGroupResultStatusType } from "../types/radio-group-result-status.type.js";
export type { RadioGroupResultType } from "../types/radio-group-result.type.js";
