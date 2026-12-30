@echo off
echo Launching WebHarvest Local Mirror...
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  echo Running with Node.js on http://localhost:8080
  node server.js 8080
  goto end
)
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  echo Running with Python on http://localhost:8080
  python serve.py 8080
  goto end
)
echo Please install Node.js or Python to run this mirror.
:end
pause
