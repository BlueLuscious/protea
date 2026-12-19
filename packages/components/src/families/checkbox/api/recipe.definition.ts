import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { CheckboxModel } from "../runtime/checkbox.model.js";
import type { Checkable } from "../../../capabilities/checking/contracts/checkable.contract.js";
import type { CheckboxOptionsType } from "../types/checkbox-options.type.js";

/**
 * @description The prepared Checkbox definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [Checkbox construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/checkbox/index.md#construction-and-ownership)
 */
export const CheckboxDefinition: ComponentDefinition<CheckboxOptionsType, Checkable> = Component.define({
  identity: { namespace: "protea", name: "checkbox" },

  model: CheckboxModel,
});
