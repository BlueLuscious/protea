# Component Families

Status: **Portable Accordion, Button, Modal, Select, Sidebar, Switch and Tabs runtimes**

The built-in families live under `src/families/<family>/` in [Components](../index.md).
Each family owns its state, operations and composition. Core supplies
portable lifetime and definition-based construction.

| Guide | Responsibility |
| --- | --- |
| [Accordion](accordion/index.md) | Exclusive and multiple definitions over fixed, collapsible sections. |
| [Button](button/index.md) | Incorporated definition, active instances, availability and activation. |
| [Modal](modal/index.md) | Incorporated definition, dialogue lifetime and explicit opening authority. |
| [Select](select/index.md) | Incorporated definition, fixed ordered options and application-owned single selection. |
| [Sidebar](sidebar/index.md) | Incorporated definition, changeable logical presence and explicit opening authority. |
| [Switch](switch/index.md) | Incorporated definition and retained checked state with internal or external authority. |
| [Tabs](tabs/index.md) | Incorporated definition, fixed local selection and logical tab-to-panel association. |

## Module and public boundaries

Families use the [Core component foundation](../../core/component/index.md) through Core's public
package root. Within Components, family modules consume capability contracts and creation APIs
from their owners in `src/capabilities/`. Each family's `api/` directory contains its
executable API and selected public exports. Its `contracts/` directory contains the named
API and instance contracts, and `types/` contains its data types. Prepared recipes live under
`src/definitions/<family>/`, with a nested directory for each variant.

### Family construction convention

Use the following definition and surface protocol when adding or changing a family.
Paths are relative to `src/`.

| File | Responsibility |
| --- | --- |
| `families/<family>/api/index.ts` | Exposes the frozen family API and selects the family's public values and types. |
| `families/<family>/contracts/<family>-api.contract.ts` | Describes the family's public construction operations. |
| `definitions/<family>/recipe.definition.ts` | Declares identity, options and surface types, and inline `setup`. Setup composes capabilities or a private behaviour owner on Core's scope and returns the flat surface. |
| `definitions/<family>/<variant>/recipe.definition.ts` | Owns an additional prepared recipe. |
| `families/<family>/runtime/<family>.model.ts`, where needed | Owns family-specific state, policy or coordination. |
| `families/<family>/contracts/internal/<family>-surface.contract.ts`, where needed | Declares custom family members projected by setup. |

`recipe.definition.ts` identifies the public recipe slot. Its containing path identifies the
family and any variant. The family API and definition aggregate import the same canonical
recipe. Recipes consume contracts, capabilities and private runtime directly, keeping family
APIs and aggregates out of their dependency paths.

Each prepared definition declares `ComponentDefinition<Options, Surface>`. That annotation types
the setup context and its returned surface. Instance and API contracts reference their own
prepared definition through `typeof`. For example, `ButtonInstance` combines
`ComponentInstance<typeof ButtonDefinition>` with its surface.

Modal and Sidebar use `Openable` as their surface, and Switch uses `Checkable`. Button, Select,
Tabs and both Accordion recipes keep custom surface contracts for their family members.

