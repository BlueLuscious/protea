import type { componentLifecycleStates } from "../constants/component-lifecycle-states.constant.js";

/**
 * @description The state of a component lifetime before or after finalisation.
 * @remarks This is independent of mounting, visibility and interactive state. See
 * [Lifetime](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/core/lifetime/index.md) for semantics.
 */
export type ComponentLifecycleType = (typeof componentLifecycleStates)[keyof typeof componentLifecycleStates];
