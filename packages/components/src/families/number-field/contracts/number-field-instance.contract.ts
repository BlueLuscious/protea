import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { NumberFieldDefinition } from "../../api/number-field/recipe.definition.js";
import type { INumberFieldSurface } from "./internal/number-field-surface.contract.js";

/**
 * @description A NumberField instance with an independent lifetime and observable safe integer value.
 * @remarks Disposal releases observers and retains the last confirmed value.
 * @see [NumberField](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/number-field/index.md)
 */
export interface NumberFieldInstance extends ComponentInstance<typeof NumberFieldDefinition>, INumberFieldSurface {}
