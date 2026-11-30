/**
 * Displays a toast notification in the global UI container.
 *
 * Toasts are automatically appended to `#toast-container`,
 * support multiple visual types, and can auto-dismiss after a delay.
 *
 * @param {string} message - Message displayed inside the toast
 * @param {"success"|"error"|"warning"|"info"} [type="info"] - Visual style of the toast
 * @param {number} [duration=4000] - Auto-dismiss delay in milliseconds (0 disables auto removal)
 * @returns {HTMLElement|null} The created toast element or null if container is missing
 */
window.showToast = function (message, type = "info", duration = 4000) {
  const container = document.getElementById("toast-container");
  if (!container) return null;

  const toast = document.createElement("div");
  const toastType = ["success", "error", "warning", "info"].includes(type) ? type : "info";
  toast.classList.add("toast", toastType);

  const iconPaths = {
    success: ["M5 12.5 9.5 17 19 7", "M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Z"],
    error: ["M8 8l8 8M16 8l-8 8", "M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Z"],
    warning: ["M12 8v5m0 3h.01", "M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z"],
    info: ["M12 11v5m0-8h.01", "M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Z"]
  };

  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("aria-hidden", "true");
  for (const pathData of iconPaths[toastType]) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    icon.appendChild(path);
  }

  const iconWrapper = document.createElement("span");
  iconWrapper.className = "toast-icon";
  iconWrapper.appendChild(icon);

  const toastMessage = document.createElement("span");
  toastMessage.className = "toast-message";
  toastMessage.textContent = String(message ?? "");

  const closeButton = document.createElement("button");
  closeButton.className = "toast-close";
  closeButton.title = "Close";
  closeButton.type = "button";
  closeButton.textContent = "×";

  const progress = document.createElement("div");
  progress.className = "toast-progress";

  const safeDuration = Number.isFinite(duration) ? Math.max(0, duration) : 4000;
  toast.style.setProperty("--toast-duration", `${safeDuration}ms`);
  toast.append(iconWrapper, toastMessage, closeButton, progress);

  const closeBtn = toast.querySelector(".toast-close");
  closeBtn.addEventListener("click", () => removeToast(toast));

  container.appendChild(toast);

  if (safeDuration > 0) {
    setTimeout(() => removeToast(toast), safeDuration);
  }

  return toast;
};

/**
 * Removes a toast element with a small exit animation.
 *
 * @param {HTMLElement} toast
 */
function removeToast(toast) {
  if (!toast?.parentElement) return;

  toast.classList.add("removing");

  setTimeout(() => {
    toast.remove();
  }, 300);
}

/**
 * Shortcut: success toast
 */
window.showSuccess = (message, duration = 4000) =>
  window.showToast(message, "success", duration);

/**
 * Shortcut: error toast
 */
window.showError = (message, duration = 5000) =>
  window.showToast(message, "error", duration);

/**
 * Shortcut: warning toast
 */
window.showWarning = (message, duration = 4000) =>
  window.showToast(message, "warning", duration);

/**
 * Shortcut: info toast
 */
window.showInfo = (message, duration = 4000) =>
  window.showToast(message, "info", duration);

/**
 * Listens for toast notifications from the main process and displays them in the UI.
 */
window.uiAPI?.onToast(({message, type = "info", duration = 4000} = {}) => {
  if (typeof message === "string") {
    window.showToast(message, type, duration);
  }
});