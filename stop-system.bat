@echo off
echo Stopping E-Grievance Portal System...
echo.

echo Stopping all Node.js processes...
taskkill /f /im node.exe 2>nul

echo Stopping all PowerShell windows with our servers...
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq powershell.exe" /fo table /nh') do (
    taskkill /f /pid %%i 2>nul
)

echo.
echo ✅ System Stopped Successfully!
echo.
pause