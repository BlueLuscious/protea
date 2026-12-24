import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { CheckboxOptionsType } from "../types/checkbox-options.type.js";
import type { CheckboxInstance } from "./checkbox-instance.contract.js";

/** @description Creates independent Checkbox instances with caller-owned lifetimes. */
export interface CheckboxApi extends ComponentFactoryApi<CheckboxInstance, [options: CheckboxOptionsType]> {}
