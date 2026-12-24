import type { inputtableResultStatuses } from "../constants/inputtable-result-statuses.constant.js";

/** @description The closed set of normal confirmed-value request statuses. */
export type InputtableResultStatusType = typeof inputtableResultStatuses[keyof typeof inputtableResultStatuses];
