import type { ExclusiveOpenableGroupChangeType } from "../../../../capabilities/opening/exclusive-openable-group/types/exclusive-openable-group-change.type.js";
import type { ExclusiveOpenableGroupResultType } from "../../../../capabilities/opening/exclusive-openable-group/types/exclusive-openable-group-result.type.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";

/**
 * @description The flat Accordion surface for section membership and exclusive opening.
 * @remarks Projects the group's member keys as section keys and retains its state and request rules.
 * @see [Accordion opening](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md#requests-observation-and-finalisation)
 */
export interface IAccordionSurface {
  /** @description The frozen ordered section keys, retained after finalisation. */
  readonly sectionKeys: readonly string[];
  /** @description The last committed open section key or null, retained after finalisation. */
  readonly openKey: string | null;
  /**
   * @description Requests an exact opening state for one section.
   * @remarks Disposal and occupation take precedence over validation. Opening another section
   * replaces the open key before synchronous delivery. Observer failures are reported after
   * remaining eligible callbacks and preserve the commitment.
   * @param sectionKey - The exact key of the captured section.
   * @param open - The target opening state for the section.
   * @returns A changed, unchanged or rejected result.
   * @throws {TypeError} An active, idle request supplies a malformed key or a non-boolean target for a known section.
   * @throws {RangeError} An active, idle request names a well-formed unknown key.
   */
  requestOpen(sectionKey: string, open: boolean): ExclusiveOpenableGroupResultType;
  /**
   * @description Observes effective opening changes without replay while the scope is active.
   * @param listener - A borrowed synchronous observer of frozen change snapshots.
   * @returns An idempotent release for this registration.
   * @throws {Error} The instance has been finalised.
   * @throws {TypeError} The active instance is given a non-function listener.
   */
  subscribeOpenChange(listener: (change: ExclusiveOpenableGroupChangeType) => void): CapabilityUnsubscribeType;
}
