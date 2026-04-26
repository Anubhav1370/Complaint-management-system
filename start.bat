@echo off
echo Starting E-Grievance Portal...
echo.

echo Starting Backend Server...
start "Backend" cmd /k "cd /d %~dp0backend && node server.js"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo Servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to close this window...
pause >nul

