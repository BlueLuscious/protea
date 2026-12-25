import { Scope } from "@luscious-garden/protea-core";
import {
  Checking, Opening, checkableResultStatuses, openableResultStatuses,
} from "@luscious-garden/protea-components/capabilities";
import { Button } from "@luscious-garden/protea-components/button";
import { Checkbox } from "@luscious-garden/protea-components/checkbox";
import { Modal } from "@luscious-garden/protea-components/modal";
import { Tabs } from "@luscious-garden/protea-components/tabs";
import { mountFaqs } from "./accordion.mjs";
import { bindButton } from "./button.mjs";
import { bindCheckedInput } from "./checked-input.mjs";
import { bindDialogue } from "./dialogue.mjs";
import { bindDisclosure } from "./disclosure.mjs";
import { mountSampleExport } from "./export-progress.mjs";
import { mountFavourites } from "./favourites.mjs";
import { mountGroupedSelects } from "./grouped-selects.mjs";
import { mountInventoryAdjustment } from "./inventory-adjustment.mjs";
import { mountNativeDisclosure } from "./native-disclosure.mjs";
import { mountNoteFields } from "./note-fields.mjs";
import { mountNotificationTopics } from "./notification-topics.mjs";
import { mountPopoverExamples } from "./popover-examples.mjs";
import { mountNoteOrder } from "./radio-group.mjs";
import { mountSidebarNavigation } from "./sidebar-navigation.mjs";
import { bindTabs } from "./tabs.mjs";
import { mountTheme } from "./theme.mjs";
import { mountVolume } from "./volume.mjs";

/**
 * @description Owns one dialogue model and its application-controlled opening source.
 * @remarks Page teardown detaches the connection before closing the supplied view.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @param {HTMLDialogElement} dialog - The page's native dialogue.
 * @param {{ canClose: () => boolean, isModal?: () => boolean, onNativeClose?: () => void }} options -
 * The application's closing policy, host mode selector and effective native closure callback.
 * @returns The page-owned model and the action that opens it after reconciling effective native closure.
 */
function mountDialogue(lifetime, dialog, { canClose, isModal, onNativeClose }) {
  const opening = Opening.create(lifetime, { control: "internal" });
  const model = Modal.create({
    control: "external",
    authority: {
      get isOpen() {
        return opening.isOpen;
      },

      requestOpen(nextOpen) {
        if (!nextOpen && !canClose()) {
          return false;
        }

        const result = nextOpen ? opening.open() : opening.close();
        return result.status !== openableResultStatuses.rejected;
      },

      subscribeOpenChange: opening.subscribeOpenChange.bind(opening),
    },
  });
  lifetime.addCleanup(model.dispose);

  /** @type {(() => void) | undefined} */
  let detach;
  lifetime.addCleanup(() => {
    try {
      detach?.();
    } finally {
      dialog.close();
    }
  });

  function reconcileNativeClose() {
    onNativeClose?.();
    opening.close();
  }

  function requestOpen() {
    if (!dialog.open && model.isOpen) {
      reconcileNativeClose();
    }

    model.open();
  }

  detach = bindDialogue(dialog, model, reconcileNativeClose, isModal);

  return { model, requestOpen };
}

/**
 * @description Connects an application action to a page-owned Button and its native control.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @param {HTMLButtonElement} control - The native action control.
 * @param {() => void} action - The application action requested on activation.
 * @returns No value.
 */
function connectAction(lifetime, control, action) {
  const button = Button.create();
  lifetime.addCleanup(button.dispose);
  lifetime.addCleanup(button.subscribeActivation(action));
  lifetime.addCleanup(bindButton(control, button));
}

/**
 * @description Presents one draft editor across modality and placement settings.
 * @remarks The application owns the draft, saved value and reported outcome. The host's
 * effective closure keeps any unsaved draft. Presentation choices apply to the next opening.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @param {AddEventListenerOptions} listenerOptions - The caller's listener release options.
 * @returns No value.
 */
