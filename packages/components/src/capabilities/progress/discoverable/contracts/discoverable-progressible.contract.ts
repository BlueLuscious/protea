import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { DiscoverableProgressResultType } from "../types/discoverable-progress-result.type.js";
import type { ProgressReadingChangeType } from "../types/progress-reading-change.type.js";
import type { ProgressReadingType } from "../types/progress-reading.type.js";

/** @description Owns a progress reading whose total can be established once within a borrowed lifetime. */
export interface DiscoverableProgressible {
  /** @description The immutable committed reading, retained after the borrowed scope ends. */
  readonly reading: ProgressReadingType;

  /**
   * @description Establishes the total and initial measured value together.
   * @remarks Commits the determinate reading before synchronous notification. Observer failures leave it committed.
   * @param total - The finite, positive total for this measurement.
   * @param initialValue - A finite reading in the new range, defaulting to zero.
   * @returns A changed outcome or a refusal when discovery is unavailable.
   */
  discoverTotal(total: number, initialValue?: number): DiscoverableProgressResultType;

  /**
   * @description Reports an absolute measurement after the total is established.
   * @remarks Commits effective changes before synchronous notification. Observer failures leave them committed.
   * @param value - A finite measurement between zero and the total, inclusive.
   * @returns A changed, unchanged or rejected outcome.
   */
  report(value: number): DiscoverableProgressResultType;

  /**
   * @description Observes future discovery and effective reports without replaying the current reading.
   * @param listener - A borrowed synchronous observer.
   * @returns An idempotent release for this registration.
   */
  subscribeProgressChange(listener: (change: ProgressReadingChangeType) => void): CapabilityUnsubscribeType;
}
