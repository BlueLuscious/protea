/** @description The logical identity shared by instances of a component class. */
export interface ComponentIdentity {
  /** @description The lowercase ASCII kebab-case name of the type. */
  readonly name: string;
  /** @description An optional lowercase ASCII kebab-case namespace for attribution. */
  readonly namespace?: string;
}
