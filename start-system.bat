@echo off
cd /d "%~dp0"
echo Starting Complaint Management System...
echo.

echo Starting Backend Server...
start "Backend Server" powershell -NoExit -Command "cd '%cd%\backend'; node server.js"

echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo Starting Frontend Server...
start "Frontend Server" powershell -NoExit -Command "cd '%cd%\frontend'; npm start"

echo Waiting for frontend to start...
timeout /t 5 /nobreak > nul

echo.
echo System started.
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:5000
echo.
echo Test credentials (after: node seedEnterprise.js in backend folder):
echo   Master Admin: admin / admin123
echo   Administrative Team: ops1 / ops123
echo   Citizen: citizen1 / citizen123
echo   Department example: water_chief / pass123
echo.
pause

start http://localhost:3000
