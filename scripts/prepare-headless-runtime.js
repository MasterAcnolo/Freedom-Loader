const fs = require("fs");
const path = require("path");
const {execFileSync} = require("child_process");

const runtimePackages = {
  linux: {name: "node-linux-x64", binary: "node"},
  win: {name: "node-win-x64", binary: "node.exe"},
};

function prepareHeadlessRuntime(target) {
  const runtime = runtimePackages[target];
  if (!runtime) {
    throw new Error(`Unsupported headless runtime target: ${target || "(missing)"}`);
  }

  const binaryPath = path.join(__dirname, "..", "node_modules", runtime.name, "bin", runtime.binary);
  if (!fs.existsSync(binaryPath)) {
    const npmArgs = ["install", "--no-save", "--no-bin-links", "--force", `${runtime.name}@24.20.0`];
    if (process.env.npm_execpath) {
      execFileSync(process.execPath, [process.env.npm_execpath, ...npmArgs], {stdio: "inherit"});
    } else {
      execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", npmArgs, {
        stdio: "inherit",
        shell: process.platform === "win32",
      });
    }
  }

  if (!fs.existsSync(binaryPath)) {
    throw new Error(`Failed to prepare the ${target} headless Node runtime at ${binaryPath}`);
  }
}

if (require.main === module) {
  prepareHeadlessRuntime(process.argv[2]);
}

module.exports = {prepareHeadlessRuntime};
