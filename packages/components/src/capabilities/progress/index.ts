import { Progressible } from "./primary/runtime/progressible.js";
import type { ProgressApi } from "./primary/contracts/progress-api.contract.js";

/** @description Immutable stateless factory for determinate progress within a borrowed lifetime. */
export const Progress = Object.freeze<ProgressApi>({
  create(scope, options) {
    return new Progressible(scope, options);
  },
});

export type { ProgressApi };
export { progressibleResultStatuses } from "./primary/constants/progressible-result-statuses.constant.js";
export type { Progressible } from "./primary/contracts/progressible.contract.js";
export type { ProgressibleChangeType } from "./primary/types/progressible-change.type.js";
export type { ProgressibleOptionsType } from "./primary/types/progressible-options.type.js";
export type { ProgressibleResultStatusType } from "./primary/types/progressible-result-status.type.js";
export type { ProgressibleResultType } from "./primary/types/progressible-result.type.js";
