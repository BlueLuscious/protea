# FileInput

Status: **Portable selection of acquired file references**

FileInput owns an ordered snapshot of confirmed file references. A host acquires files,
supplies their metadata and projects the confirmed selection.

## Construction and admission

Import `FileInput` and `FileInputComponent` from
`@luscious-garden/protea-components/input/file`. The class has identity
`{ namespace: "protea", name: "file-input" }`. The frozen member API satisfies
`FileInputApi` and each `FileInputInstance` starts with an empty selection.

`FileInput.create(options?)` accepts `FileInputOptionsType` with an optional `multiple`
boolean and an optional synchronous `accepts(file)` callback. The default is a single file
with no admission callback. With `multiple: true`, a request may propose several files. When
supplied, the callback receives each proposed file in order and must return a boolean. The
model calls it without a receiver and stops at the first refusal or disposal. The callback
runs before equality is checked. An empty proposal skips the callback. Malformed options
throw `TypeError`.

```ts
import { FileInput, type FileReference } from "@luscious-garden/protea-components/input/file";

const attachments = FileInput.create({
  multiple: true,
  accepts: (file) => file.type.startsWith("image/"),
});
const preview: FileReference = {
  id: "preview-1",
  name: "preview.png",
  type: "image/png",
  size: 1_024,
  lastModified: 1_767_225_600_000,
};

attachments.requestSelection([preview]);
attachments.requestSelection([]);
attachments.dispose();
```

## File references

The host supplies a `FileReference` for each acquired file.

| Property | Meaning |
| --- | --- |
| `id` | A non-empty string that the application or host assigns to the acquired reference. The proposed selection requires distinct IDs. |
| `name` | A non-empty display name. Different references can share a name. |
| `type` | The reported media type. An empty string represents an unknown type. |
| `size` | The size in bytes, as a non-negative safe integer. |
| `lastModified` | The reported timestamp in milliseconds since the Unix epoch, as a signed safe integer. |

Identity comes from the supplied ID. Two acquisitions with identical metadata can have distinct
IDs. FileInput copies the supplied metadata and freezes each record and the selection array.
The caller retains its supplied objects, arrays and file handles. Acquisition, content
validation, reading, uploading and persistence remain with the host and application. An HTML
`accept` attribute can guide the chooser independently of the application's admission rule.
Admission based on a reported media type checks that metadata only.

## Replacement and observation

Read the confirmed array through `selection`. `requestSelection(next)` proposes a complete
replacement in the given order. An empty proposal clears the selection. A request returns
`unchanged` when the ordered references have the same IDs and metadata. Changing metadata
can produce a replacement even with the same IDs. An effective replacement commits once and
returns `changed` when delivery completes.
Proposals exceeding the single-file limit or refused by `accepts` return `rejected` with
`denied`. Refusal preserves the last confirmed selection.

Disposed and occupied instances reject requests with `disposed` and `busy` respectively
before inspecting the proposal. A malformed or sparse selection, malformed metadata or a
non-boolean admission result throws `TypeError`. Duplicate IDs and numbers outside their
allowed domains throw `RangeError`. Callback failures propagate to the caller.

`subscribeSelectionChange(listener)` observes future committed replacements without an initial
replay. Each `FileSelectionChangeType` snapshot exposes `previous` and `current`. The new
selection is already readable during delivery. A request remains occupied throughout admission
and delivery. The [shared observation rules](../../../shared/index.md#runtime) govern failures
and registration release. Disposal cancels pending deliveries and releases all subscriptions.
The last selection remains readable, and new subscriptions fail.

The [file attachments example](../../../../../../../examples/web/README.md#try-the-file-attachments)
connects both an unrestricted chooser and an image-oriented chooser using the same contract.
