import { TextInput } from "@luscious-garden/protea-components/input/text";
import { bindTextInput } from "./text-input.mjs";

/**
 * @description Connects a native search field and reports the query submitted by the user.
 * @remarks Editing updates the TextInput. The form owns the distinct submission action and
 * keeps it local to the example.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @param {AddEventListenerOptions} listenerOptions - Page-owned listener options.
 * @returns No value.
 */
function mountSearch(lifetime, listenerOptions) {
  const form = document.getElementById("native-search-form");
  const control = document.getElementById("native-search");
  const submitted = document.getElementById("native-search-submitted");
  if (!(form instanceof HTMLFormElement) || !(control instanceof HTMLInputElement) ||
    control.type !== "search" || !(submitted instanceof HTMLOutputElement)) {
    throw new TypeError("The search example requires its native search form, control and output.");
  }

  const query = TextInput.create();
  lifetime.addCleanup(query.dispose);
  lifetime.addCleanup(bindTextInput(control, query));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitted.value = query.value || "Empty query submitted.";
  }, listenerOptions);
}

/**
 * @description Connects a masked field for trying a synthetic password.
 * @remarks The page displays the value exclusively through the native masked control. It
 * explicitly clears both the control and confirmed value before disposing the model.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @param {AddEventListenerOptions} listenerOptions - Page-owned listener options.
 * @returns No value.
 */
function mountPassword(lifetime, listenerOptions) {
  const control = document.getElementById("native-password");
  const clear = document.getElementById("clear-native-password");
  if (!(control instanceof HTMLInputElement) || control.type !== "password" ||
    !(clear instanceof HTMLButtonElement)) {
    throw new TypeError("The password example requires its native password field and clear action.");
  }

  const password = TextInput.create();

  const clearPassword = () => {
    control.value = "";
    password.requestValue("");
  };

  lifetime.addCleanup(clearPassword);
  lifetime.addCleanup(password.dispose);
  lifetime.addCleanup(bindTextInput(control, password));
  clear.addEventListener("click", clearPassword, listenerOptions);
}

/**
 * @description Connects three contact controls to independent exact-string models.
 * @remarks Native email and URL syntax feedback is a presentation of validity. Each model
 * keeps the string reported by its own control, including drafts with a native type mismatch.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
function mountContactFields(lifetime) {
  for (const type of ["email", "url", "tel"]) {
    const control = document.getElementById(`native-${type}`);
    if (!(control instanceof HTMLInputElement) || control.type !== type) {
      throw new TypeError("The contact example requires its native email, URL and telephone controls.");
    }

    const model = TextInput.create();
    lifetime.addCleanup(model.dispose);
    lifetime.addCleanup(bindTextInput(control, model));

    if (type !== "tel") {
      const feedback = document.getElementById(`native-${type}-feedback`);
      if (feedback === null) {
        throw new TypeError("The contact example requires its native syntax feedback.");
      }

      const message = type === "email" ? "Check the format of each email address." : "Enter a complete URL.";

      const updateValidity = () => {
        const mismatch = control.validity.typeMismatch;
        if (mismatch) {
          control.setAttribute("aria-invalid", "true");
        } else {
          control.removeAttribute("aria-invalid");
        }

        const text = mismatch ? message : "";
        if (feedback.textContent !== text) {
          feedback.textContent = text;
        }
      };

      lifetime.addCleanup(model.subscribeValueChange(updateValidity));
      updateValidity();
    }
  }
}

/**
 * @description Owns the five additional native presentations of TextInput.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @param {AddEventListenerOptions} listenerOptions - Page-owned listener options.
 * @returns No value.
 */
export function mountNativeTextPresentations(lifetime, listenerOptions) {
  mountSearch(lifetime, listenerOptions);
  mountPassword(lifetime, listenerOptions);
  mountContactFields(lifetime);
}
