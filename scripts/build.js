const {spawnSync} = require("child_process");
const {prepareHeadlessRuntime} = require("./prepare-headless-runtime");

const target = process.platform === "win32" ? "win" : process.platform === "linux" ? "linux" : null;
if (!target) {
  throw new Error(`Unsupported build platform: ${process.platform}`);
}

prepareHeadlessRuntime(target);

const builderCli = require.resolve("electron-builder/cli.js");
const result = spawnSync(process.execPath, [builderCli, ...process.argv.slice(2)], {stdio: "inherit"});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
