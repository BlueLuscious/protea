import type { ComponentDefinition, ComponentInstance } from "@luscious-garden/protea-core";
import type { ButtonOptionsType } from "../types/button-options.type.js";
import type { IButtonSurface } from "./internal/button-surface.contract.js";

/**
 * @description A Button instance with an independent lifetime, activation and observable availability.
 * @remarks Availability governs activation. Disposal releases observers and retains the last
 * disabled value.
 * @see [Button](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md)
 */
export interface ButtonInstance extends ComponentInstance<
  ComponentDefinition<ButtonOptionsType | undefined, IButtonSurface>
>, IButtonSurface {}
