/** @description A frozen snapshot of a committed change to a TextField's value. */
export type TextFieldValueChangeType = {
  /** @description The exact string before the change. */
  readonly previous: string;
  /** @description The exact committed string. */
  readonly current: string;
};
