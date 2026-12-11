@echo off
cd /d "%~dp0"
node bin\neo-skin.js preview
if errorlevel 1 pause
