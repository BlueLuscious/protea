import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Openable } from "../../../../capabilities/opening/primary/contracts/openable.contract.js";

/**
 * @description A Sidebar instance with an independent lifetime and changeable logical opening.
 * @remarks Disposal releases owned resources independently of closing and preserves any borrowed
 * authority. Permanently invariant visibility and host positioning remain outside this contract.
 * @see [Sidebar](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/sidebar/index.md)
 */
export interface SidebarInstance extends ComponentInstance, Openable {}
