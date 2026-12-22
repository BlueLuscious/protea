import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { ToggleButtonOptionsType } from "../types/toggle-button-options.type.js";
import type { ToggleButtonInstance } from "./toggle-button-instance.contract.js";

/** @description Creates independent ToggleButton instances with caller-owned lifetimes. */
export interface ToggleButtonFactoryApi extends FamilyFactoryApi<(options?: ToggleButtonOptionsType) => ToggleButtonInstance> {}
