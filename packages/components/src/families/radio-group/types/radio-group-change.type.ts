/** @description A frozen snapshot of an effective group selection change. */
export type RadioGroupChangeType = {
  /** @description The key selected before commitment, or null if the group was empty. */
  readonly previous: string | null;
  /** @description The enabled key selected by this change. */
  readonly current: string;
};
