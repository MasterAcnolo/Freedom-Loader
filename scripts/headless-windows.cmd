@echo off
setlocal

set "FREEDOM_LOADER_PACKAGED=1"
set "FREEDOM_LOADER_HEADLESS=1"
set "FREEDOM_LOADER_RESOURCES=%~dp0.."

"%~dp0node.exe" "%FREEDOM_LOADER_RESOURCES%\app.asar.unpacked\headless.js" %*
exit /b %errorlevel%
