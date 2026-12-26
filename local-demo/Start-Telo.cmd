@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 LTS from https://nodejs.org/ and reopen Start-Telo.cmd
 pause
 exit /b 1
)
if not exist "node_modules\@electric-sql\pglite\package.json" call npm ci --ignore-scripts
if errorlevel 1 goto :fail
if not exist "embedded.js" (
 pushd sdk
 call npm ci --legacy-peer-deps --ignore-scripts
 if errorlevel 1 (
  popd
  goto :fail
 )
 node build.mjs
 if errorlevel 1 (
  popd
  goto :fail
 )
 popd
)
set TELO_OPEN=1
node server.mjs
pause

exit /b 0
:fail
echo Dependency or SDK build failed. Check the error above.
pause
exit /b 1
