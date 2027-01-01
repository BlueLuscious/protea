import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { MeterChangeType } from "../types/meter-change.type.js";
import type { MeterResultType } from "../types/meter-result.type.js";

/** @description Accepts and observes a scalar measurement within fixed bounds and a borrowed lifetime. */
export interface MeterReading {
  /** @description The fixed finite lower bound captured at creation. */
  readonly min: number;
  /** @description The fixed finite upper bound captured at creation. */
  readonly max: number;
  /** @description The last accepted reading, retained after the borrowed scope ends. */
  readonly value: number;

  /**
   * @description Reports an absolute reading within the captured bounds.
   * @remarks Commits effective changes before synchronous notification. Observer failures preserve the committed reading.
   * @param value - A finite reading between the captured bounds, inclusive.
   * @returns A changed, unchanged or rejected outcome.
   * @throws {TypeError} The eligible report supplies a non-numeric reading.
   * @throws {RangeError} The eligible report supplies a non-finite or out-of-range reading.
   */
  report(value: number): MeterResultType;

  /**
   * @description Observes future effective readings without replaying the current value.
   * @param listener - A borrowed synchronous observer.
   * @returns An idempotent release for this registration.
   */
  subscribeValueChange(listener: (change: MeterChangeType) => void): CapabilityUnsubscribeType;
}
