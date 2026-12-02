import type { ComponentDefinition, ComponentInstance } from "@luscious-garden/protea-core";
import type { SwitchOptionsType } from "../types/switch-options.type.js";
import type { ISwitchSurface } from "./internal/switch-surface.contract.js";

/**
 * @description A Switch instance with an independent lifetime and checked state under a fixed authority.
 * @remarks Disposal releases owned resources and preserves any borrowed authority. The host owns
 * accessible on/off representation and interaction.
 * @see [Switch](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/switch/index.md)
 */
export interface SwitchInstance extends ComponentInstance<
  ComponentDefinition<SwitchOptionsType, ISwitchSurface>
>, ISwitchSurface {}
