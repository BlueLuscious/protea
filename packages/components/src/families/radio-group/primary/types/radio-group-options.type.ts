import type { RadioChoice } from "../contracts/radio-choice.contract.js";

/** @description Configures a radio group's fixed membership and initial selection. */
export type RadioGroupOptionsType = {
  /** @description Non-empty ordered choices with unique keys. */
  readonly choices: readonly RadioChoice[];
  /** @description The key of an enabled choice to select at creation. Omit to start empty. */
  readonly initialSelectedKey?: string;
};
