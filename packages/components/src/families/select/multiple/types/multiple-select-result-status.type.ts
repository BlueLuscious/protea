import type { multipleSelectResultStatuses } from "../constants/multiple-select-result-statuses.constant.js";

/** @description The closed set of normal multiple selection request statuses. */
export type MultipleSelectResultStatusType = typeof multipleSelectResultStatuses[keyof typeof multipleSelectResultStatuses];
