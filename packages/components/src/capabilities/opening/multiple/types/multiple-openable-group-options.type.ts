/**
 * @description Configures fixed members and their initial open membership.
 * @remarks Creation captures both lists. The options and their arrays remain caller-owned.
 */
export type MultipleOpenableGroupOptionsType = {
  /** @description A non-empty ordered array of distinct, non-empty member keys. */
  readonly memberKeys: readonly string[];
  /** @description Distinct captured keys to open. Omit or supply an empty array to start closed. */
  readonly initialOpenKeys?: readonly string[];
};
