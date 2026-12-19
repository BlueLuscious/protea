import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { ISelectSurface } from "../contracts/internal/select-surface.contract.js";
import { SelectModel } from "../runtime/select.model.js";
import type { SelectOptionsType } from "../types/select-options.type.js";

/**
 * @description The prepared Select definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [Select construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/select/index.md#construction-and-ownership)
 */
export const SelectDefinition: ComponentDefinition<SelectOptionsType, ISelectSurface> = Component.define({
  identity: { namespace: "protea", name: "select" },

  model: SelectModel,
});
