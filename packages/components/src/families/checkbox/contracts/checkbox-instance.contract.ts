import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Checkable } from "../../../capabilities/checking/contracts/checkable.contract.js";
import type { CheckboxDefinition } from "../../api/checkbox/recipe.definition.js";

/**
 * @description A Checkbox instance with an independent lifetime and binary checked state.
 * @remarks Disposal releases owned resources and preserves any borrowed authority. The host owns
 * the accessible role, interaction and presentation.
 * @see [Checkbox](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/checkbox/index.md)
 */
export interface CheckboxInstance extends ComponentInstance<typeof CheckboxDefinition>, Checkable {}
