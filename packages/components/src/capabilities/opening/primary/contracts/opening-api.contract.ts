import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { Openable } from "./openable.contract.js";
import type { OpenableOptionsType } from "../types/openable-options.type.js";

/** @description Creates opening capabilities with internal state or a borrowed synchronous authority. */
export interface OpeningApi extends CapabilityFactoryApi<Openable, [options: OpenableOptionsType]> {}
