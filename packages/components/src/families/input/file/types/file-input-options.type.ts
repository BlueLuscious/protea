import type { FileReference } from "../contracts/file-reference.contract.js";

/**
 * @description Configures cardinality and admission for an initially empty FileInput.
 * @remarks Creation captures both options once. Each request uses the captured policy.
 */
export type FileInputOptionsType = {
  /** @description Whether a proposal can contain more than one file. Defaults to false. */
  readonly multiple?: boolean;
  /** @description Optional synchronous admission policy over each frozen reference. */
  readonly accepts?: (file: FileReference) => boolean;
};
