import { Inputting } from "../../../capabilities/inputting/api/index.js";
import type { IInputDefinition } from "../../input/contracts/internal/input-definition.contract.js";
import { prepareInputDefinition } from "../../input/runtime/internal/prepare-input-definition.js";

/**
 * @description The canonical prepared Input definition used by the public factory and explicit Core creation.
 * @remarks Each setup creates Inputting on the supplied scope and projects its confirmed value.
 * @see [Input construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/index.md#generic-editor-construction)
 */
export const InputDefinition: IInputDefinition = prepareInputDefinition({
  identity: { namespace: "protea", name: "input" },

  setup({ scope, options }) {
    const inputtable = Inputting.create(scope, options);

    return {
      get value() {
        return inputtable.value;
      },

      requestValue: inputtable.requestValue.bind(inputtable),
      subscribeValueChange: inputtable.subscribeValueChange.bind(inputtable),
    };
  },
});
