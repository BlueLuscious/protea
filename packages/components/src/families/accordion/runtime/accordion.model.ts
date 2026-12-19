import type { ComponentScope } from "@luscious-garden/protea-core";
import { ExclusiveOpening } from "../../../capabilities/opening/exclusive/api/index.js";
import type { ExclusiveOpenableGroup } from "../../../capabilities/opening/exclusive/contracts/exclusive-openable-group.contract.js";
import type { IAccordionSurface } from "../contracts/internal/accordion-surface.contract.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";

/** @description An Accordion model composed over an exclusive opening group. */
export class AccordionModel implements IAccordionSurface {
  /** @description The private exclusive opening group on this instance scope. */
  readonly #group: ExclusiveOpenableGroup;
  /** @description Requests the effective open state of a section. */
  readonly requestOpen: IAccordionSurface["requestOpen"];
  /** @description Observes committed exclusive opening changes. */
  readonly subscribeOpenChange: IAccordionSurface["subscribeOpenChange"];

  /**
   * @description Validates options and composes exclusive opening on the Core scope.
   * @param scope - The active scope supplied by Core.
   * @param options - Fixed membership and initial opening configuration.
   */
  constructor(scope: ComponentScope, options: AccordionOptionsType) {
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("Accordion options must be an object.");
    }

    const { sectionKeys } = options;
    this.#group = ExclusiveOpening.create(
      scope,
      "initialOpenKey" in options
        ? { memberKeys: sectionKeys, initialOpenKey: options.initialOpenKey }
        : { memberKeys: sectionKeys },
    );

    this.requestOpen = this.#group.requestOpen.bind(this.#group);
    this.subscribeOpenChange = this.#group.subscribeOpenChange.bind(this.#group);
  }

  /**
   * @description Reads the fixed section keys.
   * @returns The captured ordered section keys.
   */
  get sectionKeys(): readonly string[] {
    return this.#group.memberKeys;
  }

  /**
   * @description Reads the current open section key.
   * @returns The committed section key or null when all sections are closed.
   */
  get openKey(): string | null {
    return this.#group.openKey;
  }
}
