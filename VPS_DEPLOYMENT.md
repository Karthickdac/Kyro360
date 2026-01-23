# Kyro 360 - VPS Deployment Guide

## Prerequisites
- Node.js 20.x or higher
- PostgreSQL database
- PM2 (Process Manager)
- Nginx (recommended for reverse proxy)

## Important: Preserving Existing Data

**DO NOT** run `drizzle-kit push --force` on production database with existing data.
Instead, use incremental migrations that only ADD new columns/tables.

## Step 1: Server Setup

```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
npm install -g pm2

# Create logs directory
mkdir -p logs
```

## Step 2: Clone and Install

```bash
# Clone repository
git clone <your-repo-url> kyro360
cd kyro360

# Install dependencies (production only)
npm ci --production=false

# Build the application
npm run build
```

## Step 3: Environment Variables

Create `.env` file with:

```env
DATABASE_URL=postgresql://user:password@host:5432/database
SESSION_SECRET=your-secure-session-secret
NODE_ENV=production
PORT=5000

# SMS Configuration (stored in database system_settings)
# WhatsApp Configuration (stored in database system_settings)
# SMTP Configuration (stored in database system_settings)
# IMAP Configuration (stored in database system_settings)

# Payment Gateway (if using Razorpay)
RAZORPAY_KEY_ID=your-key-id
RAZORPAY_KEY_SECRET=your-key-secret
```

## Step 4: Database Migration (Safe)

For existing databases with data, ONLY add new columns/tables:

```bash
# Check current schema first
npm run db:push

# If there are conflicts, review carefully before using --force
# NEVER drop columns with existing data
```

## Step 5: Start with PM2

```bash
# Start in cluster mode
pm2 start ecosystem.config.cjs --env production

# Save PM2 process list
pm2 save

# Setup PM2 startup script
pm2 startup
```

## Step 6: Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## PM2 Commands

```bash
# View status
pm2 status

# View logs
pm2 logs kyro360

# Restart
pm2 restart kyro360

# Stop
pm2 stop kyro360

# Reload (zero-downtime)
pm2 reload kyro360
```

## Backup Before Deployment

Always backup your database before deployment:

```bash
pg_dump -h host -U user -d database > backup_$(date +%Y%m%d).sql
```

## Troubleshooting

### Port Already in Use
```bash
sudo lsof -i :5000
kill -9 <PID>
```

### Check Logs
```bash
pm2 logs kyro360 --lines 100
```

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check PostgreSQL is running
- Verify firewall allows port 5432

## Performance Optimization

The application runs in PM2 cluster mode using all available CPU cores.
Memory is limited to 500MB per instance with automatic restart.
