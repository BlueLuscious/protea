import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { ITextFieldSurface } from "../../text-field/contracts/internal/text-field-surface.contract.js";
import { TextFieldModel } from "../../text-field/runtime/text-field.model.js";
import type { TextFieldOptionsType } from "../../text-field/types/text-field-options.type.js";

/**
 * @description The prepared TextField definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a TextFieldModel on the supplied scope and projects its flat surface.
 * @see [TextField construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/text-field/index.md#construction-and-ownership)
 */
export const TextFieldDefinition: ComponentDefinition<
  TextFieldOptionsType | undefined,
  ITextFieldSurface
> = Component.define({
  identity: { namespace: "protea", name: "text-field" },

  setup({ scope, options }) {
    const model = new TextFieldModel(scope, options);

    return {
      get value() {
        return model.value;
      },

      requestValue: model.requestValue.bind(model),
      subscribeValueChange: model.subscribeValueChange.bind(model),
    };
  },
});
