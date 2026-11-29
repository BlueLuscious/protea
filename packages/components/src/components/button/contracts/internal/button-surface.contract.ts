import type { Activatable } from "../../../../capabilities/activatable/contracts/activatable.contract.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { ButtonDisabledChangeType } from "../../types/button-disabled-change.type.js";

/**
 * @description The flat Button surface for observable availability and activation.
 * @remarks The activation capability checks lifetime and occupation before consulting availability.
 * A disabled Button denies an otherwise eligible request.
 * @see [Button activation](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/button/index.md#activation-and-input)
 */
export interface IButtonSurface extends Activatable {
  /** @description The current disabled policy, retaining its last value after finalisation. */
  readonly isDisabled: boolean;

  /**
   * @description Updates disabled state and synchronously notifies observers of effective changes.
   * @remarks Invalid writes, writes after disposal and writes during availability delivery throw.
   * An active, idle repeat has no effect. Observer failures propagate after eligible callbacks
   * and preserve the committed state. Disposal cancels remaining callbacks.
   * @param disabled - Whether the Button should deny activation.
   * @returns No value.
   */
  setDisabled(disabled: boolean): void;

  /**
   * @description Observes future effective availability changes without an initial replay.
   * @remarks Registrations are independent and synchronous; terminal registration throws.
   * Delivery uses registration order, defers additions and skips registrations released before
   * their turn. Callbacks are borrowed, and unsubscribe remains idempotent after finalisation.
   * @param listener - Borrowed observer of the previous and committed disabled values.
   * @returns An idempotent release for only this registration.
   */
  subscribeDisabledChange(listener: (change: ButtonDisabledChangeType) => void): CapabilityUnsubscribeType;
}
