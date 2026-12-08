import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { ExclusiveOpening } from "../../capabilities/exclusive-opening/api/index.js";
import type { IAccordionSurface } from "../../families/accordion/contracts/internal/accordion-surface.contract.js";
import type { AccordionOptionsType } from "../../families/accordion/types/accordion-options.type.js";

/**
 * @description The prepared Accordion definition used by the family API and explicit Core creation.
 * @remarks Setup composes ExclusiveOpening on the supplied scope and exposes its member keys
 * as section keys.
 * @see [Accordion construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md#construction-and-ownership)
 */
export const AccordionDefinition: ComponentDefinition<
  AccordionOptionsType,
  IAccordionSurface
> = Component.define({
  identity: { namespace: "protea", name: "accordion" },

  setup({ scope, options }) {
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
