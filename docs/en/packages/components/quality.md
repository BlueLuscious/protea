# Components Quality

Status: **Public runtime and packed-consumer coverage**

This page owns conformance evidence for `@luscious-garden/protea-components`. The
[API guide](exports.md) lists exact public exports, and
[workspace tooling](../../tooling/workspace/index.md) owns both output producers.
[Components Quality Baseline](quality-baseline.md) owns representative performance workloads,
distribution measurements and comparison limits.

## Checks

| Evidence | Guarantees exercised | Behaviour authority |
| --- | --- | --- |
| [Opening](../../../../tests/runtime/openable.test.mjs), [activation](../../../../tests/runtime/activatable.test.mjs) and [composition](../../../../tests/runtime/capability-composition.test.mjs) | State authority, request results, observations, reentrancy, failed setup, and independent or explicitly shared capability state. | [Capabilities](capabilities/index.md). |
| [Checking and Checkbox runtime](../../../../tests/runtime/checkable.test.mjs) | Direct capability creation and both Checkbox construction routes, internal and external control, checked-state observation, refusal, reentrancy, failed setup and disposal. | [Checking](capabilities/checking/index.md) and [Checkbox](families/checkbox/index.md). |
| [Progress runtime](../../../../tests/runtime/progressible.test.mjs) | Captured fixed totals, initial values, report validation, fractional and decreasing measurements, repeats, observation, reentrancy, failed setup and disposal. | [Progressible](capabilities/progress/index.md). |
| [DiscoverableProgress runtime](../../../../tests/runtime/discoverable-progress.test.mjs) | Unknown readings, atomic discovery, validation and refused reports, scoped observation, observer failures and cleanup. | [DiscoverableProgress](capabilities/progress/discoverable/index.md). |
| [Meter runtime](../../../../tests/runtime/meter.test.mjs) | Captured signed bounds, explicit initial readings, strict report validation, independent observers and borrowed scope cleanup. | [Meter](capabilities/meter/index.md). |
| [Inputting runtime](../../../../tests/runtime/inputtable.test.mjs) | Direct capability creation and custom Core composition, admission and equality, repeated and nested requests, observation, failures and borrowed lifetime cleanup. | [Inputtable](capabilities/inputting/index.md). |
| [Exclusive group and Accordion runtime](../../../../tests/runtime/exclusive-openable-group.test.mjs) | Captured keys, initial opening, atomic replacement, repeated and stale close requests, validation, observation, reentrancy, cleanup and family composition through both construction routes. | [ExclusiveOpening](capabilities/opening/exclusive/index.md) and [Accordion](families/accordion/index.md). |
| [MultipleOpening and Multiple Accordion runtime](../../../../tests/runtime/multiple-accordion.test.mjs) | Direct capability construction and both component construction routes, immutable ordered snapshots, validation, request outcomes, synchronous observation, reentrancy, observer failure and finalisation. | [MultipleOpening](capabilities/opening/multiple/index.md) and [Multiple Accordion](families/accordion/index.md#multiple-requests-and-finalisation). |
| [Button runtime](../../../../tests/runtime/button.test.mjs) | Both creation routes, independent lifetime, availability, activation, listener changes and terminal behaviour. | [Button](families/button/index.md). |
| [ToggleButton runtime](../../../../tests/runtime/toggle-button.test.mjs) | Both construction routes, independent state, pressed inversion, availability, observation, reentrancy, failure and finalisation. | [ToggleButton](families/button/index.md#toggle-button). |
| [Dialog runtime](../../../../tests/runtime/dialog.test.mjs) | Both construction routes, typed outcomes, refusal, effective host closure, reopening, reentrant requests, observer failure and finalisation. | [Dialog](families/dialog/index.md). |
| [Modal runtime](../../../../tests/runtime/modal.test.mjs) | Shared class identity and independent instances, internal and external opening authority, failed setup, terminal projection and application-owned Button collaboration. | [Modal](families/modal/index.md). |
| [Input runtime](../../../../tests/runtime/input.test.mjs) | Generic member API and explicit Core creation, canonical class identity, independent domains and values, admission, refusal, observation, failures and owned instance finalisation. | [Generic Input](families/input/index.md#generic-editor-construction). |
| [Numeric input runtime](../../../../tests/runtime/number-input.test.mjs) | Both construction routes, finite and safe-integer domains, configurable and fixed sign rules, independent values, zero normalisation, observation, reentrancy and finalisation. | [NumberInput](families/input/number/index.md) and [PositiveNumberInput](families/input/positive-number/index.md). |
| [Exact decimal runtime](../../../../tests/runtime/decimal-input.test.mjs) | Both construction routes, exact digits and scale, sign rules, zero normalisation, equality, observation, reentrancy and finalisation. | [DecimalInput](families/input/decimal/index.md). |
| [Temporal input runtime](../../../../tests/runtime/temporal-input.test.mjs) | Both construction routes, calendar and clock admission, canonical equality, atomic local date-time, explicit clear, observation, refusal and finalisation. | [Temporal Inputs](families/input/temporal.md). |
| [ColourInput runtime](../../../../tests/runtime/colour-input.test.mjs) | Both construction routes, explicit initial value and single capture, canonical equality, refusal without a change, observation, reentrancy and finalisation. | [ColourInput](families/input/colour/index.md). |
| [FileInput runtime](../../../../tests/runtime/file-input.test.mjs) | Both construction routes, portable metadata, immutable ordered replacement, single and multiple admission, clear, observation and finalisation. | [FileInput](families/input/file/index.md). |
| [RadioGroup runtime](../../../../tests/runtime/radio-group.test.mjs) | Both creation routes, captured choices, initially empty selection, atomic replacement, disabled and invalid keys, observation, reentrancy and finalisation. | [RadioGroup](families/radio-group/index.md). |
| [Select runtime](../../../../tests/runtime/select.test.mjs) | Both creation routes, captured options, selection authority, request results, change delivery, protocol failures and independent cleanup. | [Select](families/select/index.md). |
| [MultipleSelect runtime](../../../../tests/runtime/multiple-select.test.mjs) | Both creation routes, immutable ordered snapshots, atomic replacement, disabled additions and removals, input validation, synchronous observation, reentrancy and finalisation. | [MultipleSelect](families/select/multiple/index.md). |
| [Sidebar runtime](../../../../tests/runtime/sidebar.test.mjs) | Shared class identity and independent instances, changeable logical presence, internal and external opening authority, and ownership and cleanup boundaries. | [Sidebar](families/sidebar/index.md). |
| [Tabs runtime](../../../../tests/runtime/tabs.test.mjs) | Both creation routes, captured tab-to-panel associations, local selection, disabled and invalid targets, observation, reentrancy and finalisation. | [Tabs](families/tabs/index.md). |
| [TextInput runtime](../../../../tests/runtime/text-input.test.mjs) | Direct and explicit Core creation, independent values, exact string handling, validation, observation, reentrancy, failure and finalisation. | [TextInput](families/input/text/index.md). |
| [Type and distribution checks](../../../../tests/distribution/components-package.test.mjs) | Archive inclusion, concrete packed Core dependency, exact public exports, API, class and vocabulary identity across root, family and capability entries, independent creation, private subpaths and declarations under NodeNext and Bundler. | [API](exports.md) and [package boundary](index.md#boundary). |

Each independent Components consumer builds and packs Core and Components, installs both actual
archives offline and resolves the public entries. The [Core quality guide](../core/quality.md)
owns the separate consumer that installs only Core.

## Consumer conformance

The [capability fixture](../../../../tests/distribution/capability-consumer.test.ts) checks
aggregate and individual imports, authority modes, request results, vocabularies and scope ownership.
It exercises the [shared factory contract](capabilities/shared/index.md#capability-creation-signatures)
for all nine factories, including the required scope and each configuration signature. It also
checks Meter range and observation types, fixed-total progress, narrowing of discoverable progress
readings and refusal results, and generic Inputting inference, typed domain requests and change
snapshots.
The [family fixture](../../../../tests/distribution/family-consumer.test.ts) checks readonly member APIs
and explicit Core creation for every concrete family and variant. It checks named subpath imports,
inferred options and instance methods, identity and lifetime contracts, operation results and
public family contracts, including typed Dialog completion and observation, generic Input domain
inference, numeric and decimal option contracts, shared temporal input types, required ColourInput
options and readonly FileInput and MultipleSelect snapshots. The distribution suite also emits
declarations from individual class and family entries and checks their downstream consumption
under NodeNext and Bundler, including inferred Meter and discoverable progress capabilities.
Fresh Node imports verify frozen factory objects and exercise all 46
public entries. They check independent module graphs, including `/dialog`, `/families/dialog`,
the numeric members, `/input/number/rules`, `/input/decimal/rules`, `/input/colour`, `/input/file`,
`/select` and `/select/multiple`. Standalone Node consumers apply `NumberRules` and
`DecimalRules` to decoded form values before committing test effects.

The [web example](../../../../examples/web/README.md) owns the native browser cases, including
interaction and connection teardown. The packed Components consumer typechecks every example
`.mjs` file with strict JavaScript checking under NodeNext and Bundler, using the ES2022, DOM and
DOM iterable libraries. These DOM types belong to the host example consumer. Browser evidence
is collected at the native interaction boundary.

## Support and evidence

The qualification targets are Node 24.22.2, TypeScript 5.9.3 and the Ubuntu and Windows jobs
documented by [repository automation](../../tooling/automation/index.md#continuous-integration).
Hosted evidence belongs to the revision the jobs checked. The
[root tooling commands](../../tooling/index.md#installation-and-commands) run the checks in
the pinned contributor environment. Portable component checks establish lifecycle and behaviour
within the declared cases. The package's portable [ES2022 ESM boundary](index.md#boundary)
remains its separate runtime contract. Rendered accessibility, browser events, framework
support and publication require evidence at their own boundaries.
