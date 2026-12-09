
@echo off
setlocal

REM Get the project directory
set "PROJECT_DIR=%~dp0..\.."
for %%I in ("%PROJECT_DIR%") do set "PROJECT_DIR=%%~fI"

cd /d "%PROJECT_DIR%" || exit /b 1

set "PORT=3000"
set "URL=http://localhost:%PORT%"

REM Check whether Node.js is installed
where node >nul 2>&1
if errorlevel 1 (
    echo Node.js 20 or newer is required.
    pause
    exit /b 1
)

REM Check whether the Job Board is already running
curl.exe -fsS "%URL%/api/jobs" >nul 2>&1
if not errorlevel 1 (
    start "" "%URL%"
    exit /b 0
)

REM Start Node.js server silently in the background
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command ^
    "Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory '%PROJECT_DIR%' -WindowStyle Hidden -RedirectStandardOutput '%PROJECT_DIR%\job-board.log' -RedirectStandardError '%PROJECT_DIR%\job-board-error.log'"

REM Wait for the server to become available
for /L %%i in (1,1,30) do (
    curl.exe -fsS "%URL%/api/jobs" >nul 2>&1
    if not errorlevel 1 (
        start "" "%URL%"
        exit /b 0
    )
    timeout /t 1 /nobreak >nul
)

echo Job Board failed to start.
echo Check job-board.log and job-board-error.log.
pause
exit /b 1
