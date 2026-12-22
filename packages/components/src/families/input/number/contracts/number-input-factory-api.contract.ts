import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";
import type { NumberInputInstance } from "./number-input-instance.contract.js";

/** @description Creates independent NumberInput instances with caller-owned lifetimes. */
export interface NumberInputFactoryApi extends FamilyFactoryApi<(options: NumberInputOptionsType) => NumberInputInstance> {}
