import { Component } from "@luscious-garden/protea-core";
import { ButtonDefinition } from "../../../definitions/button/recipe.definition.js";
import type { ButtonApi } from "../contracts/button-api.contract.js";

/** @description Immutable public API for creating independent Button instances. */
export const Button = Object.freeze<ButtonApi>({
  definition: ButtonDefinition,

  create(options) {
    return Component.create(ButtonDefinition, options);
  },
});

export type { ButtonApi };
export type { ButtonInstance } from "../contracts/button-instance.contract.js";
export type { ButtonDisabledChangeType } from "../types/button-disabled-change.type.js";
export type { ButtonOptionsType } from "../types/button-options.type.js";
