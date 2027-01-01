process.env.FREEDOM_LOADER_HEADLESS = "1";

const {logger, logSessionStart, logSessionEnd, logDir} = require("./server/logger");
const {defaultDownloadFolder, getMissingBinaries} = require("./server/helpers/path.helpers");
const {cancelDownload} = require("./server/services/download.services");
const {startServer, stopServer} = require("./server/server");

let shuttingDown = false;

function validateBinaries() {
  const missing = getMissingBinaries();
  if (missing.length) {
    const list = missing.map(({name, path}) => `${name} (${path || "not found in PATH or app resources"})`);
    throw new Error(`Missing or non-executable required tools: ${list.join(", ")}`);
  }
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`Received ${signal}; stopping headless server`);

  cancelDownload();
  await stopServer();
  logSessionEnd();
}

async function main() {
  validateBinaries();
  logSessionStart(logDir, defaultDownloadFolder);
  await startServer();
  logger.info("Freedom Loader headless service is ready.");

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      shutdown(signal)
        .then(() => {
          process.exitCode = 0;
        })
        .catch((err) => {
          logger.error(`Headless shutdown failed: ${err.message}`);
          process.exitCode = 1;
        });
    });
  }
}

main().catch(async (err) => {
  logger.error(`Headless startup failed: ${err.message}`);
  try {
    await shutdown("startup failure");
  } catch (shutdownError) {
    logger.error(`Headless cleanup failed: ${shutdownError.message}`);
  }
  process.exitCode = 1;
});
