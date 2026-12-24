import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { Checkable } from "./checkable.contract.js";
import type { CheckableOptionsType } from "../types/checkable-options.type.js";

/** @description Creates checking capabilities with internal state or a borrowed synchronous authority. */
export interface CheckingApi extends CapabilityFactoryApi<Checkable, [options: CheckableOptionsType]> {}
