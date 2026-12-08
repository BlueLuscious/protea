import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { Opening } from "../../capabilities/opening/api/index.js";
import type { Openable } from "../../capabilities/opening/contracts/openable.contract.js";
import { createOpenableSurface } from "../../capabilities/opening/runtime/internal/openable-surface.js";
import type { SidebarOptionsType } from "../../families/sidebar/types/sidebar-options.type.js";

/**
 * @description The prepared Sidebar definition used by the family API and explicit Core creation.
 * @remarks Each setup creates Opening on the supplied scope and exposes its logical opening.
 * @see [Sidebar construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/sidebar/index.md#construction-and-state-authority)
 */
export const SidebarDefinition: ComponentDefinition<SidebarOptionsType, Openable> = Component.define({
  identity: { namespace: "protea", name: "sidebar" },

  setup({ scope, options }) {
    const opening = Opening.create(scope, options);

    return createOpenableSurface(opening);
  },
});
