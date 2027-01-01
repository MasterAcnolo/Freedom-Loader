const { app, dialog } = require("electron");
const { logger } = require("../server/logger");

/**
 * Verifies that all required native binaries exist before the app starts.
 *
 * This includes:
 * - yt-dlp (download engine)
 * - ffmpeg (media processing)
 * - ffprobe (media inspection)
 * - deno (JS runtime used by yt-dlp hooks)
 *
 * If any dependency is missing:
 * - logs the error
 * - shows a blocking Electron error dialog
 * - exits the application
 *
 * @returns {boolean} true if all dependencies are present, false otherwise
 */
function checkNativeDependencies() {
  /**
   * Native dependency paths are resolved at runtime from the server helpers.
   * This ensures correct resolution in both dev and packaged builds.
   */
  const {getMissingBinaries} = require("../server/helpers/path.helpers");
  const missing = getMissingBinaries();
  if (missing.length === 0) return true;

  /**
   * Human-readable list of missing binaries for logging and user dialog display.
   */
  const list = missing
      .map(({name, path}) => `${name} (${path || "not found in PATH or app resources"})`)
      .join(", ");
  logger.error(`Missing or non-executable dependencies: ${list}`);

  /**
   * Defers error dialog until Electron app is fully initialized.
   * Required to safely display modal dialogs before quit.
   */
  app.whenReady().then(() => {
    dialog.showErrorBox(
        "Required tools unavailable",
        `Freedom Loader could not find or execute these required tools:\n${list}\n\nInstall the missing tools with your distribution's package manager, or reinstall the application. The application will now exit.`
    );
    app.quit();
  });

  return false;
}

module.exports = { checkNativeDependencies };