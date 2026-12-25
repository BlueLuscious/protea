import { Scope } from "@luscious-garden/protea-core";
import { Inputting, inputtableResultStatuses } from "@luscious-garden/protea-components/capabilities";
import { Select } from "@luscious-garden/protea-components/select";
import { MultipleSelect } from "@luscious-garden/protea-components/select/multiple";
import { bindMultipleSelect } from "./multiple-select.mjs";
import { SelectControlOptions } from "./select-control-options.mjs";
import { bindSelect } from "./select.mjs";

/**
 * @description Composes the page's primary channel preference and channel subscriptions.
 * @remarks The page owns its connections and models and the preference source has its own scope.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The owning page.
 * @param {AddEventListenerOptions} listenerOptions - The page's listener release options.
 * @returns No value.
 */
export function mountGroupedSelects(lifetime, listenerOptions) {
  const primaryControl = document.getElementById("grouped-channel");
  const subscriptionsControl = document.getElementById("grouped-channels");
  const primaryOutput = document.getElementById("grouped-channel-value");
  const subscriptionsOutput = document.getElementById("grouped-channels-value");
  const refusePrimary = document.getElementById("refuse-channel-changes");
  const usePreview = document.getElementById("use-preview-channel");
  const useRecommended = document.getElementById("use-recommended-channels");

  if (!(primaryControl instanceof HTMLSelectElement) || !(subscriptionsControl instanceof HTMLSelectElement) ||
    !(primaryOutput instanceof HTMLOutputElement) || !(subscriptionsOutput instanceof HTMLOutputElement) ||
    !(refusePrimary instanceof HTMLInputElement) ||
    !(usePreview instanceof HTMLButtonElement) || !(useRecommended instanceof HTMLButtonElement)) {
    throw new TypeError("The release channel example requires its native controls and outputs.");
  }

  const connections = Scope.create();
  const models = Scope.create();
  const source = Scope.create();
  lifetime.addCleanup(connections.dispose);
  lifetime.addCleanup(models.dispose);
  lifetime.addCleanup(source.dispose);

  const primaryCatalogue = new SelectControlOptions(primaryControl);
  const subscriptionsCatalogue = new SelectControlOptions(subscriptionsControl);
  const preference = Inputting.create(source, {
    initialValue: primaryCatalogue.selectedValue,
    accepts: (value) => typeof value === "string",
  });
  const primary = Select.create({
    options: primaryCatalogue.options,
    authority: {
      get selectedValue() {
        return preference.value;
      },

      requestSelection(value) {
        return !refusePrimary.checked && preference.requestValue(value).status !== inputtableResultStatuses.rejected;
      },

      subscribeSelectionChange: preference.subscribeValueChange.bind(preference),
    },
  });
  models.addCleanup(primary.dispose);

  const subscriptions = MultipleSelect.create({
    options: subscriptionsCatalogue.options,
    initialSelectedValues: subscriptionsCatalogue.selectedValues,
  });
  models.addCleanup(subscriptions.dispose);

  const primaryLabels = new Map(Array.from(primaryControl.options, ({ value, label }) => [value, label]));
  const subscriptionLabels = new Map(Array.from(subscriptionsControl.options, ({ value, label }) => [value, label]));
  connections.addCleanup(bindSelect(primaryControl, primary));
  connections.addCleanup(bindMultipleSelect(subscriptionsControl, subscriptions));

  /** @param {string} value - The committed primary channel. */
  const projectPrimary = (value) => {
    primaryOutput.value = `Primary channel: ${primaryLabels.get(value) ?? value}.`;
  };

  /** @param {readonly string[]} values - The committed subscriptions in catalogue order. */
  const projectSubscriptions = (values) => {
    const labels = values.map((value) => subscriptionLabels.get(value) ?? value);
    subscriptionsOutput.value = `Subscribed channels: ${labels.length === 0 ? "None" : labels.join(", ")}.`;
  };

  connections.addCleanup(primary.subscribeSelectionChange(({ current }) => projectPrimary(current)));
  connections.addCleanup(subscriptions.subscribeSelectionChange(({ current }) => projectSubscriptions(current)));
  projectPrimary(primary.selectedValue);
  projectSubscriptions(subscriptions.selectedValues);

  usePreview.addEventListener("click", () => primary.requestSelection("preview"), listenerOptions);
  useRecommended.addEventListener("click", () => subscriptions.requestSelection(["stable", "preview"]), listenerOptions);
}
