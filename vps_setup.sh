#!/bin/bash

# Kyro 360 VPS Setup Script
# Run this after unzipping the deployment package

echo "=== Kyro 360 VPS Setup ==="

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "ERROR: DATABASE_URL environment variable is not set!"
    echo ""
    echo "Please set it first. Example:"
    echo "export DATABASE_URL='postgresql://username:password@localhost:5432/kyro360'"
    echo ""
    exit 1
fi

echo "1. Installing dependencies..."
npm install --legacy-peer-deps

echo ""
echo "2. Importing database..."
psql "$DATABASE_URL" < db_backup.sql

echo ""
echo "3. Building application..."
npm run build

echo ""
echo "4. Restarting PM2..."
pm2 restart kyro360 || pm2 start npm --name kyro360 -- start

echo ""
echo "=== Setup Complete! ==="
echo "Your app should now be running at www.kyro360.com"
