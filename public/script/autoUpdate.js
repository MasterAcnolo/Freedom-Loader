const UPDATE_ICON_PATHS = {
  download: "M12 3v12m0 0 5-5m-5 5-5-5M5 17v3h14v-3",
  external: "M14 4h6v6m-11 3L20 4M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6",
  check: "m5 12 4 4L19 6"
};

let mockUpdateProgressTimer = null;

/**
 * Renders one of the bundled update icons into the local SVG element.
 *
 * @param {SVGElement} icon - SVG container in the update banner.
 * @param {"download"|"external"|"check"} name - Icon to display.
 */
function setUpdateIcon(icon, name) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", UPDATE_ICON_PATHS[name] || UPDATE_ICON_PATHS.download);
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  icon.replaceChildren(path);
}

/**
 * Shows the update banner with mock data and simulates its download lifecycle.
 * This is only available while debug mode is enabled and never calls the updater.
 */
window.mockUpdateAvailable = function () {
  if (localStorage.getItem("DEBUG_MODE") !== "true") {
    return false;
  }

  setupAndShowUpdateUI({version: "vMOCK", environment: "auto"}, true);
  return true;
};

document.getElementById("mock-update-btn")?.addEventListener("click", () => {
  window.mockUpdateAvailable();
});

function setupAndShowUpdateUI(info, isMock = false) {
  const container = document.getElementById("updateAvailable");
  container.style.display = "block";

  const btn = document.getElementById("btn-update");
  const icon = document.getElementById("update-icon");
  const title = document.getElementById("update-title");
  const sub = document.getElementById("update-sub");
  const progressWrap = document.getElementById("progress-wrap");
  const progressFill = document.getElementById("progress-fill");
  const progressPct = document.getElementById("progress-pct");
  const progressEta = document.getElementById("progress-eta");

  if (info && info.version) {
    sub.textContent = `A new version (${info.version}) is ready${isMock ? " (mock)" : ""}`;
  }

  if (isMock) {
    clearInterval(mockUpdateProgressTimer);

    btn.textContent = "Download";
    btn.disabled = false;
    title.textContent = "Update available (mock)";
    btn.onclick = () => {
      btn.disabled = true;
      btn.textContent = "Downloading...";
      title.textContent = "Downloading update (mock)";
      setUpdateIcon(icon, "download");
      progressWrap.style.display = "flex";
      progressFill.style.width = "0%";
      progressPct.textContent = "0%";
      progressEta.textContent = "Starting...";

      let percent = 0;
      clearInterval(mockUpdateProgressTimer);
      mockUpdateProgressTimer = setInterval(() => {
        percent = Math.min(percent + 10, 100);
        progressFill.style.width = `${percent}%`;
        progressPct.textContent = `${percent}%`;
        progressEta.textContent = percent < 100 ? `~${Math.ceil((100 - percent) / 10)}s left` : "Done";

        if (percent === 100) {
          clearInterval(mockUpdateProgressTimer);
          mockUpdateProgressTimer = null;
          setUpdateIcon(icon, "check");
          title.textContent = "Ready to install (mock)";
          sub.textContent = "Mock update downloaded; no restart or installation will occur.";
          btn.textContent = "Close preview";
          btn.disabled = false;
          btn.onclick = () => {
            container.style.display = "none";
            clearInterval(mockUpdateProgressTimer);
            mockUpdateProgressTimer = null;
          };
        }
      }, 150);
    };

    return;
  }

  if (info && info.environment && info.environment !== "auto") {
    setUpdateIcon(icon, "external");

    if (info.environment === "snap") {
      sub.textContent = `Version ${info.version} is out. Use the Snap Store or run "snap refresh".`;
      btn.textContent = "View Release";
    } else {
      sub.textContent = `Version ${info.version} is out. Update via your package manager or download it manually.`;
      btn.textContent = "Download manually";
    }

    btn.onclick = () => {
      window.updaterAPI.openReleasePage();
      container.style.display = "none";
    };

    return;
  }

  const initialButtonText = btn.textContent;
  const initialTitleText = title.textContent;
  const initialSubText = sub.textContent;

  const resetUI = () => {
    btn.disabled = false;
    btn.textContent = initialButtonText;
    setUpdateIcon(icon, "download");
    title.textContent = initialTitleText;
    sub.textContent = initialSubText;
    progressWrap.style.display = "none";
    progressFill.style.width = "0%";
    progressPct.textContent = "0%";
    progressEta.textContent = "";
  };

  window.updaterAPI.onUpdateError((err) => {
    console.error("Update failed asynchronously:", err);
    resetUI();
  });

  btn.onclick = async () => {
    btn.disabled = true;
    btn.textContent = "Downloading...";
    setUpdateIcon(icon, "download");
    title.textContent = "Downloading update";
    progressWrap.style.display = "flex";

    try {
      await window.updaterAPI.downloadUpdate();
    } catch {
      resetUI();
    }
  };

  window.updaterAPI.onDownloadProgress((progress) => {
    const pct = Math.round(progress.percent);
    progressFill.style.width = pct + "%";
    progressPct.textContent = pct + "%";

    const remaining = (progress.total - progress.transferred) / progress.bytesPerSecond;
    progressEta.textContent =
      remaining > 0 ? `~${Math.ceil(remaining)}s left` : "almost done";
  });

  window.updaterAPI.onUpdateDownloaded(() => {
    progressFill.style.width = "100%";
    progressPct.textContent = "100%";
    progressEta.textContent = "Done";
    setUpdateIcon(icon, "check");
    title.textContent = "Ready to install";
    sub.textContent = "Restart to apply the update";
    btn.textContent = "Restart";
    btn.disabled = false;
    btn.onclick = () => window.updaterAPI.installUpdate();
  });
}

async function initUpdateUI() {
  if (!window.updaterAPI) return;

  const hasUpdate = await window.updaterAPI.isUpdateAvailable();
  if (hasUpdate) {
    setupAndShowUpdateUI();
  }

  window.updaterAPI.onUpdateAvailable((info) => {
    setupAndShowUpdateUI(info);
  });
}

initUpdateUI();
