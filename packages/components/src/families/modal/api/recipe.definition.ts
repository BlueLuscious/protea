import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { ModalModel } from "../runtime/modal.model.js";
import type { Openable } from "../../../capabilities/opening/contracts/openable.contract.js";
import type { ModalOptionsType } from "../types/modal-options.type.js";

/**
 * @description The prepared Modal definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [Modal construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/modal/index.md#construction-and-state-authority)
 */
export const ModalDefinition: ComponentDefinition<ModalOptionsType, Openable> = Component.define({
  identity: { namespace: "protea", name: "modal" },

  model: ModalModel,
});
