import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { TemporalInputOptionsType } from "../types/temporal-input-options.type.js";
import type { TemporalInputInstance } from "./temporal-input-instance.contract.js";

/** @description Creates an independent temporal editor with optional initial state. */
export interface TemporalInputApi extends ComponentFactoryApi<TemporalInputInstance, [options?: TemporalInputOptionsType]> {}
