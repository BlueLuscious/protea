# Components Quality Baseline

Status: **Local source reference**

This document records representative construction, operation, lifetime and distribution
measurements for `@luscious-garden/protea-components`. The [quality guide](quality.md) owns
functional conformance. The measurements describe a specific source comparison in its measured
environment. Performance observations serve comparison and require independent functional evidence.

## Representative workloads

The reference uses packed public APIs. Each batch prepares equivalent option values before
timing and constructs independent component instances or capabilities with an individually owned
scope. External authorities are distinct for each instance and use synchronous change observation.

| Workload | Construction and exercise | Pressure represented |
| --- | --- | --- |
| Exclusive and multiple Accordions | Two sections, opening the first and then the second. | Fixed membership, exclusive replacement or ordered multiple opening, and change delivery. |
| Button and direct Core Button | Default options, activation twice, disabled activation rejection and restored availability. | Member creation, explicit Core construction, state transitions and activation delivery. |
| ToggleButton | Default options, toggle twice. | Pressed-state transitions and observation. |
| Checkbox | Internal or external control, checked then unchecked. | Boolean state ownership, authority coordination and change delivery. |
| Input, NumberInput and TextInput | Initial numeric zero or empty text, two value requests, with an out-of-domain rejection in generic Input. | Domain acceptance, value commitment and delivery. |
| Modal and Sidebar | Internal control, with an additional external Modal case, open then close. | Opening authority, state transitions and lifetime. |
| RadioGroup, Select and Tabs | Two enabled choices and a disabled third choice. Select uses an external selection authority and Tabs includes fixed panel associations. Request both enabled choices and verify disabled rejection. | Selection replacement, option validation and state or authority coordination. |
| Activation, Checking and Opening | Two activation, checked-state or opening requests respectively. Checking and Opening also have external-authority cases. | Standalone capability construction and borrowed-scope finalisation. |
| ExclusiveOpening and MultipleOpening | Two members, opening the first and then the second. | Standalone fixed membership and exclusive or multiple opening. |
| Inputting and Progress | Initial numeric zero or fixed total 100, two updates, with an out-of-domain rejection in Inputting. | Confirmed values or accepted progress and synchronous delivery. |
| Custom Core counter and volume component | Create a custom class through Core, subscribe and request two values. Volume composes Inputting and rejects an out-of-domain value. | A foundation control and independent authoring with a borrowed capability scope. |

The two valid operations in each case produce two observed events. The cycle releases its
observation and disposes the scope or component. Post-cycle assertions establish the disposed
outcome and zero external-authority connections. Failed custom Core construction has a separate
fixture that checks release of registered resources after the constructor throws.

## Measurement method

The Windows x64 reference uses Node `24.22.2`, V8 `13.6.233.17-node.63`, TypeScript `5.9.3`,
pnpm `10.28.1` and esbuild `0.28.1`, on an AMD Ryzen 9 6900HX with 16 logical processors and
approximately 29.8 GB of system memory. It compares three isolated consumers:

- A uses the reference source at `8463fb3ae5b668fea1805d0e73194a493becb0b2`.
- C is a byte-identical reference control built from the same revision.
- F uses the component architecture at `4f9acd4cece35852c297f5b2fd978f3752c53788`.

The comparison has 26 matched workloads and the new standalone MultipleOpening workload in F.
Smoke checks of 512 instances precede runtime measurement. Each workload uses three fresh Node
processes per alternative in rotated order, three warm-up batches and five measured cycles of
4,096 instances per process. Construction includes building the result arrays. Subscription,
requests and their assertions, early release, and disposal are timed as separate phases. The
finalisation assertions follow those phases. Reported cycle values are medians of the three
process medians. Each process supplies five cycle values for descriptive tail observations.

Retained heap is a separate measurement using three independent runs of 8,192 objects per
alternative. Two explicit garbage collections precede each memory reading. Readings cover the
constructed group, subscribed group, disposed group retained by the harness and released
references. Values include the harness's retained arrays and scopes. Natural garbage collection
(GC) is a separate campaign using a `PerformanceObserver` after warm-up, with eight consecutive
cycles of 4,096 instances in each of three fresh processes per alternative. These cycles include
post-cycle assertions. GC entry counts and duration sums are recorded separately from batch wall
time.

