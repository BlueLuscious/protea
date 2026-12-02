import type { ComponentScope } from "@luscious-garden/protea-core";
import { ExclusiveOpening } from "../../../capabilities/opening/exclusive-openable-group/api/exclusive-opening.api.js";
import type { ExclusiveOpenableGroup } from "../../../capabilities/opening/exclusive-openable-group/contracts/exclusive-openable-group.contract.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";

/** @description The internal Accordion model that composes exclusive opening through ExclusiveOpening. */
export class AccordionModel {
  /** @description The group that owns the captured membership, open key and change observations. */
  readonly group: ExclusiveOpenableGroup;

  /**
   * @description Initialises the Accordion model on the supplied scope.
   * @remarks Captures the section configuration before creating the group that validates membership.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - The required section keys and optional initial opening.
   */
  constructor(scope: ComponentScope, options: AccordionOptionsType) {
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("Accordion options must be an object.");
    }

    const { sectionKeys } = options;
    this.group = ExclusiveOpening.create(scope, "initialOpenKey" in options
      ? { memberKeys: sectionKeys, initialOpenKey: options.initialOpenKey }
      : { memberKeys: sectionKeys });
  }
}
