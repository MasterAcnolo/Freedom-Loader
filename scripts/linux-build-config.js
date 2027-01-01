function createLinuxBuildConfig(baseConfig, bundleMediaTools) {
    const config = structuredClone(baseConfig);
    const linuxExtraResources = config.linux.extraResources || [];
    const mediaToolsResource = bundleMediaTools
        ? {
            from: "resources/binaries/linux",
            to: "binaries",
            filter: ["yt-dlp", "ffmpeg", "ffprobe", "deno"],
        }
        : {
            from: "resources/binaries/linux/deno",
            to: "binaries/deno",
        };

    config.linux.extraResources = [...linuxExtraResources, mediaToolsResource];
    return config;
}

module.exports = {createLinuxBuildConfig};
