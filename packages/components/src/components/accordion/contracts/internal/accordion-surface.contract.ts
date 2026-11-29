import type { ExclusiveOpenableGroup } from "../../../../capabilities/opening/exclusive-openable-group/contracts/exclusive-openable-group.contract.js";

/** @description The exclusive opening operations projected onto the Accordion's sections. */
export interface IAccordionSurface extends Omit<ExclusiveOpenableGroup, "memberKeys"> {
  /** @description The frozen ordered section keys, retained after finalisation. */
  readonly sectionKeys: readonly string[];
}
