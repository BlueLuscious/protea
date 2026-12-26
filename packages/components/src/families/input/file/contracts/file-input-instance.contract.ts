import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { FileSelectionChangeType } from "../types/file-selection-change.type.js";
import type { FileSelectionResultType } from "../types/file-selection-result.type.js";
import type { FileReference } from "./file-reference.contract.js";

/** @description Owns an observable ordered selection of portable file references. */
export interface FileInputInstance extends ComponentInstance {
  /** @description The frozen confirmed selection, initially empty and retained after finalisation. */
  readonly selection: readonly FileReference[];

  /**
   * @description Requests one atomic replacement in the supplied order.
   * @remarks An empty proposal clears the selection. Cardinality and policy apply before equality.
   * Commitment precedes synchronous observation and survives observer failure.
   * @param next - The proposed file references. Identifiers must be unique within the proposal.
   * @returns The normal selection request outcome.
   * @throws {TypeError} If the proposal or an admission result is malformed.
   * @throws {RangeError} If identifiers repeat or numeric metadata falls outside its domain.
   */
  readonly requestSelection: (next: readonly FileReference[]) => FileSelectionResultType;

  /**
   * @description Observes future committed selections without an initial replay.
   * @remarks Registration after finalisation throws. Both snapshots and their records are frozen.
   * @param listener - Borrowed synchronous observer of selection changes.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeSelectionChange: (listener: (change: FileSelectionChangeType) => void) => CapabilityUnsubscribeType;
}
