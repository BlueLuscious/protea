/**
 * @description Optional synchronous authorisation captured when an activation capability is created.
 */
export type ActivatableOptionsType = {
  /**
   * @description Determines whether an eligible activation request may proceed.
   * @remarks When omitted, eligible requests are authorised by default (`true`). A supplied guard
   * must return a boolean synchronously. A thrown failure propagates before acceptance.
   * @returns True to authorise activation, or false to deny it.
   */
  readonly canActivate?: () => boolean;
};
