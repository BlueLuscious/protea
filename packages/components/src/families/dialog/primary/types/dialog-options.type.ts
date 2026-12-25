/** @description Configuration for one initially closed Dialog. */
export type DialogOptionsType = {
  /** @description Borrowed policy that synchronously authorises an ordinary cancellation request. */
  readonly canClose?: () => boolean;
};
