import type { ComponentContext, ComponentIdentity } from "@luscious-garden/protea-core";
import { TimeValueValidator } from "../../shared/runtime/internal/time-value.validator.js";
import { TemporalInputBase } from "../../shared/runtime/internal/temporal-input.base.js";
import type { TemporalInputOptionsType } from "../../shared/types/temporal-input-options.type.js";

/** @description An independent editor for a wall-clock time. */
export class TimeInputComponent extends TemporalInputBase {
  /** @description The shared logical identity of TimeInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "time-input" });

  /**
   * @description Creates the confirmed editor with the TimeInput value domain.
   * @param context - The Core scope, identity and optional initial value.
   */
  constructor(context: ComponentContext<TemporalInputOptionsType | undefined>) {
    super(context, "TimeInput", TimeValueValidator.prepare);
  }
}

Object.freeze(TimeInputComponent);
