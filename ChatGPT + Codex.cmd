@echo off
setlocal
cd /d "%~dp0"
where.exe node.exe >nul 2>&1
if errorlevel 1 (
 echo NEO-SKIN requires Node.js 20 or newer.
 pause
 exit /b 1
)
set "NEO_CLI=%~dp0bin\neo-skin.js"
powershell.exe -NoProfile -NonInteractive -Command "Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList (([char]34).ToString()+$env:NEO_CLI+[char]34+' start --ui') -WindowStyle Hidden"
if errorlevel 1 pause
