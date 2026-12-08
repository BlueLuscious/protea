import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { TabsDefinition } from "../../../definitions/tabs/recipe.definition.js";
import type { ITabsSurface } from "./internal/tabs-surface.contract.js";

/**
 * @description A Tabs instance with an independent lifetime and one locally selected tab.
 * @see [Tabs](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/tabs/index.md)
 */
export interface TabsInstance extends ComponentInstance<typeof TabsDefinition>, ITabsSurface {}
