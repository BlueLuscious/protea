# Component Direction

Status: **Component architecture and composition boundaries**

Protea develops original component families before selecting variants. Its
[family modules](../packages/components/families/index.md) live in Components. The package
consumes public Core contracts for definition-based creation and lifetime.
Shared family implementation still needs concrete state, behaviour and consumers before a common
layer is chosen.

## Families and independent axes

The [family guides](../packages/components/families/index.md) own the available models and their
contracts. A variant is useful when it expresses a distinct behavioural or structural guarantee.
For example, an [Accordion](../packages/components/families/accordion/index.md) can allow a single
open section or several open sections.

[Sidebar](../packages/components/families/sidebar/index.md#supported-cases-and-independent-axes)
models changeable logical presence. Positioning, rendered visibility and interaction are
independent choices for the host. Presentation choices alone leave the behavioural contract
intact.

## Vocabulary and responsibility

The vocabulary below describes product responsibilities. A family can fulfil them through several
implementation objects.

| Concept | Meaning and owner |
| --- | --- |
| Component | A UI unit with a defined purpose and contract. Protea supplies the headless behaviour of built-in components through [Components](../packages/components/index.md). |
| Family | Related components that serve the same purpose. The family owns their public behaviour and composition. |
| Variant | A member of a family with a distinct behavioural or structural guarantee. |
| Model | The logical state and operations of a component. A model can compose capabilities and work with state supplied by an external authority. |
| Definition | The reusable identity and model constructor for a component type. |
| Instance | The live object returned by creation, with its own identity and lifetime and a reference to the definition used to create it. The [Core foundation](../packages/core/component/index.md) owns this construction contract. |
| Capability | A narrow reusable behaviour. The [capability guides](../packages/components/capabilities/index.md) own activation, individual and exclusive opening, checking, determinate progress and their resource boundaries. |
| Behaviour and controller | Behaviour is promised observable meaning. A controller is a possible implementation mechanism needing real responsibility, state and consumers; the two terms do not require parallel abstractions. |
| Manager and coordination | A manager may own justified scoped membership/lookup. Family/application coordination policy uses public operations; neither automatically owns member state or lifetime. |
| Part | A composition role with explicitly selected representation, retention, borrowing, replacement and cleanup. |
| Configuration and state | Configuration supplies creation/use inputs; state is an authoritative condition with its own owner and observation rules. Neither implies a universal options object or state store. |
| Presentation | The form a component takes in a host, including its structure, interaction and visual treatment. |
| Design | The intended structure and arrangement of a presentation, such as a centred dialogue or a sheet. |
| Style | The visual treatment of a presentation, such as colour, typography and spacing. |
| Contract and API | A contract defines semantic obligations and limits; API names/types express the consumable surface owned by production source and generated declarations. |
| Request and effective change | Asking an owner for work is distinct from authorisation, commitment and any subsequent visual completion. |

A headless instance is ready to use from application logic. An adapter connects that instance to
the host's rendering and lifecycle. A ready-to-mount presentation also supplies the host
structure and interaction. See the [integration boundaries](integration-boundaries.md#models-applications-and-hosts).

Contracts remain independent of concrete implementation classes. Capabilities consume the
component lifetime and resource boundary. The construction feature depends only on that
foundation. Families choose capabilities according to the responsibilities they need. Optional
hosts consume public model and host contracts without introducing reverse dependencies.

Every composition identifies what is owned, copied, borrowed, retained or exposed. Registration
storage and release obligations are distinct. Type compatibility alone proves no synchrony,
ownership, cleanup or accessible interaction; implementations and host evidence qualify those
guarantees at their actual owners.

## Construction and extension

The [Core construction runtime](../packages/core/component/runtime/index.md#model-constructor-and-options)
defines how model constructors receive options and an independent lifetime. The
[family contracts](../packages/components/families/index.md#construction-contracts-and-factories)
own built-in creation and composition. Keep model inputs portable and connect host effects at
the [integration boundary](integration-boundaries.md#presentation-and-motion).

## Capability lifetime

Capabilities borrow the scope that owns their cleanup registration. Each capability keeps its
local state and listener registrations. Capabilities that borrow one authority can observe its
shared effective state. See the [scope contract](../packages/core/component/index.md#cleanup-registration)
and [capability ownership rules](../packages/components/capabilities/index.md#ownership-finalisation-and-failure).

## Connections, parts and coordination

Compose independent models through public requests and observations. For example, the
[Button and Modal example](../packages/components/families/modal/index.md#collaboration-and-finalisation)
keeps activation and closing outcomes distinct. The application owns the connection. The
[integration guide](integration-boundaries.md#lifetime-and-connection-ownership) owns source
registrations, release obligations and host evidence.
