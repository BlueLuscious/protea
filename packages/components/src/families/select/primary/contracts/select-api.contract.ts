import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { SelectOptionsType } from "../types/select-options.type.js";
import type { SelectInstance } from "./select-instance.contract.js";

/** @description Creates independent Select instances with caller-owned lifetimes. */
export interface SelectApi extends ComponentFactoryApi<SelectInstance, [options: SelectOptionsType]> {}
