import type { Activatable } from "../../../../capabilities/activation/contracts/activatable.contract.js";
import type { IButtonAvailability } from "../../shared/contracts/internal/button-availability.contract.js";

/**
 * @description The public Button surface for observable availability and activation.
 * @remarks The activation capability checks lifetime and occupation before consulting availability.
 * A disabled Button denies an otherwise eligible request.
 * @see [Button activation](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md#activation-and-input)
 */
export interface IButtonSurface extends Activatable, IButtonAvailability {}
