import { Component } from "@luscious-garden/protea-core";
import { TextFieldDefinition } from "./recipe.definition.js";
import type { TextFieldApi } from "../../text-field/contracts/text-field-api.contract.js";

/** @description Immutable public API for creating independent TextField instances. */
export const TextField = Object.freeze<TextFieldApi>({
  definition: TextFieldDefinition,

  create(options) {
    return Component.create(TextFieldDefinition, options);
  },
});

export type { TextFieldApi };
export type { TextFieldInstance } from "../../text-field/contracts/text-field-instance.contract.js";
export type { TextFieldOptionsType } from "../../text-field/types/text-field-options.type.js";
export type { TextFieldResultType } from "../../text-field/types/text-field-result.type.js";
export type { TextFieldValueChangeType } from "../../text-field/types/text-field-value-change.type.js";
