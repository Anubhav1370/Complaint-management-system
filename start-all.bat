@echo off
echo Starting E-Grievance Portal - Complete System
echo ==========================================

echo.
echo [1/4] Installing Backend Dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo Error installing backend dependencies!
    pause
    exit /b 1
)

echo.
echo [2/4] Installing Frontend Dependencies...
cd ..\frontend
call npm install
if errorlevel 1 (
    echo Error installing frontend dependencies!
    pause
    exit /b 1
)

echo.
echo [3/4] Seeding Database...
cd ..\backend
call node seedData.js
if errorlevel 1 (
    echo Warning: Database seeding failed, but continuing...
)

echo.
echo [4/4] Starting Servers...
echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && node server.js"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo ==========================================
echo E-Grievance Portal is starting up!
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Test Credentials:
echo Master Admin: anubhav / anubhav@7
echo Student: student_cs1 / student123
echo.
echo Press any key to close this window...
pause >nul



