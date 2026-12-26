import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { ColourInputOptionsType } from "../types/colour-input-options.type.js";
import type { ColourInputInstance } from "./colour-input-instance.contract.js";

/** @description Creates independent ColourInput instances with caller-owned lifetimes. */
export interface ColourInputApi extends ComponentFactoryApi<ColourInputInstance, [options: ColourInputOptionsType]> {}
