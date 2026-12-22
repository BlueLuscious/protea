import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";
import type { TextInputInstance } from "./text-input-instance.contract.js";

/** @description Creates independent TextInput instances with caller-owned lifetimes. */
export interface TextInputFactoryApi extends FamilyFactoryApi<(options?: TextInputOptionsType) => TextInputInstance> {}
