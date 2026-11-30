import type { Openable } from "../../../../capabilities/opening/openable/contracts/openable.contract.js";

/**
 * @description The flat Sidebar surface for logical opening and observation.
 * @remarks Delegates state and request handling to Opening under the selected authority.
 * @see [Sidebar opening](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/sidebar/index.md#requests-observation-and-finalisation)
 */
export interface ISidebarSurface extends Openable {}
