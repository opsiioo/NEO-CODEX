@echo off
cd /d "%~dp0"
node bin\neo-skin.js codex
if errorlevel 1 pause
