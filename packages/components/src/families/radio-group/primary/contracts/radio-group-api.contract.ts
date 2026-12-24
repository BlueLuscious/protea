import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";
import type { RadioGroupInstance } from "./radio-group-instance.contract.js";

/** @description Creates independent RadioGroup instances with caller-owned lifetimes. */
export interface RadioGroupApi extends ComponentFactoryApi<RadioGroupInstance, [options: RadioGroupOptionsType]> {}
