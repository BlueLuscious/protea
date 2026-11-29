/**
 * @description Configures a Button's initial availability.
 * @remarks Creation captures the initial value once. The options object remains caller-owned
 * and mutable.
 */
export type ButtonOptionsType = {
  /** @description Whether activation starts disabled; omission or undefined defaults to false. */
  readonly initialDisabled?: boolean | undefined;
};
