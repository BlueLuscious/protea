/**
 * @description A frozen snapshot of a committed change to Button's disabled state.
 * @remarks The previous and current values are opposite booleans.
 */
export type ButtonDisabledChangeType =
  | {
      /** @description The enabled policy before the change. */
      readonly previous: false;
      /** @description The committed disabled policy. */
      readonly current: true;
    }
  | {
      /** @description The disabled policy before the change. */
      readonly previous: true;
      /** @description The committed enabled policy. */
      readonly current: false;
    };
