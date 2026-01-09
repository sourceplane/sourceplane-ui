#!/bin/bash
# Build script for all Sourceplane apps

set -e

echo "🔨 Building Sourceplane Applications"
echo "===================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}Installing dependencies...${NC}"
npm install

echo -e "\n${BLUE}Building landing page...${NC}"
npm run build:landing
echo -e "${GREEN}✓ Landing page built${NC}"

echo -e "\n${BLUE}Building auth frontend...${NC}"
npm run build:auth-frontend
echo -e "${GREEN}✓ Auth frontend built${NC}"

echo -e "\n${BLUE}Building auth worker...${NC}"
npm run build:auth-worker
echo -e "${GREEN}✓ Auth worker built${NC}"

echo -e "\n${GREEN}🎉 All applications built successfully!${NC}"
