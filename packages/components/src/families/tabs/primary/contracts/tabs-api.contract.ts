import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { TabsOptionsType } from "../types/tabs-options.type.js";
import type { TabsInstance } from "./tabs-instance.contract.js";

/** @description Creates independent Tabs instances with caller-owned lifetimes. */
export interface TabsApi extends ComponentFactoryApi<TabsInstance, [options: TabsOptionsType]> {}
