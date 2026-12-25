import { Scope } from "@luscious-garden/protea-core";
import { Opening, openableResultStatuses } from "@luscious-garden/protea-components/capabilities";
import { bindNativeDetails } from "./native-details.mjs";

/**
 * @description Owns the native disclosure's opening policy and projects its committed state.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The owning page.
 * @returns No value.
 */
export function mountNativeDisclosure(lifetime) {
  const details = document.getElementById("native-details");
  const control = document.getElementById("toggle-native-details");
  const refuseChanges = document.getElementById("refuse-native-details");
  const output = document.getElementById("native-details-state");

  if (!(details instanceof HTMLDetailsElement) || !(control instanceof HTMLButtonElement) ||
    !(refuseChanges instanceof HTMLInputElement) || !(output instanceof HTMLOutputElement)) {
    throw new TypeError("The native disclosure example requires its details, controls and output.");
  }

  const disclosure = Scope.create();
  lifetime.addCleanup(disclosure.dispose);

  const presence = Opening.create(disclosure, { control: "internal", initialOpen: true });
  const opening = Opening.create(disclosure, {
    control: "external",
    authority: {
      get isOpen() {
        return presence.isOpen;
      },

      requestOpen(nextOpen) {
        if (refuseChanges.checked) {
          return false;
        }

        const result = nextOpen ? presence.open() : presence.close();
        return result.status !== openableResultStatuses.rejected;
      },

      subscribeOpenChange: presence.subscribeOpenChange.bind(presence),
    },
  });

  /** @param {boolean} isOpen */
  const showState = (isOpen) => {
    output.value = isOpen ? "Open" : "Closed";
  };

  function togglePresence() {
    if (opening.isOpen) {
      opening.close();
    } else {
      opening.open();
    }
  }

  disclosure.addCleanup(bindNativeDetails(details, opening, disclosure));
  disclosure.addCleanup(opening.subscribeOpenChange(({ current }) => showState(current)));
  showState(opening.isOpen);

  disclosure.addCleanup(() => control.removeEventListener("click", togglePresence));
  control.addEventListener("click", togglePresence);
}
