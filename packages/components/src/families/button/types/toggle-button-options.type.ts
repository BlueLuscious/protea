/**
 * @description Configures a ToggleButton's initial pressed state and availability.
 * @remarks Creation captures both values once. The options object remains caller-owned.
 */
export type ToggleButtonOptionsType = {
  /** @description Whether the instance starts pressed. Omission or undefined defaults to false. */
  readonly initialPressed?: boolean | undefined;
  /** @description Whether requests start disabled. Omission or undefined defaults to false. */
  readonly initialDisabled?: boolean | undefined;
};
