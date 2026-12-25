/** @description One stable choice in a Select family's ordered option catalogue. */
export interface SelectOption {
  /** @description The exact non-empty string that identifies this option. */
  readonly value: string;
  /** @description Whether a request is refused when it adds this value to the selection. */
  readonly disabled?: boolean;
}
