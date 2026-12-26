#Requires -Version 5.1
<#
.SYNOPSIS
    Automatized MiniMIDI 1 Firmware Upload Script
    
.DESCRIPTION
    Script to upload firmware to MiniMIDI 1 via Arduino CLI
    Automatically detects Arduino IDE and uploads the sketch
    
.NOTES
    Author: MiniMIDI Setup
    Version: 1.0
#>

[CmdletBinding()]
param()

# Colors
$ErrorColor = "Red"
$SuccessColor = "Green"
$WarningColor = "Yellow"
$InfoColor = "Cyan"

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "   🚀 MiniMIDI 1 - Firmware Upload Script" -ForegroundColor Magenta
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

# Configuration
$SketchPath = "D:\Personal\Arduino\MiniMIDI\MiniMIDI\MiniMIDI.ino"
$Board = "esp32:esp32:esp32s3"
$Port = "COM3"
$Baud = "921600"

Write-Host "📋 Configuration:" -ForegroundColor $InfoColor
Write-Host ""
Write-Host "  Sketch: $SketchPath"
Write-Host "  Board:  $Board"
Write-Host "  Port:   $Port"
Write-Host "  Speed:  $Baud"
Write-Host ""

# Verify sketch exists
if (-not (Test-Path $SketchPath)) {
    Write-Host "❌ Error: Sketch not found!" -ForegroundColor $ErrorColor
    Write-Host "   Path: $SketchPath" -ForegroundColor $ErrorColor
    exit 1
}
Write-Host "✅ Sketch found" -ForegroundColor $SuccessColor
Write-Host ""

# Search for Arduino CLI
Write-Host "🔍 Searching for Arduino CLI..." -ForegroundColor $InfoColor
Write-Host ""

$arduinoCliPaths = @(
    "C:\Program Files\Arduino IDE\arduino-cli.exe",
    "C:\Program Files (x86)\Arduino IDE\arduino-cli.exe",
    "$env:USERPROFILE\AppData\Local\Programs\Arduino IDE\arduino-cli.exe",
    "C:\Program Files\Arduino IDE 2\arduino-cli.exe"
)

$arduinoCliFound = $false
$arduinoCliPath = ""

foreach ($path in $arduinoCliPaths) {
    if (Test-Path $path) {
        Write-Host "✅ Found: $path" -ForegroundColor $SuccessColor
        $arduinoCliPath = $path
        $arduinoCliFound = $true
        break
    }
}

if (-not $arduinoCliFound) {
    Write-Host "⚠️  Arduino CLI not found" -ForegroundColor $WarningColor
    Write-Host ""
    Write-Host "💡 Fallback: Manual Arduino IDE Upload" -ForegroundColor $InfoColor
    Write-Host ""
    Write-Host "Steps:" -ForegroundColor $InfoColor
    Write-Host "  1. Open Arduino IDE"
    Write-Host "  2. File → Open"
    Write-Host "  3. Select: $SketchPath"
    Write-Host "  4. Tools → Board → ESP32-S3 Dev Module"
    Write-Host "  5. Tools → Port → $Port"
    Write-Host "  6. Tools → Upload Speed → $Baud"
    Write-Host "  7. Sketch → Upload"
    Write-Host ""
    Write-Host "Press Enter to open Arduino IDE..." -ForegroundColor $WarningColor
    Read-Host
    
    # Try to launch Arduino IDE
    $arduinoIdeExe = Get-ChildItem -Path "C:\Program Files" -Recurse -Filter "arduino*" -ErrorAction SilentlyContinue | Where-Object { $_.Extension -eq ".exe" } | Select-Object -First 1
    if ($arduinoIdeExe) {
        Start-Process -FilePath $arduinoIdeExe.FullName -ArgumentList $SketchPath
    } else {
        Write-Host "❌ Arduino IDE executable not found" -ForegroundColor $ErrorColor
    }
    exit 1
}

Write-Host ""
Write-Host "📤 Starting upload..." -ForegroundColor $InfoColor
Write-Host ""

# Perform upload
try {
    & $arduinoCliPath upload -p $Port --fqbn $Board $SketchPath
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Upload completed successfully!" -ForegroundColor $SuccessColor
        Write-Host ""
        Write-Host "📊 Next Steps:" -ForegroundColor $InfoColor
        Write-Host "  1. Open Serial Monitor (115200)"
        Write-Host "  2. Look for: ✅ ESP-NOW configurat i llest."
        Write-Host "  3. Open PWA Console (F12)"
        Write-Host "  4. Look for: TELEMETRY 1 ... (after 1-2 sec)"
        Write-Host ""
    } else {
        Write-Host "❌ Upload failed with exit code: $LASTEXITCODE" -ForegroundColor $ErrorColor
        Write-Host ""
        Write-Host "💡 Troubleshooting:" -ForegroundColor $WarningColor
        Write-Host "  1. Verify port is correct ($Port)"
        Write-Host "  2. Hold BOOT button during upload"
        Write-Host "  3. Try again"
        Write-Host ""
        exit 1
    }
}
catch {
    Write-Host "❌ Error: $_" -ForegroundColor $ErrorColor
    exit 1
}

Write-Host ""
Write-Host "Press Enter to exit..." -ForegroundColor $InfoColor
Read-Host
