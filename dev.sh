#!/bin/bash
# Development script - start all services locally

echo "🚀 Starting Sourceplane Development Environment"
echo "=============================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Python3 is available
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Error: python3 is required but not found${NC}"
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Error: Node.js is required but not found${NC}"
    exit 1
fi

echo -e "${BLUE}Installing dependencies...${NC}"
npm install

echo -e "\n${YELLOW}Starting services:${NC}"
echo "  - Landing Page: http://localhost:3001"
echo "  - Auth Frontend: http://localhost:3000"
echo "  - Auth Worker: http://localhost:8787"

echo -e "\n${BLUE}Launching services...${NC}\n"

# Kill any existing processes on these ports
pkill -f "http.server 3001" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
pkill -f "wrangler" 2>/dev/null || true

# Start each service in the background
echo -e "${GREEN}▶ Starting Landing Page (port 3001)${NC}"
(cd apps/landing-page && python3 -m http.server 3001 --directory . 2>&1 | sed 's/^/[Landing] /') &
LANDING_PID=$!

echo -e "${GREEN}▶ Starting Auth Frontend (port 3000)${NC}"
(cd apps/auth-frontend && npm run dev 2>&1 | sed 's/^/[Frontend] /') &
FRONTEND_PID=$!

echo -e "${GREEN}▶ Starting Auth Worker (port 8787)${NC}"
(cd services/auth-worker && npm run dev 2>&1 | sed 's/^/[Worker] /') &
WORKER_PID=$!

echo -e "\n${GREEN}✓ All services started!${NC}"
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}\n"

# Wait for all background processes
wait
