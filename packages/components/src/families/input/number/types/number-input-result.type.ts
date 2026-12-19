import type { TConfirmedValueResult } from "../../../../capabilities/inputting/types/internal/confirmed-value-result.type.js";

/**
 * @description The normal outcome of a synchronous number value request.
 * @remarks Invalid input and observer failures propagate separately.
 */
export type NumberInputResultType = TConfirmedValueResult;
