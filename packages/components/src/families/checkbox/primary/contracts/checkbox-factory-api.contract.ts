import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { CheckboxOptionsType } from "../types/checkbox-options.type.js";
import type { CheckboxInstance } from "./checkbox-instance.contract.js";

/** @description Creates independent Checkbox instances with caller-owned lifetimes. */
export interface CheckboxFactoryApi extends FamilyFactoryApi<(options: CheckboxOptionsType) => CheckboxInstance> {}
