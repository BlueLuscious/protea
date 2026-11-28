import { Component, type ComponentSetupContext } from "@luscious-garden/protea-core";
import { ExclusiveOpening } from "../../../api/capabilities/exclusive-opening.api.js";
import type { AccordionInstance } from "../contracts/accordion-instance.contract.js";
import type { IAccordionSurface } from "../contracts/internal/accordion-surface.contract.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";

/** @description The prepared Accordion recipe composing a group with its Core-owned lifetime. */
export const AccordionDefinition: AccordionInstance["definition"] = Component.define({
  identity: { namespace: "protea", name: "accordion" },
  setup({ scope, options }: ComponentSetupContext<AccordionOptionsType>): IAccordionSurface {
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("Accordion options must be an object.");
    }

    const { sectionKeys } = options;
    const group = ExclusiveOpening.create(scope, "initialOpenKey" in options
      ? { memberKeys: sectionKeys, initialOpenKey: options.initialOpenKey }
      : { memberKeys: sectionKeys });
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
