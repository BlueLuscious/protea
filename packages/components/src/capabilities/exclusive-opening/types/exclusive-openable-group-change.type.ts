/** @description One committed group transition, with null representing all members closed. */
export type ExclusiveOpenableGroupChangeType = {
  /** @description The open member before the transition. */
  readonly previous: string | null;
  /** @description The open member after the transition. */
  readonly current: string | null;
};
