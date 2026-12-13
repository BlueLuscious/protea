/**
 * @description Configures a TextField's initial string value.
 * @remarks Creation captures the value once. The options object remains caller-owned.
 */
export type TextFieldOptionsType = {
  /** @description The exact initial value. Omission or undefined defaults to an empty string. */
  readonly initialValue?: string | undefined;
};
