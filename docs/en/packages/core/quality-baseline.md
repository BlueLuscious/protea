# Core Quality Baseline

Status: **Local source reference**

This document records representative construction, lifetime and distribution measurements for
`@luscious-garden/protea-core`. The [quality guide](quality.md) owns functional conformance.
Timings and memory observations describe a measured environment and impose no compatibility
guarantee or CI threshold.

## Representative workloads

The reference uses the packed public API and synthetic component classes with frozen identities.
Component types and option values are prepared before timing. Each successful creation receives
an independent scope.

| Workload | Construction and exercise | Pressure represented |
| --- | --- | --- |
| Standalone scope | Create a scope, register one release callback and dispose it. | Lifetime allocation, registration and finalisation. |
| Empty component | Extend `ComponentBase` with an identity, create with `undefined` options and dispose. | Fixed class validation, instance allocation and protection. |
| Counter component | Initialise a value and observer set, subscribe once, increment twice, unsubscribe and dispose. | Instance state, observation delivery and cleanup registration. |
| Resource component | Acquire one application resource, register its release, perform two operations and dispose. | Owned resource acquisition and finalisation. |

The counter starts at ten and delivers each increment synchronously. The resource provides a
value, increment operation and release callback. Both workloads check their final state and
release obligations. These are Core workloads; family behaviour and host rendering require their
own evidence.

## Measurement method

The Windows x64 reference uses Node `24.22.2`, V8 `13.6.233.17-node.63`, TypeScript `5.9.3`,
pnpm `10.28.1` and esbuild `0.28.1`. It compares the Core source with centralised validator keys
recorded in `f3a02e9` against the packed direct-instance reference at `6bf8c6f`, including an
identical reference control.

Each workload uses four fresh Node processes per alternative in rotated order, three warm-up
batches and five measured batches of 4,096 creations per process. Explicit garbage collection
precedes each measured batch. Reported timings are medians of the twenty samples per workload.
Construction includes building a result array. The exercise phase includes assertions,
registration, requests and early unsubscription as applicable. Disposal is timed separately.
Retained heap is the median per-instance difference after explicitly collecting before and after
retaining 8,192 instances, including the result array's storage.

Fresh-process imports measure dynamic import of the package root, excluding process startup.
Filesystem caches, scheduling, thermals and antivirus are uncontrolled.

## Current construction reference

Times are in milliseconds per batch of 4,096. Heap values are retained bytes per instance.

| Workload | Reference creation | Control creation | Current creation | Current exercise | Current disposal | Current heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Standalone scope | 2.54 | 2.32 | 2.45 | 1.63 | 0.57 | 667 |
| Empty component | 8.07 | 8.43 | 7.88 | 1.19 | 1.05 | 716 |
| Counter component | 8.00 | 8.51 | 7.89 | 3.45 | 1.85 | 1,300 |
| Resource component | 9.23 | 8.65 | 9.40 | 2.49 | 1.55 | 1,493 |

The median root import across sixteen fresh processes was 5.19 ms in the current candidate,
5.51 ms in the reference and 5.36 ms in its identical control. Creation and heap measurements
show small differences within or comparable to control variation. The timings establish no
general speedup from centralising property keys.

## Distribution reference

The built package is ES2022 ESM. Archive sizes include package metadata and README; JavaScript
and declaration sizes include their emitted documentation. Module reach counts files evaluated
by a fresh Node import of the public package root.

| Metric | Current reference |
| --- | ---: |
| Compressed package archive | 8,020 B |
| Emitted JavaScript | 13,547 B |
| Emitted declarations | 12,775 B |
| JavaScript / declaration files | 17 / 17 |
| Root runtime modules | 8 |
| Component API bundle, gzip | 1,288 B |
| Standalone Scope bundle, gzip | 1,309 B |
| Concrete component bundle, gzip | 1,377 B |

Bundle fixtures use minified browser ESM output from esbuild. The first consumes `Component`,
the second creates a scope and registers and executes a cleanup, and the third extends
`ComponentBase`, creates a counter component, reads and increments its value and
disposes it. The figures describe those fixtures and their dependency reach.

## Reproduction and comparison limits

Build and pack Core using the [workspace tooling](../../tooling/workspace/index.md), install
the archive into an isolated consumer, and run the workloads with Node's explicit GC access
(`--expose-gc`). Use equivalent fixture classes, warm-up, iteration counts and result checks for
each alternative. The current reference was collected through an isolated development experiment;
a dedicated repository benchmark command remains a separate tooling decision.

Follow [Garden's performance rules](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#performance-evidence)
for matched comparisons and identical controls. Preserve validation, cleanup, identity and
cross-copy compatibility. Retained heap is an observation, with no exact object-allocation claim.
