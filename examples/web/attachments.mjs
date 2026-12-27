import { FileInput } from "@luscious-garden/protea-components/input/file";
import { bindFileInput } from "./file-input.mjs";

/**
 * @description Owns the general and image attachment models and connects their native choosers.
 * @remarks The browser's accept hint guides selection. The application independently checks the
 * reported media type of each proposed image reference.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The owning page.
 * @returns No value.
 */
export function mountAttachments(lifetime) {
  /**
   * @param {string} id - The chooser ID and prefix for its related controls.
   * @param {import("@luscious-garden/protea-components/input/file").FileInputOptionsType} options - The logical selection options.
   */
  function mountPicker(id, options) {
    const control = document.getElementById(id);
    const clear = document.getElementById(`${id}-clear`);
    const feedback = document.getElementById(`${id}-feedback`);
    const selection = document.getElementById(`${id}-selection`);
    if (!(control instanceof HTMLInputElement) || !(clear instanceof HTMLButtonElement) ||
      !(feedback instanceof HTMLElement) || !(selection instanceof HTMLOListElement)) {
      throw new TypeError("The attachment example requires its native chooser, clear action and confirmed list.");
    }

    const model = FileInput.create(options);
    lifetime.addCleanup(model.dispose);
    lifetime.addCleanup(bindFileInput({ control, clear, feedback, selection }, model));
  }

  mountPicker("attachment-files", { multiple: true });
  mountPicker("attachment-images", { multiple: true, accepts: ({ type }) => type.startsWith("image/") });
}
