import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Openable } from "../../../capabilities/opening/contracts/openable.contract.js";
import type { ModalDefinition } from "../../../definitions/modal/recipe.definition.js";

/**
 * @description A Modal instance with an independent lifetime and logical opening under a fixed authority.
 * @remarks Disposal releases owned resources independently of closing and preserves any borrowed
 * authority. The host owns modality and accessible interaction.
 * @see [Modal](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/modal/index.md)
 */
export interface ModalInstance extends ComponentInstance<typeof ModalDefinition>, Openable {}
