import type { DialogOutcomeType } from "./dialog-outcome.type.js";

/**
 * @description One immutable Dialog opening change with the outcome present on closure.
 * @typeParam Value - The application payload supplied on successful completion.
 */
export type DialogOpenChangeType<Value = void> =
  | {
      /** @description The logical state before opening. */
      readonly previous: false;
      /** @description The newly open state. */
      readonly current: true;
      /** @description A fresh opening has no outcome. */
      readonly outcome: undefined;
    }
  | {
      /** @description The logical state before closing. */
      readonly previous: true;
      /** @description The newly closed state. */
      readonly current: false;
      /** @description The outcome committed with this closure. */
      readonly outcome: DialogOutcomeType<Value>;
    };
