/** @description Snapshot of one effective boolean transition. */
export type TBooleanChange =
  | Readonly<{
      /** @description The false value before the transition. */
      previous: false;
      /** @description The newly committed true value. */
      current: true;
    }>
  | Readonly<{
      /** @description The true value before the transition. */
      previous: true;
      /** @description The newly committed false value. */
      current: false;
    }>;
