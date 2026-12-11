@echo off
cd /d "%~dp0"
node bin\neo-skin.js bridge
if errorlevel 1 pause
