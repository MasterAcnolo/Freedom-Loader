/**
 * Handle crash application and avoid ghost instance
 */
const { app } = require("electron");

process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  app.quit();
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  app.quit();
});

if (process.platform === 'linux') {
  app.setDesktopName('com.masteracnolo.freedomloader.desktop');
}

/**
 * True if this is the primary instance (lock acquired successfully)
 */
const isPrimaryInstance = app.requestSingleInstanceLock();

/**
 * If we are on a second instance
 */
if (!isPrimaryInstance) {
  app.quit();
  process.exit(0);
}

/**
 * Set App Name and AppID 
 */
app.setName("Freedom Loader");
app.setAppUserModelId("com.masteracnolo.freedomloader");


/**
 * Load the app dependencies for hardware choice
 */
const { logger, logSessionStart, logSessionEnd, logDir } = require("./server/logger");
const { configFeatures, devMode} = require("./config");

/**
 * In-memory snapshot of application feature flags.
 *
 * Note: Changes to the config file are not automatically reflected.
 * A restart could be required.
 */
if (!configFeatures.enableHardwareAcceleration){
  app.disableHardwareAcceleration();
  logger.info("Disabled Hardware Acceleration");
} else {
  logger.info("Enable Hardware Acceleration");
}

if(devMode){
  /**
   * Start devTron extensions - @see https://github.com/electron/devtron
   */
  const { devtron } = require('@electron/devtron');
  devtron.install();
  logger.info("Loaded DevTron Extension");
}

/**
 * Load the app dependencies 
 */
const { initThemes } = require("./app/themeManager");

const { initAutoUpdater } = require("./app/autoUpdater");
const { startRPC, destroyRPC } = require("./app/discordRPC");
const { checkNativeDependencies } = require("./app/dependencyCheck");
const { updateYtDlp } = require("./app/ytDlpUpdater");
const { createMainWindow, getMainWindow } = require("./app/windowManager");
const { registerIpcHandlers } = require("./app/ipcHandlers");
const { createSplashWindow, closeSplashWindow, setSplashProgress } = require("./app/splashManager");
const {
  userThemesPath,
  initUserThemes,
  validateBinaries,
  defaultDownloadFolder,
  isYtDlpBundled
} = require("./server/helpers/path.helpers");
const {createSystemTray, destroyTray} = require("./app/tray");
const { stopServer } = require("./server/server");
const {checkReportService} = require("./app/sendReport");

/**
 * Global flag indicating if the application is intentionally shutting down.
 * Used across the app to bypass the "minimize to tray on close" behavior.
 * @type {boolean}
 */
app.isQuitting = false;

/**
 * State flag to track the asynchronous cleanup process during shutdown.
 * Prevents the application from exiting before services (RPC, Tray, Logs) are properly closed.
 * @type {boolean}
 */
let isCleanedUp = false;

/**
 * Performs a graceful shutdown of all application services asynchronously.
 * Once finished, it re-triggers the app.quit() process.
 */
async function cleanShutdown() {
  try {
    destroyTray();
    await destroyRPC();
    await stopServer();

  } catch (err) {
    logger.error("Error during cleanup:", err);

  } finally {
    logger.info("All services stopped. Have a nice day!");
    logSessionEnd();
    
    isCleanedUp = true;
    app.quit();
  }
}

/**
 * If another instance want to run
 */
app.on("second-instance", () => {
  logger.info("Second instance detected");

  const mainWindow = require("./app/windowManager").getMainWindow();

  if (!mainWindow) return;

  if (mainWindow.isMinimized()) mainWindow.restore();

  mainWindow.show();
  mainWindow.focus();
});

app.whenReady().then(async () => {
  logSessionStart(logDir, defaultDownloadFolder);
  checkReportService().catch((err) => {
    logger.warn(`Bug report service startup check failed: ${err.message}`);
  });

  createSplashWindow();

  // Check for native dependencies (yt-dlp, ffmpeg, ffprobe, deno), only if not in dev mode.
  if (!devMode && !checkNativeDependencies()) return;

  const { userYtDlp } = require("./server/helpers/path.helpers");

  if (configFeatures.autoUpdateYtDlp !== false && isYtDlpBundled) {
    updateYtDlp(userYtDlp);
  } else if (!isYtDlpBundled && userYtDlp) {
    logger.info("yt-dlp is externally managed; automatic updates skipped in favor of its installation method.");
  } else {
    logger.info("yt-dlp automatic updates skipped.");
  }

  try {
    setSplashProgress(0); // Checking dependencies
    await require("./server/server").startServer();

    setSplashProgress(1); // Starting server
    registerIpcHandlers(getMainWindow);

    setSplashProgress(2); // Loading themes

    validateBinaries();

    initUserThemes();
    await initThemes(userThemesPath);

    setSplashProgress(3); // Almost ready
    await createMainWindow();
    
    closeSplashWindow();
    getMainWindow().show();

    if (configFeatures.systemTray) {
      createSystemTray(devMode);
    }

    if (configFeatures.discordRPC) startRPC();

    initAutoUpdater(getMainWindow());

  } catch (err) {
    logger.error("Boot error:", err);
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (app.isQuitting || !configFeatures.systemTray) {
    logger.info("Shutting down...");
    app.quit();
  } else if (process.platform !== "darwin") {
    logger.info("Main window closed, app running in background (Tray).");
  }
});

app.on("before-quit", (event) => {
  app.isQuitting = true;

  if (!isCleanedUp) {
    event.preventDefault(); 

    cleanShutdown();
  }
});