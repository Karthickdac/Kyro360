#!/bin/bash

# Kyro 360 Deployment Script
# Run this on your VPS to pull latest changes and restart the app

set -e

echo "========================================="
echo "  Kyro 360 Deployment Script"
echo "========================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo -e "${YELLOW}[1/5] Pulling latest code from Git...${NC}"
git fetch origin
git pull origin main

echo -e "${YELLOW}[2/5] Installing dependencies...${NC}"
npm install --production

echo -e "${YELLOW}[3/5] Building the application...${NC}"
npm run build

echo -e "${YELLOW}[4/5] Running database migrations (if any)...${NC}"
npx drizzle-kit push --force 2>/dev/null || echo "No schema changes to apply"

echo -e "${YELLOW}[5/5] Restarting PM2 processes...${NC}"
pm2 restart all

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}  Deployment completed successfully!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
pm2 status
