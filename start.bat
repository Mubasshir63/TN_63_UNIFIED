@echo off
TITLE UNIFIED App - Launch Manager
echo ================================================================
echo  UNIFIED Gov Platform - Full Stack Launch Script
echo ================================================================
echo.

echo [1/4] Checking PostgreSQL status...
where pg_isready >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    pg_isready -h localhost -p 5432 -U postgres >nul 2>nul
    if %ERRORLEVEL% NEQ 0 (
        echo [WARNING] PostgreSQL might not be running on port 5432.
    ) else (
        echo PostgreSQL is running.
    )
) else (
    echo [INFO] pg_isready tool not in PATH. Assuming PostgreSQL is started.
)
echo.

echo [2/4] Starting Express Backend on port 5000...
start "UNIFIED Backend" /min cmd /c "cd /d d:\Users\Admin\Downloads\UNIFIED\unified_backend-main\unified_backend-main && npm run dev"
echo Backend starting...
timeout /t 5 >nul

echo [3/4] Starting FastAPI AI Module on port 8000...
start "UNIFIED AI" /min cmd /c "cd /d d:\Users\Admin\Downloads\UNIFIED\govunified-main\govunified-main && python -m uvicorn ai.app:app --host 0.0.0.0 --port 8000 --reload"
echo AI module starting...
timeout /t 5 >nul

echo [4/4] Starting React Frontend on port 3000...
start "UNIFIED Frontend" /min cmd /c "cd /d d:\Users\Admin\Downloads\UNIFIED\gov_unified-main\gov_unified-main && npm run dev"
echo Frontend starting...
timeout /t 4 >nul

echo.
echo ================================================================
echo  All services are starting. Open your browser at:
echo  http://localhost:3000
echo.
echo  Backend API:  http://localhost:5000/api
echo  AI Service:   http://localhost:8000
echo  API Docs:     http://localhost:8000/docs
echo.
echo  Default Login:
echo    Email:    mubasshir.mohamed@gov.in
echo    Password: unified
echo    (or)
echo    Email:    hisham.mohamed@gov.in
echo    Password: unified
echo ================================================================
start http://localhost:3000
pause
