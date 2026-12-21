import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { ToggleButtonPressedChangeType } from "../types/toggle-button-pressed-change.type.js";
import type { ToggleButtonResultType } from "../types/toggle-button-result.type.js";
import type { IButtonAvailability } from "../../shared/contracts/internal/button-availability.contract.js";

/**
 * @description A ToggleButton instance with an independent lifetime, pressed state and observable availability.
 * @remarks Availability governs toggle requests. Disposal releases observers and retains the last
 * pressed and disabled values.
 * @see [ToggleButton](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md#toggle-button)
 */
export interface ToggleButtonInstance extends ComponentInstance, IButtonAvailability {
  /** @description The last committed pressed state, retaining its value after finalisation. */
  readonly isPressed: boolean;

  /**
   * @description Requests an inversion of the pressed value and synchronously delivers the change.
   * @remarks Checks lifetime, occupation and availability in that order. The new value is
   * committed before delivery and survives observer failures.
   * @returns A changed or rejected outcome.
   */
  toggle(): ToggleButtonResultType;

  /**
   * @description Observes future effective pressed changes without an initial replay.
   * @remarks Registrations are independent and synchronous. Terminal registration throws.
   * Delivery uses registration order, defers additions and skips registrations released before
   * their turn. Callbacks are borrowed, and unsubscribe remains idempotent after finalisation.
   * @param listener - Borrowed observer of the previous and committed pressed values.
   * @returns An idempotent release for only this registration.
   */
  subscribePressedChange(listener: (change: ToggleButtonPressedChangeType) => void): CapabilityUnsubscribeType;
}
