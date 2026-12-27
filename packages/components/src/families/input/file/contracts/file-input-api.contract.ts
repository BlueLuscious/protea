import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { FileInputOptionsType } from "../types/file-input-options.type.js";
import type { FileInputInstance } from "./file-input-instance.contract.js";

/** @description Creates independent FileInput instances with caller-owned lifetimes. */
export interface FileInputApi extends ComponentFactoryApi<FileInputInstance, [options?: FileInputOptionsType]> {}
