import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { ButtonOptionsType } from "../types/button-options.type.js";
import type { ButtonInstance } from "./button-instance.contract.js";

/** @description Creates independent Button instances with caller-owned lifetimes. */
export interface ButtonApi extends ComponentFactoryApi<ButtonInstance, [options?: ButtonOptionsType]> {}
