import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Activatable } from "../../../../capabilities/activation/primary/contracts/activatable.contract.js";
import type { IButtonAvailability } from "../../shared/contracts/internal/button-availability.contract.js";

/**
 * @description A Button instance with an independent lifetime, activation and observable availability.
 * @remarks Availability governs activation. Disposal releases observers and retains the last
 * disabled value. Activation checks lifetime and occupation before consulting availability.
 * @see [Button](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/button/index.md)
 */
export interface ButtonInstance extends ComponentInstance, Activatable, IButtonAvailability {}
