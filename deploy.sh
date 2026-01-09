#!/bin/bash
# Comprehensive deployment script for all Sourceplane apps

set -e

echo "🚀 Sourceplane Multi-App Deployment"
echo "===================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check environment
if [ -z "$ENVIRONMENT" ]; then
    echo -e "${YELLOW}⚠️  No ENVIRONMENT specified, defaulting to staging${NC}"
    ENVIRONMENT="staging"
fi

echo -e "${BLUE}Environment: $ENVIRONMENT${NC}"

# Step 1: Build all apps
echo -e "\n${BLUE}Step 1: Building all applications...${NC}"
npm run build

# Step 2: Deploy landing page
echo -e "\n${BLUE}Step 2: Deploying landing page...${NC}"
if [ "$ENVIRONMENT" = "production" ]; then
    wrangler pages deploy apps/landing-page/dist --project-name=sourceplane
else
    wrangler pages deploy apps/landing-page/dist --project-name=sourceplane-staging
fi

echo -e "${GREEN}✓ Landing page deployed${NC}"

# Step 3: Deploy auth worker
echo -e "\n${BLUE}Step 3: Deploying auth worker...${NC}"
cd services/auth-worker
if [ "$ENVIRONMENT" = "production" ]; then
    npm run deploy:production
else
    npm run deploy
fi
cd ../..

echo -e "${GREEN}✓ Auth worker deployed${NC}"

# Step 4: Summary
echo -e "\n${BLUE}Deployment Summary${NC}"
echo "===================="
echo -e "${GREEN}✓ Landing Page${NC} - https://sourceplane.ai"
echo -e "${GREEN}✓ Auth Frontend${NC} - https://console.sourceplane.ai"
echo -e "${GREEN}✓ Auth Worker${NC} - https://auth.sourceplane.ai"

echo -e "\n${GREEN}🎉 All applications deployed successfully!${NC}"
