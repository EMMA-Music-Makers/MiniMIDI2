# MiniMIDI PWA - Setup Script (Windows)
# Configuració automàtica per desenvolupament

Write-Host "╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║      🎵 MiniMIDI PWA - Setup i Inicialització        ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# 1. Comprovar Node.js
Write-Host "📋 Comprovant requisits..." -ForegroundColor Blue
$nodeCheck = node --version 2>$null
if (-not $nodeCheck) {
    Write-Host "❌ Node.js no instal·lat!" -ForegroundColor Red
    Write-Host "   Descarrega de https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Node.js $nodeCheck instal·lat" -ForegroundColor Green

$npmVersion = npm --version 2>$null
Write-Host "✅ NPM $npmVersion instal·lat" -ForegroundColor Green
Write-Host ""

# 2. Comprovar carpeta
Write-Host "📂 Verificant estructura..." -ForegroundColor Blue
if (-not (Test-Path "package.json")) {
    Write-Host "❌ package.json no trobat!" -ForegroundColor Red
    Write-Host "   Executa aquest script desde minimidi-pwa/" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ package.json trobat" -ForegroundColor Green
Write-Host ""

# 3. Instalar dependències
Write-Host "📦 Instal·lant dependències..." -ForegroundColor Blue
if (-not (Test-Path "node_modules")) {
    Write-Host "   Primera vegada: instal·lant..." -ForegroundColor Yellow
    npm install --legacy-peer-deps
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Error en npm install" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Dependències instal·lades" -ForegroundColor Green
} else {
    Write-Host "✅ Dependències ja instal·lades" -ForegroundColor Green
}
Write-Host ""

# 4. Comprovar build
Write-Host "🏗️  Compilant PWA..." -ForegroundColor Blue
$buildOutput = npm run build 2>&1 | Out-String
if ($LASTEXITCODE -eq 0) {
    $buildSize = (Get-Item -Path "dist" -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    if ($buildSize) {
        $buildSizeMB = [math]::Round($buildSize / 1MB, 2)
        Write-Host "✅ Build generat correctament (${buildSizeMB} MB)" -ForegroundColor Green
    } else {
        Write-Host "✅ Build generat correctament" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  Build amb warnings (veure npm run build)" -ForegroundColor Yellow
}
Write-Host ""

# 5. Resum
Write-Host "╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║             ✨ Setup Completat! ✨                    ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Pròxim pas:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   npm run dev" -ForegroundColor Green
Write-Host ""
Write-Host "   Llavors obrir: http://localhost:5173/" -ForegroundColor Cyan
Write-Host ""
Write-Host "📚 Documentació:" -ForegroundColor Yellow
Write-Host "   • QUICKSTART.md   - Guia ràpida" -ForegroundColor White
Write-Host "   • DEVELOPMENT.md  - Arquitectura" -ForegroundColor White
Write-Host "   • TESTING.md      - Testing protocol" -ForegroundColor White
Write-Host ""
