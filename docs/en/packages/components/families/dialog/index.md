# Dialog

Status: **Portable opening and typed outcomes for a temporary interaction**

Dialog models a temporary interaction with its own lifetime and an observable outcome. The
application owns its data, decides whether to allow cancellation and performs the work that
succeeds before reporting completion. The host owns modality, placement, focus and native events.

The [exports guide](../../exports.md#family-entries) lists the entry points and public symbols.

## Construction and ownership

`Dialog.create<Value>(options?)` delegates to Core with `DialogComponent` and returns an
independent instance. It starts closed with `outcome` equal to `undefined`. The factory defaults
its payload type to `void`, so `Dialog.create()` supports a confirmation that calls `complete()`
without a value. For an explicit payload type through Core, use
`Component.create(DialogComponent<string>, undefined)`. Direct Core creation always takes the
options argument.

The optional `canClose` policy supplies a synchronous boolean decision for cancellation.
Omitting it permits cancellation. A policy that throws or returns a non-boolean value fails
before committing a change. The instance composes internal
[Opening](../../capabilities/opening/index.md) on its own Core scope. `DialogInstance<Value>`
preserves the structural `Openable` operations and
[ComponentInstance](../../../core/component/index.md) lifetime, and adds outcome and completion
behaviour. The creator owns disposal.

## Requests and outcomes

| Operation or reading | Effect |
| --- | --- |
| `open()` | Starts an interaction and clears the previous outcome when opening commits. |
| `close()` | Requests cancellation. An allowed close commits `cancelled`. A refusal returns `rejected` with reason `denied` and leaves the interaction open. |
| `complete(value)` | Closes with `completed` and the supplied payload. The application calls it after its action succeeds. |
| `reconcileClose()` | Closes with `host-closed` after the caller confirms the host has already closed the current interaction. |
| `outcome` | Reads the last committed close outcome while closed. It is `undefined` before the first closure and while open. |

Requests report `OpenableResultType`. The `DialogOutcomeType<Value>` describes the interaction's
committed result. The cancellation policy is evaluated only by `close()`. A repeated request for
an already effective target is unchanged and produces no notification. In particular, repeating
any closure operation while closed preserves the previous result. A request on a disposed instance
is rejected as `disposed`, before checking for occupation or satisfaction. A reentrant request
while the policy or delivery occupies the instance is rejected as `busy`.

## Observation and finalisation

`subscribeOpenChange(listener)` delivers one synchronous `DialogOpenChangeType<Value>` for each
effective presence change. An opening has `current: true` and no outcome. A closure has
`current: false` and the committed outcome, which is already readable through the instance.
The event and outcome envelope are frozen. A completed payload retains the identity and
ownership supplied by the application. Each subscription has its own idempotent release and
starts without replay.

A departing observer can release its own connection without disposing the instance. If an
observer throws, the change remains committed and later eligible observers still run while the
instance is active. Disposal ends delivery, releases owned registrations and preserves the
terminal `isOpen` and `outcome` readings. Disposal emits no synthetic close.

## Application and host usage

This example reads the result in a subscriber. The application's cancellation policy refuses the
close request. After the application has saved the draft, it supplies the value to Dialog
to complete the interaction.

```ts
import { Dialog, type DialogOutcomeType } from "@luscious-garden/protea-components/dialog";

export function observeSavedDraft(savedDraft: string) {
  const editor = Dialog.create<string>({ canClose: () => false });
  const outcomes: DialogOutcomeType<string>[] = [];
  const release = editor.subscribeOpenChange((change) => {
    if (!change.current) {
      outcomes.push(change.outcome);
    }
  });

  try {
    editor.open();
    const cancellation = editor.close();
    const completion = editor.complete(savedDraft);
    return { cancellation, completion, outcomes, lastOutcome: editor.outcome };
  } finally {
    release();
    editor.dispose();
  }
}
```

Use `close()` for a cancellation request and `reconcileClose()` for confirmation that the view
already closed. A host binding checks its live connection and the effective state of the current
view before reconciling. This keeps queued notices from a previous view from closing an interaction
that has reopened. The application validates that a deferred result still belongs to its current
intent before calling `complete`. See the
[integration boundaries](../../../../project/integration-boundaries.md#models-applications-and-hosts)
for host obligations and borrowed connections.

The [Components quality guide](../../quality.md) owns runtime and packed-consumer coverage.
