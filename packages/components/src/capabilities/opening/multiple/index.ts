import type { MultipleOpeningApi } from "./contracts/multiple-opening-api.contract.js";
import { MultipleOpenableGroup } from "./runtime/multiple-openable-group.js";

/** @description Creates independent multiple opening groups. */
export const MultipleOpening = Object.freeze<MultipleOpeningApi>({
  create(scope, options) {
    return new MultipleOpenableGroup(scope, options);
  },
});

export type { MultipleOpeningApi };
export type { MultipleOpenableGroup } from "./contracts/multiple-openable-group.contract.js";
export type { MultipleOpenableGroupChangeType } from "./types/multiple-openable-group-change.type.js";
export type { MultipleOpenableGroupOptionsType } from "./types/multiple-openable-group-options.type.js";
export type { MultipleOpenableGroupResultType } from "./types/multiple-openable-group-result.type.js";
