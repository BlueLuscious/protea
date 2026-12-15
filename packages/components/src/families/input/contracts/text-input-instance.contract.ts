import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { TextInputDefinition } from "../../api/input/text/recipe.definition.js";
import type { ITextInputSurface } from "./internal/text-input-surface.contract.js";

/**
 * @description A TextInput instance with an independent lifetime and observable string value.
 * @remarks Disposal releases observers and retains the last committed value.
 * @see [TextInput](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/text/index.md)
 */
export interface TextInputInstance extends ComponentInstance<typeof TextInputDefinition>, ITextInputSurface {}
