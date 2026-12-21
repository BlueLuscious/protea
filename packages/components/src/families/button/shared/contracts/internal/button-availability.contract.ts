import type { CapabilityUnsubscribeType } from "../../../../../shared/types/capability-unsubscribe.type.js";
import type { ButtonDisabledChangeType } from "../../types/button-disabled-change.type.js";

/** @description Observable application-controlled availability shared by the Button variants. */
export interface IButtonAvailability {
  /** @description The current disabled policy, retaining its last value after finalisation. */
  readonly isDisabled: boolean;

  /**
   * @description Updates disabled state and synchronously notifies observers of effective changes.
   * @remarks Invalid writes, writes after disposal and writes during availability delivery throw.
   * An active, idle repeat has no effect. Observer failures propagate after eligible callbacks
   * and preserve the committed state. Disposal cancels remaining callbacks.
   * @param disabled - Whether the instance should refuse an otherwise eligible request.
   * @returns No value.
   */
  setDisabled(disabled: boolean): void;

  /**
   * @description Observes future effective availability changes without an initial replay.
   * @remarks Registrations are independent and synchronous. Terminal registration throws.
   * Delivery uses registration order, defers additions and skips registrations released before
   * their turn. Callbacks are borrowed, and unsubscribe remains idempotent after finalisation.
   * @param listener - Borrowed observer of the previous and committed disabled values.
   * @returns An idempotent release for only this registration.
   */
  subscribeDisabledChange(listener: (change: ButtonDisabledChangeType) => void): CapabilityUnsubscribeType;
}
