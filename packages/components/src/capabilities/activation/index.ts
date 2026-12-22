import { Activatable } from "./primary/runtime/activatable.js";
import type { ActivationApi } from "./primary/contracts/activation-api.contract.js";

/**
 * @description Immutable, stateless factory for scope-owned activation capabilities.
 */
export const Activation = Object.freeze<ActivationApi>({
  create(scope, options) {
    return new Activatable(scope, options);
  },
});

export type { ActivationApi };
export { activatableResultStatuses } from "./primary/constants/activatable-result-statuses.constant.js";
export type { Activatable } from "./primary/contracts/activatable.contract.js";
export type { ActivatableOptionsType } from "./primary/types/activatable-options.type.js";
export type { ActivatableResultStatusType } from "./primary/types/activatable-result-status.type.js";
export type { ActivatableResultType } from "./primary/types/activatable-result.type.js";
