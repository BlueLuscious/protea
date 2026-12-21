# Lifetime Foundation

Status: **Independent lifetime and cleanup registration implemented**

This feature owns the lifetime vocabulary, scope creation and cleanup. The
[production source](../../../../../packages/core/src/lifetime/) owns the contracts and runtime.
The [Core API](../api/index.md) exposes `Scope.create()` independently of component construction.

## Contracts

| Contract or type | Responsibility |
| --- | --- |
| `ComponentLifetime` | Readable lifecycle and terminal finalisation. |
| `ComponentScope` | Lifetime with explicit cleanup registration. |
| `ComponentLifecycleType` | Lifecycle values derived from `componentLifecycleStates`. |

## Lifetime

Lifecycle distinguishes `active` from terminal `disposed`. Creation gives the owner an active
lifetime, and the transition to disposed is irreversible. Mounting, visibility and other host or
component-specific states have their own contracts. The lifecycle reading remains valid after
finalisation.

`componentLifecycleStates.active` and `.disposed` are the named string choices in a frozen
vocabulary object. `ComponentLifecycleType` derives its union from that authority.

Both `ComponentScope` and `ComponentInstance` satisfy `ComponentLifetime`. A consumer that
only needs lifecycle and finalisation can take that common contract. A scope also gives its owner
authority to register release obligations.

## Cleanup registration

`ComponentScope.addCleanup` accepts a synchronous release function only while active. A
successful call retains one obligation without invoking it. Each call creates a separate
obligation, including repeated references to the same function. Invalid or terminal registration
throws an opaque failure before retaining or invoking the supplied release. Unsuccessful
registration transfers no cleanup responsibility.

The registration owns the release obligation. Borrowing a source, control, listener or other
component does not authorise finalising it. An owner must register repeated release obligations only
when every invocation is valid.

Cleanup entries remain registered until scope finalisation, even when the owner invokes an
idempotent release early. See the
[capability replacement proposal](../../../future-capabilities.md#capability-lifetime-and-replacement).

## Finalisation and ownership

Only the lifecycle owner may initiate `dispose()`. Holding a callable method or borrowing a
reference does not transfer authority. TypeScript does not enforce this semantic precondition.
The first authorised disposal must:

1. Mark the lifetime disposed synchronously before invoking external release code.
2. Attempt every owned synchronous release even when another attempt fails, preserving borrowed
   collaborators and their independent lifetimes.
3. Return normally only when all required synchronous releases succeed, otherwise throw an
   opaque failure after all required attempts.

Cleanup order is not a public guarantee. A failure cannot restore the active state, so disposed
records terminal logical lifetime. No error class, aggregation shape or failure identity is
promised.

Repeated or reentrant disposal does not repeat, retry, wait for or resurface the original release
work. A reentrant return does not establish completion of the initial call. Adding cleanup during
disposal sees the terminal state and fails before retaining or invoking it.

This protocol is synchronous. Returned promises are not awaited and establish no asynchronous
completion, cancellation or host-teardown guarantee. TypeScript can accept Promise-returning
functions in some void-return positions. That assignability is not semantic conformance.

## Construction and extension boundary

`Scope.create()` accepts no options and returns a new active scope with its own lifetime and
empty cleanup entries. The caller owns disposal. The returned scope is a frozen view backed by
the private [`ComponentScope` runtime](../../../../../packages/core/src/lifetime/runtime/component-scope.ts).
Its `lifecycle` getter reflects that owner, and its readonly `addCleanup` and `dispose` operations
support detached use.

The following application-owned helper registers a caller-supplied synchronous release before
letting a consumer borrow the minimum lifetime contract:

```ts
import {
  Scope,
  type ComponentLifetime,
} from "@luscious-garden/protea-core";

export function useOwnedResource(
  release: () => void,
  consume: (lifetime: ComponentLifetime) => void,
): void {
  const scope = Scope.create();

  try {
    scope.addCleanup(release);
    consume(scope);
  } finally {
    scope.dispose();
  }
}
```

The helper owns the created scope. Borrowing it as `ComponentLifetime` preserves that authority.
When registration fails, the caller still owns the unregistered release obligation. Once
registered, finalisation attempts it even if the consumer throws. A release failure propagates
opaquely.

The [Components capability construction protocol](../../components/capabilities/index.md#failed-setup)
describes how capabilities borrow a scope and release their own acquisitions.

The contracts remain independent of implementation classes. A structural lifetime owner must
preserve registration, synchrony and resource ownership semantics. The
[integration boundaries](../../../project/integration-boundaries.md#lifetime-and-connection-ownership)
describe host ownership and detachment.

## Evidence

[Core quality](../quality.md) owns type, runtime and distribution evidence for these contracts.
The [tooling guide](../../../tooling/index.md#current-verification) owns verification commands.
