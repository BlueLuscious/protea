import { Component } from "@luscious-garden/protea-core";
import { SelectDefinition } from "../../families/select/definitions/select.definition.js";
import type { SelectApi } from "../contracts/families/select-api.contract.js";

/** @description Immutable public API for creating independent Select instances. */
export const Select = Object.freeze<SelectApi>({
  definition: SelectDefinition,

  create(config) {
    return Component.create(SelectDefinition, config);
  },
});

export type { SelectApi };
export { selectResultStatuses } from "../../families/select/constants/select-result-statuses.constant.js";
export type { SelectInstance } from "../../families/select/contracts/select-instance.contract.js";
export type { SelectOption } from "../../families/select/contracts/select-option.contract.js";
export type { SelectionAuthority } from "../../families/select/contracts/selection-authority.contract.js";
export type { SelectChangeType } from "../../families/select/types/select-change.type.js";
export type { SelectOptionsType } from "../../families/select/types/select-options.type.js";
export type { SelectResultStatusType } from "../../families/select/types/select-result-status.type.js";
export type { SelectResultType } from "../../families/select/types/select-result.type.js";
