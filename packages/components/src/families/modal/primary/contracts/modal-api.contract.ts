import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { ModalOptionsType } from "../types/modal-options.type.js";
import type { ModalInstance } from "./modal-instance.contract.js";

/** @description Creates independent Modal instances with caller-owned lifetimes. */
export interface ModalApi extends ComponentFactoryApi<ModalInstance, [options: ModalOptionsType]> {}
