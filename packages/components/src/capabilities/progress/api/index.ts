import { Progressible } from "../runtime/progressible.js";
import type { ProgressApi } from "../contracts/progress-api.contract.js";

/** @description Immutable stateless factory for determinate progress within a borrowed lifetime. */
export const Progress = Object.freeze<ProgressApi>({
  create(scope, options) {
    return new Progressible(scope, options);
  },
});

export type { ProgressApi };
export { progressibleResultStatuses } from "../constants/progressible-result-statuses.constant.js";
export type { Progressible } from "../contracts/progressible.contract.js";
export type { ProgressibleChangeType } from "../types/progressible-change.type.js";
export type { ProgressibleOptionsType } from "../types/progressible-options.type.js";
export type { ProgressibleResultStatusType } from "../types/progressible-result-status.type.js";
export type { ProgressibleResultType } from "../types/progressible-result.type.js";
