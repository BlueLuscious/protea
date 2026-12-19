import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { IRadioGroupSurface } from "../contracts/internal/radio-group-surface.contract.js";
import { RadioGroupModel } from "../runtime/radio-group.model.js";
import type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";

/**
 * @description The prepared RadioGroup definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [RadioGroup construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/radio-group/index.md#construction-and-ownership)
 */
export const RadioGroupDefinition: ComponentDefinition<RadioGroupOptionsType, IRadioGroupSurface> = Component.define({
  identity: { namespace: "protea", name: "radio-group" },

  model: RadioGroupModel,
});
