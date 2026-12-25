import { Sidebar } from "@luscious-garden/protea-components/sidebar";
import { bindDialogue } from "./dialogue.mjs";
import { bindSidebar } from "./sidebar.mjs";

/**
 * @description Presents one Sidebar navigation region inline or inside a native modal drawer.
 * @remarks The presentation can change while closed. The page owns the model and the same
 * navigation element keeps its content in either placement.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @param {AddEventListenerOptions} listenerOptions - The page's listener release options.
 * @returns No value.
 */
export function mountSidebarNavigation(lifetime, listenerOptions) {
  const control = document.getElementById("toggle-sidebar");
  const navigation = document.getElementById("example-sidebar");
  const inline = document.getElementById("sidebar-inline");
  const drawer = document.getElementById("sidebar-drawer");
  const closeDrawer = document.getElementById("close-sidebar-drawer");
  const presentation = document.getElementById("sidebar-presentation");

  if (!(control instanceof HTMLButtonElement) || !(navigation instanceof HTMLElement) ||
    !(inline instanceof HTMLElement) || !(drawer instanceof HTMLDialogElement) ||
    !(closeDrawer instanceof HTMLButtonElement) || !(presentation instanceof HTMLSelectElement)) {
    throw new TypeError("The navigation example requires its inline and drawer controls.");
  }

  const sidebar = Sidebar.create({ control: "internal" });
  lifetime.addCleanup(sidebar.dispose);
  lifetime.addCleanup(bindSidebar(control, navigation, sidebar));
  lifetime.addCleanup(sidebar.subscribeOpenChange(({ current }) => {
    presentation.disabled = current;
  }));

  /** @type {(() => void) | undefined} */
  let detachDrawer;
  lifetime.addCleanup(() => {
    try {
      detachDrawer?.();
    } finally {
      drawer.close();
    }
  });

  presentation.value = "inline";
  presentation.addEventListener("change", () => {
    const useDrawer = presentation.value === "drawer";
    if (sidebar.isOpen || drawer.open || useDrawer === (detachDrawer !== undefined)) {
      presentation.value = detachDrawer ? "drawer" : "inline";
      return;
    }

    try {
      if (useDrawer) {
        detachDrawer = bindDialogue(drawer, sidebar, sidebar.close);
        drawer.append(navigation);
        control.setAttribute("aria-controls", drawer.id);
        control.setAttribute("aria-haspopup", "dialog");
      } else {
        detachDrawer?.();
        detachDrawer = undefined;
        inline.append(navigation);
        control.setAttribute("aria-controls", navigation.id);
        control.removeAttribute("aria-haspopup");
      }
    } finally {
      presentation.value = detachDrawer ? "drawer" : "inline";
    }
  }, listenerOptions);

  closeDrawer.addEventListener("click", sidebar.close, listenerOptions);
}
