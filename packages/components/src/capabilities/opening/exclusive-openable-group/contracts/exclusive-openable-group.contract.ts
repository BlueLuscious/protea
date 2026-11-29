import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { ExclusiveOpenableGroupChangeType } from "../types/exclusive-openable-group-change.type.js";
import type { ExclusiveOpenableGroupResultType } from "../types/exclusive-openable-group-result.type.js";

/**
 * @description Coordinates logical opening for a fixed group with at most one open member.
 * @see [Exclusive Opening](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/capabilities/opening/exclusive-openable-group/index.md).
 */
export interface ExclusiveOpenableGroup {
  /** @description The frozen ordered member keys, retained after finalisation. */
  readonly memberKeys: readonly string[];

  /** @description The last committed open member, retained after finalisation, or null when all are closed. */
  readonly openKey: string | null;

  /**
   * @description Requests an opening state for one member.
   * @remarks Disposal and occupation are checked before validation. A change commits before
   * synchronous delivery and survives observer failure. Closing an already closed member leaves
   * the current key intact.
   * @param key - The exact key of a captured member.
   * @param open - The requested state of that member.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} An active, idle request supplies a malformed key or a non-boolean target for a known member.
   * @throws {RangeError} An active, idle request names a well-formed unknown key.
   */
  requestOpen(key: string, open: boolean): ExclusiveOpenableGroupResultType;

  /**
   * @description Observes future committed group transitions while the scope is active.
   * @param listener - A borrowed synchronous observer of frozen change snapshots.
   * @returns An idempotent release for this registration.
   */
  subscribeOpenChange(listener: (change: ExclusiveOpenableGroupChangeType) => void): CapabilityUnsubscribeType;
}
