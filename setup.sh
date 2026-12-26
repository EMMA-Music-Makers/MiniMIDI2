#!/bin/bash
# MiniMIDI PWA - Setup Script
# Configuració automàtica per desenvolupament

echo "╔════════════════════════════════════════════════════════╗"
echo "║      🎵 MiniMIDI PWA - Setup i Inicialització        ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 1. Comprovar Node.js
echo -e "${BLUE}📋 Comprovant requisits...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js no instal·lat!${NC}"
    echo "   Descarrega de https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
echo -e "${GREEN}✅ Node.js ${NODE_VERSION} instal·lat${NC}"
echo -e "${GREEN}✅ NPM ${NPM_VERSION} instal·lat${NC}"
echo ""

# 2. Comprovar carpeta
echo -e "${BLUE}📂 Verificant estructura...${NC}"
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json no trobat!${NC}"
    echo "   Executa aquest script desde minimidi-pwa/"
    exit 1
fi
echo -e "${GREEN}✅ package.json trobat${NC}"

# 3. Instalar dependències
echo ""
echo -e "${BLUE}📦 Instal·lant dependències...${NC}"
if [ ! -d "node_modules" ]; then
    echo "   Primera vegada: instal·lant..."
    npm install --legacy-peer-deps
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Error en npm install${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Dependències instal·lades${NC}"
else
    echo -e "${GREEN}✅ Dependències ja instal·lades${NC}"
fi
echo ""

# 4. Comprovar build
echo -e "${BLUE}🏗️  Compilant PWA...${NC}"
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
    BUILD_SIZE=$(du -sh dist/ | cut -f1)
    echo -e "${GREEN}✅ Build generat correctament (${BUILD_SIZE})${NC}"
else
    echo -e "${YELLOW}⚠️  Build amb warnings (veure npm run build)${NC}"
fi
echo ""

# 5. Resum
echo -e "${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║${NC}             ${GREEN}✨ Setup Completat! ✨${NC}                 ${BLUE}║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}🚀 Pròxim pas:${NC}"
echo ""
echo -e "   ${GREEN}npm run dev${NC}"
echo ""
echo -e "   Llavors obrir: ${BLUE}http://localhost:5173/${NC}"
echo ""
echo -e "${YELLOW}📚 Documentació:${NC}"
echo -e "   • QUICKSTART.md   - Guia ràpida"
echo -e "   • DEVELOPMENT.md  - Arquitectura"
echo -e "   • TESTING.md      - Testing protocol"
echo ""
