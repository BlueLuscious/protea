import type { ComponentDefinition, ComponentInstance } from "@luscious-garden/protea-core";
import type { ModalOptionsType } from "../types/modal-options.type.js";
import type { IModalSurface } from "./internal/modal-surface.contract.js";

/**
 * @description A Modal instance with an independent lifetime and logical opening under a fixed authority.
 * @remarks Disposal releases owned resources independently of closing and preserves any borrowed
 * authority. The host owns modality and accessible interaction.
 * @see [Modal](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/modal/index.md)
 */
export interface ModalInstance extends ComponentInstance<
  ComponentDefinition<ModalOptionsType, IModalSurface>
>, IModalSurface {}
