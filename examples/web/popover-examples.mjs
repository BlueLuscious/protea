import { Scope } from "@luscious-garden/protea-core";
import { Opening, openableResultStatuses } from "@luscious-garden/protea-components/capabilities";
import { bindPopover } from "./popover.mjs";

/**
 * @description Compares native automatic and manual popovers with the same opening policy.
 * @remarks The application may refuse requests. It records changes already made by the browser
 * through the state source even while refusal is enabled.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The owning page.
 * @param {AddEventListenerOptions} listenerOptions - The page's listener release options.
 * @returns No value.
 */
export function mountPopoverExamples(lifetime, listenerOptions) {
  const region = document.getElementById("native-popovers");
  const refuseChanges = document.getElementById("refuse-popover-changes");
  const openManual = document.getElementById("open-manual-popover");

  if (!(region instanceof HTMLElement) || !(refuseChanges instanceof HTMLInputElement) ||
    !(openManual instanceof HTMLButtonElement)) {
    throw new TypeError("The native popover example requires its region and policy controls.");
  }

  if (typeof HTMLElement.prototype.showPopover !== "function" ||
    typeof HTMLElement.prototype.hidePopover !== "function" || !CSS.supports("selector(:popover-open)")) {
    region.hidden = true;
    return;
  }

  /** @param {"auto" | "manual"} mode */
  const mountCase = (mode) => {
    const invoker = document.getElementById(`toggle-${mode}-popover`);
    const dismiss = document.getElementById(`close-${mode}-popover`);
    const popover = document.getElementById(`${mode}-popover`);
    const output = document.getElementById(`${mode}-popover-state`);

    if (!(invoker instanceof HTMLButtonElement) || !(dismiss instanceof HTMLButtonElement) ||
      !(popover instanceof HTMLElement) || !(output instanceof HTMLOutputElement)) {
      throw new TypeError("Each native popover requires its invoker, dismiss button, content and output.");
    }

    const scope = Scope.create();
    lifetime.addCleanup(scope.dispose);

    const presence = Opening.create(scope, { control: "internal" });
    const opening = Opening.create(scope, {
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

    /** @type {(() => void) | undefined} */
    let detach;
    scope.addCleanup(() => {
      try {
        detach?.();
      } finally {
        if (popover.isConnected && popover.matches(":popover-open")) {
          popover.hidePopover();
        }
      }
    });

    detach = bindPopover({ invoker, dismiss, popover }, opening, scope, (isOpen) => {
      if (isOpen) {
        presence.open();
      } else {
        presence.close();
      }
    });

    /** @param {boolean} isOpen */
    const showState = (isOpen) => {
      output.value = isOpen ? "Open" : "Closed";
    };
    scope.addCleanup(opening.subscribeOpenChange(({ current }) => showState(current)));
    showState(opening.isOpen);

    return opening;
  };

  mountCase("auto");
  const manual = mountCase("manual");
  openManual.addEventListener("click", () => manual.open(), listenerOptions);
}
