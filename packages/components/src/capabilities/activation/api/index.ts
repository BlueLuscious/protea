import { Activatable } from "../runtime/activatable.js";
import type { ActivationApi } from "../contracts/activation-api.contract.js";

/**
 * @description Immutable, stateless factory for scope-owned activation capabilities.
 */
export const Activation = Object.freeze<ActivationApi>({
  create(scope, options) {
    return new Activatable(scope, options);
  },
});

export type { ActivationApi };
export { activatableResultStatuses } from "../constants/activatable-result-statuses.constant.js";
export type { Activatable } from "../contracts/activatable.contract.js";
export type { ActivatableOptionsType } from "../types/activatable-options.type.js";
export type { ActivatableResultStatusType } from "../types/activatable-result-status.type.js";
export type { ActivatableResultType } from "../types/activatable-result.type.js";
