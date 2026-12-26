@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 LTS from https://nodejs.org/ and reopen Start-Telo.cmd
 pause
 exit /b 1
)
if not exist "node_modules\@electric-sql\pglite\package.json" call npm ci --ignore-scripts
set TELO_OPEN=1
node server.mjs
pause
