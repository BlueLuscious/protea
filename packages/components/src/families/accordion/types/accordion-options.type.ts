/**
 * @description Configures an Accordion's fixed section membership and initial opening.
 * @remarks Creation captures the configuration. The options object and key array remain caller-owned.
 */
export type AccordionOptionsType = {
  /** @description A non-empty ordered list of distinct, non-empty logical section keys. */
  readonly sectionKeys: readonly string[];

  /** @description A known section key, or omit the field to start with all sections closed. */
  readonly initialOpenKey?: string;
};
