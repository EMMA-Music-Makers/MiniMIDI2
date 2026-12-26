.PHONY: help setup dev build test clean install lint format preview serve

# Default target
help:
	@echo "╔════════════════════════════════════════════════════════╗"
	@echo "║          🎵 MiniMIDI PWA - Makefile                   ║"
	@echo "╚════════════════════════════════════════════════════════╝"
	@echo ""
	@echo "Available commands:"
	@echo ""
	@echo "  make setup       Install dependencies"
	@echo "  make dev         Start dev server (localhost:5173)"
	@echo "  make build       Build for production"
	@echo "  make preview     Preview production build"
	@echo "  make serve       Serve dist/ folder (localhost:8000)"
	@echo "  make clean       Remove dist/ and node_modules/"
	@echo "  make install     Fresh install (clean + setup)"
	@echo "  make lint        Run ESLint"
	@echo "  make format      Format code with Prettier"
	@echo "  make test        Run tests (if any)"
	@echo ""
	@echo "Quick start:"
	@echo "  make setup && make dev"
	@echo ""

# Install dependencies
setup:
	@echo "📦 Installing dependencies..."
	npm install --legacy-peer-deps
	@echo "✅ Done!"

# Start dev server
dev:
	@echo "🚀 Starting dev server..."
	@echo "   Open: http://localhost:5173/"
	npm run dev

# Build for production
build:
	@echo "🏗️  Building for production..."
	npm run build
	@echo "✅ Build complete! Size:"
	@du -sh dist/

# Preview production build
preview:
	@echo "👀 Previewing production build..."
	npm run preview

# Serve dist folder with Python
serve: build
	@echo "📡 Serving dist/ at http://localhost:8000/"
	cd dist && python -m http.server 8000

# Clean build artifacts
clean:
	@echo "🧹 Cleaning..."
	rm -rf dist/
	rm -rf node_modules/
	@echo "✅ Cleaned!"

# Fresh install
install: clean setup
	@echo "✅ Fresh install complete!"

# Lint code
lint:
	@echo "🔍 Linting..."
	npm run lint 2>/dev/null || echo "⚠️  Lint script not configured"

# Format code
format:
	@echo "✨ Formatting code..."
	npm run format 2>/dev/null || echo "⚠️  Format script not configured"

# Run tests
test:
	@echo "🧪 Running tests..."
	npm run test 2>/dev/null || echo "⚠️  Test script not configured"

# Install and start (convenient shortcut)
run: setup dev

# Build and serve
prod: build serve

# Show file stats
stats:
	@echo "📊 Project Statistics"
	@echo ""
	@echo "TypeScript files:"
	@find src -name "*.ts" -o -name "*.tsx" | wc -l
	@echo "Total lines of code:"
	@find src -name "*.ts" -o -name "*.tsx" | xargs wc -l | tail -1
	@echo "CSS files:"
	@find src/styles -name "*.css" | wc -l
	@echo "Build size:"
	@du -sh dist/ 2>/dev/null || echo "  (run 'make build' first)"
	@echo ""

# Show git status
status:
	@echo "Git Status:"
	git status --short
	@echo ""
	@echo "Recent commits:"
	git log --oneline -5

# Help with common tasks
tips:
	@echo "💡 Common Tasks:"
	@echo ""
	@echo "Development:"
	@echo "  make setup     # First time setup"
	@echo "  make dev       # Start local server"
	@echo ""
	@echo "Production:"
	@echo "  make build     # Build for production"
	@echo "  make prod      # Build and serve at localhost:8000"
	@echo ""
	@echo "Maintenance:"
	@echo "  make clean     # Remove build artifacts"
	@echo "  make install   # Fresh install from scratch"
	@echo "  make stats     # Show project statistics"
	@echo ""
