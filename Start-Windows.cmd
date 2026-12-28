@echo off
cd /d "%~dp0"
set ASTRO_TELEMETRY_DISABLED=1
where node >nul 2>nul || (echo Install Node.js 24 first & pause & exit /b 1)
if not exist node_modules\astro (
  call npm ci
  if errorlevel 1 (pause & exit /b 1)
)
call npm run edit
pause
