import { Component } from "@luscious-garden/protea-core";
import { SidebarDefinition } from "./recipe.definition.js";
import type { SidebarApi } from "../../sidebar/contracts/sidebar-api.contract.js";

/** @description Immutable public API for creating independent Sidebar instances. */
export const Sidebar = Object.freeze<SidebarApi>({
  definition: SidebarDefinition,

  create(options) {
    return Component.create(SidebarDefinition, options);
  },
});

export type { SidebarApi };
export type { SidebarInstance } from "../../sidebar/contracts/sidebar-instance.contract.js";
export type { SidebarOptionsType } from "../../sidebar/types/sidebar-options.type.js";
