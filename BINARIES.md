# External binaries

This project uses four external tools: yt-dlp, FFmpeg/FFprobe, and Deno. Development builds can resolve tools from
`resources/binaries/` or from Linux `PATH`. Windows and AppImage/Snap packages bundle all four tools; DEB/RPM packages
use the system's yt-dlp and FFmpeg packages and bundle Deno.

## Required tools

| Tool    | Role                                        |
|---------|---------------------------------------------|
| yt-dlp  | Video and audio download engine             |
| ffmpeg  | Media encoding, transcoding, muxing         |
| ffprobe | Media file analysis and metadata extraction |
| deno    | JavaScript / TypeScript runtime             |

## Folder structure

The binaries must be placed exactly as shown below.
Do not rename them, the application resolves them by these exact names.

```
resources/
└── binaries/
    ├── linux/
    │   ├── yt-dlp
    │   ├── ffmpeg
    │   ├── ffprobe
    │   └── deno
    └── win-32/
        ├── yt-dlp.exe
        ├── ffmpeg.exe
        ├── ffprobe.exe
        └── deno.exe
```

## Automated installation

Run the script with your platform (`win` or `linux`). The binaries are downloaded and placed in the right folder automatically.

```bash
node scripts/fetch-binaries.js linux
```

```bash
node scripts/fetch-binaries.js win
```

## Manual installation

### Download links

#### yt-dlp

| Platform | URL                                                                  |
|----------|----------------------------------------------------------------------|
| Windows  | https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe |
| Linux    | https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp     |

Rename the downloaded file to `yt-dlp` (or `yt-dlp.exe` on Windows).

#### ffmpeg and ffprobe

Both binaries are included in the same archive.

| Platform    | URL                                                                                                       |
|-------------|-----------------------------------------------------------------------------------------------------------|
| Windows x64 | https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip         |
| Linux x64   | https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linux64-gpl.tar.xz    |

Extract the archive and copy `ffmpeg` and `ffprobe` from the `bin/` subfolder.

#### deno

| Platform    | URL                                                                                          |
|-------------|----------------------------------------------------------------------------------------------|
| Windows x64 | https://github.com/denoland/deno/releases/latest/download/deno-x86_64-pc-windows-msvc.zip    |
| Linux x64   | https://github.com/denoland/deno/releases/latest/download/deno-x86_64-unknown-linux-gnu.zip  |

Each archive contains a single binary. Rename it to `deno` (or `deno.exe` on Windows).

### Permissions (Linux)

After placing the binaries manually, make them executable:

```bash
chmod +x resources/binaries/linux/yt-dlp
chmod +x resources/binaries/linux/ffmpeg
chmod +x resources/binaries/linux/ffprobe
chmod +x resources/binaries/linux/deno
```

## Notes

- These binaries are excluded from version control via `.gitignore`.
- Use recent releases of each tool. Linux package builds need the complete set for AppImage and Snap; DEB/RPM also use
  the Deno file.
- Bundled yt-dlp can be updated at startup when enabled in settings. For DEB/RPM, DNF/APT own and update yt-dlp, so the
  application does not self-update it.