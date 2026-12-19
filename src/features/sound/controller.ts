import { bind, play, setEnabled, setVolume, unlock } from "@anaarsonist/ruido";

const storageKey = "links:sound:v1";
const toggle = document.querySelector<HTMLButtonElement>("[data-sound-toggle]");
const settings = document.querySelector<HTMLElement>("[data-sound-settings]");

let enabled = true;

try {
  enabled = localStorage.getItem(storageKey) !== "off";
} catch {
  // Sound still works for this page when storage is unavailable.
}

setVolume(0.3);

setEnabled(enabled);

for (const element of document.querySelectorAll<HTMLElement>(
  "button:not([data-sound-toggle]), a, select"
)) {
  element.dataset.ruido = "";
  element.dataset.ruidoEmphasis = "subtle";
}

bind();

if (toggle && settings) {
  toggle.setAttribute("aria-checked", String(enabled));
  settings.hidden = false;
  toggle.addEventListener("click", () => {
    enabled = !enabled;
    setEnabled(enabled);
    toggle.setAttribute("aria-checked", String(enabled));

    try {
      localStorage.setItem(storageKey, enabled ? "on" : "off");
    } catch {
      // Keep the current page's preference even if it cannot be saved.
    }

    if (enabled) {
      void unlock();
      play("select", { emphasis: "subtle" });
    }
  });
}
