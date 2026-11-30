import type { Checkable } from "../../../../capabilities/checkable/contracts/checkable.contract.js";

/**
 * @description The flat Switch surface for checked state and observation.
 * @remarks Delegates state and request handling to Checking under the selected authority.
 * @see [Switch checked state](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/switch/index.md#checked-state-and-collaboration)
 */
export interface ISwitchSurface extends Checkable {}
