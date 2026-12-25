import type { ComponentContext, ComponentIdentity } from "@luscious-garden/protea-core";
import { LocalDateTimeValueValidator } from "../../shared/runtime/internal/local-date-time-value.validator.js";
import { TemporalInputBase } from "../../shared/runtime/internal/temporal-input.base.js";
import type { TemporalInputOptionsType } from "../../shared/types/temporal-input-options.type.js";

/** @description An independent editor for a local date and time. */
export class LocalDateTimeInputComponent extends TemporalInputBase {
  /** @description The shared logical identity of LocalDateTimeInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "local-date-time-input" });

  /**
   * @description Creates the confirmed editor with the LocalDateTimeInput value domain.
   * @param context - The Core scope, identity and optional initial value.
   */
  constructor(context: ComponentContext<TemporalInputOptionsType | undefined>) {
    super(context, "LocalDateTimeInput", LocalDateTimeValueValidator.prepare);
  }
}

Object.freeze(LocalDateTimeInputComponent);