Cold import samples use three fresh-process rounds per alternative and route, measuring dynamic
import after process startup. Import heap readings use two independent rounds with two explicit
collections before and after import. Retained import heap includes loaded dependencies. Clean
build timing uses three separate producer workspaces per alternative, followed by typechecking.
Warm rebuild timing uses two rounds. The timed campaigns run sequentially. Filesystem caches,
scheduling, thermals and antivirus are uncontrolled.

## Current construction and operation reference

Cycle times are in milliseconds per 4,096 instances. Live heap values are retained bytes per
constructed instance. Each A/C control pair establishes comparison context for the measured F
value.

| Workload | A cycle | C cycle | F cycle | A / C / F live heap (B) |
| --- | ---: | ---: | ---: | ---: |
| Accordion | 16.35 | 14.80 | 14.88 | 1,508.2 / 1,508.2 / 1,507.0 |
| MultipleAccordion | 25.87 | 23.83 | 26.46 | 1,523.9 / 1,521.5 / 1,541.3 |
| Button | 17.56 | 16.49 | 16.53 | 2,113.7 / 2,113.7 / 2,113.6 |
| Button through Core | 17.84 | 18.13 | 17.06 | 2,113.7 / 2,113.7 / 2,113.6 |
| ToggleButton | 15.86 | 14.79 | 15.67 | 1,946.9 / 1,946.9 / 1,946.8 |
| Checkbox | 14.34 | 15.34 | 14.28 | 1,476.1 / 1,476.1 / 1,515.3 |
| Input | 15.99 | 14.66 | 14.86 | 1,540.0 / 1,540.0 / 1,539.6 |
| NumberInput | 14.51 | 14.54 | 14.25 | 1,444.1 / 1,442.8 / 1,443.6 |
| TextInput | 15.14 | 13.92 | 14.20 | 1,444.1 / 1,442.8 / 1,442.9 |
| Modal | 14.98 | 15.75 | 13.83 | 1,531.2 / 1,532.4 / 1,573.8 |
| Sidebar | 14.25 | 16.44 | 15.61 | 1,531.8 / 1,532.4 / 1,573.8 |
| RadioGroup | 17.77 | 17.65 | 17.55 | 1,715.2 / 1,715.2 / 1,715.3 |
| Select | 30.20 | 30.96 | 31.15 | 1,964.3 / 1,964.3 / 1,963.7 |
| Tabs | 17.39 | 19.25 | 18.49 | 1,736.3 / 1,739.4 / 1,739.5 |
| Activation | 8.62 | 9.59 | 8.16 | 1,275.1 / 1,275.1 / 1,275.2 |
| Checking | 11.50 | 10.57 | 11.09 | 1,316.1 / 1,316.2 / 1,355.8 |
| Opening | 10.87 | 11.61 | 11.76 | 1,315.7 / 1,317.4 / 1,355.7 |
| ExclusiveOpening | 10.20 | 10.82 | 10.36 | 1,348.8 / 1,350.4 / 1,350.4 |
| Inputting | 11.58 | 10.56 | 10.91 | 1,381.3 / 1,380.7 / 1,381.3 |
| Progress | 10.33 | 10.01 | 10.16 | 1,284.8 / 1,284.9 / 1,284.9 |
| Custom Core counter | 11.90 | 11.27 | 12.17 | 1,305.3 / 1,305.3 / 1,305.3 |
| Custom volume | 13.98 | 15.49 | 13.82 | 1,547.7 / 1,547.7 / 1,548.9 |
| Checkbox with external authority | 18.65 | 20.21 | 18.11 | 1,675.7 / 1,675.7 / 1,718.6 |
| Checking with external authority | 12.90 | 13.12 | 12.56 | 1,517.0 / 1,516.8 / 1,555.8 |
| Opening with external authority | 13.54 | 14.21 | 14.14 | 1,476.6 / 1,476.5 / 1,555.7 |
| Modal with external authority | 19.27 | 20.62 | 20.09 | 1,691.8 / 1,691.8 / 1,773.0 |
| MultipleOpening | n/a | n/a | 20.32 | n/a / n/a / 1,380.5 |

