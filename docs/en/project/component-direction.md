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

These concepts distinguish product responsibilities without requiring matching classes or packages:

| Concept | Meaning and owner |
| --- | --- |
| Component | An individual model with a defined purpose and contract; the [foundation](../packages/core/component/index.md) owns identity and lifetime. |
| Family and variant | Related purposes and justified behavioural/structural differences; their actual component owner selects obligations and composition. |
| Capability | A narrow reusable behaviour. The [capability guides](../packages/components/capabilities/index.md) own activation, individual and exclusive opening, checking, determinate progress and their resource boundaries. |
| Behaviour and controller | Behaviour is promised observable meaning. A controller is a possible implementation mechanism needing real responsibility, state and consumers; the two terms do not require parallel abstractions. |
| Manager and coordination | A manager may own justified scoped membership/lookup. Family/application coordination policy uses public operations; neither automatically owns member state or lifetime. |
| Part | A composition role with explicitly selected representation, retention, borrowing, replacement and cleanup. |
| Configuration and state | Configuration supplies creation/use inputs; state is an authoritative condition with its own owner and observation rules. Neither implies a universal options object or state store. |
| Presentation | Optional visual expression distinct from behavioural identity, with concrete [integration responsibilities](integration-boundaries.md). |
| Contract and API | A contract defines semantic obligations and limits; API names/types express the consumable surface owned by production source and generated declarations. |
| Request and effective change | Asking an owner for work is distinct from authorisation, commitment and any subsequent visual completion. |

Contracts remain independent of concrete implementation classes. Capabilities consume the
component lifetime and resource boundary. The construction feature depends only on that
foundation. Families choose capabilities according to the responsibilities they need. Optional
hosts consume public model and host contracts without introducing reverse dependencies.

Every composition identifies what is owned, copied, borrowed, retained or exposed. Registration
storage and release obligations are distinct. Type compatibility alone proves no synchrony,
ownership, cleanup or accessible interaction; implementations and host evidence qualify those
guarantees at their actual owners.

## Construction and extension

The [Core construction runtime](../packages/core/component/runtime/index.md#setup-and-options)
defines how recipes receive options and create an independent lifetime. The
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
