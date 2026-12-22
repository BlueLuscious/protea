import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { AccordionFactory } from "@luscious-garden/protea-components/accordion";
import { MultipleAccordionFactory } from "@luscious-garden/protea-components/accordion/multiple";
import { ButtonFactory } from "@luscious-garden/protea-components/button";
import { bindButton } from "./button.mjs";

/**
 * @description Projects one borrowed Accordion onto ordered native question buttons and panels.
 * @remarks Each control must identify its panel through aria-controls. One subscription projects
 * the committed state, hiding closed panels before showing open panels. Failed setup releases
 * acquired connections and preserves the borrowed models.
 * @param {readonly { key: string, control: HTMLElement | null, panel: HTMLElement | null, button: import("@luscious-garden/protea-components/button").ButtonInstance }[]} bindings - The ordered host pairs and their borrowed Buttons.
 * @param {ReturnType<typeof AccordionFactory.create | typeof MultipleAccordionFactory.create>} model - The live group model in either opening mode.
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

  function readOpenKeys() {
    if ("openKeys" in model) {
      return model.openKeys;
    }

    const { openKey } = model;
    return openKey === null ? [] : [openKey];
  }

  function projectPresence() {
    if (!isLive()) {
      return;
    }

    const openKeys = new Set(readOpenKeys());
    for (const { key, control, panel } of entries) {
      if (!openKeys.has(key)) {
        control.setAttribute("aria-expanded", "false");
        panel.hidden = true;
      }
    }

    for (const { key, control, panel } of entries) {
      if (openKeys.has(key)) {
        control.setAttribute("aria-expanded", "true");
        panel.hidden = false;
      }
    }
  }

  try {
    connection.addCleanup(model.subscribeOpenChange(projectPresence));

    for (const { key, control, button } of entries) {
      connection.addCleanup(button.subscribeActivation(() => {
        if (isLive()) {
          model.requestOpen(key, !readOpenKeys().includes(key));
        }
      }));
      connection.addCleanup(bindButton(control, button));
    }

    mounted = true;
    projectPresence();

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
 * @description Creates and connects the exclusive and multiple FAQs for the page.
 * @remarks Each case owns its models and detaches its view before disposing them.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountFaqs(lifetime) {
  const sectionKeys = ["progress", "review", "restart"];

  /**
   * @param {string} prefix
   * @param {typeof AccordionFactory.create | typeof MultipleAccordionFactory.create} create
   */
  function mountCase(prefix, create) {
    const faq = Scope.create();
    lifetime.addCleanup(faq.dispose);

    /** @type {(() => void) | undefined} */
    let detach;
    faq.addCleanup(() => detach?.());

    const model = create({ sectionKeys });
    faq.addCleanup(model.dispose);

    const bindings = model.sectionKeys.map((key) => {
      const button = ButtonFactory.create();
      faq.addCleanup(button.dispose);

      return {
        key,
        control: document.getElementById(`${prefix}-${key}-control`),
        panel: document.getElementById(`${prefix}-${key}-panel`),
        button,
      };
    });

    detach = bindAccordion(bindings, model);
  }

  mountCase("faq", AccordionFactory.create);
  mountCase("faq-multiple", MultipleAccordionFactory.create);
}
