import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../../capabilities/inputting/primary/contracts/inputtable.contract.js";

/**
 * @description An independently owned editor for a confirmed opaque sRGB colour.
 * @remarks Admitted values use a leading hash and six ASCII hexadecimal digits. Values
 * are stored in lower case and compared in that form. Strings outside the domain, including
 * the empty string, are denied without changing the confirmed value.
 */
export interface ColourInputInstance extends ComponentInstance, Inputtable<string> {}
