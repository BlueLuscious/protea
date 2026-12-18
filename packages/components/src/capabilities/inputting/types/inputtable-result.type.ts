import type { TConfirmedValueResult } from "./internal/confirmed-value-result.type.js";
import type { TInputtableDenial } from "./internal/inputtable-denial.type.js";

/**
 * @description The normal outcome of a synchronous confirmed-value request.
 * @remarks Validation and observer failures propagate separately from expected refusals.
 */
export type InputtableResultType = TConfirmedValueResult | TInputtableDenial;
