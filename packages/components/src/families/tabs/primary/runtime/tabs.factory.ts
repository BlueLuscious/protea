import type { TabsFactoryApi } from "../contracts/tabs-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { TabsComponent } from "./tabs.component.js";
import type { TabsOptionsType } from "../types/tabs-options.type.js";

/** @description Convenience factory for TabsComponent. */
export class TabsFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Tabs on a Core-owned scope.
   * @param options - Fixed tab and panel associations and initial selection.
   * @returns The active Tabs component with its own lifetime.
   */
  static readonly create = (options: TabsOptionsType): TabsComponent => {
    return Component.create(TabsComponent, options);
  };
}

Object.freeze(TabsFactory satisfies TabsFactoryApi);
