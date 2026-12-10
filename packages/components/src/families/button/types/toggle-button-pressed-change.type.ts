/** @description A frozen snapshot of an effective change to a ToggleButton's pressed state. */
export type ToggleButtonPressedChangeType =
  | {
      /** @description The unpressed value before the change. */
      readonly previous: false;
      /** @description The committed pressed value. */
      readonly current: true;
    }
  | {
      /** @description The pressed value before the change. */
      readonly previous: true;
      /** @description The committed unpressed value. */
      readonly current: false;
    };
