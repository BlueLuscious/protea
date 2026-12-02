import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import { Opening } from "../../../capabilities/opening/openable/api/opening.api.js";
import { createOpenableSurface } from "../../../capabilities/opening/openable/runtime/internal/openable-surface.js";
import type { IModalSurface } from "../contracts/internal/modal-surface.contract.js";
import type { ModalInstance } from "../contracts/modal-instance.contract.js";
import type { ModalOptionsType } from "../types/modal-options.type.js";

/**
 * @description The prepared Modal definition used by the family API and explicit Core creation.
 * @remarks Each setup creates Opening on the supplied scope and exposes its logical opening.
 * @see [Modal construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/modal/index.md#construction-and-state-authority)
 */
export const ModalDefinition: ModalInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "modal" },

  setup({ scope, options }: ComponentSetupContext<ModalOptionsType>): IModalSurface {
    const opening = Opening.create(scope, options);

    return createOpenableSurface(opening);
  },
});
