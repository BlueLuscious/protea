import type { ExclusiveOpenableGroup } from "../../../../capabilities/opening/exclusive-openable-group/contracts/exclusive-openable-group.contract.js";

/**
 * @description The flat Accordion surface for section membership and exclusive opening.
 * @remarks Projects the group's member keys as section keys and retains its state and request rules.
 * @see [Accordion opening](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/accordion/index.md#requests-observation-and-finalisation)
 */
export interface IAccordionSurface extends Omit<ExclusiveOpenableGroup, "memberKeys"> {
  /** @description The frozen ordered section keys, retained after finalisation. */
  readonly sectionKeys: readonly string[];
}
