const path = require("path");
const fs = require("fs");
const config = require("../../config.js");
const {electronApp, getResourcesPath, getUserDataPath} = require("../runtime");
const {isExecutableFile, resolveExecutable} = require("./binaryResolver");

const isWindows = process.platform === "win32";
const ext = isWindows ? ".exe" : "";
const resourcesPath = config.devMode
  ? path.join(__dirname, "../../resources")
    : getResourcesPath();

const defaultDownloadFolder = electronApp && typeof electronApp.getPath === "function"
    ? path.join(electronApp.getPath("downloads"), "Freedom Loader")
    : path.join(process.env.HOME || process.cwd(), "Downloads", "Freedom Loader");

const platform = process.platform;
const devPlatformFolder = {
  win32: "win-32",
  linux: "linux",
  darwin: "darwin",
}[platform];

const binariesPath = config.devMode
    ? path.join(resourcesPath, "binaries", devPlatformFolder)
    : path.join(resourcesPath, "binaries");

const bundledBinaryPaths = {
  ytDlp: path.join(binariesPath, `yt-dlp${ext}`),
  ffmpeg: path.join(binariesPath, `ffmpeg${ext}`),
  ffprobe: path.join(binariesPath, `ffprobe${ext}`),
  deno: path.join(binariesPath, `deno${ext}`),
};

const resolvedYtDlp = resolveExecutable(`yt-dlp${ext}`, bundledBinaryPaths.ytDlp);
const isYtDlpBundled = resolvedYtDlp === bundledBinaryPaths.ytDlp;
let userYtDlp = resolvedYtDlp;

if (isYtDlpBundled && !config.devMode) {
  userYtDlp = path.join(getUserDataPath(), `yt-dlp${ext}`);
  if (!isExecutableFile(userYtDlp)) {
    fs.mkdirSync(path.dirname(userYtDlp), {recursive: true});
    fs.copyFileSync(bundledBinaryPaths.ytDlp, userYtDlp);
    if (!isWindows) fs.chmodSync(userYtDlp, 0o755);
  }
}

const ffmpegPath = resolveExecutable(`ffmpeg${ext}`, bundledBinaryPaths.ffmpeg);
const ffprobePath = resolveExecutable(`ffprobe${ext}`, bundledBinaryPaths.ffprobe);
const denoPath = resolveExecutable(`deno${ext}`, bundledBinaryPaths.deno);
const binaryPaths = {ytDlp: userYtDlp, ffmpeg: ffmpegPath, ffprobe: ffprobePath, deno: denoPath};
const requiredBinaries = [
  {name: `yt-dlp${ext}`, path: userYtDlp},
  {name: `ffmpeg${ext}`, path: ffmpegPath},
  {name: `ffprobe${ext}`, path: ffprobePath},
  {name: `deno${ext}`, path: denoPath},
];

function getMissingBinaries() {
  return requiredBinaries.filter(({path: binaryPath}) => !isExecutableFile(binaryPath));
}

const iconPaths = {
  confirm: path.join(resourcesPath, "confirm-icon.png"),
  error: path.join(resourcesPath, "error.png"),
  app: path.join(resourcesPath, "app-icon.ico"),
};

/**
 * Theme storage system:
 * - default themes come from app resources
 * - user themes are persisted in userData to survive updates
 */
const userThemesPath = path.join(getUserDataPath(), "themes");
const defaultThemesSourcePath = path.join("theme");

/**
 * Initializes user theme directory and ensures default themes exist.
 *
 * - Creates user themes folder if missing
 * - Copies bundled themes from resources if not present
 * - Applies permissive permissions for runtime modification
 */
function initUserThemes() {
  try {
    if (!fs.existsSync(userThemesPath)) {
      fs.mkdirSync(userThemesPath, { recursive: true });
      fs.chmodSync(userThemesPath, 0o777);
      getLogger().info("Created user themes directory");
    }

    if (fs.existsSync(defaultThemesSourcePath)) {
      const defaultThemes = fs.readdirSync(defaultThemesSourcePath);
      for (const theme of defaultThemes) {
        const srcPath = path.join(defaultThemesSourcePath, theme);
        const destPath = path.join(userThemesPath, theme);
        const srcIsFile = !fs.statSync(srcPath).isDirectory();

        if (fs.existsSync(destPath)) {
          const destIsDir = fs.statSync(destPath).isDirectory();
          if (srcIsFile && destIsDir) {
            getLogger().warn(`Corrupted theme entry: ${theme}, fixing...`);
            fs.rmSync(destPath, { recursive: true, force: true });

          } else {
            continue;
          }
        }

        try {
          if (srcIsFile) {
            fs.copyFileSync(srcPath, destPath);
            fs.chmodSync(destPath, 0o666);
          } else {
            copyDirectory(srcPath, destPath);
            fs.chmodSync(destPath, 0o777);
          }
          getLogger().info(`Copied default theme: ${theme}`);
        } catch (copyErr) {
          getLogger().warn(`Failed to copy theme ${theme}: ${copyErr.message}`);
        }
      }
    } else {
      getLogger().warn(`Default themes source path not found: ${defaultThemesSourcePath}`);
    }
  } catch (err) {
    getLogger().error(`Failed to initialize user themes: ${err.message}`);
  }
}
/**
 * Recursively copies a directory and its contents.
 *
 * @param {string} src - Source directory
 * @param {string} dest - Destination directory
 * @throws Error If copy operation fails
 */
function copyDirectory(src, dest) {
  try {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, {
        recursive: true,
        mode: 0o777
      });
    }

    const files = fs.readdirSync(src);

    for (const file of files) {
      const srcFile = path.join(src, file);
      const destFile = path.join(dest, file);

      if (fs.statSync(srcFile).isDirectory()) {
        copyDirectory(srcFile, destFile);
      } else {
        fs.copyFileSync(srcFile, destFile);
      }
    }
  } catch (err) {
    throw new Error(`Copy error: ${err.message}`, {cause: err});
  }
}

// Runtime validation of critical binaries
// if (!userYtDlp) {
//     getLogger().error("Missing yt-dlp binary");
// }

// if (!ffmpegPath) {
//     getLogger().error("Missing ffmpeg binary");
// }

// if (!denoPath) {
//     getLogger().error("Missing deno binary");
// }


function validateBinaries() {
  const missing = getMissingBinaries();
  for (const {name, path: binaryPath} of missing) {
    getLogger().error(`Missing or non-executable dependency ${name}: ${binaryPath || "not found"}`);
  }
  return missing;
}

/**
 * Helper to lazy load logger, avoid circular import
 * @returns {import("winston").Logger}
 */
function getLogger() {
    return require("../logger.js").logger;
}

module.exports = {
  userYtDlp,
  ffmpegPath,
  ffprobePath,
  denoPath,
  iconPaths,
  binaryPaths,
  resourcesPath,
  defaultDownloadFolder,
  userThemesPath,
  initUserThemes,
  isWindows,
  isYtDlpBundled,
  getMissingBinaries,
  validateBinaries
};