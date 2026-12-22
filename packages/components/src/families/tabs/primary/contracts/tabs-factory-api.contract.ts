import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { TabsOptionsType } from "../types/tabs-options.type.js";
import type { TabsInstance } from "./tabs-instance.contract.js";

/** @description Creates independent Tabs instances with caller-owned lifetimes. */
export interface TabsFactoryApi extends FamilyFactoryApi<(options: TabsOptionsType) => TabsInstance> {}
