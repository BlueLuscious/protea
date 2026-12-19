import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { ITextInputSurface } from "../contracts/internal/text-input-surface.contract.js";
import { TextInputModel } from "../runtime/text-input.model.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";

/**
 * @description The prepared TextInput definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [TextInput construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/text/index.md#construction)
 */
export const TextInputDefinition: ComponentDefinition<
  TextInputOptionsType | undefined,
  ITextInputSurface
> = Component.define({
  identity: { namespace: "protea", name: "text-input" },

  model: TextInputModel,
});
