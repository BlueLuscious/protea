import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { ToggleButtonDefinition } from "../../api/button/toggle/recipe.definition.js";
import type { IToggleButtonSurface } from "./internal/toggle-button-surface.contract.js";

/**
 * @description A ToggleButton instance with an independent lifetime, pressed state and observable availability.
 * @remarks Availability governs toggle requests. Disposal releases observers and retains the last
 * pressed and disabled values.
 * @see [ToggleButton](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md#toggle-button)
 */
export interface ToggleButtonInstance extends ComponentInstance<typeof ToggleButtonDefinition>, IToggleButtonSurface {}
