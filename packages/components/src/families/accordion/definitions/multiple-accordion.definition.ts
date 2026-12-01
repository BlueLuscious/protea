import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import type { IMultipleAccordionSurface } from "../contracts/internal/multiple-accordion-surface.contract.js";
import type { MultipleAccordionInstance } from "../contracts/multiple-accordion-instance.contract.js";
import { MultipleAccordionModel } from "../runtime/multiple-accordion.model.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";

/**
 * @description The prepared definition for Accordion's multiple opening policy.
 * @remarks Setup creates one model on the supplied scope and exposes its flat surface.
 * @see [Multiple Accordion construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md#multiple-construction)
 */
export const MultipleAccordionDefinition: MultipleAccordionInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "multiple-accordion" },

  setup({ scope, options }: ComponentSetupContext<MultipleAccordionOptionsType>): IMultipleAccordionSurface {
    const model = new MultipleAccordionModel(scope, options);

    return {
      get sectionKeys() {
        return model.sectionKeys;
      },
      get openKeys() {
        return model.openKeys;
      },

      requestOpen: model.requestOpen.bind(model),
      subscribeOpenChange: model.subscribeOpenChange.bind(model),
    };
  },
});
