import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import { ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { MultipleOpening } from "../../../../capabilities/opening/multiple/index.js";
import type { MultipleOpenableGroup } from "../../../../capabilities/opening/multiple/contracts/multiple-openable-group.contract.js";
import type { MultipleAccordionInstance } from "../contracts/multiple-accordion-instance.contract.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";

/** @description A MultipleAccordion composed over a multiple opening group. */
export class MultipleAccordionComponent extends ComponentBase<MultipleAccordionOptionsType> implements MultipleAccordionInstance {
  /** @description The shared logical identity of MultipleAccordion instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "multiple-accordion" });

  /** @description The private multiple opening group on this instance scope. */
  readonly #group: MultipleOpenableGroup;

  /** @description Requests the effective open state of a section. */
  readonly requestOpen: MultipleAccordionInstance["requestOpen"];

  /** @description Observes committed multiple opening changes. */
  readonly subscribeOpenChange: MultipleAccordionInstance["subscribeOpenChange"];

  /**
   * @description Validates options and composes multiple opening on the Core scope.
   * @param context - The instance scope, fixed membership and initial opening configuration.
   */
  constructor(context: ComponentContext<MultipleAccordionOptionsType>) {
    super(context);

    const { scope, options } = context;
    OptionsValidator.requireNonArrayObject(options, "Multiple Accordion options must be an object.");

    this.#group = MultipleOpening.create(scope, {
      get memberKeys() {
        return options.sectionKeys;
      },
      get initialOpenKeys() {
        return "initialOpenKeys" in options ? options.initialOpenKeys : [];
      },
    });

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
   * @description Reads the current open section keys.
   * @returns The committed open section keys in captured order.
   */
  get openKeys(): readonly string[] {
    return this.#group.openKeys;
  }
}

Object.freeze(MultipleAccordionComponent);
