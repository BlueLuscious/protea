import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { INumberFieldSurface } from "../../number-field/contracts/internal/number-field-surface.contract.js";
import { NumberFieldModel } from "../../number-field/runtime/number-field.model.js";
import type { NumberFieldOptionsType } from "../../number-field/types/number-field-options.type.js";

/**
 * @description The prepared NumberField definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a NumberFieldModel on the supplied scope and projects its flat surface.
 * @see [NumberField construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/number-field/index.md#construction-and-ownership)
 */
export const NumberFieldDefinition: ComponentDefinition<
  NumberFieldOptionsType,
  INumberFieldSurface
> = Component.define({
  identity: { namespace: "protea", name: "number-field" },

  setup({ scope, options }) {
    const model = new NumberFieldModel(scope, options);

    return {
      get value() {
        return model.value;
      },

      requestValue: model.requestValue.bind(model),
      subscribeValueChange: model.subscribeValueChange.bind(model),
    };
  },
});
