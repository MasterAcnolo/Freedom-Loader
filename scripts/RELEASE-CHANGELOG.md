Apologies don't mean a thing if you don't ever fix it, but guys today i fixed somes major and made a lot of enhancement. Both Website refactor, a new [documentation](https://docs.freedomloader.acnolo.fr/api) page and more to discover. 
### Changelog

#### Features

- **Headless Mode**: Freedom Loader can now be started without a UI, exposing a HTTP API for automation and scripted workflows. See the [documentation](https://docs.freedomloader.acnolo.fr/api) for usage.
- **HTTP API**: A fully documented local API is now available. Endpoints are rate-limited and secured - cookies are parsed server-side and never exposed to the renderer.
- **Auto Update for yt-dlp**: yt-dlp automatic updates can now be explicitly disabled in settings.
- **Download Path in Config**: The download path is no longer stored in the renderer. It is now persisted in `config.json`, consistent with the rest of the user configuration. (Thanks [@AureCX](https://github.com/AureCX) [#65](https://github.com/MasterAcnolo/Freedom-Loader/issues/65))
- **Nerd Mode**: An extended information display mode is now available when fetching video or playlist metadata.
- **Debug Mode**: A debug mode can be enabled by entering the Konami Code on the UI. Includes a small easter egg during downloads (Shoutout to Physic).
- **Headless Auto-Start (Windows) [Experimental]**: Freedom Loader headless mode can now be registered as a background task at system startup. This feature is experimental - please report any issues you encounter.
- **Discord RPC Toggle**: Discord Rich Presence can now be enabled or disabled from the settings.

#### Improvements

- **Bundle Size**: Reduced the application bundle size by approximately 2 MB. (Yeah, not a joke)
- **Playlist Stability**: Playlist data retrieval is now significantly more reliable and less prone to crashes.
- **Information Display**: Refactored how playlist and video information are rendered in the UI.
- **Cancel Download**: Reworked the download cancellation logic - the process PID is now retrieved and killed directly, replacing the previous approach that could not work.
- **IPC Channels**: Split and reorganized IPC channels for better developer experience and clarity.
- **Resource Path Resolution**: Added a default configuration path resolver and improved path resolution for resources and user themes.
- **Rate Limiting**: Added rate limiting on the `/info` endpoint.
- **Buffering**: Set a 100 MB buffer for download operations.
- **Icons**: Replaced icon fonts with local SVGs for update indicators and toast notifications.
- **External Links**: External links opened from within the app now correctly open in the user's default browser instead of inside the Chromium view.
- **Server Lifecycle**: Improved server startup and shutdown logic with configurable port support. `stopServer` is now properly awaited during the cleanup process.
- **Discord RPC**: Various small fixes on Discord Rich Presence behavior.
- **UI**: Various small fixes on animations, sizing, and light/dark theme inconsistencies (including quote styling).

#### Fixes

- **Security - Cookie Leaking**: `/download` and `/info` endpoints no longer forward all raw yt-dlp output. Data is now parsed server-side to prevent cookie exposure.
- **Security - Network Exposure**: Fixed a major issue that could expose the internal server to the network, allowing potentially malicious requests.
- **Server Crash on Close**: Fixed a silent crash occurring when the server instance was closed.
- **`.deb` Package Name**: Fixed incorrect formatting in the `.deb` package filename.
- **Firefox Missing**: Added a UI toast notification when Firefox is not detected on the system.
- **Changelog Popup**: Disabled the automatic changelog popup. The changelog button now redirects to the [changelog page](https://docs.freedomloader.acnolo.fr/changelog). Cache is cleared.

#### Chores

- **Windows PATH**: Freedom Loader is now added to PATH on Windows.
- **Update Preview**: Added a mock update feature for development preview purposes.
- **Logs**: Added small additional logs for debugging purposes.
- **Dev**: Binaries no longer need to be downloaded manually. Run `scripts/fetch-binaries.js` with your OS (`win` or `linux`) and they will be fetched for you.
- **Dependencies**: Upgraded to `electron@45`.

Thanks to @AureCX for his contribution on the project, and to have helped me finding somes major issues right here !

*I guess, it's time to sleep now*