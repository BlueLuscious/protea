import type { progressibleResultStatuses } from "../constants/progressible-result-statuses.constant.js";

/** @description The closed set of normal progress report statuses. */
export type ProgressibleResultStatusType = typeof progressibleResultStatuses[keyof typeof progressibleResultStatuses];
