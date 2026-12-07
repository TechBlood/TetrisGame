@echo off
cd /d "%~dp0"
call npm install
if errorlevel 1 goto :err
call npm run apk
if errorlevel 1 goto :err
echo.
echo Listo. El APK esta en esta carpeta: Tetris.apk
pause
exit /b 0
:err
echo.
echo Hubo un error. Revisa el mensaje de arriba.
pause
exit /b 1
