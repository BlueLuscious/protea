import type { Openable } from "../../../../capabilities/opening/openable/contracts/openable.contract.js";

/**
 * @description The flat Modal surface for logical opening and observation.
 * @remarks Delegates state and request handling to Opening under the selected authority.
 * @see [Modal opening](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/modal/index.md#opening-results-and-observation)
 */
export interface IModalSurface extends Openable {}
