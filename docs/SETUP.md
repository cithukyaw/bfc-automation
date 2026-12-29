# Setup Guide

This guide will help you set up the BFC Automation application from scratch.

## Prerequisites

1. **Node.js 18+** - [Download](https://nodejs.org/)
2. **PostgreSQL** - Choose one:
   - **Local PostgreSQL**: [Download](https://www.postgresql.org/download/)
   - **Neon (Cloud)**: [Sign up](https://neon.tech/) - Free tier available

## Quick Setup (Recommended)

Run the interactive setup script:

```bash
npm install
npm run setup
```

This will:
- Generate secure secrets
- Create your `.env` file
- Set up admin credentials

Then run the database migration:

```bash
npm run db:migrate
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with your admin credentials.

## Manual Setup

If you prefer to set up manually:

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

Edit `.env` and configure:

#### Database URL

**Option A: Local PostgreSQL**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/bfc_automation?schema=public"
```

Replace `password` with your PostgreSQL password.

**Option B: Neon (Cloud)**
```env
DATABASE_URL="postgresql://[user]:[password]@[endpoint].neon.tech/[dbname]?sslmode=require"
```

Get this from your Neon project dashboard.

#### NextAuth Secret

Generate a secure secret:

```bash
# On Linux/Mac/Windows (Git Bash)
openssl rand -base64 32

# On Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

Add to `.env`:
```env
NEXTAUTH_SECRET="your-generated-secret"
```

#### Admin Password

Generate a password hash:

```bash
node scripts/generate-hash.js
```

Enter your desired password, then copy the hash to `.env`:

```env
ADMIN_USERNAME="admin"
ADMIN_PASSWORD_HASH="$2a$10$..."
```

### 3. Set Up Database

Create the database (if using local PostgreSQL):

```bash
# Using psql
createdb bfc_automation

# Or connect to PostgreSQL and run:
CREATE DATABASE bfc_automation;
```

Run migrations:

```bash
npm run db:migrate
```

This will:
- Create all database tables
- Generate Prisma Client
- Create a migration history

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Sign In

Use the credentials you configured:
- Username: `admin` (or what you set)
- Password: (what you set when generating the hash)

## Troubleshooting

### "Cannot connect to database"

**Check PostgreSQL is running:**
```bash
# Linux/Mac
pg_isready

# Windows (in Services)
Check if PostgreSQL service is running
```

**Verify DATABASE_URL:**
- Check username, password, host, port, and database name
- For local: usually `localhost:5432`
- For Neon: copy exactly from dashboard

### "Invalid credentials" when signing in

The password hash might be incorrect. Regenerate it:

```bash
node scripts/generate-hash.js
```

Copy the new hash to your `.env` file and restart the dev server.

### Prisma errors

Regenerate the Prisma Client:

```bash
npm run db:generate
```

If schema changes:

```bash
npm run db:migrate
```

### Port 3000 already in use

Change the port:

```bash
# Linux/Mac
PORT=3001 npm run dev

# Windows (PowerShell)
$env:PORT=3001; npm run dev
```

## Database Management

### View Data (Prisma Studio)

```bash
npm run db:studio
```

Opens a web interface at [http://localhost:5555](http://localhost:5555)

### Reset Database

**Warning: This deletes all data!**

```bash
npx prisma migrate reset
```

### Create New Migration

After changing `schema.prisma`:

```bash
npm run db:migrate
```

## Production Deployment (Vercel)

1. Push your code to GitHub (don't commit `.env`)

2. Import project to Vercel

3. Add environment variables in Vercel dashboard:
   - `DATABASE_URL` - Your Neon connection string
   - `NEXTAUTH_URL` - Your production URL (e.g., `https://your-app.vercel.app`)
   - `NEXTAUTH_SECRET` - Same or new secret
   - `ADMIN_USERNAME` - Admin username
   - `ADMIN_PASSWORD_HASH` - Admin password hash

4. Deploy

Migrations run automatically on Vercel if you have a postinstall script.

## Next Steps

After successful setup:

1. ✅ You have a working Next.js app
2. ✅ Authentication is configured
3. ✅ Database is connected
4. ✅ You can access the admin dashboard

Ready for **Phase 2**: Database design and **Phase 3**: Topic management!

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run linter |
| `npm run setup` | Interactive environment setup |
| `npm run db:migrate` | Create and run migration |
| `npm run db:push` | Push schema without migration |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:studio` | Open Prisma Studio |
| `node scripts/generate-hash.js` | Generate password hash |

## Support

For issues or questions about:
- **Next.js**: [Next.js Docs](https://nextjs.org/docs)
- **Prisma**: [Prisma Docs](https://www.prisma.io/docs)
- **NextAuth**: [NextAuth Docs](https://next-auth.js.org/)
- **PostgreSQL**: [PostgreSQL Docs](https://www.postgresql.org/docs/)
- **Neon**: [Neon Docs](https://neon.tech/docs/introduction)
