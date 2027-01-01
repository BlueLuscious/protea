import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { MeterOptionsType } from "../types/meter-options.type.js";
import type { MeterReading } from "./meter-reading.contract.js";

/** @description Creates independent bounded readings with explicit limits and initial values. */
export interface MeterApi extends CapabilityFactoryApi<MeterReading, [options: MeterOptionsType]> {}
