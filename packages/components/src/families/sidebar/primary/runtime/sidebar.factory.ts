import type { SidebarFactoryApi } from "../contracts/sidebar-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { SidebarComponent } from "./sidebar.component.js";
import type { SidebarOptionsType } from "../types/sidebar-options.type.js";

/** @description Convenience factory for SidebarComponent. */
export class SidebarFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Sidebar on a Core-owned scope.
   * @param options - Internal or external opening configuration.
   * @returns The active Sidebar component with its own lifetime.
   */
  static readonly create = (options: SidebarOptionsType): SidebarComponent => {
    return Component.create(SidebarComponent, options);
  };
}

Object.freeze(SidebarFactory satisfies SidebarFactoryApi);
