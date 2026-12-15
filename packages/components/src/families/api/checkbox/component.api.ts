import { Component } from "@luscious-garden/protea-core";
import type { CheckboxApi } from "../../checkbox/contracts/checkbox-api.contract.js";
import { CheckboxDefinition } from "./recipe.definition.js";

/** @description Immutable public API for creating independent Checkbox instances. */
export const Checkbox = Object.freeze<CheckboxApi>({
  definition: CheckboxDefinition,
  create(options) {
    return Component.create(CheckboxDefinition, options);
  },
});

export type { CheckboxApi };
export type { CheckboxInstance } from "../../checkbox/contracts/checkbox-instance.contract.js";
export type { CheckboxOptionsType } from "../../checkbox/types/checkbox-options.type.js";
