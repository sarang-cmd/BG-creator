@echo off
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish.ps1"
if errorlevel 1 (
  echo.
  echo Publishing failed. Review the message above.
  pause
  exit /b 1
)
endlocal
