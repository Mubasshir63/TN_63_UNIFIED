@echo off
TITLE UNIFIED - Database Setup
echo ================================================================
echo  UNIFIED - Database Schema Push + Seed
echo ================================================================
echo.

cd /d d:\Users\Admin\Downloads\UNIFIED\unified_backend-main\unified_backend-main

echo [Step 1] Pushing Prisma schema to PostgreSQL...
npx prisma db push
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] prisma db push failed. Check DATABASE_URL in .env
    pause
    exit /b
)
echo Schema pushed successfully.
echo.

echo [Step 2] Seeding initial data (community centers, parking, events, volunteer drives)...
npx ts-node --esm src/seed.ts
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Seed script had errors. Some tables may already have data.
)
echo Seed complete.
echo.

echo ================================================================
echo  Database is ready! Run start.bat to launch the application.
echo ================================================================
pause
