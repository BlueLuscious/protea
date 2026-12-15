import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { Checking } from "../../../capabilities/checking/api/index.js";
import type { Checkable } from "../../../capabilities/checking/contracts/checkable.contract.js";
import type { CheckboxOptionsType } from "../../checkbox/types/checkbox-options.type.js";

/**
 * @description The prepared Checkbox definition used by the family API and explicit Core creation.
 * @remarks Each setup creates Checking on the supplied scope and exposes its checked state.
 * @see [Checkbox construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/checkbox/index.md#construction-and-ownership)
 */
export const CheckboxDefinition: ComponentDefinition<CheckboxOptionsType, Checkable> = Component.define({
  identity: { namespace: "protea", name: "checkbox" },

  setup({ scope, options }) {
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
