@echo off
setlocal
cd /d "%~dp0"
title ECOCICLO
echo.
echo ==========================================
echo   ECOCICLO - Instalando e iniciando
echo ==========================================
echo.

rem ---------- Python ----------
set "PY="
where py >nul 2>nul && set "PY=py -3"
if not defined PY where python >nul 2>nul && set "PY=python"
if not defined PY (
  echo [ERROR] No se encontro Python.
  echo Instalalo desde https://www.python.org/downloads/ y marca "Add Python to PATH".
  pause
  exit /b 1
)

rem ---------- Entorno virtual y dependencias de Python ----------
if not exist ".venv\Scripts\python.exe" (
  echo Creando entorno virtual de Python...
  %PY% -m venv .venv
  if errorlevel 1 goto :error
)
echo Instalando dependencias de Python...
".venv\Scripts\python.exe" -m pip install -q -r backend\requirements.txt
if errorlevel 1 goto :error

rem ---------- Frontend ----------
where npm >nul 2>nul
if errorlevel 1 (
  if exist "frontend\dist\index.html" (
    echo [AVISO] No se encontro Node.js. Se usa la interfaz ya compilada.
    goto :clave
  )
  echo [ERROR] No se encontro Node.js. Instalalo desde https://nodejs.org ^(version LTS^) y volve a abrir este archivo.
  pause
  exit /b 1
)
pushd frontend
if not exist "node_modules" (
  echo Instalando dependencias de la interfaz ^(la primera vez tarda un poco^)...
  call npm install --no-audit --no-fund
  if errorlevel 1 ( popd & goto :error )
)
echo Compilando la interfaz...
call npm run build
if errorlevel 1 ( popd & goto :error )
popd

rem ---------- Clave de Gemini (solo la primera vez) ----------
:clave
set "HAS_KEY="
if exist "backend\.env" findstr /b /c:"GEMINI_API_KEY=" "backend\.env" >nul && set "HAS_KEY=1"
if not defined HAS_KEY (
  echo.
  echo Para que el chat responda cualquier tema necesitas una clave GRATUITA de Gemini:
  echo   1. Entra a https://aistudio.google.com/apikey
  echo   2. Crea una clave y copiala
  echo.
  set "GEMINI_KEY="
  set /p GEMINI_KEY=Pega tu clave y presiona Enter ^(o Enter solo para omitir^): 
)
if defined GEMINI_KEY >"backend\.env" echo GEMINI_API_KEY=%GEMINI_KEY%

rem ---------- Iniciar ----------
echo.
echo Iniciando ECOCICLO en http://127.0.0.1:3000  ^(para cerrar, cerra esta ventana^)
start "" cmd /c "timeout /t 3 >nul & start http://127.0.0.1:3000"
".venv\Scripts\python.exe" backend\app.py
pause
exit /b 0

:error
echo.
echo [ERROR] Algo fallo durante la instalacion. Revisa los mensajes de arriba.
pause
exit /b 1
