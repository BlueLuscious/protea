import type { CapabilityUnsubscribeType } from "../../../shared/types/capability-unsubscribe.type.js";
import type { ProgressibleChangeType } from "../types/progressible-change.type.js";
import type { ProgressibleResultType } from "../types/progressible-result.type.js";

/**
 * @description Accepts progress reports for a fixed positive total within a borrowed lifetime.
 * @see [Progress](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/capabilities/progressible/index.md).
 */
export interface Progressible {
  /** @description The fixed positive total captured at creation. */
  readonly total: number;

  /** @description The accepted value, retained after the scope ends. */
  readonly value: number;

  /**
   * @description Reports an absolute measurement within the captured range.
   * @remarks Commits changes before synchronous notification. Observer failures preserve the committed value.
   * @param value - A finite measurement between zero and the total, inclusive.
   * @returns A changed, unchanged or rejected outcome.
   */
  report(value: number): ProgressibleResultType;

  /**
   * @description Observes future effective measurements without initial replay.
   * @param listener - A borrowed synchronous observer.
   * @returns An idempotent release for this registration.
   */
  subscribeProgressChange(listener: (change: ProgressibleChangeType) => void): CapabilityUnsubscribeType;
}
