import type { MeterApi } from "./primary/contracts/meter-api.contract.js";
import { MeterReading } from "./primary/runtime/meter-reading.js";

/** @description Creates independent measurements within fixed bounds and a borrowed lifetime. */
export const Meter = Object.freeze<MeterApi>({
  create(scope, options) {
    return new MeterReading(scope, options);
  },
});

export type { MeterApi };
export type { MeterReading } from "./primary/contracts/meter-reading.contract.js";
export type { MeterChangeType } from "./primary/types/meter-change.type.js";
export type { MeterOptionsType } from "./primary/types/meter-options.type.js";
export type { MeterResultType } from "./primary/types/meter-result.type.js";
