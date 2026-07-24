# FEMS Deployment Guide

## Quick Start

### Prerequisites
- Node.js 18+
- Neon PostgreSQL database
- Vercel account
- GitHub repository

---

## Step 1: Prepare Environment

### Create `.env.local`
```bash
# Database
DATABASE_URL=postgresql://[user]:[password]@[host]/[database]?sslmode=require

# Authentication
BETTER_AUTH_SECRET=$(openssl rand -base64 32)
BETTER_AUTH_URL=http://localhost:3000

# Optional for production
NODE_ENV=development
```

### Generate BETTER_AUTH_SECRET
```bash
# Option 1: openssl
openssl rand -base64 32

# Option 2: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## Step 2: Local Development Setup

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Open http://localhost:3000
```

---

## Step 3: Verify Database Connection

```bash
# The database schema is automatically created:
# - user, session, account, verification (Better Auth)
# - equipment, maintenance, calibration, repair, spareParts
# - usageLog, auditLog, staffUsers, notifications

# Verify connection
pnpm build
```

---

## Step 4: Deploy to Vercel

### Option A: GitHub Integration (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial FEMS deployment"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to vercel.com/dashboard
   - Click "New Project"
   - Select your GitHub repository
   - Import project

3. **Set Environment Variables**
   - In Vercel Dashboard → Settings → Environment Variables
   - Add:
     - `DATABASE_URL` = your Neon connection string
     - `BETTER_AUTH_SECRET` = generated secret (32+ chars)
     - `BETTER_AUTH_URL` = your production URL

4. **Deploy**
   - Vercel will automatically deploy on git push
   - Check deployment status in dashboard

### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables when prompted
# Follow interactive setup

# Production deployment
vercel --prod
```

---

## Step 5: Production Configuration

### Environment Variables (Production)

```env
# Vercel automatically sets these
VERCEL_PROJECT_PRODUCTION_URL=[your-domain]
VERCEL_ENV=production

# You must set these
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=[32-character-secret]
BETTER_AUTH_URL=https://[your-domain].vercel.app
NODE_ENV=production
```

### Domain Setup

1. **Add Custom Domain** (Optional)
   - Vercel Dashboard → Settings → Domains
   - Add your domain
   - Update DNS records

2. **Update BETTER_AUTH_URL**
   - If using custom domain:
     ```
     BETTER_AUTH_URL=https://your-domain.com
     ```

---

## Step 6: Verify Production Deployment

```bash
# Check deployment
vercel list

# View logs
vercel logs [deployment-url]

# Test production build locally
pnpm build
pnpm start
```

---

## Database Setup Details

### Neon PostgreSQL Connection

1. **Create Neon Account**
   - Go to neon.tech
   - Sign up and create project

2. **Get Connection String**
   - Neon Dashboard → Connection String
   - Copy PostgreSQL URL

3. **Format for Vercel**
   ```
   postgresql://[user]:[password]@[host]/[database]?sslmode=require
   ```

### Schema Initialization

The schema is automatically created by Drizzle ORM on first connection:

**Tables created:**
- `user` (Better Auth)
- `session` (Better Auth)
- `account` (Better Auth)
- `verification` (Better Auth)
- `equipment` (FEMS)
- `maintenance` (FEMS)
- `calibration` (FEMS)
- `repair` (FEMS)
- `spareParts` (FEMS)
- `usageLog` (FEMS)
- `auditLog` (FEMS)
- `staffUsers` (FEMS)
- `notifications` (FEMS)

---

## Troubleshooting

### Connection Error: "connect ECONNREFUSED"

**Solution:**
- Verify DATABASE_URL is correct
- Check Neon dashboard for active connection
- Ensure IP is allowlisted (if applicable)

### Auth Error: "BETTER_AUTH_SECRET not set"

**Solution:**
- Generate new secret: `openssl rand -base64 32`
- Add to environment variables
- Redeploy

### Database Schema Missing

**Solution:**
- Schema auto-creates on first connection
- Check database with Neon dashboard
- Verify DATABASE_URL and permissions

### Session Issues After Deployment

**Solution:**
- Ensure BETTER_AUTH_URL matches deployment domain
- Clear browser cookies
- Verify BETTER_AUTH_SECRET is same in all environments

### CORS or Origin Errors

**Solution:**
- Check BETTER_AUTH_URL configuration
- Ensure it matches your actual domain
- Verify trustedOrigins in lib/auth.ts includes production domain

---

## Monitoring & Maintenance

### Check Application Health

```bash
# Vercel dashboard
- Recent deployments
- Error logs
- Performance metrics

