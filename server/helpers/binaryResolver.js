const fs = require("node:fs");
const path = require("node:path");

function isExecutableFile(filePath, platform = process.platform) {
    if (!filePath) return false;

    try {
        if (!fs.statSync(filePath).isFile()) return false;
        const accessMode = platform === "win32" ? fs.constants.F_OK : fs.constants.X_OK;
        fs.accessSync(filePath, accessMode);
        return true;
    } catch (err) {
        if (["EACCES", "ENOENT", "ENOTDIR", "EPERM"].includes(err.code)) return false;
        throw err;
    }
}

function findExecutableOnPath(name, pathValue = process.env.PATH, platform = process.platform, isExecutable = isExecutableFile) {
    if (platform !== "linux" || !pathValue) return null;

    for (const directory of pathValue.split(path.delimiter).filter(Boolean)) {
        const candidate = path.join(directory, name);
        if (isExecutable(candidate, platform)) return candidate;
    }

    return null;
}

function resolveExecutable(name, bundledPath, options = {}) {
    const platform = options.platform || process.platform;
    const isExecutable = options.isExecutable || isExecutableFile;

    if (bundledPath && isExecutable(bundledPath, platform)) return bundledPath;
    return findExecutableOnPath(name, options.pathValue, platform, isExecutable);
}

module.exports = {findExecutableOnPath, isExecutableFile, resolveExecutable};
