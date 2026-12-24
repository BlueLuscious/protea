import { OptionsValidator } from "../../../shared/runtime/options.validator.js";
import type { ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../shared/runtime/observation-listeners.js";
import type { CapabilityRejectionReasonType } from "../../../shared/types/capability-rejection-reason.type.js";
import type { CapabilityUnsubscribeType } from "../../../shared/types/capability-unsubscribe.type.js";
import type { IBooleanControlOptions } from "../contracts/internal/boolean-control-options.contract.js";
import type { IBooleanStatePolicy } from "../contracts/internal/boolean-state-policy.contract.js";
import type { TBooleanChange } from "../types/internal/boolean-change.type.js";
import type { TBooleanResult } from "../types/internal/boolean-result.type.js";
import { CapabilityLifetime } from "./capability-lifetime.js";

/**
 * @description Internal state or a live projection of one borrowed synchronous boolean authority.
 * @typeParam Options - Domain configuration selecting local or external state.
 * @typeParam Authority - Domain-specific external source.
 */
export class BooleanState<Options extends IBooleanControlOptions<Authority>, Authority> {
  /** @description Domain-specific vocabulary, source operation access and diagnostics. */
  readonly #policy: IBooleanStatePolicy<Options, Authority>;
  /** @description Local eligibility on a borrowed cleanup owner. */
  readonly #lifetime: CapabilityLifetime;
  /** @description Owned synchronous observations. */
  readonly #listeners: ObservationListeners<[TBooleanChange]>;
  /** @description Internal state or the last retained external observation. */
  #value = false;
  /** @description Borrowed authority, detached when this state becomes inert. */
  #authority: Authority | undefined;
  /** @description Captured external request preserving its receiver. */
  #requestFromAuthority: ((this: Authority, target: boolean) => boolean) | undefined;
  /** @description Independently owned source subscription release. */
  #sourceRelease: CapabilityUnsubscribeType | undefined;
  /** @description State-local occupation during request or observer delivery. */
  #busy = false;
  /** @description Pending external target. */
  #requestedTarget: boolean | undefined;
  /** @description Whether the pending target became observable before finalisation. */
  #observedCommit = false;

  /**
   * @description Validates the scope and domain configuration before acquiring an external subscription.
   * @remarks A failed setup invalidates this state and disconnects any acquired registration.
   * @param scope - The active borrowed component scope.
   * @param options - The domain configuration.
   * @param policy - The vocabulary and operations of the domain.
   */
  constructor(scope: ComponentScope, options: Options, policy: IBooleanStatePolicy<Options, Authority>) {
    this.#policy = policy;
    this.#lifetime = new CapabilityLifetime(scope, policy.name);

    OptionsValidator.requireObject(options, `${policy.name} requires explicit authority options.`);

    this.#listeners = new ObservationListeners(() => this.#lifetime.isActive);
    const subscribe = this.#captureOptions(options);

    try {
      scope.addCleanup(() => this.#release());

      if (!this.#lifetime.isActive) {
        throw new Error(`The ${policy.action} owner ended during setup.`);
      }

      const authority = this.#authority;
      if (authority !== undefined && subscribe !== undefined) {
        this.#connectAuthority(authority, subscribe);
      }

      if (!this.#lifetime.isActive) {
        throw new Error(`The ${policy.action} owner ended before setup completed.`);
      }
    } catch (error) {
      try {
        this.#release();
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], `${policy.name} setup and cleanup failed.`);
      }

      throw error;
    }
  }

  /**
   * @description Reads the current source while live, or returns the retained terminal projection.
   * @returns The effective or last retained boolean state.
   */
  get value(): boolean {
    const authority = this.#authority;
    return authority !== undefined && this.#lifetime.isActive ? this.#readAuthority(authority) : this.#value;
  }

  /**
   * @description Applies lifecycle, occupation, target, satisfaction and authority checks in order.
   * @remarks Local commitment precedes notification, and external commitment is verified against the authority.
   * @param target - The requested boolean state.
   * @returns A changed, unchanged or rejected outcome.
   */
  request(target: boolean): TBooleanResult {
    if (!this.#lifetime.isActive) {
      return this.#reject(capabilityRejectionReasons.disposed);
    }

    if (this.#busy) {
      return this.#reject(capabilityRejectionReasons.busy);
    }

    if (typeof target !== "boolean") {
      throw new TypeError(this.#policy.invalidTargetMessage);
    }

    this.#busy = true;

    try {
      const previous = this.value;

      if (!this.#lifetime.isActive) {
        return this.#reject(capabilityRejectionReasons.disposed);
      }

      if (previous === target) {
        return { status: operationResultStatuses.unchanged };
      }

      const authority = this.#authority;
      const request = this.#requestFromAuthority;

      if (authority !== undefined && request !== undefined) {
        return this.#delegate(target, authority, request);
      }

      this.#deliver(target);
      return { status: operationResultStatuses.changed };
    } finally {
      this.#busy = false;
      this.#requestedTarget = undefined;
      this.#observedCommit = false;
    }
  }

  /**
   * @description Registers one independent observation without replay.
   * @param listener - The borrowed synchronous observer of effective changes.
   * @returns An idempotent release for only this registration.
   */
  subscribe(listener: (change: TBooleanChange) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Captures local state or the borrowed source and the operations selected by the domain.
   * @param options - The domain configuration.
   * @returns The captured external subscription operation, if any.
   */
  #captureOptions(options: Options): ((this: Authority, listener: (change: TBooleanChange) => void) => CapabilityUnsubscribeType) | undefined {
    const policy = this.#policy;
    const control = options.control;

    if (control === "internal") {
      if ("authority" in options) {
        throw new TypeError(`Internal ${policy.action} cannot supply an external authority.`);
      }

      const initial = policy.readInitial(options);
      if (typeof initial !== "boolean") {
        throw new TypeError(`Initial ${policy.stateLabel} must be a boolean.`);
      }

      this.#value = initial;
      return undefined;
    }

    if (control !== "external") {
      throw new TypeError(`${policy.name} control must be internal or external.`);
    }

    if (policy.hasInitial(options)) {
      throw new TypeError(`External ${policy.action} cannot supply a second initial state.`);
    }

    const authority = options.authority;
    if (authority === null || (typeof authority !== "object" && typeof authority !== "function")) {
      throw new TypeError(`External ${policy.action} requires a synchronous authority.`);
    }

    const request = policy.requestOperation(authority);
    const subscribe = policy.subscribeOperation(authority);
    if (typeof request !== "function" || typeof subscribe !== "function") {
      throw new TypeError(`The ${policy.authorityLabel} authority must provide requests and subscription.`);
    }

    this.#authority = authority;
    this.#requestFromAuthority = request;
    return subscribe;
  }

  /**
   * @description Reads, subscribes and reads back without losing an intervening source change.
   * @param authority - The borrowed and validated source.
   * @param subscribe - The original subscription operation.
   * @returns No value.
   */
  #connectAuthority(
    authority: Authority,
    subscribe: (this: Authority, listener: (change: TBooleanChange) => void) => CapabilityUnsubscribeType,
  ): void {
    this.#readAuthority(authority);

    if (!this.#lifetime.isActive) {
      throw new Error(`The ${this.#policy.action} owner ended during its initial source reading.`);
    }

    const release = subscribe.call(authority, (change) => this.#receive(change));
    if (typeof release !== "function") {
      throw new TypeError(`The ${this.#policy.authorityLabel} authority must return a subscription release.`);
    }

    if (!this.#lifetime.isActive) {
      release();
      throw new Error(`The ${this.#policy.action} owner ended during source setup.`);
    }

    this.#sourceRelease = release;
    this.#readAuthority(authority);
  }

  /**
   * @description Delegates a request and preserves an observed accepted commitment across finalisation.
   * @param target - The requested boolean state.
   * @param authority - The borrowed source and request receiver.
   * @param request - The captured request operation.
   * @returns A changed outcome for an accepted commitment or a rejected outcome for denial or disposal.
   */
  #delegate(
    target: boolean,
    authority: Authority,
    request: (this: Authority, target: boolean) => boolean,
  ): TBooleanResult {
    this.#requestedTarget = target;
    const accepted = request.call(authority, target);

    if (typeof accepted !== "boolean") {
      throw new TypeError(`The ${this.#policy.authorityLabel} authority must return a boolean request outcome.`);
    }

    if (accepted && this.#observedCommit) {
      return { status: operationResultStatuses.changed };
    }

    if (!this.#lifetime.isActive) {
      return this.#reject(capabilityRejectionReasons.disposed);
    }

    if (!accepted) {
      return this.#reject(capabilityRejectionReasons.denied);
    }

    this.#readAuthority(authority);

    if (this.#observedCommit) {
      return { status: operationResultStatuses.changed };
    }

    if (!this.#lifetime.isActive) {
      return this.#reject(capabilityRejectionReasons.disposed);
    }

    throw new Error(`The ${this.#policy.authorityLabel} authority did not commit its accepted target.`);
  }

  /**
   * @description Reads and validates the source without publishing a new notification.
   * @param authority - The borrowed domain source.
   * @returns The retained state after reading the authority.
   */
  #readAuthority(authority: Authority): boolean {
    const value = this.#policy.readAuthority(authority);

    if (typeof value !== "boolean") {
      throw new TypeError(`The ${this.#policy.authorityLabel} authority must expose boolean state.`);
    }

    this.#observe(value);
    return this.#value;
  }

  /**
   * @description Validates and projects a source transition while occupying this state.
   * @param change - The opposite-state transition reported by the source.
   * @returns No value.
   */
  #receive(change: TBooleanChange): void {
    if (!this.#lifetime.isActive) {
      return;
    }

    const wasBusy = this.#busy;
    this.#busy = true;

    try {
      if (change === null || typeof change !== "object") {
        throw new TypeError(`${this.#policy.changeLabel} change must describe opposite boolean states.`);
      }

      const { previous, current } = change;
      if (typeof previous !== "boolean" || typeof current !== "boolean" || previous === current) {
        throw new TypeError(`${this.#policy.changeLabel} change must describe opposite boolean states.`);
      }

      if (this.#lifetime.isActive) {
        this.#deliver(current);
      }
    } finally {
      this.#busy = wasBusy;
    }
  }

  /**
   * @description Retains the committed value before delivering a frozen opposite-state transition.
   * @param value - The committed boolean state.
   * @returns No value.
   */
  #deliver(value: boolean): void {
    this.#observe(value);
    this.#listeners.deliver(value
      ? Object.freeze({ previous: false, current: true } as const)
      : Object.freeze({ previous: true, current: false } as const));
  }

  /**
   * @description Retains a live observation and detects the pending commitment.
   * @param value - The boolean state just observed.
   * @returns No value.
   */
  #observe(value: boolean): void {
    if (this.#lifetime.isActive) {
      this.#value = value;

      if (this.#requestedTarget === value) {
        this.#observedCommit = true;
      }
    }
  }

  /**
   * @description Forms an expected rejection without publishing a change.
   * @param reason - The reason that prevents the request.
   * @returns The rejected outcome.
   */
  #reject(reason: CapabilityRejectionReasonType): TBooleanResult {
    return { status: operationResultStatuses.rejected, reason };
  }

  /**
   * @description Invalidates logical work before attempting physical source disconnection once.
   * @returns No value.
   */
  #release(): void {
    if (!this.#lifetime.invalidate()) {
      return;
    }

    this.#listeners.clear();

    const release = this.#sourceRelease;
    this.#sourceRelease = undefined;
    this.#authority = undefined;
    this.#requestFromAuthority = undefined;

    release?.();
  }
}
