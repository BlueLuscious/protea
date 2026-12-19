import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { SidebarModel } from "../runtime/sidebar.model.js";
import type { Openable } from "../../../capabilities/opening/contracts/openable.contract.js";
import type { SidebarOptionsType } from "../types/sidebar-options.type.js";

/**
 * @description The prepared Sidebar definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [Sidebar construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/sidebar/index.md#construction-and-state-authority)
 */
export const SidebarDefinition: ComponentDefinition<SidebarOptionsType, Openable> = Component.define({
  identity: { namespace: "protea", name: "sidebar" },

  model: SidebarModel,
});
