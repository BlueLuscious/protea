/**
 * @description A committed change between two immutable open-section snapshots.
 * @remarks Both snapshots follow the captured section order and retain their values after delivery.
 */
export type MultipleAccordionChangeType = {
  /** @description The exact open snapshot immediately before the request committed. */
  readonly previous: readonly string[];
  /** @description The committed open snapshot, also readable from the instance during delivery. */
  readonly current: readonly string[];
};
