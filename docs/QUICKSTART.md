# Quick Start Guide

Get BFC Automation running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL (local or Neon account)

## Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Quick Setup (Recommended)

```bash
npm run setup
```

This interactive script will:
- Generate secure secrets
- Create your `.env` file  
- Set up admin credentials

Just answer the prompts:
1. Database URL (or press Enter for default)
2. Admin username (or press Enter for "admin")
3. Admin password (required)

### 3. Create Database

**If using local PostgreSQL:**
```bash
createdb bfc_automation
```

**If using Neon:** Skip this step - database already exists.

### 4. Run Migration

```bash
npm run db:migrate
```

Enter a name when prompted (e.g., "init").

### 5. Start Server

```bash
npm run dev
```

### 6. Open Browser

Go to: http://localhost:3000

Click "Go to Dashboard" and sign in with your credentials.

## That's It!

You now have:
- ✅ A running Next.js application
- ✅ PostgreSQL database with tables
- ✅ Admin authentication
- ✅ Protected dashboard

## Troubleshooting

**"Cannot connect to database"**
- Check PostgreSQL is running
- Verify DATABASE_URL in `.env`

**"Invalid credentials"**  
- Run: `node scripts/generate-hash.js`
- Copy new hash to `.env`
- Restart server

**Port 3000 in use**
```bash
# Windows PowerShell
$env:PORT=3001; npm run dev

# Linux/Mac
PORT=3001 npm run dev
```

## Next Steps

Read [SETUP.md](./SETUP.md) for detailed instructions.

See [plan.md](./plan.md) for the full implementation roadmap.
