import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { Opening } from "../../capabilities/opening/api/index.js";
import type { Openable } from "../../capabilities/opening/contracts/openable.contract.js";
import { createOpenableSurface } from "../../capabilities/opening/runtime/internal/openable-surface.js";
import type { ModalOptionsType } from "../../families/modal/types/modal-options.type.js";

/**
 * @description The prepared Modal definition used by the family API and explicit Core creation.
 * @remarks Each setup creates Opening on the supplied scope and exposes its logical opening.
 * @see [Modal construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/modal/index.md#construction-and-state-authority)
 */
export const ModalDefinition: ComponentDefinition<ModalOptionsType, Openable> = Component.define({
  identity: { namespace: "protea", name: "modal" },

  setup({ scope, options }) {
    const opening = Opening.create(scope, options);

    return createOpenableSurface(opening);
  },
});
