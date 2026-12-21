@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if not exist "node.exe" (
  echo Preparing Math Summoner...
  powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $zip=Join-Path $PWD 'runtime.zip'; if ([BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([IO.File]::ReadAllBytes($zip))).Replace('-','') -ne '60C943B0C8E0DC628F3E97248E52E2F076C2E193FF924CB412C83D13E0FA01D2') {throw 'Invalid runtime.zip. Download and extract the game again.'}; Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory($zip,$PWD.Path)"
  if errorlevel 1 goto failed
)
".\node.exe" server.cjs
if not errorlevel 1 exit /b 0
:failed
echo Game could not start. Please extract the complete ZIP to a writable folder.
pause
exit /b 1
