import type { ConfirmedValueResultType } from "../../../../capabilities/inputting/primary/types/confirmed-value-result.type.js";

/**
 * @description The normal outcome of a synchronous text value request.
 * @remarks Invalid input and observer failures propagate separately.
 */
export type TextInputResultType = ConfirmedValueResultType;
