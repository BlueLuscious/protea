import type { CheckableOptionsType } from "../../../capabilities/checkable/types/checkable-options.type.js";

/**
 * @description Configures the fixed control mode for a Switch's checked state.
 * @remarks Internal control starts unchecked when its initial value is omitted. External control
 * borrows the supplied state authority.
 */
export type SwitchOptionsType = CheckableOptionsType;
