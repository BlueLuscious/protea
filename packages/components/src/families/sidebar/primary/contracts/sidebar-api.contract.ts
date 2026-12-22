import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { SidebarOptionsType } from "../types/sidebar-options.type.js";
import type { SidebarInstance } from "./sidebar-instance.contract.js";

/** @description Creates independent Sidebar instances with caller-owned lifetimes. */
export interface SidebarApi extends ComponentFactoryApi<SidebarInstance, [options: SidebarOptionsType]> {}