The [multiple Accordion recipe](accordion/index.md#multiple-construction) lives at
`definitions/accordion/multiple/recipe.definition.ts`. Its model and surface remain with
the Accordion family. Its public symbol remains `MultipleAccordionDefinition`.

Keep getters live and bind operations to their model or capability receiver. Core adds the common
instance members and owns scope creation and finalisation. Write JSDoc in parallel for equivalent
roles across families and describe differences where their contracts diverge. Review this layout
when a concrete family requirement or measured cost warrants a different arrangement.
See the [Core surface rules](../../core/component/runtime/index.md#flat-public-surface) and
[Garden's JSDoc requirements](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#jsdoc-requirements).

Modal and Sidebar compose Opening directly in setup and reuse its shared surface projection.
Switch creates Checking and projects its live state and bound operations. Exclusive Accordion
adapts its section options to ExclusiveOpening and projects the group's members as section keys.

Button, Select, Tabs and multiple Accordion retain private models for availability policy,
external selection coordination, local tab selection and ordered open membership respectively.
Each family guide owns the details of its composition and public surface. Private models follow
[Garden's symbol and role naming](https://github.com/BlueLuscious/garden/blob/master/docs/en/project-rules.md#symbols-and-files).

The [Components API guide](../api/index.md#package-exports) lists the public root, the exact
`/families` and `/definitions` aggregates, and the individual family and definition entries.
A family entry exposes the same API object as the root and `/families`. Its `definition`
property refers to the same prepared value available by name from `/definitions` and the
individual definition entry. Each public definition entry resolves directly to its canonical recipe.

## Contract-led development

The bounded review starts from each family's cases before implementation:

1. Establish representative cases and each original family's purpose and exclusions.
2. Define actions, state authority, construction, ownership, observation, lifecycle and failures.
3. Express the resulting method contracts through interfaces and types at their real production
   feature owners, with semantic guides and statically checked consumption examples.
4. Compare those requirements with existing Core contracts. Identify family-owned behaviour,
   justified reusable capabilities and responsibilities belonging to a future host.
5. Implement and verify each family against its accepted contract.

A method name alone establishes no shared capability. Review state authority, request/results,
notification ordering, reentrancy and lifetime before composing a shared contract. Use the
existing capabilities where their semantics fit. Incompatible Core changes follow the
[public contract procedure](../../../project/index.md#public-contract-changes).

Interface method signatures need no executable bodies. Do not substitute empty methods, throwing
stubs, ambient declarations of unavailable factory values or a second prototype workspace for
contracts. A declaration emitted from real TypeScript is distinct from an authored ambient
promise of a runtime value. Static examples demonstrate type restrictions, not state transitions,
cleanup or accessible host behaviour.

## Construction contracts and factories

Each family API exposes its default prepared definition and a `create` operation that
delegates to Core with that definition. `AccordionFamilyApi` also exposes the
`MultipleAccordionApi` entry. Each family guide owns its parameter, result and lifetime
relationships.

A future common factory interface remains an option when a real consumer needs to work with
multiple factories. It must preserve the relationship between inputs and returned instances,
including required/optional parameters and ownership. A shared create name alone does not justify
the abstraction. A base implementation class additionally needs actual common behaviour or
invariants; it is a separate decision from sharing an interface. Neither implies registration,
lookup, a manager or a query API.

## Initial families and evidence

The reviewed cases and responsibility map are:

| Case or requirement | Contract owner and decision |
| --- | --- |
| A FAQ permits one open section or all sections closed. | [Accordion](accordion/index.md) composes Core lifetime with a single [exclusive group](../capabilities/exclusive-opening/index.md). Header and panel elements belong to the host. |
| A FAQ permits several sections to stay open. | [Multiple Accordion](accordion/index.md#multiple-requests-and-finalisation) owns the open section keys in captured section order. Header and panel elements belong to the host. |
| A Save control becomes enabled and accepts a discrete action. | [Button](button/index.md) owns observable availability and combines `ComponentInstance` with `Activatable`. |
| A dialogue is opened and closed, including an application-controlled source. | [Modal](modal/index.md) combines `ComponentInstance` with `Openable`. The model owns lifetime, and a future host supplies actual modality. |
| A user requests one value from a fixed ordered set. | [Select](select/index.md) captures the options and observes the application's effective choice. |
| A lateral region can be opened and closed independently of its visual positioning. | [Sidebar](sidebar/index.md) combines `ComponentInstance` with `Openable` for changeable presence. Permanently invariant visibility is outside this bounded contract. |
| A two-state control reads local checked state or uses a shared preference from the application. | [Switch](switch/index.md) combines `ComponentInstance` with `Checkable` and retains an independent lifetime in either mode. |
| A note detail switches between Preview and History within one destination. | [Tabs](tabs/index.md) owns one local choice and its captured panel association; the host supplies content and interaction. |
| Each created family has an independent identity and finalisation authority. | Core supplies each built instance's lifetime and definition reference. The family API exposes the instance's disposal operation and keeps cleanup registration private. |
| Modal/Sidebar choose internal or synchronous external control. | Their feature-owned options aliases reuse OpenableOptionsType without a second authority or state/result vocabulary. Options are required to make that choice explicit. |
| Button needs observable disabled changes. | Family-owned state, setter and snapshots; one current consumer does not justify a new shared availability capability. |
| Button activation requests Modal closure. | Application-owned connection through public operations, with separate activation and closing results; no closeControl part or manager. |
| Consumers need host input, naming, focus or layout. | Host responsibility, with its own implementation and evidence. |

Each recipe receives its own scope and composes capabilities where their semantics fit. The
package-level [shared runtime](../shared/index.md) supplies ordered delivery for family-owned
availability, selection and reusable capabilities.

The current Modal and Sidebar types are structurally compatible; their purposes and host obligations
differ, but no nominal brand or runtime identity test is invented to distinguish them. Neither
interface proves that an arbitrary structurally matching object obeys its semantics. Original
families precede variants; the old static/floating Sidebar classification is not restored.

The non-executed [family type consumer](../../../../../tests/distribution/family-consumer.test.ts)
checks valid and invalid public consumption against fresh installed declarations under NodeNext
and Bundler resolution. It uses the family APIs and their prepared definitions.

The [Components quality guide](../quality.md) owns the packed family runtime, consumer and
distribution checks.
[Product direction](../../../project/component-direction.md) owns wider concepts and deferred
families; [integration boundaries](../../../project/integration-boundaries.md) own future hosts,
icons and motion. Portable models alone establish no rendered or accessible component support.
