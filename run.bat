@echo off
setlocal
title TaskFlow - Vite Dev Server (Port 2345)
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Install Node.js from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo.
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)

echo.
echo Starting TaskFlow at http://localhost:2345
echo Press Ctrl+C to stop the server.
echo.

call npm run dev -- --port 2345 --strictPort --bypass-lock
set "EXIT_CODE=%ERRORLEVEL%"

echo.
if not "%EXIT_CODE%"=="0" echo Vite stopped with exit code %EXIT_CODE%.
pause
exit /b %EXIT_CODE%
