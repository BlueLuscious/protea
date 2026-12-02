import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import { Checking } from "../../../capabilities/checkable/api/checking.api.js";
import type { ISwitchSurface } from "../contracts/internal/switch-surface.contract.js";
import type { SwitchInstance } from "../contracts/switch-instance.contract.js";
import type { SwitchOptionsType } from "../types/switch-options.type.js";

/**
 * @description The prepared Switch definition used by the family API and explicit Core creation.
 * @remarks Each setup creates Checking on the supplied scope and exposes its checked state.
 * @see [Switch construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/switch/index.md#construction-and-ownership)
 */
export const SwitchDefinition: SwitchInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "switch" },

  setup({ scope, options }: ComponentSetupContext<SwitchOptionsType>): ISwitchSurface {
    const checking = Checking.create(scope, options);

    return {
      get isChecked() {
        return checking.isChecked;
      },
      requestChecked: checking.requestChecked.bind(checking),
      subscribeCheckedChange: checking.subscribeCheckedChange.bind(checking),
    };
  },
});