function mountEditor(lifetime, listenerOptions) {
  const dialog = document.getElementById("editor-dialog");
  const opener = document.getElementById("open-editor");
  const input = document.getElementById("editor-draft");
  const modality = document.getElementById("editor-modality");
  const presentation = document.getElementById("editor-presentation");
  const outcome = document.getElementById("editor-outcome");
  const cancel = document.getElementById("cancel-editor");
  const save = document.getElementById("save-draft");
  const discard = document.getElementById("discard-draft");

  if (!(dialog instanceof HTMLDialogElement) || !(input instanceof HTMLInputElement) ||
    !(modality instanceof HTMLSelectElement) || !(presentation instanceof HTMLSelectElement) ||
    !(outcome instanceof HTMLOutputElement) || !(cancel instanceof HTMLButtonElement) ||
    !(opener instanceof HTMLButtonElement) || !(save instanceof HTMLButtonElement) ||
    !(discard instanceof HTMLButtonElement)) {
    throw new TypeError("The example requires its native editor controls.");
  }

  let savedValue = input.value;
  let draftValue = savedValue;

  /** @type {string | undefined} */
  let pendingOutcome;

  const { model: editor, requestOpen } = mountDialogue(lifetime, dialog, {
    canClose: () => draftValue === savedValue,
    isModal: () => modality.value === "modal",
    onNativeClose: () => {
      pendingOutcome = "Closed by the browser";
    },
  });
  lifetime.addCleanup(editor.subscribeOpenChange(({ current }) => {
    modality.disabled = current;
    presentation.disabled = current;
    if (!current) {
      outcome.value = pendingOutcome ?? "Cancelled";
      pendingOutcome = undefined;
    }
  }));

  input.addEventListener("input", () => {
    draftValue = input.value;
  }, listenerOptions);

  /** @param {string} result */
  function finish(result) {
    pendingOutcome = result;
    try {
      editor.close();
    } finally {
      pendingOutcome = undefined;
    }
  }

  connectAction(lifetime, opener, () => {
    if (dialog.open) {
      return;
    }

    dialog.classList.toggle("editor-sheet", presentation.value === "sheet");
    input.value = draftValue;
    requestOpen();
  });
  connectAction(lifetime, cancel, editor.close);
  connectAction(lifetime, save, () => {
    if (!dialog.open) {
      return;
    }

    savedValue = draftValue;
    finish("Saved");
  });
  connectAction(lifetime, discard, () => {
    if (!dialog.open) {
      return;
    }

    draftValue = savedValue;
    input.value = draftValue;
    finish("Discarded");
  });
}

/**
 * @description Connects Checkbox and Button to one application-owned help preference and projects the disclosure state.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
function mountHelp(lifetime) {
  const control = document.getElementById("show-help");
  const toggleElement = document.getElementById("toggle-help");
  const helpElement = document.getElementById("help-content");

  if (!(control instanceof HTMLInputElement) || !(toggleElement instanceof HTMLButtonElement) ||
    !(helpElement instanceof HTMLElement)) {
    throw new TypeError("The example requires its native help controls and content.");
  }

  const toggle = toggleElement;
  const help = helpElement;

  /** @param {boolean} isChecked */
  function projectHelp(isChecked) {
    help.hidden = !isChecked;
    toggle.setAttribute("aria-expanded", String(isChecked));
  }

  const preference = Checking.create(lifetime, { control: "internal" });

  /** @type {import("@luscious-garden/protea-components/capabilities/checking").CheckedStateAuthority} */
  const authority = {
    get isChecked() {
      return preference.isChecked;
    },

    requestChecked(nextChecked) {
      return preference.requestChecked(nextChecked).status !== checkableResultStatuses.rejected;
    },

    subscribeCheckedChange: preference.subscribeCheckedChange.bind(preference),
  };

  const model = Checkbox.create({ control: "external", authority });
  lifetime.addCleanup(model.dispose);
  lifetime.addCleanup(bindCheckedInput(control, model));
  lifetime.addCleanup(authority.subscribeCheckedChange(({ current }) => projectHelp(current)));

  projectHelp(authority.isChecked);

  connectAction(lifetime, toggle, () => {
    authority.requestChecked(!authority.isChecked);
  });
}

