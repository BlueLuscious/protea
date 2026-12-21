import { Component, ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { ExclusiveOpening } from "../../../capabilities/opening/exclusive/api/index.js";
import type { ExclusiveOpenableGroup } from "../../../capabilities/opening/exclusive/contracts/exclusive-openable-group.contract.js";
import type { AccordionInstance } from "../contracts/accordion-instance.contract.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";

/** @description An Accordion composed over an exclusive opening group. */
export class Accordion extends ComponentBase<AccordionOptionsType> implements AccordionInstance {
  /** @description The shared logical identity of Accordion instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "accordion" });

  /**
   * @description Creates an active Accordion instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - Required section keys and optional initial opening.
   * @returns A new Accordion instance whose caller owns disposal.
   */
  static readonly create = (options: AccordionOptionsType): Accordion => {
    return Component.create(Accordion, options);

  };

  /** @description The private exclusive opening group on this instance scope. */
  readonly #group: ExclusiveOpenableGroup;

  /** @description Requests the effective open state of a section. */
  readonly requestOpen: AccordionInstance["requestOpen"];

  /** @description Observes committed exclusive opening changes. */
  readonly subscribeOpenChange: AccordionInstance["subscribeOpenChange"];

  /**
   * @description Validates options and composes exclusive opening on the Core scope.
   * @param context - The instance scope, fixed membership and initial opening configuration.
   */
  constructor(context: ComponentContext<AccordionOptionsType>) {
    super(context);

    const { scope, options } = context;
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

Object.freeze(Accordion);
