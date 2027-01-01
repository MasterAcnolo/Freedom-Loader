const fs = require("node:fs");
const path = require("node:path");
const {spawnSync} = require("node:child_process");
const {prepareHeadlessRuntime} = require("./prepare-headless-runtime");
const {isExecutableFile} = require("../server/helpers/binaryResolver");
const {createLinuxBuildConfig} = require("./linux-build-config");

const rootDir = path.resolve(__dirname, "..");
const builderCli = require.resolve("electron-builder/cli.js", {paths: [rootDir]});
const extraArgs = process.argv.slice(2);
const unpackedOnly = extraArgs.includes("--dir");
const packageMetadata = require(path.join(rootDir, "package.json"));
const baseBuildConfig = packageMetadata.build;

prepareHeadlessRuntime("linux");

const binaryDir = path.join(rootDir, "resources", "binaries", "linux");
const buildBinaries = unpackedOnly ? ["deno"] : ["yt-dlp", "ffmpeg", "ffprobe", "deno"];
const missing = buildBinaries.filter((name) =>
    !isExecutableFile(path.join(binaryDir, name), "linux")
);

if (missing.length) {
    throw new Error(`Missing Linux build binaries: ${missing.join(", ")}. Run 'node scripts/fetch-binaries.js linux' first.`);
}

function build(targets, bundleMediaTools) {
    const config = createLinuxBuildConfig(baseBuildConfig, bundleMediaTools);
    const configPath = path.join(rootDir, `.linux-build-config-${process.pid}.json`);

    try {
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        const targetArgs = unpackedOnly ? [] : targets;
        const args = [
            builderCli,
            "--linux",
            ...targetArgs,
            "--publish",
            "never",
            "--config",
            configPath,
            ...extraArgs,
        ];
        const result = spawnSync(process.execPath, args, {cwd: rootDir, stdio: "inherit"});
        if (result.error) throw result.error;
        if (result.status !== 0) {
            throw new Error(`electron-builder failed with status ${result.status ?? "unknown"}`);
        }
    } finally {
        fs.rmSync(configPath, {force: true});
    }
}

const updateInfoPath = path.join(rootDir, "dist", "latest-linux.yml");
let appImageUpdateInfo;

if (!unpackedOnly) {
    build(["AppImage", "snap"], true);
    appImageUpdateInfo = fs.readFileSync(updateInfoPath, "utf8");

    const appImageName = `Freedom-Loader-${packageMetadata.version}.AppImage`;
    if (!appImageUpdateInfo.includes(appImageName)) {
        throw new Error(`AppImage update metadata does not reference ${appImageName}`);
    }
}

try {
    build(unpackedOnly ? [] : ["deb"], false);
} finally {
    if (appImageUpdateInfo) {
        fs.writeFileSync(updateInfoPath, appImageUpdateInfo);
    }
}
