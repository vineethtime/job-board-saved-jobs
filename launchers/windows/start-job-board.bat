
@echo off
setlocal

cd /d "%~dp0..\.."

where node >nul 2>&1
if errorlevel 1 (
    powershell -NoProfile -Command "Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show('Node.js 20 or newer is required. Please install Node.js first.','Job Board')"
    exit /b 1
)

if exist "%TEMP%\job-board-server.pid" (
    for /f %%P in (%TEMP%\job-board-server.pid) do (
        tasklist /FI "PID eq %%P" | find "node.exe" >nul
        if not errorlevel 1 (
            start "" http://localhost:3000
            exit /b 0
        )
    )
)

powershell -NoProfile -WindowStyle Hidden -Command "$p = Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory '%CD%' -WindowStyle Hidden -PassThru; Set-Content -Path (Join-Path $env:TEMP 'job-board-server.pid') -Value $p.Id"

timeout /t 2 /nobreak >nul
start "" http://localhost:3000

endlocal
