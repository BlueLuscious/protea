import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { MultipleOpenableGroupChangeType } from "../types/multiple-openable-group-change.type.js";
import type { MultipleOpenableGroupResultType } from "../types/multiple-openable-group-result.type.js";

/**
 * @description Independent opening over fixed members on a borrowed component scope.
 * @remarks Any combination of captured members may be open. Finalisation retains the last snapshot.
 * @see [Multiple opening construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/capabilities/opening/multiple/index.md#construction-and-membership)
 */
export interface MultipleOpenableGroup {
  /** @description The captured frozen member keys, retained in order after finalisation. */
  readonly memberKeys: readonly string[];
  /** @description The last committed frozen open keys in member order, retained after finalisation. */
  readonly openKeys: readonly string[];

  /**
   * @description Requests an exact opening state for one member.
   * @remarks Disposal and occupation are checked before validation. A change commits before
   * synchronous delivery and survives observer failure.
   * @param memberKey - The exact key of the captured member.
   * @param open - The target opening state for the member.
   * @returns A changed, unchanged or rejected result.
   * @throws {TypeError} An active, idle request supplies a malformed key or a non-boolean target for a known member.
   * @throws {RangeError} An active, idle request names a well-formed unknown key.
   * @throws {AggregateError} Committed change delivery encounters an observer failure.
   */
  readonly requestOpen: (memberKey: string, open: boolean) => MultipleOpenableGroupResultType;

  /**
   * @description Observes effective opening changes without replay while the scope is active.
   * @param listener - A borrowed synchronous observer of frozen snapshot pairs.
   * @returns An idempotent release for this registration.
   * @throws {Error} The instance has been finalised.
   * @throws {TypeError} The active instance is given a non-function listener.
   */
  readonly subscribeOpenChange: (listener: (change: MultipleOpenableGroupChangeType) => void) => CapabilityUnsubscribeType;
}
