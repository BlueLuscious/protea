import { Component } from "@luscious-garden/protea-core";
import { SelectDefinition } from "../../../definitions/select/recipe.definition.js";
import type { SelectApi } from "../contracts/select-api.contract.js";

/** @description Immutable public API for creating independent Select instances. */
export const Select = Object.freeze<SelectApi>({
  definition: SelectDefinition,

  create(config) {
    return Component.create(SelectDefinition, config);
  },
});

export type { SelectApi };
export { selectResultStatuses } from "../constants/select-result-statuses.constant.js";
export type { SelectInstance } from "../contracts/select-instance.contract.js";
export type { SelectOption } from "../contracts/select-option.contract.js";
export type { SelectionAuthority } from "../contracts/selection-authority.contract.js";
export type { SelectChangeType } from "../types/select-change.type.js";
export type { SelectOptionsType } from "../types/select-options.type.js";
export type { SelectResultStatusType } from "../types/select-result-status.type.js";
export type { SelectResultType } from "../types/select-result.type.js";
