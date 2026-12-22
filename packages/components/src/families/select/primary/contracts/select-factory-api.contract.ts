import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { SelectOptionsType } from "../types/select-options.type.js";
import type { SelectInstance } from "./select-instance.contract.js";

/** @description Creates independent Select instances with caller-owned lifetimes. */
export interface SelectFactoryApi extends FamilyFactoryApi<(options: SelectOptionsType) => SelectInstance> {}