MultipleOpening introduces a new capability and has no comparable A/C capability workload.
The foundation failure workload measures medians of 11.31, 11.81 and 12.30 ms for A, C and F
respectively per 4,096 failed constructions with verified cleanup. Core source is byte-identical
between the measured revisions. See [Core Quality Baseline](../core/quality-baseline.md) for
the foundation's own workloads.

The matched component-cycle medians are generally close to identical-control variation. The
shared boolean-state composition and wrappers retain approximately 39 to 42 additional bytes
in the compared internal-authority capabilities and component instances, and approximately 39
to 81 additional bytes in the external-authority cases. The 8,192-object runs after reference
release have near-reference heap readings. These differences include process memory variation
and provide no precise allocation count.

## Focused resource observations

Repeated MultipleAccordion and Select workloads receive six additional balanced rounds with
alternating workload and mode order. The runtime cycles use five measurements after three
warm-up batches. GC observation covers 32,768 complete instance cycles per process.

| Observation | MultipleAccordion A / C / F | Select A / C / F |
| --- | ---: | ---: |
| Cycle median, ms per 4,096 | 24.63 / 23.13 / 25.73 | 32.28 / 31.12 / 32.80 |
| GC batch wall median, ms | 190.17 / 192.31 / 229.57 | 292.12 / 264.23 / 292.58 |
| GC duration sum median, ms | 12.97 / 13.24 / 18.30 | 18.98 / 18.72 / 23.91 |
| GC event count median | 6 / 6 / 6 | 6 / 6 / 6 |

MultipleAccordion cycle times increase in all six paired rounds, with a median increase of
6.6% relative to each round's A/C midpoint. Its GC batch wall time has a paired median increase
of 16.2% and its GC duration sum increases by a paired median of 39.9%, approximately 5 ms
additional GC time across the measured 32,768 complete cycles. The original retained-heap
measurement adds approximately 19 bytes per live instance. The reusable MultipleOpening
composition, borrowed-scope handling and delegated operations introduce plausible allocation
costs. Identifying their exact contributions requires independent profiling.

Select shows a paired median increase of 22.5% in GC duration sum. Its repeated total elapsed
ranges overlap both reference controls, and retained instance heap remains equivalent at this
scale. The measurements establish this workload-specific observation. A causal explanation
would require further profiling.

## Distribution reference

The built Components package is ES2022 ESM. Archive sizes include the package metadata, README
and licence at the measured revision. JavaScript and declaration sizes include emitted
documentation. The matched clean builds reproduce the reference and candidate archive hashes.
Module reach counts files evaluated by the fresh import or reachable from its declaration entry.

| Metric | A = C | F |
| --- | ---: | ---: |
| TypeScript source files | 170 | 187 |
| TypeScript source bytes | 230,956 B | 239,441 B |
| Compressed Components archive | 56,438 B | 59,918 B |
| Emitted JavaScript | 127,796 B | 128,863 B |
| Emitted declarations | 150,250 B | 162,031 B |
| JavaScript / declaration files | 170 / 170 | 187 / 187 |
| Components root runtime modules | 68 | 74 |
| Components root declaration modules | 167 | 175 |
| Button entry runtime / declaration modules | 18 / 27 | 19 / 28 |
| Input entry runtime / declaration modules | 18 / 29 | 19 / 32 |
| Core archive bytes | 8,020 B | 8,020 B |

The member class exports and standalone MultipleOpening expand the catalogue. The final explicit
entries include the individual family and capability graphs and the full aggregate graphs.
The archive increases by 3,480 bytes (6.17%) and the emitted JavaScript increases by 1,067
bytes (0.83%). The root and family aggregates also incur additional import work.

| Import observation | A | C | F |
| --- | ---: | ---: | ---: |
| Components root, median ms | 53.48 | 59.82 | 69.75 |
| Components root, retained KiB | 1,083 | 1,083 | 1,154 |
| `/families`, median ms | 48.04 | 49.14 | 60.54 |
| `/families`, retained KiB | 1,039 | 1,039 | 1,113 |
| `/button`, median ms | 17.41 | 16.51 | 19.75 |
| `/button`, retained KiB | 582 | 582 | 599 |
| `/input`, median ms | 14.87 | 16.18 | 14.88 |
| `/input`, retained KiB | 578 | 578 | 588 |

