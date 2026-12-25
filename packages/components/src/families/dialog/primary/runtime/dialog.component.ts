import { ComponentBase, componentLifecycleStates, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { Opening, openableResultStatuses, type Openable, type OpenableResultType } from "../../../../capabilities/opening/index.js";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { DialogInstance } from "../contracts/dialog-instance.contract.js";
import type { DialogOpenChangeType } from "../types/dialog-open-change.type.js";
import type { DialogOptionsType } from "../types/dialog-options.type.js";
import type { DialogOutcomeType } from "../types/dialog-outcome.type.js";

/**
 * @description A temporary interaction that commits its outcome alongside an owned Opening transition.
 * @typeParam Value - The application payload supplied on successful completion.
 */
export class DialogComponent<Value = void> extends ComponentBase<DialogOptionsType | undefined> implements DialogInstance<Value> {
  /** @description The shared logical identity of Dialog instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "dialog" });
  /** @description The internal opening capability on this instance scope. */
  readonly #opening: Openable;
  /** @description The borrowed authorisation policy captured at construction. */
  readonly #canClose: (() => boolean) | undefined;
  /** @description Occupation across authorisation, commitment and observation. */
  #busy = false;
  /** @description The staged change available to the private Opening observer on commitment. */
  #pendingChange: DialogOpenChangeType<Value> | undefined;
  /** @description The latest committed change retained for readback and public delivery. */
  #change: DialogOpenChangeType<Value> | undefined;

  /**
   * @description Initialises an independent, closed interaction on the supplied scope.
   * @remarks The private observer commits the staged change before any public registration can run.
   * @param context - The instance scope and optional close policy.
   */
  constructor(context: ComponentContext<DialogOptionsType | undefined>) {
    super(context);

    const { scope, options } = context;
    if (options !== undefined) {
      OptionsValidator.requireNonArrayObject(options, "Dialog options must be an object.");
    }

    const canClose = options?.canClose;
    if (canClose !== undefined && typeof canClose !== "function") {
      throw new TypeError("A Dialog close policy must be a function.");
    }

    this.#canClose = canClose;
    this.#opening = Opening.create(scope, { control: "internal" });
    scope.addCleanup(this.#opening.subscribeOpenChange(() => {
      this.#change = this.#pendingChange;
    }));
  }

  /**
   * @description Reads the effective or terminal opening state.
   * @returns Whether the interaction is open.
   */
  get isOpen(): boolean {
    return this.#opening.isOpen;
  }

  /**
   * @description Reads the last committed outcome, including after finalisation.
   * @returns The outcome when available, or undefined.
   */
  get outcome(): DialogOutcomeType<Value> | undefined {
    return this.#change?.outcome;
  }

  /**
   * @description Starts a new interaction and clears the previous outcome on commitment.
   * @returns The status of the opening request.
   */
  readonly open = (): OpenableResultType => this.#request(undefined);

  /**
   * @description Requests cancellation subject to the configured close policy.
   * @returns The status of the cancellation request.
   */
  readonly close = (): OpenableResultType => this.#request({ kind: "cancelled" }, this.#canClose);

  /**
   * @description Commits successful completion after the application has performed its work.
   * @param value - The application-owned result retained by reference.
   * @returns The status of the completion request.
   */
  readonly complete = (value: Value): OpenableResultType => this.#request({ kind: "completed", value });

  /**
   * @description Records an effective closure that the host has already confirmed.
   * @returns The status of the reconciliation request.
   */
  readonly reconcileClose = (): OpenableResultType => this.#request({ kind: "host-closed" });

  /**
   * @description Registers one independently releasable observation without replay.
   * @param listener - Borrowed synchronous observer of committed Dialog changes.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeOpenChange = (listener: (change: DialogOpenChangeType<Value>) => void): CapabilityUnsubscribeType => {
    if (typeof listener !== "function") {
      throw new TypeError("A Dialog opening listener must be a function.");
    }

    return this.#opening.subscribeOpenChange(() => {
      const change = this.#change;
      if (change !== undefined) {
        listener(change);
      }
    });
  };

  /**
   * @description Authorises and stages one change before requesting its Opening commitment.
   * @remarks Keep occupation during policy execution and delivery. Clear only the staged change
   * after the request so committed readback survives an observer error or finalisation.
   * @param outcome - The result to commit on closure, or undefined to start a new interaction.
   * @param canClose - Optional policy for an ordinary cancellation request.
   * @returns The status of the requested change.
   */
  #request(outcome: DialogOutcomeType<Value> | undefined, canClose?: () => boolean): OpenableResultType {
    if (this.lifecycle !== componentLifecycleStates.active) {
      return { status: openableResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: openableResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    const target = outcome === undefined;
    if (this.isOpen === target) {
      return { status: openableResultStatuses.unchanged };
    }

    this.#busy = true;

    try {
      if (canClose !== undefined) {
        const allowed = canClose();
        if (typeof allowed !== "boolean") {
          throw new TypeError("A Dialog close policy must return a boolean synchronously.");
        }

        if (this.lifecycle !== componentLifecycleStates.active) {
          return { status: openableResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
        }

        if (!allowed) {
          return { status: openableResultStatuses.rejected, reason: capabilityRejectionReasons.denied };
        }
      }

      this.#pendingChange = outcome === undefined
        ? Object.freeze({ previous: false, current: true, outcome: undefined })
        : Object.freeze({ previous: true, current: false, outcome: Object.freeze(outcome) });

      return target ? this.#opening.open() : this.#opening.close();
    } finally {
      this.#pendingChange = undefined;
      this.#busy = false;
    }
  }
}

Object.freeze(DialogComponent);
