@echo off
setlocal

set ELECTRON_RUN_AS_NODE=1
set "GITEA_DESKTOP_EXE=%~dp0..\..\..\GiteaDesktop.exe"
if not exist "%GITEA_DESKTOP_EXE%" set "GITEA_DESKTOP_EXE=%~dp0..\..\..\GiteaDesktop-dev.exe"
call "%GITEA_DESKTOP_EXE%" "%~dp0..\cli.js" %*

endlocal
