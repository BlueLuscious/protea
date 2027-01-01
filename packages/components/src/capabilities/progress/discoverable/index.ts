import type { DiscoverableProgressApi } from "./contracts/discoverable-progress-api.contract.js";
import { DiscoverableProgressible } from "./runtime/discoverable-progressible.js";

/** @description Creates independent progress measurements with an initially unknown total. */
export const DiscoverableProgress = Object.freeze<DiscoverableProgressApi>({
  create(scope) {
    return new DiscoverableProgressible(scope);
  },
});

export { discoverableProgressRejectionReasons } from "./constants/discoverable-progress-rejection-reasons.constant.js";
export { progressReadingModes } from "./constants/progress-reading-modes.constant.js";
export type { DiscoverableProgressApi };
export type { DiscoverableProgressible } from "./contracts/discoverable-progressible.contract.js";
export type { DiscoverableProgressResultType } from "./types/discoverable-progress-result.type.js";
export type { ProgressReadingChangeType } from "./types/progress-reading-change.type.js";
export type { ProgressReadingType } from "./types/progress-reading.type.js";
