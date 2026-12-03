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
    FileOpen $1 "$INSTDIR\headless-silent.vbs" w
    FileWrite $1 'Set WshShell = CreateObject("WScript.Shell")$\r$\n'
    FileWrite $1 'WshShell.Run """$INSTDIR\resources\headless\start-headless.cmd""", 0, False$\r$\n'
    FileClose $1

    CreateShortCut "$INSTDIR\Freedom Loader Headless.lnk" "wscript.exe" '"$INSTDIR\headless-silent.vbs"' "$INSTDIR\resources\app-icon.ico" 0 SW_SHOWMINIMIZED
    WriteRegStr HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\Run" "FreedomLoaderHeadless" '"$INSTDIR\Freedom Loader Headless.lnk"'
  skip_autostart:
!macroend

!macro customUnInstall
  SetShellVarContext all

  Delete "$INSTDIR\freedom-loader.cmd"
  Delete "$INSTDIR\freedom-loader-headless.cmd"
  Delete "$INSTDIR\headless-silent.vbs"
  Delete "$INSTDIR\Freedom Loader Headless.lnk"

  nsExec::ExecToLog 'powershell -NoProfile -ExecutionPolicy Bypass -Command "$$p = [Environment]::GetEnvironmentVariable(\"Path\", \"Machine\"); $$parts = $$p -split \";\" | Where-Object { $$_ -and $$_ -ne \"$INSTDIR\" }; [Environment]::SetEnvironmentVariable(\"Path\", ($$parts -join \";\"), \"Machine\")"'

  DeleteRegValue HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\Run" "FreedomLoaderHeadless"
  nsExec::ExecToLog 'schtasks /Delete /TN "FreedomLoaderHeadless" /F'
!macroend