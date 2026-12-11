@echo off
REM Starts backend (5000), AI service (8000) and frontend (3000) from this folder.
set ROOT=%~dp0
start "Unified Backend" cmd /k "cd /d %ROOT%unified_backend-main\unified_backend-main && npm run dev"
start "Unified AI" cmd /k "cd /d %ROOT%govunified-main\govunified-main && python -m uvicorn ai.app:app --host 0.0.0.0 --port 8000"
start "Unified Frontend" cmd /k "cd /d %ROOT%gov_unified-main\gov_unified-main && npm run dev"
