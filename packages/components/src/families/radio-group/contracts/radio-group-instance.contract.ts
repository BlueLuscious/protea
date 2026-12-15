import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { RadioGroupDefinition } from "../../api/radio-group/recipe.definition.js";
import type { IRadioGroupSurface } from "./internal/radio-group-surface.contract.js";

/**
 * @description A RadioGroup instance with an independent lifetime and an optional local selection.
 * @see [RadioGroup](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/radio-group/index.md)
 */
export interface RadioGroupInstance extends ComponentInstance<typeof RadioGroupDefinition>, IRadioGroupSurface {}
