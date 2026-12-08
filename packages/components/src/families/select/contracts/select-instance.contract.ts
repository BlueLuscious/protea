import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { SelectDefinition } from "../../../definitions/select/recipe.definition.js";
import type { ISelectSurface } from "./internal/select-surface.contract.js";

/**
 * @description A Select instance with an independent lifetime and a borrowed selection authority.
 * @see [Select](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/select/index.md)
 */
export interface SelectInstance extends ComponentInstance<typeof SelectDefinition>, ISelectSurface {}
