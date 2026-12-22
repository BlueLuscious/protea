import type { SelectApi } from "./primary/contracts/select-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { SelectComponent } from "./primary/runtime/select.component.js";
import type { SelectOptionsType } from "./primary/types/select-options.type.js";

/** @description Immutable public API for creating independent Select instances. */
export const Select = Object.freeze({
  /**
   * @description Creates an independent Select on a Core-owned scope.
   * @param options - Fixed options and the selection authority.
   * @returns The active Select component with its own lifetime.
   */
  create(options: SelectOptionsType): SelectComponent {
    return Component.create(SelectComponent, options);
  },
} satisfies SelectApi);

export { SelectComponent } from "./primary/runtime/select.component.js";
export type { SelectApi } from "./primary/contracts/select-api.contract.js";
export { selectResultStatuses } from "./primary/constants/select-result-statuses.constant.js";
export type { SelectInstance } from "./primary/contracts/select-instance.contract.js";
export type { SelectOption } from "./primary/contracts/select-option.contract.js";
export type { SelectionAuthority } from "./primary/contracts/selection-authority.contract.js";
export type { SelectChangeType } from "./primary/types/select-change.type.js";
export type { SelectOptionsType } from "./primary/types/select-options.type.js";
export type { SelectResultStatusType } from "./primary/types/select-result-status.type.js";
export type { SelectResultType } from "./primary/types/select-result.type.js";
