import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { NumberInputDefinition } from "../../api/input/number/recipe.definition.js";
import type { INumberInputSurface } from "./internal/number-input-surface.contract.js";

/**
 * @description A NumberInput instance with an independent lifetime and observable safe integer value.
 * @remarks Disposal releases observers and retains the last confirmed value.
 * @see [NumberInput](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/number/index.md)
 */
export interface NumberInputInstance extends ComponentInstance<typeof NumberInputDefinition>, INumberInputSurface {}
