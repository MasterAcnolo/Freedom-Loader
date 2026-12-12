const express = require("express");
const path = require("path");
const {randomBytes} = require("crypto");
const swaggerUiPath = require("swagger-ui-dist").getAbsoluteFSPath();
const config = require("../config");

const {logger} = require("./logger");
const { rateLimit } = require("./helpers/rateLimit.helpers");

const app = express();
const uiAccessToken = randomBytes(32).toString("hex");

/**
 * Store the state of the server
 */
let serverInstance = null;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/assets", express.static(swaggerUiPath));
app.get("/api/openapi.yaml", rateLimit, (req, res) => {
  res.sendFile(path.join(__dirname, "../openapi.yaml"));
});
app.get("/api", rateLimit, (req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Freedom Loader API</title>
    <link rel="stylesheet" href="/api/assets/swagger-ui.css">
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="/api/assets/swagger-ui-bundle.js"></script>
    <script src="/api/assets/swagger-ui-standalone-preset.js"></script>
    <script>
      window.onload = () => {
        window.ui = SwaggerUIBundle({
          url: "/api/openapi.yaml",
          dom_id: "#swagger-ui",
          deepLinking: true,
          presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
          layout: "StandaloneLayout"
        });
      };
    </script>
  </body>
</html>`);
});

app.use((req, res, next) => {
  const isUiDocument = req.path === "/" || req.path.toLowerCase().endsWith(".html");
  if (!isUiDocument) return next();

  if (req.query.uiToken !== uiAccessToken) {
    return res.sendStatus(404);
  }
  return next();
});

app.use(express.static(path.join(__dirname, "../public"), {index: false}));

app.use("/download", require("./routes/download.route"));
app.use("/info", require("./routes/info.route"));
app.use("/health", require("./routes/health.route"));

// Interface
app.get("/", rateLimit, (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

/**
 * Initializes and starts the Express HTTP server.
 *
 * - Binds the server to `config.applicationPort`
 * - Resolves with the HTTP server instance on successful startup
 * - Rejects on server binding or runtime errors
 * - Uses a loopback-only bind by default; callers can override host/port for tests
 */
async function startServer({host = "127.0.0.1", port = config.applicationPort} = {}) {
  return new Promise((resolve, reject) => {
    if (serverInstance?.listening) {
      return resolve(serverInstance);
    }

    const instance = app.listen(port, host);
    serverInstance = instance;

    instance.once("listening", () => {
      logger.info(`Express server ready at http://${host}:${instance.address().port}`);
      resolve(instance);
    });

    instance.once("error", (err) => {
      logger.error("Express server error:", err);
      if (serverInstance === instance) serverInstance = null;
      reject(err);
    });
  });
}

/**
 * Stops Express and closes open SSE/HTTP connections.
 */
function stopServer() {
  const instance = serverInstance;
  serverInstance = null;
  if (!instance) return Promise.resolve();

  return new Promise((resolve, reject) => {
    instance.close((err) => {
      if (err && err.code !== "ERR_SERVER_NOT_RUNNING") return reject(err);
      resolve();
    });
    instance.closeAllConnections?.();
  });
}

module.exports = { app, startServer, stopServer, uiAccessToken };