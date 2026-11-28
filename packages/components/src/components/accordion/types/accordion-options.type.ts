/** @description The fixed section membership and initial state of one Accordion. */
export type AccordionOptionsType = {
  /** @description A non-empty ordered list of distinct logical section keys. */
  readonly sectionKeys: readonly string[];
  /** @description A known section key, or omit the field to start with all sections closed. */
  readonly initialOpenKey?: string;
};
