import type { FileReference } from "../contracts/file-reference.contract.js";

/** @description One committed replacement between immutable file selections. */
export type FileSelectionChangeType = {
  /** @description The previous confirmed selection. */
  readonly previous: readonly FileReference[];
  /** @description The new confirmed selection in proposal order. */
  readonly current: readonly FileReference[];
};
