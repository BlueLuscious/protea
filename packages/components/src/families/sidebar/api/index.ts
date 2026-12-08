import { Component } from "@luscious-garden/protea-core";
import { SidebarDefinition } from "../../../definitions/sidebar/recipe.definition.js";
import type { SidebarApi } from "../contracts/sidebar-api.contract.js";

/** @description Immutable public API for creating independent Sidebar instances. */
export const Sidebar = Object.freeze<SidebarApi>({
  definition: SidebarDefinition,

  create(options) {
    return Component.create(SidebarDefinition, options);
  },
});

export type { SidebarApi };
export type { SidebarInstance } from "../contracts/sidebar-instance.contract.js";
export type { SidebarOptionsType } from "../types/sidebar-options.type.js";
