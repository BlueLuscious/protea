import { ComponentScope } from "../lifetime/runtime/component-scope.js";
import type { ScopeApi } from "./contracts/scope-api.contract.js";

/** @description Immutable public API for creating standalone component scopes. */
export const Scope: ScopeApi = Object.freeze({
  create() {
    return new ComponentScope().view;
  },
});
