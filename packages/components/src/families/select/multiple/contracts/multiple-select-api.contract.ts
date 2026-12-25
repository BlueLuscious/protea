import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { MultipleSelectOptionsType } from "../types/multiple-select-options.type.js";
import type { MultipleSelectInstance } from "./multiple-select-instance.contract.js";

/** @description Creates MultipleSelect instances that each own their selection. */
export interface MultipleSelectApi extends ComponentFactoryApi<MultipleSelectInstance, [options: MultipleSelectOptionsType]> {}
