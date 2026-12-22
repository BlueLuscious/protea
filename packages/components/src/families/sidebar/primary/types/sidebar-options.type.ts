import type { OpenableOptionsType } from "../../../../capabilities/opening/primary/types/openable-options.type.js";

/**
 * @description Configures the fixed control mode for a Sidebar's logical opening.
 * @remarks Internal control starts closed when its initial value is omitted. External control
 * borrows the supplied state authority. Permanent visibility and presentation remain separate.
 */
export type SidebarOptionsType = OpenableOptionsType;
