@echo off
setlocal
cd /d "%~dp0"
where.exe node.exe >nul 2>&1
if errorlevel 1 (
 echo NEO-SKIN requires Node.js 20 or newer.
 pause
 exit /b 1
)
if /i "%~1"=="--check" (
 node.exe "%~dp0bin\neo-skin.js" start --check
 exit /b
)
node.exe "%~dp0bin\neo-skin.js" start --wait-for-exit
if errorlevel 1 pause
