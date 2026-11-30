const os = require("os");
const path = require("path");

let electronApp = null;

// If we are not in headless mode, try to require the electron module and get the app instance.
if (process.env.FREEDOM_LOADER_HEADLESS !== "1") {
  try {
    const electron = require("electron");
    electronApp = electron && typeof electron === "object"
        ? electron.app || null
        : null;
  } catch (err) {
    if (err.code !== "MODULE_NOT_FOUND") throw err;
  }
}

const isElectronRuntime = Boolean(electronApp);

/**
 * Returns true if the application is running in a packaged state.
 * @returns {boolean}
 */
const isPackaged = isElectronRuntime
  ? electronApp.isPackaged
  : process.env.FREEDOM_LOADER_PACKAGED === "1";

/**
 * Returns true if the application is running in headless mode.
 * Headless mode is indicated by the environment variable FREEDOM_LOADER_HEADLESS being set to "1".
 * In headless mode, the application runs without a graphical user interface (GUI).
 * @type {boolean}
 */
const isHeadlessRuntime = process.env.FREEDOM_LOADER_HEADLESS === "1";

/**
 * Returns true if the application is running in development mode.
 * Development mode is indicated by the environment variable NODE_ENV being set to "development".
 * In development mode, the application may enable additional logging, debugging features, and hot-reloading.
 * @type {boolean}
 */
let devMode;
if (isElectronRuntime){
  devMode = !electronApp.isPackaged || process.env.NODE_ENV === "test";
} else {
  devMode = !isPackaged && process.env.NODE_ENV !== "production";
}

/**
 * Returns the path to the application's user data directory.
 * We need to override the default Electron behavior to support resource paths in development and headless modes.
 * Because process.resourcesPath is only set in packaged Electron apps, we provide a fallback for development and headless modes.
 * @returns {string}
 */
function getUserDataPath() {
  if (electronApp && typeof electronApp.getPath === "function") {
    return electronApp.getPath("userData");
  }
  if (process.env.FREEDOM_LOADER_USER_DATA) {
    return path.resolve(process.env.FREEDOM_LOADER_USER_DATA);
  }

  if (process.platform === "win32") {
    return path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), "Freedom Loader");
  }
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Application Support", "Freedom Loader");
  }

  return path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "Freedom Loader");
}

/**
 * Returns the path to the application directory.
 * This is where the application is stored.
 * We need to override the default Electron behavior to support resource paths in development and headless modes.
 * Because process.resourcesPath is only set in packaged Electron apps, we provide a fallback for development and headless modes.
 * @returns {string}
 */
function getDataPath() {
  if (process.env.FREEDOM_LOADER_DATA) {
    return path.resolve(process.env.FREEDOM_LOADER_DATA);
  }

  if (process.platform === "win32") {
    return path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "FreedomLoader");
  }
  return path.join(
    process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share"),
    "FreedomLoader"
  );
}

/**
 * Returns the path to the application's resources directory.
 * This is where static assets, icons, and other bundled resources are located.
 * We need to override the default Electron behavior to support resource paths in development and headless modes.
 * Because process.resourcesPath is only set in packaged Electron apps, we provide a fallback for development and headless modes.
 * @returns {string}
 */
function getResourcesPath() {
  if (process.env.FREEDOM_LOADER_RESOURCES) {
    return path.resolve(process.env.FREEDOM_LOADER_RESOURCES);
  }
  if (isElectronRuntime && electronApp.isPackaged && process.resourcesPath) {
    return process.resourcesPath;
  }
  return path.join(__dirname, "..", "resources");
}

module.exports = {
  electronApp,
  isElectronRuntime,
  isHeadlessRuntime,
  isPackaged,
  devMode,
  getDataPath,
  getResourcesPath,
  getUserDataPath,
};
