import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { ButtonOptionsType } from "../types/button-options.type.js";
import type { ButtonInstance } from "./button-instance.contract.js";

/** @description Creates independent Button instances with caller-owned lifetimes. */
export interface ButtonFactoryApi extends FamilyFactoryApi<(options?: ButtonOptionsType) => ButtonInstance> {}
