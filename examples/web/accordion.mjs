import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { Accordion } from "@luscious-garden/protea-components/accordion";
import { Button } from "@luscious-garden/protea-components/button";
import { bindButton } from "./button.mjs";

/**
 * @description Projects one borrowed Accordion onto ordered native question buttons and panels.
 * @remarks Each control must identify its panel through aria-controls. One subscription projects
 * the committed state, hiding closed panels before showing the open panel. Failed setup releases
 * acquired connections and preserves the borrowed models.
 * @param {readonly { key: string, control: HTMLElement | null, panel: HTMLElement | null, button: import("@luscious-garden/protea-components/button").ButtonInstance }[]} bindings - The ordered host pairs and their borrowed Buttons.
 * @param {import("@luscious-garden/protea-components/accordion").AccordionInstance} model - The live group model.
 * @returns {() => void} An idempotent detach that preserves the models and last projection.
 */
export function bindAccordion(bindings, model) {
  if (model.lifecycle !== componentLifecycleStates.active || bindings.length !== model.sectionKeys.length) {
    throw new TypeError("The FAQ requires a live Accordion and one host pair per section.");
  }

  const controls = new Set();
  const panelIds = new Set();
  const buttons = new Set();
  const entries = model.sectionKeys.map((key, index) => {
    const binding = bindings[index];
    if (binding?.key !== key) {
      throw new TypeError("Each FAQ pair must match its ordered section key.");
    }

    const { control, panel, button } = binding;
    if (!(control instanceof HTMLButtonElement) || control.type !== "button" ||
      !(panel instanceof HTMLElement) || panel.ownerDocument !== control.ownerDocument ||
      !panel.id || control.getAttribute("aria-controls") !== panel.id ||
      controls.has(control) || panelIds.has(panel.id) || buttons.has(button)) {
      throw new TypeError("Each FAQ section requires a distinct button, Button model and associated panel.");
    }

    controls.add(control);
    panelIds.add(panel.id);
    buttons.add(button);

    return { key, control, panel, button };
  });

  const connection = Scope.create();
  let mounted = false;

  function isLive() {
    return mounted && connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active;
  }

  /** @param {string | null} openKey */
  function projectPresence(openKey) {
    if (!isLive()) {
      return;
    }

    let openEntry;
    for (const entry of entries) {
      if (entry.key === openKey) {
        openEntry = entry;
      } else {
        entry.control.setAttribute("aria-expanded", "false");
        entry.panel.hidden = true;
      }
    }

    if (openEntry) {
      openEntry.control.setAttribute("aria-expanded", "true");
      openEntry.panel.hidden = false;
    }
  }

  try {
    connection.addCleanup(model.subscribeOpenChange(({ current }) => projectPresence(current)));

    for (const { key, control, button } of entries) {
      connection.addCleanup(button.subscribeActivation(() => {
        if (isLive()) {
          model.requestOpen(key, model.openKey !== key);
        }
      }));
      connection.addCleanup(bindButton(control, button));
    }

    mounted = true;
    projectPresence(model.openKey);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The FAQ failed to connect and release its resources.");
    }

    throw error;
  }
}

/**
 * @description Creates and connects the page's Accordion and question Buttons.
 * @remarks The case detaches its view before disposing the owned models.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountFaq(lifetime) {
  const faq = Scope.create();
  lifetime.addCleanup(faq.dispose);

  /** @type {(() => void) | undefined} */
  let detach;
  faq.addCleanup(() => detach?.());

  const model = Accordion.create({ sectionKeys: ["progress", "review", "restart"] });
  faq.addCleanup(model.dispose);

  const bindings = model.sectionKeys.map((key) => {
    const button = Button.create();
    faq.addCleanup(button.dispose);

    return {
      key,
      control: document.getElementById(`faq-${key}-control`),
      panel: document.getElementById(`faq-${key}-panel`),
      button,
    };
  });

  detach = bindAccordion(bindings, model);
}
