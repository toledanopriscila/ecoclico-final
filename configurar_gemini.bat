@echo off
cd /d "%~dp0"
echo.
echo ==========================================
echo   Configurar chat inteligente de ECOCICLO
echo ==========================================
echo.
echo Clave gratuita en: https://aistudio.google.com/apikey
echo.
set /p GEMINI_KEY=Pega tu clave de Gemini y presiona Enter: 
if "%GEMINI_KEY%"=="" (
  echo No se ingreso ninguna clave.
  pause
  exit /b 1
)
> "backend\.env" echo GEMINI_API_KEY=%GEMINI_KEY%
set "GEMINI_KEY="
echo.
echo Configuracion guardada en backend\.env
echo Ahora ejecuta iniciar_ecociclo.bat (si ya estaba abierto, cerralo y abrilo de nuevo).
pause
