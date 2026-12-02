import { Progressible } from "../../capabilities/progressible/runtime/progressible.js";
import type { ProgressApi } from "../contracts/capabilities/progress-api.contract.js";

/** @description Immutable stateless factory for determinate progress within a borrowed lifetime. */
export const Progress = Object.freeze<ProgressApi>({
  create(scope, options) {
    return new Progressible(scope, options);
  },
});

export type { ProgressApi };
export { progressibleResultStatuses } from "../../capabilities/progressible/constants/progressible-result-statuses.constant.js";
export type { Progressible } from "../../capabilities/progressible/contracts/progressible.contract.js";
export type { ProgressibleChangeType } from "../../capabilities/progressible/types/progressible-change.type.js";
export type { ProgressibleOptionsType } from "../../capabilities/progressible/types/progressible-options.type.js";
export type { ProgressibleResultStatusType } from "../../capabilities/progressible/types/progressible-result-status.type.js";
export type { ProgressibleResultType } from "../../capabilities/progressible/types/progressible-result.type.js";
