@echo off
setlocal
echo -------------------------------------------------------------
echo AI CAREER INTELLIGENCE SYSTEM - AUTOMATED RUNTIME STARTUP
echo -------------------------------------------------------------

:: 0. Clean up existing processes (Windows taskkill)
echo [STREAMS] Clearing legacy process bindings...
FOR /F "tokens=5" %%P IN ('netstat -ano ^| findstr :8000') DO taskkill /F /PID %%P >nul 2>&1
FOR /F "tokens=5" %%P IN ('netstat -ano ^| findstr :5173') DO taskkill /F /PID %%P >nul 2>&1

:: 1. Navigate to backend and start in a new window
echo [STREAMS] Initializing Predictive Backend Engine...
start cmd /k "cd backend && python -m uvicorn app.main:app --reload"

:: 2. Wait for backend to warm up
timeout /t 5 /nobreak >nul

:: 3. Navigate to frontend and start in a new window
echo [STREAMS] Initializing High-Fidelity UI Interface...
start cmd /k "cd frontend && npm run dev"

echo -------------------------------------------------------------
echo SUCCESS: All systems active.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo -------------------------------------------------------------
pause
