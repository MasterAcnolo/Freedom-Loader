<div align="center">

<a href="https://freedomloader.acnolo.fr/"><img
    src="./build/banner.png"
    alt="Banner"
    style="width: 50%;"/></a>

### **A clean, open-source multimedia downloader for Windows and Linux**

[![Release](https://img.shields.io/github/v/release/MasterAcnolo/Freedom-Loader?style=for-the-badge&color=blue)](https://github.com/MasterAcnolo/Freedom-Loader/releases)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-red.svg?style=for-the-badge)](https://www.gnu.org/licenses/gpl-3.0)
[![Website](https://img.shields.io/badge/Website-Visit-404040?style=for-the-badge)](https://freedomloader.acnolo.fr/)
[![Docs](https://img.shields.io/badge/Docs-Visit-040504?style=for-the-badge)](https://docs.freedomloader.acnolo.fr/)
[![Workshop](https://img.shields.io/badge/Workshop-Visit-0E05A1?style=for-the-badge)](https://workshop.freedomloader.acnolo.fr)
<a href="https://www.firefox.com/fr/?utm_campaign=SET_DEFAULT_BROWSER"><img src="https://img.shields.io/badge/Require Firefox-E66000?style=for-the-badge&logo=Firefox-Browser&logoColor=white"></a>

[![Build & Draft Release](https://github.com/MasterAcnolo/Freedom-Loader/actions/workflows/release.yml/badge.svg)](https://github.com/MasterAcnolo/Freedom-Loader/actions/workflows/release.yml)
[![Publish to Package Stores](https://github.com/MasterAcnolo/Freedom-Loader/actions/workflows/publish-stores.yml/badge.svg)](https://github.com/MasterAcnolo/Freedom-Loader/actions/workflows/publish-stores.yml)

</div>

## Overview

Freedom Loader is a desktop application built with Electron that provides a straightforward way to download video and audio content with full metadata support. The application focuses on reliability, transparency, and user privacy, with no ads, no tracking, and no questionable third-party services.

The primary goal is to make media downloading accessible to users who want offline access to their favorite content, particularly in situations where internet connectivity is unreliable or unavailable.

### See related repo:

- **[Website](https://github.com/MasterAcnolo/Freedom-Loader-Site/)** - Official project website
- **[Workshop](https://github.com/MasterAcnolo/Freedom-Loader-Workshop)** - Theme creation tool and theme browser
- **[Docs](https://github.com/MasterAcnolo/Freedom-Loader-Docs)** - Documentation and user guides

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Preview](#preview)
- [Configuration](#configuration)
- [Theme Workshop](#theme-workshop)
- [Technology Stack](#technology-stack)
- [Development](#development)
- [Contributing](#contributing)
- [Submitting a community theme](#submitting-a-community-theme)
- [License](#license)

## Features

### Core Functionality

- **Multi-format downloads** - MP4 video with full metadata or MP3 audio with embedded artwork
- **Video information preview** - Fetch and display video metadata before downloading, with optional **Nerd Info Display** for technical details such as format, codecs, bitrates, resolution, and FPS
- **Quality selection** - Choose from best, medium, lowest quality or specific resolutions (1080p, 720p, 480p)
- **Playlist support** - Download entire playlists with optional auto-download mode
- **Metadata embedding** - Automatic retrieval and embedding of title, artist, duration, and thumbnail
- **Video codec options** - Support for AV1, VP9, VP9.2, H.265, H.264, VP8, H.263, and Theora codecs
- **Custom output directory** - User-configurable download location with path validation
- **Cookie integration** - Firefox cookie support for accessing age-restricted and member-only content

### User Interface

- **Custom window controls** - Frameless window with custom top bar
- **Custom themes** - ZIP-based theme system with live preview
- **Theme Workshop** - web-based theme creator and browser
- **Toast notifications** - in-app feedback system
- **Real-time progress tracking** - Live download progress bar with network speed indicator
- **Server-Sent Events (SSE)** - Non-blocking progress updates via event streaming
- **Settings panel** - In-app configuration interface with live updates
- **Quick access toolbar** - Direct links to logs, website, wiki, and developer tools

### System Features

- **Automatic updates** - Electron-updater integration with GitHub releases
- **YT-DLP auto-update** - Keeps the download engine up-to-date on startup
- **Structured logging** - Winston-based logging with daily file rotation (7-day retention)
- **Discord Rich Presence** - Optional integration showing current download activity
- **Single instance enforcement** - Prevents multiple app instances from running simultaneously
- **Native dependency validation** - Startup checks for yt-dlp, FFmpeg, FFprobe, and Deno binaries
- **Rate limiting** - Express-based request throttling to prevent server overload
- **[Headless mode](#headless-mode)** - Run the local API and download engine without opening the desktop interface
- **Headless auto-start (experimental, Windows)** - Optionally launch the headless service in the background at login, chosen during installation
- **Graceful shutdown** - Proper cleanup of servers, logs, and RPC connections
- **System notifications** - Windows notifications on download completion (clickable to open folder)
- **Splash screen** - animated loading screen on startup
- **Stop download** - ability to cancel in-progress downloads
- **Playlist folders** - dedicated folder creation per playlist
- **Keep Playlist Order** - Add an Index before the title, could be useful for an album for example.
- **System Tray** - Optionally minimize the application to the system tray to keep it running in the background

## Installation

[![Fedora Copr](https://img.shields.io/badge/Fedora-Copr-294172?style=for-the-badge&logo=fedora&logoColor=white)](https://copr.fedorainfracloud.org/coprs/masteracnolo/freedom-loader/)
[![Debian/Ubuntu](https://img.shields.io/badge/.deb-Debian%2FUbuntu-A81D33?style=for-the-badge&logo=debian&logoColor=white)](https://github.com/MasterAcnolo/Freedom-Loader/releases)
[![Snap Store](https://img.shields.io/badge/Snap-Store-82BEA0?style=for-the-badge&logo=snapcraft&logoColor=white)](https://snapcraft.io/freedom-loader)
[![AppImage](https://img.shields.io/badge/AppImage-Universal-1E88E5?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MasterAcnolo/Freedom-Loader/releases)

### Requirements

- **Windows**: Windows 10 or later
- **Linux**: any modern x86_64 distribution
- **Browser**: Mozilla Firefox ([download](https://www.firefox.com)) required for cookie extraction, on both platforms

### Windows

1. Download the latest `.exe` from the [Releases page](https://github.com/MasterAcnolo/Freedom-Loader/releases)
2. Run the installer (click "More info" → "Run anyway" if Windows Defender warns you)
3. Follow the installation wizard

### Linux

#### Fedora (via Copr - recommended)

The RPM uses Fedora's `yt-dlp` package and the `ffmpeg` package from RPM Fusion. Enable RPM Fusion Free once, then
install Freedom Loader; DNF will manage these dependencies and their updates:

```bash
sudo dnf install https://download1.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm
sudo dnf copr enable masteracnolo/freedom-loader
sudo dnf install freedom-loader
```

Deno is included in the RPM because it is not available in Fedora's standard repositories.

#### Debian / Ubuntu (.deb)

```bash
# Download the latest .deb from the Releases page, then:
sudo apt install ./freedom-loader_1.x.x_amd64.deb
```

APT installs `yt-dlp` and `ffmpeg` as package dependencies. Deno is included in the DEB because it is not available in
the standard Debian/Ubuntu repositories.

#### Snap (any distro with snapd)

```bash
sudo snap install freedom-loader
```

The Snap includes yt-dlp, FFmpeg/FFprobe, and Deno; it does not use packages installed on the host.

#### RPM (Fedora, without Copr)

```bash
# Enable RPM Fusion Free first, then download and install the RPM:
sudo dnf install https://download1.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm
sudo dnf install ./freedom-loader-1.x.y.x86_64.rpm
```

#### AppImage (any distro, no installation needed)

```bash
# Download the latest .AppImage from the Releases page, then:
chmod +x Freedom-Loader-1.x.y.AppImage
./Freedom-Loader-1.x.y.AppImage
```

Once installed via any method, launch Freedom Loader from your application menu, or from a terminal with:
```bash
freedom-loader
```

### File Locations

|               | Windows                                                 | Linux                                |
|---------------|---------------------------------------------------------|--------------------------------------|
| **Downloads** | `C:\Users\[USERNAME]\Downloads\Freedom Loader`          | `~/Downloads/Freedom Loader`         |
| **Logs**      | `C:\Users\[USERNAME]\AppData\Local\FreedomLoader\logs\` | `~/.local/share/FreedomLoader/logs/` |

> [!NOTE]
> The download folder can be changed anytime via the "Edit" button in the UI, on both platforms.

## Usage

> [!TIP] 
> On Linux, you can start Freedom Loader using `freedom-loader` command

### Basic Download

1. Launch Freedom Loader
2. Paste a video or playlist URL into the input field
3. Select the desired format (Video MP4 or Audio MP3)
4. Click the download button
5. Monitor progress in real-time
6. Receive a notification when the download completes

### Local HTTP API

The desktop app's HTTP API listens on `127.0.0.1:8788` by default; headless mode uses `127.0.0.1:8787`. Both bind to the local computer and are not exposed to other devices on the network. The `/` page is the Electron UI and is not part of the public API.

Open the interactive Swagger UI at [http://localhost:8788/api](http://localhost:8788/api) for the desktop app or [http://localhost:8787/api](http://localhost:8787/api) for headless mode. It loads the bundled OpenAPI spec from `/api/openapi.yaml` and works without an external Swagger service.

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/health` | Returns `{"status":"ok"}` when the server is available |
| `GET`, `POST` | `/info` | Fetches normalized video or playlist metadata |
| `POST` | `/download` | Starts a download and immediately returns a `downloadId` |
| `POST` | `/download/cancel` | Cancels the current download |
| `GET` | `/download/{downloadId}/events` | Per-download SSE stream with an initial snapshot and live events |
| `GET` | `/download/progress` | SSE stream of progress values |
| `GET` | `/download/speed` | SSE stream of transfer speed |
| `GET` | `/download/stage` | SSE stream of the current stage |
| `GET` | `/download/playlist-info` | SSE stream of playlist item progress |

### Headless mode

The API and download engine can run in a separate Node.js process without opening the Electron window or system tray. From the application repository, run:

```bash
npm run start:headless
```

The service stays active until `Ctrl+C` (or a `SIGTERM`) and keeps the existing API/SSE contract on `127.0.0.1:8787`. Check that it is ready with `curl http://127.0.0.1:8787/health`. Headless mode does not show desktop notifications, start Discord Rich Presence, or initialize UI-only features. The required yt-dlp, FFmpeg and Deno binaries must be available in the platform's `resources/binaries` folder when running from source.

Installed Windows and Linux packages include a Node runtime and launcher in the installed application's `resources/headless` folder. On Windows, the installer also adds a `freedom-loader-headless` command to your `PATH` (open a new terminal after installing). On Linux, open the `resources/headless` folder from a terminal and run `./start-headless`. This starts the API without opening Electron; keep the terminal open while using it.

Once it is running, check `http://127.0.0.1:8787/health` or open `http://127.0.0.1:8787/api` for the interactive Swagger UI. Use the same HTTP endpoints and SSE events described in the [API guide](https://docs.freedomloader.acnolo.fr/api). The launcher uses the same user configuration and data locations as the desktop app. Run only one mode at a time on a given port.

#### Auto-start (experimental, Windows)

> [!WARNING]
> This feature is experimental. Please report any issue you encounter on [GitHub Issues](https://github.com/MasterAcnolo/Freedom-Loader/issues).

During installation, the Windows installer asks whether Freedom Loader Headless should start automatically on login. If you accept, the headless service starts silently in the background (no window) at every login and listens on `127.0.0.1:8787`. Silent installs do not enable it.

To disable it, turn off the `FreedomLoaderHeadless` entry in Task Manager (Startup apps tab), or delete the `FreedomLoaderHeadless` value under `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Run`. Because the service runs without a window, end the `node.exe` process started from the installation's `resources\headless` folder to stop it for the current session. Uninstalling Freedom Loader removes the auto-start entry.

#### Auto-start on Linux

> [!NOTE]
> This only applies to `.deb` and `.rpm` installations. AppImage and Snap builds are not covered.

The installers do not set up auto-start on Linux, but you can enable it yourself with a systemd user service. Create `~/.config/systemd/user/freedom-loader-headless.service`:

```ini
[Unit]
Description=Freedom Loader Headless

[Service]
ExecStart="/opt/Freedom Loader/resources/headless/start-headless"
Restart=on-failure

[Install]
WantedBy=default.target
```

Adjust the `ExecStart` path to match where `resources/headless/start-headless` lives on your system, then enable and start the service:

```bash
systemctl --user daemon-reload
systemctl --user enable --now freedom-loader-headless.service
```

The service starts when you log in and listens on `127.0.0.1:8787`. To stop it and disable auto-start:

```bash
systemctl --user disable --now freedom-loader-headless.service
```

To keep it running without an active login session, run `loginctl enable-linger $USER`.

#### Environment variables

The following variables can be used to configure headless mode. The packaged launchers set the packaged-mode variables automatically.

| Variable | Purpose | Default / behavior |
|----------|---------|--------------------|
| `FREEDOM_LOADER_PORT` | Override the HTTP API port | Desktop: `8788`; headless: `8787` |
| `FREEDOM_LOADER_USER_DATA` | Override the directory for user configuration and settings | Windows: `%APPDATA%\Freedom Loader`; Linux: `$XDG_CONFIG_HOME/Freedom Loader` or `~/.config/Freedom Loader` |
| `FREEDOM_LOADER_DATA` | Override the directory for logs and application data | Windows: `%LOCALAPPDATA%\FreedomLoader`; Linux: `$XDG_DATA_HOME/FreedomLoader` or `~/.local/share/FreedomLoader` |
| `FREEDOM_LOADER_RESOURCES` | Override the packaged resources directory (including bundled binaries) | Inferred from the app/package |
| `FREEDOM_LOADER_HEADLESS` | Select the Node-only runtime without loading Electron | Set automatically by `npm run start:headless` and packaged launchers |
| `FREEDOM_LOADER_PACKAGED` | Tell the Node runtime it is running from an installed package | Set automatically by packaged launchers |

#### Start and monitor a download

```bash
response=$(curl --silent --show-error --request POST 'http://127.0.0.1:8787/download' \
  --header 'Content-Type: application/json' \
  --data '{
    "source": "MyIntegration",
    "url": "https://www.youtube.com/watch?v=VIDEO_ID",
    "audioOnly": false,
    "quality": "best",
    "codec": "h264",
    "outputFolder": "/path/to/downloads"
  }')

echo "$response"
events_url=$(printf '%s' "$response" | node -pe 'JSON.parse(require("fs").readFileSync(0, "utf8")).eventsUrl')
curl --no-buffer "http://127.0.0.1:8787${events_url}"
```

The start request responds immediately with HTTP `202 Accepted` and JSON containing `downloadId` and `eventsUrl`. Subscribe to that URL to receive an initial `snapshot` with the latest known values, followed by live `status`, `progress`, `speed`, `stage`, `playlist-info`, and terminal `completed` or `failed` events. This allows clients to subscribe after starting without missing early progress. A completed job's snapshot is retained in memory for up to 20 recent jobs.

`source` and `url` are required. `quality` accepts `best`, `medium`, `worst`, `1080`, `720`, or `480`; an unknown value uses `best`. `codec` accepts `av01`, `vp9.2`, `vp9`, `h265`, `h264`, `vp8`, `h263`, or `theora`; when omitted, the configured codec is used, and unsupported codecs fall back to `h264`. `audioOnly` accepts a boolean or the string `"1"`. The destination can be given as `outputFolder` or `savePath` and is subject to path validation. If another download is active, its event stream reports a `failed` event.

#### Fetch video or playlist information

```bash
curl --get 'http://127.0.0.1:8787/info' \
  --data-urlencode 'source=MyIntegration' \
  --data-urlencode 'url=https://www.youtube.com/watch?v=VIDEO_ID&list=PLAYLIST_ID'
```

The `source` and `url` values are required. For `POST /info`, send the same fields as a JSON body. The response is a normalized video or playlist object.

#### Follow download progress with SSE

The global streams remain available for the application UI and legacy integrations:

```bash
curl --no-buffer 'http://127.0.0.1:8787/download/progress'
```

The other global streams are `/download/speed`, `/download/stage`, and `/download/playlist-info`. The per-download stream returned in `eventsUrl` is recommended for integrations; it sends named events with JSON data and replays the latest state on connection. Disconnecting from any SSE stream does not cancel the download.

The canonical [OpenAPI/Swagger specification](./openapi.yaml) lives in this application repository. Browse it locally at `/api`, in [Swagger Editor](https://editor.swagger.io/?url=https%3A%2F%2Fraw.githubusercontent.com%2FMasterAcnolo%2FFreedom-Loader%2Fmain%2Fopenapi.yaml), or read the [API reference](https://docs.freedomloader.acnolo.fr/api).

For the full explanation of how downloads are validated, passed to yt-dlp, tracked over IPC or HTTP/SSE, and completed, see the [download lifecycle documentation](https://docs.freedomloader.acnolo.fr/features/download-lifecycle).

### Advanced Configuration

All options can be changed from the settings panel or in `config.json`. See [Configuration](#configuration) for the full list.

### Troubleshooting

If you encounter issues:

1. Restart the application
2. Check the logs in `AppData\Local\FreedomLoader\logs\` or `~/.local/share/FreedomLoader/logs`
3. Open the developer console: `CTRL + SHIFT + I` → "Toggle Developer Tools"
4. Create an issue on GitHub with logs and reproduction steps

## Preview

<div align="center">
  <table>
    <tr>
      <td width="50%" align="center">
        <img src="https://github.com/user-attachments/assets/00bc716c-cdc3-43b0-a57b-f72198afb331" alt="Download Preview" width="75%" />
        <p><em>Real-time download progress with network speed indicator</em></p>
      </td>
      <td width="50%" align="center">
        <img src="https://github.com/user-attachments/assets/8e265735-9b54-4f6d-ba59-d9f381fa68a0" alt="Settings Panel" width="40%" />
        <p><em>Settings panel with theme and feature customization</em></p>
      </td>
    </tr>
  </table>
</div>

## Configuration

Freedom Loader can be configured either through the settings panel in the UI or by directly editing the `config.json` file located in the application data directory.

When the application starts, any settings missing from an existing `config.json` are automatically added using the
defaults from `config/config.default.json`. Existing values and unknown custom keys are preserved.

### Configuration File Location

#### Windows
```
%APPDATA%\Freedom Loader\config.json
```

#### Linux
```
~/.config/Freedom\ Loader/config.json
```

### Available Options
```json
{
  "systemTray": false,
  "discordRPC": true,
  "autoCheckInfo": true,
  "nerdInfoDisplay": false,
  "addThumbnail": true,
  "addMetadata": true,
  "verboseLogs": false,
  "autoUpdateYtDlp": true,
  "autoDownloadPlaylist": true,
  "keepPlaylistOrder": false,
  "createPlaylistFolders": false,
  "customCodec": "h264",
  "logSystem": true,
  "outputTitleCheck": true,
  "downloadSystem": true,
  "notifySystem": true,
  "enableHardwareAcceleration": true,
  "theme": "dark", 
  "downloadPath": "path/to/folder"
}
```

### Configuration Options

| Option                       | Type    | Default  | Description                                                                 |
|------------------------------|---------|----------|-----------------------------------------------------------------------------|
| `systemTray`                 | boolean | `false`  | Allow app to minimize on close                                              |
| `discordRPC`                 | boolean | `true`   | Enable Discord Rich Presence integration                                    |
| `autoCheckInfo`              | boolean | `true`   | Automatically fetch video information on URL paste                          |
| `nerdInfoDisplay`            | boolean | `false`  | Show detailed technical metadata in the single-video preview                |
| `addThumbnail`               | boolean | `true`   | Embed thumbnail in downloaded audio files                                   |
| `addMetadata`                | boolean | `true`   | Add metadata tags to downloaded files                                       |
| `verboseLogs`                | boolean | `false`  | Enable detailed logging for debugging                                       |
| `autoUpdateYtDlp`            | boolean | `true`   | Automatically update bundled yt-dlp; system packages are updated by DNF/APT |
| `autoDownloadPlaylist`       | boolean | `true`   | Automatically download entire playlists                                     |
| `keepPlaylistOrder`          | boolean | `false`  | Add index before title, useful for album                                    |
| `createPlaylistFolders`      | boolean | `false`  | Automatically create a folder for a playlist                                |
| `customCodec`                | string  | `"h264"` | Video codec for encoding (see [Supported Codecs](#supported-codecs))        |
| `logSystem`                  | boolean | `true`   | Enable application logging                                                  |
| `outputTitleCheck`           | boolean | `true`   | Verify output file titles                                                   |
| `downloadSystem`             | boolean | `true`   | Enable download system                                                      |
| `notifySystem`               | boolean | `true`   | Enable system notifications                                                 |
| `enableHardwareAcceleration` | boolean | `true`   | Enable Hardware Acceleration                                                |
| `theme`                      | string  | `dark`   | Current Theme Name                                                          |
| `downloadPath`               | string  | null     | Custom Output Folder Path Name                                              |

### Supported Codecs

- `h264` - H.264/AVC (widely compatible, recommended default)
- `h265` - H.265/HEVC (better compression, less compatible)
- `av01` - AV1 (modern codec, excellent compression)
- `vp9` - VP9 (open format, good quality)
- `vp9.2` - VP9 Profile 2 (HDR support)
- `vp8` - VP8 (legacy open codec)
- `h263` - H.263 (legacy codec, limited compatibility)
- `theora` - Theora (legacy open codec)

An unsupported value falls back to `h264`.

> [!NOTE]
> Some configuration changes may require an application restart to take effect.

## Theme Workshop

Freedom Loader includes a web-based theme creator available at [Freedom Loader Workshop](https://workshop.freedomloader.acnolo.fr/).

- Create custom themes with a live preview of the actual UI
- Browse and download community themes
- Export themes as `.zip` files ready to drop into the `theme/` folder
- Supports background images, custom colors for every UI element

### Installing a custom theme
1. Download a `.zip` theme file
2. Drop it in the `theme/` folder of your Freedom Loader installation
3. Restart the app - your theme appears in the settings panel

## Technology Stack

### Core Technologies

[![yt-dlp](https://img.shields.io/badge/yt--dlp-cf0000?style=for-the-badge&logo=youtube&logoColor=white)](https://github.com/yt-dlp/yt-dlp)
[![FFmpeg](https://img.shields.io/badge/FFmpeg-007808?style=for-the-badge&logo=ffmpeg&logoColor=white)](https://ffmpeg.org/)
[![Deno](https://img.shields.io/badge/Deno-000000?style=for-the-badge&logo=deno&logoColor=white)](https://deno.com/)
[![Electron](https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)

### Key Dependencies

- **Electron**: Cross-platform desktop application framework
- **Express**: Web framework for local HTTP server
- **yt-dlp**: Media download engine
- **FFmpeg**: Media processing and conversion
- **Deno**: JavaScript runtime used to solve YouTube challenges
- **Winston**: Logging library
- **discord-rpc**: Discord Rich Presence integration
- **electron-updater**: Automatic application updates

### Architecture Overview

Freedom Loader uses a client-server architecture within a single Electron application:

- **Frontend**: HTML/CSS/JavaScript served via Electron's renderer process
- **Backend**: Express.js server running locally for download management
- **App modules**: Electron-specific logic (window, IPC, updates, RPC) isolated in `app/`
- **IPC Bridge**: Secure communication via Electron's preload script
- **Logging**: Winston-based structured logging with file rotation
- **Updates**: Automatic checking and installation via electron-updater
- **Headless runtime**: The API and download engine can also run in a Node-only process, without Electron (see [Headless mode](#headless-mode))

More details in the [Docs](https://docs.freedomloader.acnolo.fr/features/architecture).

## Development

If you are interested in running a local non-compiled version of Freedom Loader or just want to contribute, see [DEVELOPMENT](./DEVELOPMENT.md)

### Additional Dependencies

Freedom Loader relies on four external binaries (yt-dlp, FFmpeg, FFprobe and Deno) that are **not included** in the repository.

The quickest way to get them is the fetch script, run with your platform (`win` or `linux`):

```bash
node scripts/fetch-binaries.js linux
```

You can also download them manually. See [BINARIES.md](./BINARIES.md) for the expected folder structure and the download links.

### Development Guidelines

- Follow existing code style and conventions
- Write clear, imperative commit messages (e.g., "Add playlist indexing" not "Added")
- Test thoroughly on both Windows and Linux before submitting changes
- Update documentation (README, DEVELOPMENT.md) when adding features
- Maintain compatibility with:
  - Windows 10+
  - Fedora 43+ / Debian 11+ / Ubuntu 20.04+
  - GNOME and KDE desktop environments (when possible)
- Consider Linux distribution differences early (see [DEVELOPMENT.md](./DEVELOPMENT.md#linux-development-considerations))

## Contributing

Contributions are welcome and appreciated. This project benefits from community involvement.

### Submitting a community theme

Want your theme featured in the Workshop? Please **do not open an issue on this repository** for theme submissions.  
Head over to the [Freedom Loader Workshop repository](https://github.com/MasterAcnolo/Freedom-Loader-Workshop) and open an issue there with your theme files, preview screenshots, and description.

### Bug Reports

You can report bugs either using the built-in application system or via the GitHub Issues system.

#### Using the Built-in Report Tool

1. Open Freedom Loader.
2. Trigger the bug report interface.
3. Fill in the title and description of the issue.
4. Choose whether to include today's logs automatically.
5. Submit the report.

> [!NOTE]
> If you need to attach extra context like screenshots or screen recordings, it is recommended to use the GitHub Issues
system instead.

#### Using GitHub Issues

Open a new issue on the GitHub repository and include:

- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Relevant logs from `AppData\Local\FreedomLoader\logs\` or `~/.local/share/FreedomLoader/logs/`
- Screenshots or recordings if applicable

### Feature Requests

Open a feature request issue with:

- Clear description of the proposed feature
- Use cases and benefits
- Potential implementation approach (if applicable)

### Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Make your changes with clear, descriptive commits
4. Test thoroughly
5. Update documentation as needed
6. Submit a pull request with a detailed description

Please read [CONTRIBUTING.md](CONTRIBUTING.md), [DEVELOPMENT.md](./DEVELOPMENT.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## License

Freedom Loader is released under the **GNU General Public License v3.0 (GPLv3)**.

You are free to use, modify, and redistribute this software under the terms of the GPL-3.0 license. See the [LICENSE](LICENSE) file for complete details.

## Acknowledgments

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) for the robust download engine
- [FFmpeg](https://ffmpeg.org/) for media processing capabilities
- [Deno](https://deno.com/) for helping me to bypass challenges
- [Electron](https://www.electronjs.org/) for the desktop application framework
- The open-source community for continuous support and contributions
- [@SpicyFire21](https://github.com/SpicyFire21) for being the spiciest one
- [@AureCX](https://github.com/AureCX) for being the Official Windows Tester and contributor!
- Zakaria for the website icon 
- All users who test, report issues, and help improve the application

---

<div align="center">

**Freedom Loader** - Put freedom in your downloads

[Website](https://freedomloader.acnolo.fr/) • [Download](https://github.com/MasterAcnolo/Freedom-Loader/releases) • [Documentation](https://docs.freedomloader.acnolo.fr/) • [Report Bug](https://github.com/MasterAcnolo/Freedom-Loader/issues)

</div>