# Database health
- Neon dashboard
- Connection count
- Query performance
```

### View Logs

```bash
# Real-time logs
vercel logs --follow

# Error logs
vercel logs --level error

# Specific deployment
vercel logs [deployment-url]
```

### Backup Database

```bash
# Neon automatic backups
- Daily backups enabled by default
- 7-day retention
- Available in Neon dashboard
```

---

## Rollback Procedure

```bash
# If deployment fails:

# 1. View previous deployments
vercel list

# 2. Promote previous deployment
vercel promote [deployment-url]

# Or push a fix and deploy again
git push origin main
```

---

## Performance Optimization

### Enable Caching

Already configured in `next.config.js`:
- Static page caching
- API response caching
- Database query optimization

### Monitor Performance

```bash
vercel analytics [deployment-url]
```

---

## Security Checklist

- ✅ `BETTER_AUTH_SECRET` is 32+ characters
- ✅ `DATABASE_URL` uses SSL connection (`?sslmode=require`)
- ✅ Environment variables are not in git
- ✅ Vercel project is private
- ✅ GitHub repository access is restricted
- ✅ Database backups are enabled
- ✅ Production domain has HTTPS
- ✅ Environment variables are marked as sensitive in Vercel

---

## First-Time Setup Checklist

- [ ] Clone repository
- [ ] Install Node.js 18+
- [ ] Create `.env.local` with database URL
- [ ] Generate BETTER_AUTH_SECRET
- [ ] Run `pnpm install`
- [ ] Run `pnpm dev` and verify app works
- [ ] Run `pnpm build` successfully
- [ ] Create Neon database
- [ ] Set up GitHub repository
- [ ] Connect Vercel project
- [ ] Add environment variables to Vercel
- [ ] Deploy to Vercel
- [ ] Test production deployment
- [ ] Set up custom domain (optional)
- [ ] Enable monitoring and alerts

---

## Support

For deployment issues:

1. Check Vercel deployment logs
2. Verify environment variables
3. Check database connection
4. Review application logs
5. Test locally with production settings

---

## FAQ

**Q: Can I use a different database?**
A: Yes, but update `lib/db/index.ts` and schema accordingly.

**Q: How do I add a custom domain?**
A: Via Vercel Dashboard → Settings → Domains

**Q: Can I deploy without Vercel?**
A: Yes, any Node.js hosting works. Set NODE_ENV=production and run `pnpm build && pnpm start`

**Q: How often are backups taken?**
A: Neon takes daily automatic backups with 7-day retention.

**Q: Can multiple users use the system?**
A: Yes, each user has their own isolated data via userId scoping.

---

## Next Steps After Deployment

1. **Create Test Account**
   - Sign up with test email
   - Verify account works

2. **Add Test Data**
   - Add equipment
   - Schedule maintenance
   - Test all features

3. **Set Up Monitoring**
   - Vercel analytics
   - Database monitoring
   - Error tracking

4. **Plan Backup Strategy**
   - Configure backup frequency
   - Test backup restoration

5. **Share Access**
   - Invite other users
   - Set up roles

---

**Deployment Status:** Ready for production deployment ✅

Visit your live application at your Vercel deployment URL after setup!
