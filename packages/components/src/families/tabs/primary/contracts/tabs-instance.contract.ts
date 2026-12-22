import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { TabsChangeType } from "../types/tabs-change.type.js";
import type { TabsResultType } from "../types/tabs-result.type.js";
import type { TabOption } from "./tab-option.contract.js";

/**
 * @description A Tabs instance with an independent lifetime and one locally selected tab.
 * @remarks Tabs owns its selection. Callers supply the logical keys used for each association.
 * @see [Tabs](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/tabs/index.md)
 */
export interface TabsInstance extends ComponentInstance {
  /** @description Frozen tab records captured in their configured order. */
  readonly tabs: readonly TabOption[];
  /** @description The captured active tab and its logical panel, retained after finalisation. */
  readonly activeTab: TabOption;

  /**
   * @description Requests a tab by its logical key.
   * @remarks Lifetime and occupation checks precede target validation. A repeat returns unchanged
   * and a differing disabled tab is denied. Changes commit before synchronous delivery, and
   * invalid targets or observer failures throw.
   * @param tabKey - The exact key of the requested tab.
   * @returns The synchronous selection outcome.
   */
  requestSelection(tabKey: string): TabsResultType;

  /**
   * @description Observes effective selection changes without an initial replay.
   * @remarks Registration after finalisation throws.
   * @param listener - Borrowed observer of frozen changes between captured tab records.
   * @returns An idempotent release for this registration.
   */
  subscribeSelectionChange(listener: (change: TabsChangeType) => void): CapabilityUnsubscribeType;
}
