import { Component } from "@luscious-garden/protea-core";
import { TextInputDefinition } from "./recipe.definition.js";
import type { TextInputApi } from "../../../input/contracts/text-input-api.contract.js";

/** @description Immutable public API for creating independent TextInput instances. */
export const TextInput = Object.freeze<TextInputApi>({
  definition: TextInputDefinition,

  create(options) {
    return Component.create(TextInputDefinition, options);
  },
});

export type { TextInputApi };
export type { TextInputInstance } from "../../../input/contracts/text-input-instance.contract.js";
export type { TextInputOptionsType } from "../../../input/types/text-input-options.type.js";
export type { TextInputResultType } from "../../../input/types/text-input-result.type.js";
export type { TextInputValueChangeType } from "../../../input/types/text-input-value-change.type.js";
