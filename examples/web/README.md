# Protea Web Example

This local page connects Accordion, Button, Checkbox, ColourInput, DateInput, Dialog, FileInput,
Input, LocalDateTimeInput, Modal, MultipleAccordion, MultipleSelect, NumberInput, PositiveNumberInput,
RadioGroup, Select, Sidebar, Tabs, TextInput, TimeInput and ToggleButton to native HTML.
Simulated export and import operations project known and initially unknown totals through native
progress and text.
The page's [import map](index.html) maps each component member API directly to
`packages/components/dist/families/<key>/index.js`, using the family or variant key
from its import specifier. It also maps
`@luscious-garden/protea-components/capabilities`
to `packages/components/dist/capabilities/index.js`. The Core root supplies the page scope.

## Run locally

Use the [repository toolchain](../../docs/en/tooling/index.md#selected-contributor-environment).
From the repository root, install dependencies and build the packages. Rebuild after changes
to Core or Components so the example loads the current exports from `dist/`.
Serve the repository root and open `/examples/web/` so the server can also serve the generated
files under `/packages/`.

```sh
pnpm install --frozen-lockfile
pnpm run build
```

For **Go Live** in VS Code, open the repository root as your workspace. Open
`examples/web/index.html` with Live Server and use the URL under `/examples/web/` so the server
can also reach `/packages/`. [Live Server settings](https://ritwickdey.github.io/vscode-live-server/docs/settings.html)

With Python 3, start the server from the repository root.

```sh
python -m http.server --bind 127.0.0.1 8000
```

Open [the example in your browser](http://127.0.0.1:8000/examples/web/).
Stop the server with Ctrl+C when finished.

## Verification

`pnpm run test:consumer` checks the example's JavaScript against installed Core and Components
archives under NodeNext and Bundler resolution, using strict TypeScript analysis with the DOM
libraries. The browser workflows below exercise the live native controls, projections, focus and
connection teardown separately from declaration conformance. See
[Components quality](../../docs/en/packages/components/quality.md) for the evidence boundaries.

## Try the dialogue

1. Use Tab to focus **Open dialogue**, then press Enter. The heading names the dialogue and
   **Close dialogue** receives initial focus.
2. Activate **Close dialogue** or press Escape. The dialogue closes and focus returns to
   **Open dialogue**.
3. Open it again and select **Refuse close requests**. Activate **Close dialogue**, then press
   Escape. The same policy refuses the button's request and a cancellable Escape request.
   The browser can enforce dismissal on a subsequent Escape without fresh user activation.
   The host observes the resulting `close` event and synchronises the application-owned
   opening state. If the dialogue is still open, clear **Refuse close requests** and activate
   **Close dialogue**. [Close watcher infrastructure](https://html.spec.whatwg.org/multipage/interaction.html#close-watcher-infrastructure)

The browser owns focus restoration. A modal close attempts to return focus to the element
focused before opening. A non-modal dialogue does the same if focus stayed inside. If focus
is already outside a non-modal dialogue, closing preserves it. A pointer click may leave
the opening button unfocused on macOS, as reported in WebKit.
[HTML closing steps](https://html.spec.whatwg.org/multipage/interactive-elements.html#close-the-dialog),
[WebKit pointer focus report](https://bugs.webkit.org/show_bug.cgi?id=229895).

## Try the draft editor

1. Choose **Modal** and **Centred**, focus **Open editor**, and press Enter. Focus starts in
   **Draft** and the rest of the page is unavailable. Press Escape before editing to cancel
   and return focus to **Open editor**. **Last editor outcome** reports **Cancelled**.
2. Choose **Non-modal** and **Bottom sheet** while the editor is closed, then open it.
   The editor appears against the bottom edge. Activate **Details** outside the sheet to
   check that the page remains interactive. Try **Non-modal** with **Centred** and **Modal**
   with **Bottom sheet** to verify that placement and interaction mode can vary independently.
   Use **Cancel** between combinations.
3. Open the editor and change the draft. Activate **Cancel** and check that the editor stays
   open with the edited text. A cancellable Escape request is also refused. If the browser
   closes the editor, reopen it before continuing.
4. Activate **Save** and check for **Saved**. Reopen to verify the saved text. Edit it again,
   activate **Discard**, and check for **Discarded**. Reopen to verify that the last saved text
   was restored.
5. Edit the draft again, then call `document.getElementById("editor-dialog").close()` from the
   browser console. The last editor outcome reports **Closed by the browser**. Reopen to
   resume the unsaved draft. The saved value and draft live in memory until the page reloads.

One [Dialog instance](../../docs/en/packages/components/families/dialog/index.md) supplies
logical opening and a typed outcome across all four presentations. The application owns the
draft and saved value. Its Save and Discard actions update those values before reporting
completion. The output reads the outcome committed by Dialog and keeps the last closure visible
while the editor is open again.

The editor sets `closedby="closerequest"` so both modes can receive browser close requests
where the setting is supported. The browser can complete a non-cancellable closure on its own.
The binding reports effective closure for the application to reconcile.
[HTML dialogue](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element)

## Try supplementary navigation

1. With **Inline** selected, activate **Supplementary navigation** with the mouse or keyboard. The labelled navigation
   region appears in the normal page flow and the button reports `aria-expanded="true"`.
   With the button focused, press Tab to reach the navigation link.
2. Activate the button again. The region is hidden and the button reports
   `aria-expanded="false"`. Both attributes follow Sidebar's effective open state.
3. Select **Modal drawer** while the navigation is closed and activate **Supplementary
   navigation**. The same region appears on the side, **Close navigation** receives focus,
   and the rest of the page is unavailable. Use the close button or Escape to close the drawer.

The [navigation case](sidebar-navigation.mjs) keeps one Sidebar instance and one navigation
element. Its selector changes their presentation. The host takes care of drawer placement,
focus and modality.

## Try the independent disclosure

1. Reload the page. **Details** reports `aria-expanded="false"` and its content is hidden.
2. Use Tab to focus Details, then Enter to open it. The content appears, the button reports
   `aria-expanded="true"` and keyboard focus stays on the control. Press Space to close it.
3. Use pointer clicks to open and close Details again. Its content and expanded state follow
   each effective opening change.

The [example composition](main.mjs) connects a Button to an internal
[Opening capability](../../docs/en/packages/components/capabilities/opening/index.md).
Enter, Space and pointer activation use the native button's click path through the existing
[Button binding](button.mjs). An accepted action requests open or close using the current
`isOpen` value. Button acceptance and the opening outcome remain separate. Setup projects the
initial state. The opening observer then updates visibility and `aria-expanded` together.
`aria-controls` identifies the associated text-only content.

## Try the native disclosure

1. Reload the page. **Draft recovery** is expanded and the model state reports **Open**.
2. Use Tab to focus **Draft recovery**, then press Enter to close it and Space to reopen it.
   Focus stays on the summary. Try the same with the pointer or **Toggle from the application**.
3. Select **Refuse disclosure changes**, then activate either control. The summary and model
   state stay as they were. Clear the checkbox to allow requests again.
4. In the browser console, set `document.getElementById("native-details").open = false` while
   the disclosure is open. With changes allowed, the model adopts the new state. Reopen it,
   enable refusal and repeat. The binding restores the open view and the model remains open.

The [case](native-disclosure.mjs) owns the opening policy. The [binding](native-details.mjs)
prevents the cancellable summary action and requests a logical change first. The summary and
details elements supply the native label, focus and visibility. When the browser or a script
has already changed `open`, the binding reads the current value on `toggle` and proposes it to
the model. A projection that already matches the model needs no request. The binding borrows
the model and releases only its own listeners and subscription when detached.
[HTML details](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element)

### Try the browser-managed disclosure group

1. Reload the page. **Where are drafts kept?** is expanded.
2. Activate **How do I remove a draft?**. Its answer appears and the first answer closes.
3. Activate the second summary again to close it. The browser allows both answers to be closed.

The shared `name` lets the browser own exclusivity for these two disclosures. The
[FAQ examples](#try-the-faq-accordion) use Protea models when the application owns the section
state. Read the full native group after `toggle` if a caller needs the effective group state,
as related notifications can be delivered separately and rapid changes can coalesce.
[HTML details grouping](https://html.spec.whatwg.org/multipage/interactive-elements.html#details-name-group)

## Try the native popovers

1. Focus **Automatic shortcut help** and press Enter. The popover appears and **Close automatic
   help** receives focus. Press Escape to dismiss it. Reopen it and click elsewhere to try
   native light dismissal. The state output returns to **Closed** in both cases.
2. Open **Manual shortcut help**. Escape and an outside click leave it open. Use **Close manual
   help** or the original invoker to close it. **Open manual help from the application**
   sends an opening request through the same model.
3. Enable **Refuse popover requests** and try either invoker while closed. Neither opens.
   Clear the checkbox, open the manual popover, enable refusal again and try **Close manual help**.
   It stays open until the policy allows the request. An automatic dismissal already performed
   by the browser is reflected in the model even when application requests are being refused.

The [example](popover-examples.mjs) owns its policy and state. The [connection](popover.mjs)
forwards cancellable invoker and dismiss actions to Opening before native activation. It
projects accepted changes using the native invoker as the source. The markup provides the
labels and the browser supplies autofocus, invoker semantics and the selected dismissal
behaviour. Where CSS anchor positioning is available, the view is positioned against that
source. The page leaves the other examples available on browsers without the Popover API.
[HTML popover](https://html.spec.whatwg.org/multipage/popover.html#the-popover-attribute)

Direct calls to `showPopover()` or `hidePopover()` act on the native view. The connection
reads the actual `:popover-open` state when `toggle` arrives and reconciles a difference
through the application-owned state source. It does not replay the event as a request or
depend on receiving every intermediate transition.

## Try the shared help preference

1. Start with the help text hidden and **Toggle help** reporting `aria-expanded="false"`.
   Activate **Show help** with the pointer or focus it with Tab and press Space. The switch
   becomes checked, the help text appears and **Toggle help** reports `aria-expanded="true"`.
2. Activate **Toggle help**. The help text hides, **Toggle help** reports
   `aria-expanded="false"` and **Show help** becomes unchecked. Both controls reflect the
   same preference regardless of which one changes it.

The [checked-input binding](checked-input.mjs) forwards one native change and restores the effective
checked value if the request is refused. The host gives **Show help** switch semantics with
`role="switch"`. A page-owned Checking capability supplies the value. The application's authority
connects the value to a [Checkbox](../../docs/en/packages/components/families/checkbox/index.md)
instance and to the Button's activation action.

## Try theme selection

1. Open the page. **Theme preference** starts at **System** and the status shows
   **Effective theme: light** or **Effective theme: dark**. Change the operating system theme
   while the page stays open, or emulate `prefers-color-scheme` in the browser's developer
   tools when available. The whole status updates while the chooser stays at **System**.
2. Choose **Light** or **Dark** with the pointer, or focus the chooser with Tab and use the
   native keyboard controls. The effective theme follows that choice. Change the system theme
   again while the fixed preference is selected. The page keeps the chosen theme.
3. Activate **Use system theme**. This asks the Theme Manager directly to change the preference.
   The chooser reflects **System** and the page uses the latest system theme.
4. Choose **Light** or **Dark**, turn on **Refuse theme changes**, and try a different
   preference. The chooser returns to its current selection and the page keeps its effective
   theme. **Use system theme** follows the same policy.
5. Clear the refusal, choose **System**, then turn the refusal on again. Change the system
   theme. The chooser stays at **System** and the effective theme follows the system.

The [Select binding](select.mjs) forwards each native change once and reads back the effective
selection after the request. The page's [Theme Manager](theme-manager.mjs) owns the preference,
tracks the latest system theme and reports preference and effective theme changes separately.
The [host connection](theme.mjs) reads the system preference and sets the document root's
`color-scheme` style from the effective theme. The native output contains the complete
status message so live updates include its context.

## Try grouped channel selection

1. **Primary channel** starts at **Stable**. Choose **Extended support** and then **Nightly**
   using the pointer or arrow keys. The groups organise one selection across the control.
2. Turn on **Refuse primary channel changes** and choose a different channel. The control
   returns to the committed value. Clear the refusal and activate **Use Preview as primary**
   to change the preference through the same model.
3. **Subscribed channels** starts with **Stable** and **Legacy** selected. In Chrome on Windows,
   use Ctrl-click to add **Extended support**. Use Shift with the pointer or arrow keys to
   select across enabled groups. A plain click can replace the whole selection and remove
   the previously selected **Legacy**. The disabled **Archived** group prevents adding
   **Legacy** through native interaction.
4. Activate **Use recommended channels** to replace the subscriptions with **Stable** and
   **Preview** in catalogue order.

The [grouped-select case](grouped-selects.mjs) projects each option's effective disabledness
into the model's flat catalogue. The native markup owns group labels, membership and focus.
The [single connection](select.mjs) forwards the chosen value. The
[multiple connection](multiple-select.mjs) reads the whole `selectedOptions` collection on
one native `change`. Both restore the effective model selection after the request.

With the initial subscriptions still selected, `selectedOptions` includes **Legacy** and
the native form data contains only `stable` for `subscribed-channels`. Inspect it with
`new FormData(document.getElementById("grouped-channel-selection")).getAll("subscribed-channels")`.
The HTML form entry list includes only selected, enabled options.
[HTML form entry list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-entry-list)

## Try the notification topics

1. Find **Notification topics**. **Release notes** and the disabled **Legacy notices** start
   checked. Click the **Maintenance windows** label or focus its checkbox and press Space.
   The output includes the three selected values in fieldset order. The other checkboxes
   keep their values.
2. Try to activate **Legacy notices**. Its disabled checkbox stays checked. The native form
   entry list omits it even while the output includes it. Inspect the entries with
   `new FormData(document.getElementById("notification-topics-form")).getAll("notification-topics")`.
3. Activate **Use recommended topics**. The model commits **Release notes** and **Security
   alerts** together, clearing **Legacy notices** and other unselected topics. The disabled
   checkbox remains disabled.

The [fieldset binding](checkbox-group-control.mjs) projects the committed membership
from a [MultipleSelect](../../docs/en/packages/components/families/select/multiple/index.md).
A native change proposes the new checked value for its own enabled member. Reconciliation
restores the current set when a request is refused. The native fieldset and labels provide
group semantics and focus.

## Try the group checkbox

1. Reload the page. **Select all available topics** starts mixed because **Release notes** is
   selected and other available topics are clear. **Legacy notices** is checked and disabled.
2. Activate the group checkbox by clicking its label or pressing Space while it has focus.
   All available topics become checked in one change. Activate it again to clear the available
   topics. **Legacy notices** keeps its previous membership in both cases.
3. Check one available topic to make the group checkbox mixed. Turn on **Refuse bulk topic
   changes** and try the group checkbox. It returns to mixed and the individual choices stay
   as they were. The individual controls remain available.
4. Turn off the refusal and use **Use recommended topics**. The group checkbox reflects the
   newly committed partial selection.

The [group checkbox binding](checkbox-group-toggle.mjs) counts only enabled members when
deriving the aggregate. It projects none as unchecked, some as unchecked and indeterminate,
and all as checked. With zero enabled members the action is disabled and unchecked. Native
activation changes the input's draft state, and the binding reconciles both `checked` and
`indeterminate` from the effective membership. The group checkbox has no submission name,
so the form data still describes the individual topics.
[HTML input activation](https://html.spec.whatwg.org/multipage/input.html#the-input-element)

## Try the note panels

The **Release notes** detail uses one Tabs model to associate Preview and History with their content.
Use these checks for the example's two enabled tabs and manual activation:

1. Reload the page. **Preview** is selected and its text panel is visible. Use Tab to enter
   the labelled horizontal tablist at the selected tab.
2. Press Right to focus **History**. The focus outline moves to History and the selection
   underline stays on Preview. Press Right again to wrap to Preview, then Left to wrap
   back to History. Moving focus leaves the visible panel unchanged.
3. Press Enter to select History and move the underline to it. Press Left to focus Preview,
   then Space to select it.
   Enter and Space use the native button click path, as does a pointer click on either tab.
   Each activation requests selection once.
4. Activate History with the pointer, then focus its tab and press Tab. Focus leaves the
   tablist for the visible text-only panel. Shift+Tab returns to the selected tab. Tab and
   Shift+Tab can also leave from a focused, unselected tab. Re-entering the tablist focuses
   the selected tab.
5. Repeat the focus and selection checks with forced colours active. The underline and
   the browser's focus outline should still be distinguishable.

The host projects `aria-selected` and panel visibility from `activeTab`. Each tab's
`aria-controls` identifies its panel and each panel's `aria-labelledby` identifies its tab.
Logical tab and panel keys are mapped to the supplied DOM identifiers. The
[Tabs binding](tabs.mjs) preserves focus during projection unless the update would hide the
focused panel; it then moves focus to the new selected tab before hiding the old panel.

The [portable Tabs contract](../../docs/en/packages/components/families/tabs/index.md)
owns selection and panel association. The page owns content and the manual host interaction,
following the [WAI manual tabs example](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/examples/tabs-manual/).
The example is limited to enabled horizontal tabs. Other focus policies, representations and
hosts require their own interaction and accessibility checks.

## Try the independent checkbox

1. Reload the page. **Mark release notes as reviewed** starts unchecked.
2. Use Tab to focus the checkbox, then press Space. It becomes checked and focus stays on
   the control. Press Space again to clear it.
3. Click the checkbox or its visible label to mark the notes as reviewed. Select the other
   note panel and change the help or theme preference. The review choice stays checked.
   Click its label again to clear it.

The page creates a [Checkbox](../../docs/en/packages/components/families/checkbox/index.md)
instance that owns the review state. The native input supplies checkbox semantics. Its
[checked-input binding](checked-input.mjs)
forwards each native `change` once with `checked` as the requested target. Setup and effective
change notifications project the checked value. After each request, the connection reads back
the effective state, including after a refusal or failure. The review choice lasts until the
page reloads, independently of Tabs, help and theme.

## Try the note order preference

1. Reload the page and find **Note order**. The group lists **Title**, **Priority** and
   **Most recent**, in that order. Priority is disabled and all three options start unchecked.
   The output reads **Note order: No preference selected.**
2. Use Tab to enter the group from before it. A radio can have focus while the group is still
   unselected. With Title focused, press Space. Title is checked and the output reads
   **Note order: Title.**
3. Press Right. The browser skips the disabled choice, then focuses and checks Most recent.
   The output reads **Note order: Most recent.** Press Space again on that radio to confirm
   that repeating the selection leaves it checked. Clicking Priority keeps the same selection.
4. Click the **Title** label. Title replaces Most recent as the only checked option and the
   output reports Title again.

The native `fieldset`, `legend` and labels identify the group and its choices. A shared `name`
groups the radios for the browser's keyboard interaction. The [RadioGroup binding](radio-group.mjs)
forwards the newly checked choice and projects all checked states from the committed key. After
a refusal or failure it restores the model's effective selection. The page observes the portable
[RadioGroup](../../docs/en/packages/components/families/radio-group/index.md) and reports the
preference independently of the notes list.

## Try the favourites filter

1. Reload the page and find **Filter notes**. **Favourites only** starts enabled and unpressed
   (`aria-pressed="false"`). All three notes are visible.
2. Click **Favourites only**. **Draft outline** is hidden and the two favourites, **API guide**
   and **Release checklist**, remain visible. The button has the same label and
   `aria-pressed="true"`.
3. Focus **Favourites only**, using Tab or Shift+Tab if needed. Press Enter to show all three
   notes, then Space to show only favourites again. Each key changes the filter once and
   leaves focus on the button.
4. With the button pressed, check **Disable favourites filter**. The button becomes disabled and
   retains its pressed state and the filtered list, including when you try clicking it. Clear
   the checkbox to enable it again. The next activation shows all three notes.

The [native binding](toggle-button.mjs) calls `toggle()` once per native click. It projects the
pressed state to `aria-pressed` and availability to the native `disabled` property. The application
owns the notes and filters their list using the committed pressed state.
[ToggleButton contract](../../docs/en/packages/components/families/button/index.md#toggle-button).

## Try the note text fields

1. Reload the page and find **Note text fields**. **Note title** and **Note body** start empty.
2. Type a title. Tab to **Note body** and type several lines using Enter. Edit either field with
   the browser's usual selection and caret controls. Each field retains its own value.
3. Activate **Load sample note**. The title becomes **Release notes**. The body shows
   **Review the draft.** and **Share the final version.** on separate lines. Resume editing
   either field.

The example uses independent [TextInput](../../docs/en/packages/components/families/input/text/index.md)
instances for the native `<input type="text">` and `<textarea>`. The text binding reads the
native value on an edit and requests the completed text after input method composition.
For model-driven updates it checks which values the control can represent. The title input
accepts values without CR or LF, and the textarea represents line breaks as LF. The host reports
an error for an unrepresentable model value and retains the last projection.

## Try the native text presentations

1. Under **Native text presentations**, type a query in **Search notes**. Press Enter or
   activate **Search**. **Submitted query** updates on submission and keeps its value while
   you edit a new query.
2. Type a made-up value in **Sample password** and activate **Clear password**. The browser
   masks the edit. The page also clears the sample when it ends.
3. Enter `one@example.test, two@example.test` in **Email addresses** and
   `https://example.test/` in **Website URL**. Replace one address with `missing-at` or enter
   `example.test` as the URL to see the syntax feedback while the edit remains visible.
4. Enter a formatted value such as `+1 (202) 555-0100` in **Telephone number**. The control
   keeps the formatting you enter.

Each control has its own TextInput. The [text binding](text-input.mjs) forwards the native
value, waiting for any input method composition to complete. The multiple email control
supplies one comma-separated string. The example uses native syntax validity for feedback and
reports search submission separately from edits.

## Try the temporal inputs

1. Reload the page and find **Temporal inputs**. The confirmed outputs start at `2024-02-29`
   for **Schedule date**, `09:30:15.25` for **Reminder time** and `2024-02-29T14:30` for
   **Local appointment**.
2. Use the native **Schedule date** control to choose a different complete date. Its confirmed
   output retains the previous date while you edit. Activate **Apply** to commit the draft.
3. Edit the **Reminder time** or **Local appointment**. Activate **Cancel** to restore the
   last confirmed value, then apply another complete value. The appointment confirms the
   date and time together. The native time and appointment controls allow fractional seconds.
4. Leave a draft empty or incomplete and activate **Apply**. The previous confirmed value
   remains available. Activate **Clear** to empty it. The output shows **No confirmed value**.

The page attaches the [temporal Input members](../../docs/en/packages/components/families/input/temporal.md)
to native date, time and local date-time controls. The connection checks the native draft before
requesting a value and projects confirmed values the control can represent. The host displays
editing feedback. Each model owns its confirmed value.

## Try the accent colour

1. Find **Accent colour**. The confirmed output starts at `#3566a8`.
2. Choose a different colour in the native control. The output retains the confirmed colour
   until you activate **Apply**. The control and output then reflect the confirmed value.
3. Choose another draft and activate **Cancel**. The control returns to the last confirmed
   colour.

The [colour binding](colour-input.mjs) borrows a [ColourInput](../../docs/en/packages/components/families/input/colour/index.md)
and captures drafts from native editing events. Apply restores the confirmed value when the
control has no matching draft. The page owns the confirmed output, detaches the binding and
disposes the editor when the page ends.

## Try the file attachments

1. Under **File attachments**, choose one or more sample files in **General attachments**.
   The confirmed list shows their names in order. Choose another set to replace the whole list.
2. Choose sample images in **Image attachments**. The native chooser uses an image hint and the
   application admits only files with a reported image media type. If the chooser allows you to
   submit a batch with a non-image file, the page reports the refusal and keeps the previous list.
3. Reopen either chooser and cancel it. Its confirmed list stays in place. Use **Clear selection**
   to empty that list. The other selection stays independent.

The [file binding](file-input.mjs) resets the native picker after each selection so the same file
can be chosen again. The visible list comes from [FileInput](../../docs/en/packages/components/families/input/file/index.md).
The page owns the attachment models and their connections. It retains only the captured metadata.

## Try the inventory adjustment

1. Reload the page. **Inventory adjustment** starts at `4` and the output reads
   **Confirmed adjustment: 4**.
2. Use Tab to focus the field. Replace `4` with `-`, then type `7`. The output still shows
   the confirmed value `4` while you edit and tab away from the input.
3. Activate **Apply adjustment** with Enter. The output becomes **Confirmed adjustment: -7**.
   Apply the same value again to keep the current confirmation.
4. Enter `21`, `1.5` or `-`, or clear the field, then apply. The page reports the invalid input and
   keeps **Confirmed adjustment: -7**. Correct the draft or activate **Cancel edit** to restore
   `-7` and clear the feedback.

The native number input owns the draft and reports validity for the example's whole-number
range of `-20` to `20`. Incomplete input such as `-` can read as empty while native validity
indicates bad input. The [number binding](number-input.mjs) uses that validity information
when applying a draft. The [NumberInput model](../../docs/en/packages/components/families/input/number/index.md)
holds the confirmed integer using `domain: "safe-integer"`. The application projects its initial
value and observes effective changes to update the output.

## Try the numeric domains

1. Replace the **Calibration offset** with `-1.25`. The previous value stays visible in the output
   until you activate **Apply offset**. Try editing the field again and activate **Cancel offset edit**
   to restore the confirmed value.
2. Apply `0` or `-1` as the **Sample length**. The field reports that the value must be greater
   than zero and keeps its previous confirmation. Apply `0.5` to confirm a valid length.
3. Set **Available stock** to `0` and apply. Try `1.5` or `-1` to check that the field refuses them
   and retains the confirmed `0`. Restore that value with **Cancel stock edit**.
4. Clear an input or leave a minus sign, then apply. The feedback distinguishes an empty field
   from incomplete editing. Correct the draft and apply again to clear the feedback.

The [numeric examples](numeric-domains.mjs) use `NumberInput` for the calibration offset,
`PositiveNumberInput` for sample length, and `NumberInput` with `domain: "safe-integer"`
and `sign: "non-negative"` for stock. The binding checks native validity before asking the
model to confirm the number. All three models keep their confirmations independently.

## Try the exact decimal amount

1. Reload the page. **Decimal amount** starts at `9007199254740993.01`. Change the last
   digit and activate **Apply amount**. The output confirms `9007199254740993.02` exactly.
2. Apply `2` or `2.5`. The field and output display `2.00` or `2.50` after confirmation.
3. Try `2.001`, leave a trailing decimal point, or clear the field and apply. The feedback
   appears and the confirmed amount stays visible. Correct the draft or activate
   **Cancel amount edit** to restore the confirmed amount.

The [amount case](decimal-amount.mjs) uses a text control with a decimal keyboard hint and a
[DecimalInput](../../docs/en/packages/components/families/input/decimal/index.md) configured
for scale two. The host pads complete short drafts on Apply and passes the result as text.
Extra digits stay in the draft for the model to reject. The confirmed text retains its exact
digits and scale.

## Try the volume control

1. Reload the page. **Volume** starts at `50` and the output reads **Confirmed volume: 50%**.
2. Move the range control with the pointer or focus it and use the arrow keys. Each admitted
   whole-number value is confirmed and the output reflects it immediately.
3. Use Home and End to reach the minimum `0` and maximum `100`. The inventory adjustment and
   the note text fields retain their independent values.

The [volume case](volume.mjs) uses the [generic Input](../../docs/en/packages/components/families/input/index.md#generic-editor-construction)
with an application-supplied rule accepting whole numbers from `0` to `100`. The host forwards
native `input` events as requests, observes effective changes and reads back the confirmed value
after each request. The output reflects the model's current value, including when it declines a
request.

## Try the sample export

1. Reload the page. **Records processed** starts at **0 of 3** and the action is
   **Process next record**.
2. Activate the action three times with the pointer, or focus it with Tab and use Enter or
   Space. Each activation processes one record. The count advances through **1 of 3** and
   **2 of 3** to **3 of 3**, and the native progress bar fills.
3. At **3 of 3**, the action becomes **Finish export** and the separate status reports
   **Export status: Ready to finish**. The export is still pending.
4. Activate **Finish export**. The status becomes **Export complete** and the
   button becomes disabled. The measurement stays at **3 of 3**. Reload to start another run.

The [native connection](export-progress.mjs) uses `Progress` to create a scoped
`Progressible` with a fixed total of three. The capability validates the measurement range
and publishes effective changes. The [sample export operation](sample-export.mjs) reports
integer counts that never decrease and owns the result of finalisation.
[Progressible capability](../../docs/en/packages/components/capabilities/progress/index.md).

The connection reads the initial measurement and projects later notifications into the labelled
`<progress>` and the visible count. Repeated reports produce no update. Reaching the total makes
**Finish export** available, and a separate Button activation reports the application result.

## Try the sample import

1. Reload the page. **Records imported** shows **Total unknown** and the labelled progress bar
   is indeterminate.
2. Focus **Discover import total** and press Enter. The progress bar becomes determinate at
   **0 of 120**.
3. Use **Import next batch** four times with Space or the pointer. The count advances through
   **30 of 120**, **60 of 120**, **90 of 120** and **120 of 120**. At the full count, the output
   reports **Import status: Ready to finish**.
4. Activate **Finish import**. The output changes to **Import complete** and the button becomes
   disabled. The measurement stays at **120 of 120**.

The [native connection](import-progress.mjs) projects a single `DiscoverableProgress` reading
through one subscription. An indeterminate reading omits the native `value` attribute. When the
total becomes known, the connection sets `max` and `value` together from the accepted reading.
The [sample import operation](sample-import.mjs) owns the simulated batch size and the separate
application result.

## Try the storage meter

1. Reload the page. **Storage used** starts at **72% used**.
2. Enter `80` in **Reported storage percentage** and press Enter, or activate **Report storage
   usage**. The reading updates and the warning reports that **80% or more** is used. Try `86`
   to keep the warning active and `64.5` to clear it.
3. Report `0` and `100` to reach both bounds. Try `133` or `-5`. The field describes the valid
   range and the meter and warning retain the last accepted reading.

The [storage case](storage-meter.mjs) uses Meter to validate each report before it reaches the
labelled native `<meter>`. The draft input lets the application demonstrate refused reports.
The display and the application warning subscribe independently to the accepted reading. The
application sets the warning threshold, and the host projects the measurement and warning text.

## Try the FAQ accordion

1. Reload the page. Both FAQs show the same three questions, with every answer closed.
2. In **FAQ with one answer open at a time**, click the first question, then the second.
   The first answer closes and only the second stays open.
3. In **FAQ with multiple answers open at once**, click the first question, then the second.
   Both answers stay open. Click the first question again to close only its answer. The first
   FAQ still shows its second answer.
4. Reload and use Tab to focus the first question in each FAQ. Press Enter to open its answer.
   Press Tab and Enter to open the second answer under the same policy. Focus stays on the
   activated question. Press Shift+Tab and Space in the multiple FAQ to close the first answer
   while the second stays open.

Each question heading contains a native button whose `aria-controls` identifies its answer.
The host forwards one activation through Button and updates `aria-expanded` and `hidden`
from each FAQ's committed Accordion state. The Details section also keeps its own state.
[Accordion family](../../docs/en/packages/components/families/accordion/index.md).

## Connection ownership

| Workflow | Logical owner | Host and application responsibilities |
| --- | --- | --- |
| Independent disclosure and contextual help | `Opening` borrows a scope owned by the page. | The host projects native visibility and reports effective changes. The application applies the request policy. |
| Basic dialogue | `Modal` applies an external authority for logical opening on its own lifetime. | The application supplies the close policy. The host reconciles effective closure and manages focus. |
| Draft editor | One `Dialog` supplies logical opening, an independent lifetime and the committed outcome. | The application owns the draft, Save and Discard effects and the cancellation policy. The host selects the interaction mode and placement. |
| Inline navigation and drawer | One `Sidebar` supplies logical presence and an independent lifetime. | The host places the same navigation content inline or in the drawer. Layout and compactness can vary separately from presence. |

The example's [Button binding](button.mjs) reflects model availability in a native button's
`disabled` property and forwards activation to the model. The [Sidebar binding](sidebar.mjs)
connects a native disclosure button and a region, keeping `aria-expanded` and `hidden` in sync
with effective openness. The caller supplies the elements, labels and relationships between them.
The page's own Button subscriptions decide which Modal actions to request.

The Details case owns its Button and the scope borrowed by Opening. Its separate connection
owns the Button binding and the activation and opening subscriptions. Detaching that connection
ends input forwarding and projection while preserving the models and last rendered state.
Ending the case finalises its models independently of the other examples, without requesting
a synthetic close. The supplied elements retain their caller ownership.

The page owns separate Checkbox instances for help and review and registers their connections
for teardown. Each [checked-input connection](checked-input.mjs) borrows its instance and owns
one native `change` listener and one checked-state subscription. Detaching the connection
preserves the borrowed instance. Page teardown releases the connections and disposes both models.

The [note order case](radio-group.mjs) owns its RadioGroup and the subscription that updates the
output. The binding borrows that model and owns the native `change` handling and its projection
subscription. Ending the case releases those connections and disposes the model.

The [grouped channel case](grouped-selects.mjs) owns the single-choice preference source, both
models and both output subscriptions. Each binding borrows its model and connects it to a native
control. Page teardown detaches both bindings and releases output subscriptions before disposing
the models. The preference source is released last.

The [notification topics case](notification-topics.mjs) owns one membership model. The native
fieldset and group checkbox bindings borrow that model. Page teardown releases their listeners
and the output observation before disposing the membership.

The [favourites case](favourites.mjs) owns its ToggleButton, the list projection and the
availability checkbox's `change` listener. Its native binding borrows the ToggleButton and
owns the click listener and the pressed and disabled subscriptions. Detach releases those
connections. The page owns the case scope, whose finalisation also disposes the ToggleButton.

The [note text case](note-fields.mjs) owns both TextInput instances and the sample-load action.
Each [text binding](text-input.mjs) borrows its model and owns the native editing listeners and
the value subscription. Ending the case detaches those connections and disposes the models.

Each [temporal input connection](temporal-input.mjs) borrows its editor and owns the native action
listeners and confirmed value subscription. Detaching leaves the editor and its last view in
place. The page detaches its connections and disposes the editors when it ends.

The [inventory adjustment case](inventory-adjustment.mjs) owns its NumberInput and the subscription
that updates the output. The native connection borrows the model and owns the input and action
listeners and its value subscription. Ending the case releases both subscriptions, removes the
native listeners and disposes the model.

The [decimal amount case](decimal-amount.mjs) owns its DecimalInput, value subscription
and native listeners. Ending the case releases those resources and retains the last view.

The [volume case](volume.mjs) registers its connection and generic Input instance with the page
scope. The connection owns the native `input` listener and confirmed-value subscription. Ending
the page detaches both before disposing the model and preserves the last projected value.

The sample export case owns the scope borrowed by its progress capability. It registers its
measurement subscription, Button, activation subscription and native connection with that scope.
Ending the case releases those resources. The host retains the last rendering and the other
examples retain their own lifetimes.

The sample import owns an independent scope for its capability and action. Ending the case
releases the progress subscription and native action connection and retains the last projection.

The storage meter uses its own scope for the form listeners and both reading subscriptions.
Ending the case detaches the report form and retains the last reading and warning.

Each binding borrows a live model and returns an idempotent detach function. Detach attempts
to release its DOM listeners and model subscriptions. A detached view stops receiving model
updates. A native control that remains in the page can still respond locally. The caller can
still use the model, attach it to another view and dispose it. If setup fails, the binding
invalidates its callbacks and attempts any releases it acquired.

The [dialogue binding](dialogue.mjs) connects Dialog, Modal and Sidebar through their shared
opening operations and lifetimes. It selects `show()` or `showModal()` on opening, routes
cancellable requests to the model and tells the caller about already-effective closure. It
checks the current view before reconciling a queued close, so a reopened dialogue stays open.
The page owns the supplied elements and detaches the binding before closing a view during
teardown.

The [popover connection](popover.mjs) borrows the model and leaves its last view in place
when detached. The example owns both popover elements and hides an open view after releasing
its connection during page teardown.

The Theme Manager acts as Select's application authority. Detaching the chooser releases its
DOM listener and model subscription. The page retains the model and manager, and owns their
disposal, the system preference listener and the effective theme subscription.

The Tabs binding borrows the page-created model and supplied tab and panel elements. It owns
its DOM listeners and selection subscription. Detach stops event forwarding and
model projection while preserving the model and the last rendered markup. The caller can still
request selection on the model and attach another view. Failed setup invalidates acquired
callbacks before attempting their releases.

Each FAQ owns its Accordion and three Buttons. Each [native connection](accordion.mjs)
borrows its own models and owns one group subscription, the Button action subscriptions and
the native Button bindings. Each case detaches its connection before disposing its models.
Detach keeps the last projection, and disposal emits no synthetic close.

The page scope owns the connections and model instances it creates. It releases the connections
and disposes those instances when setup fails or the page leaves without entering the
back-forward cache.
