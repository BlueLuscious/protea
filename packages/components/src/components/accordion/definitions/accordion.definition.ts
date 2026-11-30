import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import type { AccordionInstance } from "../contracts/accordion-instance.contract.js";
import type { IAccordionSurface } from "../contracts/internal/accordion-surface.contract.js";
import { AccordionModel } from "../runtime/accordion.model.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";

/**
 * @description The prepared Accordion definition used by the family API and explicit Core creation.
 * @remarks Each setup creates an AccordionModel on the supplied scope and projects its flat surface.
 * @see [Accordion construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/accordion/index.md#construction-and-ownership)
 */
export const AccordionDefinition: AccordionInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "accordion" },

  setup({ scope, options }: ComponentSetupContext<AccordionOptionsType>): IAccordionSurface {
    const model = new AccordionModel(scope, options);
    const { group } = model;

    return {
      get sectionKeys() {
        return group.memberKeys;
      },
      get openKey() {
        return group.openKey;
      },

      requestOpen: group.requestOpen.bind(group),
      subscribeOpenChange: group.subscribeOpenChange.bind(group),
    };
  },
});