Representative bundle probes use minified esbuild browser ESM output and gzip compression.
The creation probes exercise the member API. The Core probe consumes the foundation alone.
Each of the 36 shared probe bundles matches byte-for-byte between A and C. The standalone
MultipleOpening probe adds a thirty-seventh case in F.

| Bundle probe | A = C gzip (B) | F gzip (B) |
| --- | ---: | ---: |
| Button creation | 2,259 | 2,282 |
| Input creation | 2,193 | 2,229 |
| MultipleAccordion | 2,140 | 2,420 |
| Checking | 2,529 | 2,765 |
| Opening | 2,537 | 2,767 |
| MultipleOpening | n/a | 2,242 |
| Core API | 1,288 | 1,288 |

The shared boolean-state composition and MultipleOpening reuse account for the largest measured
leaf bundle differences in these probes. Bundled sizes describe the selected fixture code and its
dependency reach.

| Build observation, median ms | A | C | F |
| --- | ---: | ---: | ---: |
| Full clean build | 2,920.7 | 2,757.5 | 3,022.5 |
| Components clean build stage | 2,142.0 | 2,047.9 | 2,334.7 |
| Components typecheck | 735.7 | 736.7 | 741.5 |
| Full warm rebuild | 2,964.2 | 2,930.2 | 3,130.6 |

The build measurements include process launch and exclude source copying and package packing.
The warm build ranges overlap and the Components typecheck times are close. Treat the timings
as local observations with the identical controls as comparison context.

### Integration candidate distribution

Fresh isolated builds with Node `24.22.2`, TypeScript `5.9.3` and pnpm `10.28.1` compare F with
`a92832cce992caab130fb0a4a3062f3d891e5bec` and the documentation review immediately following
that revision. The latter updates JSDoc for confirmed values, observation listeners and the
capability factory contract, and removes a trailing blank line from the multiple opening runtime.

| Metric | F | `a92832c` | With final documentation review |
| --- | ---: | ---: | ---: |
| Compressed Components archive | 59,918 B | 59,893 B | 59,965 B |
| Emitted Components JavaScript | 128,863 B | 128,965 B | 129,174 B |
| Emitted Components declarations | 162,031 B | 161,830 B | 161,856 B |
| Components JavaScript / declaration files | 187 / 187 | 188 / 188 | 188 / 188 |
| Components root runtime / declaration modules | 74 / 175 | 74 / 176 | 74 / 176 |
| `/capabilities` runtime / declaration modules | 36 / 78 | 36 / 79 | 36 / 79 |
| Compressed Core archive | 8,020 B | 8,104 B | 8,104 B |

The shared capability factory contract adds one declaration to the root and capability aggregate
graphs, and its emitted JavaScript stub is unreferenced. Runtime reach and named runtime exports
match F on the eight inspected entries. Compared with F, only the executable bodies of the
Checking and Opening runtimes changed, moving the frozen policies into private static class fields.
The review after `a92832c` changes emitted documentation. The Core JavaScript and declarations
match F byte-for-byte, and the Core archive difference comes from its README. This distribution
check does not replace the timings and heap observations for F above.

## Reproduction and comparison limits

Build and pack Core and Components using the [workspace tooling](../../tooling/workspace/index.md)
from the selected revisions, and install the resulting archives into independent consumers.
Use equivalent prepared options, concrete public APIs, workloads, scales, warm-up, assertions
and independent-process ordering. Use Node's explicit GC access (`--expose-gc`) for retained
heap and a separate observer for natural GC timing. Measure the selected browser bundles with
equivalent probes and tooling, and compare both runtime and declaration reach.

This comparison was collected through an isolated development experiment. A dedicated repository
benchmark command remains a separate tooling decision. Machine-specific raw samples and temporary
probes are disposable development evidence. Measurements belong to the precise source revisions,
including their archive documentation, and any future source comparison requires fresh artefacts.

Follow [Garden's performance rules](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#performance-evidence)
for matched comparisons, identical controls and investigation of material changes. Runtime costs
do not change the guarantees for validation, observation, disposal and independent components.
Host rendering, accessibility and framework integration require evidence at their own boundaries.
