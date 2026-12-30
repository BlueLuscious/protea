import type { numberDomains } from "../constants/number-domains.constant.js";

/** @description The finite or safe-integer domain of the confirmed number. */
export type NumberDomainType = (typeof numberDomains)[keyof typeof numberDomains];
