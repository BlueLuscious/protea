import { Component } from "@luscious-garden/protea-core";
import type { RadioGroupApi } from "../../radio-group/contracts/radio-group-api.contract.js";
import { RadioGroupDefinition } from "./recipe.definition.js";

/** @description Immutable public API for creating independent RadioGroup instances. */
export const RadioGroup = Object.freeze<RadioGroupApi>({
  definition: RadioGroupDefinition,
  create(options) {
    return Component.create(RadioGroupDefinition, options);
  },
});

export type { RadioGroupApi };
export { radioGroupResultStatuses } from "../../radio-group/constants/radio-group-result-statuses.constant.js";
export type { RadioChoice } from "../../radio-group/contracts/radio-choice.contract.js";
export type { RadioGroupInstance } from "../../radio-group/contracts/radio-group-instance.contract.js";
export type { RadioGroupChangeType } from "../../radio-group/types/radio-group-change.type.js";
export type { RadioGroupOptionsType } from "../../radio-group/types/radio-group-options.type.js";
export type { RadioGroupResultStatusType } from "../../radio-group/types/radio-group-result-status.type.js";
export type { RadioGroupResultType } from "../../radio-group/types/radio-group-result.type.js";
