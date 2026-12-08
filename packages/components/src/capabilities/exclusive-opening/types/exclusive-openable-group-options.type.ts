/** @description The membership and initial state of one exclusive opening group. */
export type ExclusiveOpenableGroupOptionsType = {
  /** @description A non-empty ordered list of distinct, non-empty string keys. */
  readonly memberKeys: readonly string[];
  /** @description A known member key, or omit the field to start with every member closed. */
  readonly initialOpenKey?: string;
};
