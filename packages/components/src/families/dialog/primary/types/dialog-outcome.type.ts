/**
 * @description The immutable outcome envelope committed when a Dialog interaction closes.
 * @typeParam Value - The application payload supplied on successful completion.
 */
export type DialogOutcomeType<Value = void> =
  | {
      /** @description The application completed the interaction. */
      readonly kind: "completed";
      /** @description The application-owned result retained by reference. */
      readonly value: Value;
    }
  | {
      /** @description The ordinary cancellation request was authorised. */
      readonly kind: "cancelled";
    }
  | {
      /** @description The host had already closed the interaction. */
      readonly kind: "host-closed";
    };
