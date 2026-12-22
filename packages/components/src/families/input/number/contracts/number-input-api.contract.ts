import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";
import type { NumberInputInstance } from "./number-input-instance.contract.js";

/** @description Creates independent NumberInput instances with caller-owned lifetimes. */
export interface NumberInputApi extends ComponentFactoryApi<NumberInputInstance, [options: NumberInputOptionsType]> {}
