const glassControls = [
  ".site-button:not([data-glass-host])", ".icon-button", ".experience-item",
  ".theme-toggle", ".site-nav a", ".language-options button", ".contact-socials a",
  ".game-card", ".project-links a", ".home-overview > :is(a, button).panel",
].join(", ");

export const GLASS_PRESS_HOLD_MS = 150;
const pulseTimers = new WeakMap();

function setPressOrigin(control, event) {
  const rect = control.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;

  const panel = control.classList.contains("panel");
  const centered = event.type === "click" && event.detail === 0;
  const pressX = centered ? 0.5 : (event.clientX - rect.left) / rect.width;
  const pressY = centered ? 0.5 : (event.clientY - rect.top) / rect.height;
  control.style.setProperty("--glass-press-x", `${Math.max(0, Math.min(1, pressX)) * 100}%`);
  control.style.setProperty("--glass-press-y", `${Math.max(0, Math.min(1, pressY)) * 100}%`);
  control.dataset.glassPress = panel ? "panel" : "control";

  if (!panel) {
    const boundary = control.closest(".panel, .language-options, .site-header")?.getBoundingClientRect();
    const sideRoom = boundary ? Math.min(rect.left - boundary.left, boundary.right - rect.right) : 0;
    // Keep a pixel of clearance and cap growth on wide controls.
    const extraWidth = Math.min(6, Math.max(0, sideRoom - 1) * 2);
    control.style.setProperty("--glass-press-scale", String(1 + Math.min(0.06, extraWidth / rect.width)));
  }

  return true;
}

export function prepareGlassPress(event) {
  if (!(event.target instanceof Element)) return;

  const control = event.target.closest(glassControls);
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;

  if (event.type === "pointerdown") {
    if (event.button === 0) setPressOrigin(control, event);
    return;
  }

  if (event.detail === 0 || !control.dataset.glassPress) {
    if (!setPressOrigin(control, event)) return;
  }

  // Let brief clicks and taps show the same feedback as a held press.
  clearTimeout(pulseTimers.get(control));
  control.dataset.glassPulse = "";
  pulseTimers.set(control, setTimeout(() => {
    delete control.dataset.glassPulse;
    pulseTimers.delete(control);
  }, GLASS_PRESS_HOLD_MS));
}
