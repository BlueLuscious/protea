import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import { createOpenableSurface } from "../../../capabilities/opening/openable/runtime/internal/openable-surface.js";
import type { IModalSurface } from "../contracts/internal/modal-surface.contract.js";
import type { ModalInstance } from "../contracts/modal-instance.contract.js";
import { ModalModel } from "../runtime/modal.model.js";
import type { ModalOptionsType } from "../types/modal-options.type.js";

/**
 * @description The prepared Modal definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a ModalModel on the supplied scope and projects its flat surface.
 * @see [Modal construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/modal/index.md#construction-and-state-authority)
 */
export const ModalDefinition: ModalInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "modal" },

  setup({ scope, options }: ComponentSetupContext<ModalOptionsType>): IModalSurface {
    const model = new ModalModel(scope, options);

    return createOpenableSurface(model.opening);
  },
});
