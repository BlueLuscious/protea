import { Component } from "@luscious-garden/protea-core";
import type { FileInputApi } from "./contracts/file-input-api.contract.js";
import { FileInputComponent } from "./runtime/file-input.component.js";
import type { FileInputOptionsType } from "./types/file-input-options.type.js";

/** @description Immutable public API for creating independent FileInput instances. */
export const FileInput = Object.freeze({
  /**
   * @description Creates an initially empty file selection on a Core-owned scope.
   * @param options - Optional selection cardinality and admission policy.
   * @returns The active FileInput component with its own lifetime.
   * @throws {TypeError} If the options or supplied policy have an invalid type.
   */
  create(options?: FileInputOptionsType): FileInputComponent {
    return Component.create(FileInputComponent, options);
  },
} satisfies FileInputApi);

export { FileInputComponent } from "./runtime/file-input.component.js";
export type { FileInputApi } from "./contracts/file-input-api.contract.js";
export type { FileInputInstance } from "./contracts/file-input-instance.contract.js";
export type { FileReference } from "./contracts/file-reference.contract.js";
export type { FileInputOptionsType } from "./types/file-input-options.type.js";
export type { FileSelectionChangeType } from "./types/file-selection-change.type.js";
export type { FileSelectionResultType } from "./types/file-selection-result.type.js";
