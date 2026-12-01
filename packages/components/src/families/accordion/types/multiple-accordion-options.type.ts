/**
 * @description Configures fixed sections and their initial open membership.
 * @remarks Creation captures both lists. The options and their arrays remain caller-owned.
 */
export type MultipleAccordionOptionsType = {
  /** @description A non-empty ordered array of distinct, non-empty section keys. */
  readonly sectionKeys: readonly string[];
  /** @description Distinct captured keys to open. Omit or supply an empty array to start closed. */
  readonly initialOpenKeys?: readonly string[];
};
