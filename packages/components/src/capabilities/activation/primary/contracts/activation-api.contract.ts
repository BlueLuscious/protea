import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { Activatable } from "./activatable.contract.js";
import type { ActivatableOptionsType } from "../types/activatable-options.type.js";

/**
 * @description Creates independent activation capabilities within borrowed component lifetimes.
 * @remarks Captures an optional synchronous guard without invoking it during setup.
 * See [Activation](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/capabilities/activation/index.md).
 */
export interface ActivationApi extends CapabilityFactoryApi<Activatable, [options?: ActivatableOptionsType]> {}
