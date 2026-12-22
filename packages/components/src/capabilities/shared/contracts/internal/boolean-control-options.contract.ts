/**
 * @description Control selector common to the internal and external boolean state options.
 * @typeParam Authority - Domain authority that supplies and commits the external state.
 */
export interface IBooleanControlOptions<Authority> {
  /** @description Selects local state or the borrowed external authority. */
  readonly control: "internal" | "external";
  /** @description The source supplied for external control. */
  readonly authority?: Authority;
}
