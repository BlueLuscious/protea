import type { ComponentLifetime } from "../../lifetime/contracts/component-lifetime.contract.js";
import type { ComponentIdentity } from "./component-identity.contract.js";

/** @description The common identity and lifetime of a constructed component. */
export interface ComponentInstance extends ComponentLifetime {
  /** @description The exact logical identity captured from its component class. */
  readonly identity: ComponentIdentity;
}
