import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";
import type { RadioGroupInstance } from "./radio-group-instance.contract.js";

/** @description Creates independent RadioGroup instances with caller-owned lifetimes. */
export interface RadioGroupFactoryApi extends FamilyFactoryApi<(options: RadioGroupOptionsType) => RadioGroupInstance> {}
