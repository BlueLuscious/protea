import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../../capabilities/inputting/primary/contracts/inputtable.contract.js";

/**
 * @description An independently owned editor for a canonical temporal string.
 * @remarks An empty string clears the confirmed value. A string outside the member's domain is
 * denied. Equivalent spellings leave the canonical value unchanged without an observation.
 */
export interface TemporalInputInstance extends ComponentInstance, Inputtable<string> {}
