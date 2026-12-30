import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { NumberInputInstance } from "../../number/contracts/number-input-instance.contract.js";
import type { PositiveNumberInputOptionsType } from "../types/positive-number-input-options.type.js";

/** @description Creates independent editors for strictly positive numbers with caller-owned lifetimes. */
export interface PositiveNumberInputApi
  extends ComponentFactoryApi<NumberInputInstance, [options: PositiveNumberInputOptionsType]> {}
