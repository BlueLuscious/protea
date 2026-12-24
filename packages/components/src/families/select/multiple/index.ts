import { Component } from "@luscious-garden/protea-core";
import type { MultipleSelectApi } from "./contracts/multiple-select-api.contract.js";
import { MultipleSelectComponent } from "./runtime/multiple-select.component.js";
import type { MultipleSelectOptionsType } from "./types/multiple-select-options.type.js";

/** @description Immutable public API for creating independent MultipleSelect instances. */
export const MultipleSelect = Object.freeze({
  /**
   * @description Creates a MultipleSelect on an independent Core-owned scope.
   * @param options - Fixed choices and optional initial selection.
   * @returns The active MultipleSelect component with its own lifetime.
   */
  create(options: MultipleSelectOptionsType): MultipleSelectComponent {
    return Component.create(MultipleSelectComponent, options);
  },
} satisfies MultipleSelectApi);

export { multipleSelectResultStatuses } from "./constants/multiple-select-result-statuses.constant.js";
export { MultipleSelectComponent } from "./runtime/multiple-select.component.js";
export type { SelectOption } from "../shared/contracts/select-option.contract.js";
export type { MultipleSelectApi } from "./contracts/multiple-select-api.contract.js";
export type { MultipleSelectInstance } from "./contracts/multiple-select-instance.contract.js";
export type { MultipleSelectChangeType } from "./types/multiple-select-change.type.js";
export type { MultipleSelectOptionsType } from "./types/multiple-select-options.type.js";
export type { MultipleSelectResultStatusType } from "./types/multiple-select-result-status.type.js";
export type { MultipleSelectResultType } from "./types/multiple-select-result.type.js";
