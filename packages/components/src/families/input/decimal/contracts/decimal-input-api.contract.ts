import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { DecimalInputOptionsType } from "../types/decimal-input-options.type.js";
import type { DecimalInputInstance } from "./decimal-input-instance.contract.js";

/** @description Creates independent DecimalInput instances with caller-owned lifetimes. */
export interface DecimalInputApi extends ComponentFactoryApi<DecimalInputInstance, [options: DecimalInputOptionsType]> {}
