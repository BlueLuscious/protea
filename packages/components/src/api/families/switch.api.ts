import { Component } from "@luscious-garden/protea-core";
import { SwitchDefinition } from "../../families/switch/definitions/switch.definition.js";
import type { SwitchApi } from "../contracts/families/switch-api.contract.js";

/** @description Immutable public API for creating independent Switch instances. */
export const Switch = Object.freeze<SwitchApi>({
  definition: SwitchDefinition,

  create(options) {
    return Component.create(SwitchDefinition, options);
  },
});

export type { SwitchApi };
export type { SwitchInstance } from "../../families/switch/contracts/switch-instance.contract.js";
export type { SwitchOptionsType } from "../../families/switch/types/switch-options.type.js";
