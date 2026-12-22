/** @description Snapshot of one effective boolean transition. */
export type TBooleanChange =
  | Readonly<{ previous: false; current: true }>
  | Readonly<{ previous: true; current: false }>;
