import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";
import type { TextInputInstance } from "./text-input-instance.contract.js";

/** @description Creates independent TextInput instances with caller-owned lifetimes. */
export interface TextInputApi extends ComponentFactoryApi<TextInputInstance, [options?: TextInputOptionsType]> {}
