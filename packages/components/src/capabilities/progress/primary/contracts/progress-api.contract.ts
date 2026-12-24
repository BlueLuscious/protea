import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { Progressible } from "./progressible.contract.js";
import type { ProgressibleOptionsType } from "../types/progressible-options.type.js";

/** @description Creates independent determinate measurements with a fixed total and optional initial value. */
export interface ProgressApi extends CapabilityFactoryApi<Progressible, [options: ProgressibleOptionsType]> {}
