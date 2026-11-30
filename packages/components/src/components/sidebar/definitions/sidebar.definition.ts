import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import { createOpenableSurface } from "../../../capabilities/opening/openable/runtime/internal/openable-surface.js";
import type { ISidebarSurface } from "../contracts/internal/sidebar-surface.contract.js";
import type { SidebarInstance } from "../contracts/sidebar-instance.contract.js";
import { SidebarModel } from "../runtime/sidebar.model.js";
import type { SidebarOptionsType } from "../types/sidebar-options.type.js";

/**
 * @description The prepared Sidebar definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a SidebarModel on the supplied scope and projects its flat surface.
 * @see [Sidebar construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/sidebar/index.md#construction-and-state-authority)
 */
export const SidebarDefinition: SidebarInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "sidebar" },

  setup({ scope, options }: ComponentSetupContext<SidebarOptionsType>): ISidebarSurface {
    const model = new SidebarModel(scope, options);

    return createOpenableSurface(model.opening);
  },
});
