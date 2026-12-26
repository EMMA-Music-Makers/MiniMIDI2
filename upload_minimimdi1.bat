@echo off
REM ================================================================
REM  🎵 MiniMIDI 1 - Firmware Upload Script
REM  Automatized Arduino IDE Upload
REM ================================================================

setlocal enabledelayedexpansion

cls
echo.
echo ════════════════════════════════════════════════════════════════
echo   🚀 MiniMIDI 1 - Firmware Upload Script
echo ════════════════════════════════════════════════════════════════
echo.

REM Definir rutas
set SKETCH_PATH=D:\Personal\Arduino\MiniMIDI\MiniMIDI\MiniMIDI.ino
set BOARD=esp32:esp32:esp32s3
set PORT=COM3
set BAUD=921600

echo 📋 Configuración:
echo.
echo   Sketch: %SKETCH_PATH%
echo   Board:  %BOARD%
echo   Port:   %PORT%
echo   Speed:  %BAUD%
echo.

REM Buscar Arduino CLI
echo 🔍 Buscando Arduino CLI...
echo.

for %%A in (
    "C:\Program Files\Arduino IDE\arduino-cli.exe"
    "C:\Program Files (x86)\Arduino IDE\arduino-cli.exe"
    "%USERPROFILE%\AppData\Local\Programs\Arduino IDE\arduino-cli.exe"
) do (
    if exist %%A (
        set ARDUINO_CLI=%%A
        echo ✅ Encontrado: !ARDUINO_CLI!
        goto found_cli
    )
)

echo ❌ Arduino CLI no encontrado
echo.
echo 💡 Solución: Abrir Arduino IDE manualmente
echo.
echo Pasos:
echo   1. Abrir Arduino IDE
echo   2. File → Open
echo   3. Seleccionar: %SKETCH_PATH%
echo   4. Tools → Board → ESP32-S3 Dev Module
echo   5. Tools → Port → %PORT%
echo   6. Tools → Upload Speed → %BAUD%
echo   7. Sketch → Upload
echo.
pause
exit /b 1

:found_cli
echo.
echo 📤 Iniciando upload...
echo.

REM Verificar que el puerto existe
echo 🔌 Verificando puerto %PORT%...

REM Intentar upload
"%ARDUINO_CLI%" upload -p %PORT% --fqbn %BOARD% "%SKETCH_PATH%"

if errorlevel 1 (
    echo.
    echo ❌ Upload falló
    echo.
    echo 💡 Soluciones:
    echo   1. Verificar que el puerto es correcto (%PORT%)
    echo   2. Prémer botón BOOT en MiniMIDI mientras se hace upload
    echo   3. Intentar de nuevo
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ Upload completado!
echo.
echo 📊 Próximos pasos:
echo   1. Obrir Serial Monitor (115200)
echo   2. Veure: ✅ ESP-NOW configurat i llest.
echo   3. Obrir PWA Console (F12)
echo   4. Veure: TELEMETRY 1 ... (después 1-2 seg)
echo.
pause
