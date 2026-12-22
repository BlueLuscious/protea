import type { radioGroupResultStatuses } from "../constants/radio-group-result-statuses.constant.js";

/** @description The closed set of normal radio group selection request statuses. */
export type RadioGroupResultStatusType = typeof radioGroupResultStatuses[keyof typeof radioGroupResultStatuses];
