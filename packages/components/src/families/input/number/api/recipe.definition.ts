import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { INumberInputSurface } from "../contracts/internal/number-input-surface.contract.js";
import { NumberInputModel } from "../runtime/number-input.model.js";
import type { NumberInputOptionsType } from "../types/number-input-options.type.js";

/**
 * @description The prepared NumberInput definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [NumberInput construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/number/index.md#construction)
 */
export const NumberInputDefinition: ComponentDefinition<
  NumberInputOptionsType,
  INumberInputSurface
> = Component.define({
  identity: { namespace: "protea", name: "number-input" },

  model: NumberInputModel,
});
