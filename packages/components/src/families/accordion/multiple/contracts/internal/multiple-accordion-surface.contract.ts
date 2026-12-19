import type { CapabilityUnsubscribeType } from "../../../../../shared/types/capability-unsubscribe.type.js";
import type { MultipleAccordionChangeType } from "../../types/multiple-accordion-change.type.js";
import type { MultipleAccordionResultType } from "../../types/multiple-accordion-result.type.js";

/**
 * @description The public surface for independent opening within one fixed collection of sections.
 * @see [Multiple Accordion requests](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md#multiple-requests-and-finalisation)
 */
export interface IMultipleAccordionSurface {
  /** @description The captured frozen section keys, retained in order after finalisation. */
  readonly sectionKeys: readonly string[];
  /** @description The last committed frozen open keys in section order, retained after finalisation. */
  readonly openKeys: readonly string[];
  /**
   * @description Requests an exact opening state for one section.
   * @remarks Disposal and occupation are checked before validation. A change commits before
   * synchronous delivery and survives observer failure.
   * @param sectionKey - The exact key of the captured section.
   * @param open - The target opening state for the section.
   * @returns A changed, unchanged or rejected result.
   * @throws {TypeError} An active, idle request supplies a malformed key or a non-boolean target for a known section.
   * @throws {RangeError} An active, idle request names a well-formed unknown key.
   * @throws {AggregateError} Committed change delivery encounters an observer failure.
   */
  readonly requestOpen: (sectionKey: string, open: boolean) => MultipleAccordionResultType;
  /**
   * @description Observes effective opening changes without replay while the scope is active.
   * @param listener - A borrowed synchronous observer of frozen snapshot pairs.
   * @returns An idempotent release for this registration.
   * @throws {Error} The instance has been finalised.
   * @throws {TypeError} The active instance is given a non-function listener.
   */
  readonly subscribeOpenChange: (listener: (change: MultipleAccordionChangeType) => void) => CapabilityUnsubscribeType;
}
