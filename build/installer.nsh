!macro customInstall
  SetShellVarContext all

  FileOpen $1 "$INSTDIR\freedom-loader.cmd" w
  FileWrite $1 '@echo off$\r$\n"$INSTDIR\Freedom Loader.exe" %*$\r$\n'
  FileClose $1

  FileOpen $1 "$INSTDIR\freedom-loader-headless.cmd" w
  FileWrite $1 '@echo off$\r$\ncall "$INSTDIR\resources\headless\start-headless.cmd" %*$\r$\n'
  FileClose $1

  nsExec::ExecToLog 'powershell -NoProfile -ExecutionPolicy Bypass -Command "$$p = [Environment]::GetEnvironmentVariable(\"Path\", \"Machine\"); $$parts = $$p -split \";\" | Where-Object { $$_ -and $$_ -ne \"$INSTDIR\" }; [Environment]::SetEnvironmentVariable(\"Path\", (($$parts + \"$INSTDIR\") -join \";\"), \"Machine\")"'

  MessageBox MB_YESNO|MB_ICONQUESTION "Start Freedom Loader Headless automatically on login?" /SD IDNO IDNO skip_autostart
    nsExec::ExecToLog 'schtasks /Create /SC ONLOGON /RL HIGHEST /TN "FreedomLoaderHeadless" /TR "\"$INSTDIR\resources\headless\start-headless.cmd\"" /F'
  skip_autostart:
!macroend

!macro customUnInstall
  SetShellVarContext all

  Delete "$INSTDIR\freedom-loader.cmd"
  Delete "$INSTDIR\freedom-loader-headless.cmd"

  nsExec::ExecToLog 'powershell -NoProfile -ExecutionPolicy Bypass -Command "$$p = [Environment]::GetEnvironmentVariable(\"Path\", \"Machine\"); $$parts = $$p -split \";\" | Where-Object { $$_ -and $$_ -ne \"$INSTDIR\" }; [Environment]::SetEnvironmentVariable(\"Path\", ($$parts -join \";\"), \"Machine\")"'
  nsExec::ExecToLog 'schtasks /Delete /TN "FreedomLoaderHeadless" /F'
!macroend