import { Component } from "@luscious-garden/protea-core";
import { SelectDefinition } from "./recipe.definition.js";
import type { SelectApi } from "../../select/contracts/select-api.contract.js";

/** @description Immutable public API for creating independent Select instances. */
export const Select = Object.freeze<SelectApi>({
  definition: SelectDefinition,

  create(config) {
    return Component.create(SelectDefinition, config);
  },
});

export type { SelectApi };
export { selectResultStatuses } from "../../select/constants/select-result-statuses.constant.js";
export type { SelectInstance } from "../../select/contracts/select-instance.contract.js";
export type { SelectOption } from "../../select/contracts/select-option.contract.js";
export type { SelectionAuthority } from "../../select/contracts/selection-authority.contract.js";
export type { SelectChangeType } from "../../select/types/select-change.type.js";
export type { SelectOptionsType } from "../../select/types/select-options.type.js";
export type { SelectResultStatusType } from "../../select/types/select-result-status.type.js";
export type { SelectResultType } from "../../select/types/select-result.type.js";
