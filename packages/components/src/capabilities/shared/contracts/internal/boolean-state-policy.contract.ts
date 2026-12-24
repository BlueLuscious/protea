import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { TBooleanChange } from "../../types/internal/boolean-change.type.js";

/**
 * @description Maps one domain's source and initial-value vocabulary to a boolean state owner.
 * @typeParam Options - Domain configuration supplied at creation.
 * @typeParam Authority - Externally controlled source for this domain.
 */
export interface IBooleanStatePolicy<Options, Authority> {
  /** @description Factory name in scope and setup diagnostics. */
  readonly name: string;
  /** @description Domain operation named in configuration diagnostics. */
  readonly action: string;
  /** @description Name of the initial state in validation diagnostics. */
  readonly stateLabel: string;
  /** @description Domain source in protocol diagnostics. */
  readonly authorityLabel: string;
  /** @description Domain transition in validation diagnostics. */
  readonly changeLabel: string;

  /**
   * @description Reads the supplied initial value or returns its default.
   * @param options - The supplied domain configuration.
   * @returns The initial value before validation.
   */
  readonly readInitial: (options: Options) => unknown;

  /**
   * @description Reports an explicitly supplied initial value.
   * @param options - The supplied domain configuration.
   * @returns Whether the initial state property is present.
   */
  readonly hasInitial: (options: Options) => boolean;

  /**
   * @description Reads one authoritative boolean without changing its receiver.
   * @param source - The borrowed authority.
   * @returns The current state reported by the source.
   */
  readonly readAuthority: (source: Authority) => boolean;

  /**
   * @description Captures the original request operation before subscription.
   * @param source - The borrowed authority.
   * @returns The request operation to be invoked with the original receiver.
   */
  readonly requestOperation: (source: Authority) => (this: Authority, target: boolean) => boolean;

  /**
   * @description Captures the original subscribe operation before connection.
   * @param source - The borrowed authority.
   * @returns The subscription operation to be invoked with the original receiver.
   */
  readonly subscribeOperation: (
    source: Authority,
  ) => (this: Authority, listener: (change: TBooleanChange) => void) => CapabilityUnsubscribeType;

  /** @description Diagnostic for a dynamically supplied non-boolean target. */
  readonly invalidTargetMessage: string;
}