/**
 * @description Owns the Details disclosure models and connects their native view.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
function mountDisclosure(lifetime) {
  const control = document.getElementById("toggle-details");
  const region = document.getElementById("details-content");

  if (!(control instanceof HTMLButtonElement) || !(region instanceof HTMLElement)) {
    throw new TypeError("The example requires its native disclosure button and content.");
  }

  const disclosure = Scope.create();
  lifetime.addCleanup(disclosure.dispose);

  const opening = Opening.create(disclosure, { control: "internal", initialOpen: false });
  const button = Button.create();
  disclosure.addCleanup(button.dispose);
  disclosure.addCleanup(bindDisclosure(control, region, button, opening, disclosure));
}

/**
 * @description Owns the note's Tabs model and connects its native tab and panel pairs.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
function mountNotePanels(lifetime) {
  const tabList = document.getElementById("note-tablist");
  if (!(tabList instanceof HTMLElement)) {
    throw new TypeError("The example requires its native tab list.");
  }

  const bindings = [
    {
      key: "preview",
      panelKey: "note-preview",
      tab: document.getElementById("note-preview-tab"),
      panel: document.getElementById("note-preview-panel"),
    },
    {
      key: "history",
      panelKey: "note-history",
      tab: document.getElementById("note-history-tab"),
      panel: document.getElementById("note-history-panel"),
    },
  ];

  const model = Tabs.create({
    tabs: bindings.map(({ key, panelKey }) => ({ key, panelKey })),
    initialTabKey: "preview",
  });
  lifetime.addCleanup(model.dispose);

  /** @type {(() => void) | undefined} */
  let detach;
  lifetime.addCleanup(() => detach?.());
  detach = bindTabs(tabList, bindings, model);
}

/**
 * @description Owns the review Checkbox and connects its native checkbox input.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
function mountNoteReview(lifetime) {
  const control = document.getElementById("review-note");
  if (!(control instanceof HTMLInputElement)) {
    throw new TypeError("The example requires its native review checkbox.");
  }

  const review = Checkbox.create({ control: "internal" });
  lifetime.addCleanup(review.dispose);
  lifetime.addCleanup(bindCheckedInput(control, review));
}

/**
 * @description Connects the page's native controls to application-owned Protea models.
 * @returns No value.
 */
function mountExample() {
  const openElement = document.getElementById("open-dialog");
  const closeElement = document.getElementById("close-dialog");
  const dialog = document.getElementById("example-dialog");
  const refuseClose = document.getElementById("refuse-close");

  if (!(openElement instanceof HTMLButtonElement) || !(closeElement instanceof HTMLButtonElement) ||
    !(dialog instanceof HTMLDialogElement) || !(refuseClose instanceof HTMLInputElement)) {
    throw new TypeError("The example requires its native dialogue and controls.");
  }

  const lifetime = Scope.create();

  try {
    const events = new AbortController();
    const listenerOptions = { signal: events.signal };
    lifetime.addCleanup(() => events.abort());

    mountSidebarNavigation(lifetime, listenerOptions);

    const { model, requestOpen } = mountDialogue(lifetime, dialog, {
      canClose: () => !refuseClose.checked,
    });
    connectAction(lifetime, openElement, requestOpen);
    connectAction(lifetime, closeElement, model.close);
    mountEditor(lifetime, listenerOptions);
    mountHelp(lifetime);
    mountDisclosure(lifetime);
    mountNativeDisclosure(lifetime);
    mountPopoverExamples(lifetime, listenerOptions);
    mountTheme(lifetime, listenerOptions);
    mountGroupedSelects(lifetime, listenerOptions);
    mountNotificationTopics(lifetime, listenerOptions);
    mountNotePanels(lifetime);
    mountNoteReview(lifetime);
    mountNoteOrder(lifetime);
    mountFavourites(lifetime);
    mountNoteFields(lifetime);
    mountInventoryAdjustment(lifetime);
    mountVolume(lifetime);
    mountSampleExport(lifetime);
    mountFaqs(lifetime);

    window.addEventListener("pagehide", ({ persisted }) => {
      if (!persisted) {
        lifetime.dispose();
      }
    }, listenerOptions);
  } catch (error) {
    try {
      lifetime.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The example failed to mount and release its resources.");
    }

    throw error;
  }
}

mountExample();
