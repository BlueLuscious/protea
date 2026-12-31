import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { DiscoverableProgressible } from "./discoverable-progressible.contract.js";

/** @description Creates independent progress measurements that begin without a known total. */
export interface DiscoverableProgressApi extends CapabilityFactoryApi<DiscoverableProgressible, []> {}
