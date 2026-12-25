import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Openable } from "../../../../capabilities/opening/primary/contracts/openable.contract.js";
import type { OpenableResultType } from "../../../../capabilities/opening/primary/types/openable-result.type.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { DialogOpenChangeType } from "../types/dialog-open-change.type.js";
import type { DialogOutcomeType } from "../types/dialog-outcome.type.js";

/**
 * @description An independently owned temporary interaction with an observable closing outcome.
 * @typeParam Value - The application payload supplied on successful completion.
 * @see [Dialog](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/dialog/index.md)
 */
export interface DialogInstance<Value = void> extends ComponentInstance, Openable {
  /** @description The most recent closing outcome, or undefined before the first close and while open. */
  readonly outcome: DialogOutcomeType<Value> | undefined;

  /**
   * @description Opens a new interaction and clears the previously committed outcome on change.
   * @returns The status of the opening request.
   */
  readonly open: () => OpenableResultType;

  /**
   * @description Requests cancellation under the configured close policy.
   * @returns The status of the cancellation request.
   */
  readonly close: () => OpenableResultType;

  /**
   * @description Closes the interaction after successful application work, bypassing cancellation policy.
   * @param value - The application-owned result to retain by reference.
   * @returns The status of the completion request.
   */
  readonly complete: (value: Value) => OpenableResultType;

  /**
   * @description Records an already-effective host closure, bypassing cancellation policy.
   * @returns The status of the reconciliation request.
   */
  readonly reconcileClose: () => OpenableResultType;

  /**
   * @description Observes each committed opening change and its outcome synchronously without replay.
   * @remarks The outcome is readable before delivery. Eligible callbacks are attempted despite
   * callback failures, and finalisation stops pending delivery without publishing a close.
   * @param listener - Borrowed observer of the immutable change snapshot.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeOpenChange: (listener: (change: DialogOpenChangeType<Value>) => void) => CapabilityUnsubscribeType;
}
