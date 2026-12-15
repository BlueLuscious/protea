/** @description Identifies one choice in a radio group. */
export interface RadioChoice {
  /** @description The exact non-empty key that identifies this choice within its group. */
  readonly key: string;
  /** @description Whether this choice is unavailable for selection. Omit to enable it. */
  readonly disabled?: boolean;
}
