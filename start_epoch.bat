@echo off
title epoch - Explore Python, Optimize Code, Harness AI

node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is required on PATH.
    pause
    exit /b 1
)

python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python 3.10+ is required on PATH.
    pause
    exit /b 1
)

python -c "import fastapi, uvicorn, numpy, pandas, sklearn, scipy" >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing Python backend dependencies...
    python -m pip install -r backend\requirements.txt
)

if not exist "frontend\node_modules\.bin\next.cmd" (
    echo Installing frontend dependencies...
    cd frontend
    call npm.cmd install
    cd ..
)

python bootstrap.py
pause
