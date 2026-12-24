import type { SidebarApi } from "./primary/contracts/sidebar-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { SidebarComponent } from "./primary/runtime/sidebar.component.js";
import type { SidebarOptionsType } from "./primary/types/sidebar-options.type.js";

/** @description Immutable public API for creating independent Sidebar instances. */
export const Sidebar = Object.freeze({
  /**
   * @description Creates an independent Sidebar on a Core-owned scope.
   * @param options - Internal or external opening configuration.
   * @returns The active Sidebar component with its own lifetime.
   */
  create(options: SidebarOptionsType): SidebarComponent {
    return Component.create(SidebarComponent, options);
  },
} satisfies SidebarApi);

export { SidebarComponent } from "./primary/runtime/sidebar.component.js";
export type { SidebarApi } from "./primary/contracts/sidebar-api.contract.js";
export type { SidebarInstance } from "./primary/contracts/sidebar-instance.contract.js";
export type { SidebarOptionsType } from "./primary/types/sidebar-options.type.js";
