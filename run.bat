@echo off
REM ============================================================
REM  Rishabh Mishra — Portfolio launcher (Windows)
REM  Double-click this file to start your website.
REM  Then open http://localhost:8000 in your browser.
REM ============================================================
cd /d "%~dp0backend"

REM Create the virtual environment the first time only.
if not exist "venv\" (
  echo Creating virtual environment ^(first run only^)...
  python -m venv venv
  call venv\Scripts\activate.bat
  echo Installing dependencies ^(first run only^)...
  python -m pip install --upgrade pip
  pip install -r requirements.txt
) else (
  call venv\Scripts\activate.bat
)

REM Create .env from the example if it doesn't exist yet.
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo.
  echo  IMPORTANT: open backend\.env and set your ADMIN_PASSWORD before going public.
  echo.
)

echo.
echo  Portfolio running at  http://localhost:8000
echo  Admin dashboard at    http://localhost:8000/admin
echo  Press Ctrl+C to stop.
echo.
python -m uvicorn app:app --host 127.0.0.1 --port 8000
