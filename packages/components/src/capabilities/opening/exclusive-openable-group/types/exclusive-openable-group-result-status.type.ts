import type { exclusiveOpenableGroupResultStatuses } from "../constants/exclusive-openable-group-result-statuses.constant.js";

/** @description A normal exclusive opening outcome status. */
export type ExclusiveOpenableGroupResultStatusType = typeof exclusiveOpenableGroupResultStatuses[keyof typeof exclusiveOpenableGroupResultStatuses];
