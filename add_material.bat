@echo off
title AXIOM - Smart AI Material Ingestor
color 0E

echo ===================================================================
echo             AXIOM - SMART AI MATERIAL INGESTOR                    
echo   Tarik dan Lepas (Drag-and-Drop) Video / Dokumen / Soal ke Sini   
echo ===================================================================
echo.

if "%~1"=="" (
    echo [PETUNJUK] Anda dapat men-drag file video / PDF / MD langsung ke atas file .bat ini.
    echo Atau ketik / paste path file di bawah ini:
    echo.
    set /p INPUT_PATH="Path File: "
    python "%~dp0ingest_material.py" "%INPUT_PATH%"
) else (
    python "%~dp0ingest_material.py" "%~1"
)

echo.
pause
