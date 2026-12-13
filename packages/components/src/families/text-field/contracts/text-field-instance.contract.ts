import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { TextFieldDefinition } from "../../api/text-field/recipe.definition.js";
import type { ITextFieldSurface } from "./internal/text-field-surface.contract.js";

/**
 * @description A TextField instance with an independent lifetime and observable string value.
 * @remarks Disposal releases observers and retains the last committed value.
 * @see [TextField](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/text-field/index.md)
 */
export interface TextFieldInstance extends ComponentInstance<typeof TextFieldDefinition>, ITextFieldSurface {}
