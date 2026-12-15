import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { INumberInputSurface } from "../../../input/contracts/internal/number-input-surface.contract.js";
import { NumberInputModel } from "../../../input/runtime/number-input.model.js";
import type { NumberInputOptionsType } from "../../../input/types/number-input-options.type.js";

/**
 * @description The prepared NumberInput definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a NumberInputModel on the supplied scope and projects its flat surface.
 * @see [NumberInput construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/number/index.md#construction)
 */
export const NumberInputDefinition: ComponentDefinition<
  NumberInputOptionsType,
  INumberInputSurface
> = Component.define({
  identity: { namespace: "protea", name: "number-input" },

  setup({ scope, options }) {
    const model = new NumberInputModel(scope, options);

    return {
      get value() {
        return model.value;
      },

      requestValue: model.requestValue.bind(model),
      subscribeValueChange: model.subscribeValueChange.bind(model),
    };
  },
});
