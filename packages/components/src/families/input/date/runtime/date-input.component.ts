import type { ComponentContext, ComponentIdentity } from "@luscious-garden/protea-core";
import { DateValueValidator } from "../../shared/runtime/internal/date-value.validator.js";
import { TemporalInputBase } from "../../shared/runtime/internal/temporal-input.base.js";
import type { TemporalInputOptionsType } from "../../shared/types/temporal-input-options.type.js";

/** @description An independent editor for a Gregorian calendar date. */
export class DateInputComponent extends TemporalInputBase {
  /** @description The shared logical identity of DateInput. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "date-input" });

  /**
   * @description Creates the confirmed editor with the DateInput value domain.
   * @param context - The Core scope, identity and optional initial value.
   */
  constructor(context: ComponentContext<TemporalInputOptionsType | undefined>) {
    super(context, "DateInput", DateValueValidator.prepare);
  }
}

Object.freeze(DateInputComponent);
