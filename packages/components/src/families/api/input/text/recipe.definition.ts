import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { ITextInputSurface } from "../../../input/contracts/internal/text-input-surface.contract.js";
import { TextInputModel } from "../../../input/runtime/text-input.model.js";
import type { TextInputOptionsType } from "../../../input/types/text-input-options.type.js";

/**
 * @description The prepared TextInput definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a TextInputModel on the supplied scope and projects its flat surface.
 * @see [TextInput construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/text/index.md#construction)
 */
export const TextInputDefinition: ComponentDefinition<
  TextInputOptionsType | undefined,
  ITextInputSurface
> = Component.define({
  identity: { namespace: "protea", name: "text-input" },

  setup({ scope, options }) {
    const model = new TextInputModel(scope, options);

    return {
      get value() {
        return model.value;
      },

      requestValue: model.requestValue.bind(model),
      subscribeValueChange: model.subscribeValueChange.bind(model),
    };
  },
});
