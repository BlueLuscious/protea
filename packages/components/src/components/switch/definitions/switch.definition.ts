import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import type { ISwitchSurface } from "../contracts/internal/switch-surface.contract.js";
import type { SwitchInstance } from "../contracts/switch-instance.contract.js";
import { SwitchModel } from "../runtime/switch.model.js";
import type { SwitchOptionsType } from "../types/switch-options.type.js";

/**
 * @description The prepared Switch definition used by the family API and explicit Core creation.
 * @remarks Each setup creates a SwitchModel on the supplied scope and projects its flat surface.
 * @see [Switch construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/switch/index.md#construction-and-ownership)
 */
export const SwitchDefinition: SwitchInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "switch" },

  setup({ scope, options }: ComponentSetupContext<SwitchOptionsType>): ISwitchSurface {
    const model = new SwitchModel(scope, options);
    const { checking } = model;

    return {
      get isChecked() {
        return checking.isChecked;
      },

      requestChecked: checking.requestChecked.bind(checking),
      subscribeCheckedChange: checking.subscribeCheckedChange.bind(checking),
    };
  },
});
