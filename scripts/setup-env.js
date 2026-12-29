const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('=== BFC Automation Environment Setup ===\n');

function generateSecret() {
  return crypto.randomBytes(32).toString('base64');
}

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function setup() {
  // Generate NEXTAUTH_SECRET
  const nextAuthSecret = generateSecret();
  console.log('✓ Generated NEXTAUTH_SECRET');

  // Ask for database URL
  const dbUrl = await askQuestion('\nEnter your PostgreSQL DATABASE_URL (or press Enter for default local): ');
  const databaseUrl = dbUrl.trim() || 'postgresql://postgres:password@localhost:5432/bfc_automation?schema=public';

  // Ask for admin username
  const username = await askQuestion('\nEnter admin username (default: admin): ');
  const adminUsername = username.trim() || 'admin';

  // Ask for admin password
  const password = await askQuestion('\nEnter admin password: ');
  if (!password) {
    console.log('\n❌ Password cannot be empty');
    rl.close();
    return;
  }

  const adminPasswordHash = bcrypt.hashSync(password, 10);
  console.log('\n✓ Generated password hash');

  // Create .env content
  const envContent = `# Database
DATABASE_URL="${databaseUrl}"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="${nextAuthSecret}"

# Admin Credentials
ADMIN_USERNAME="${adminUsername}"
ADMIN_PASSWORD_HASH="${adminPasswordHash}"

# API Keys (to be added in later phases)
# GOOGLE_AI_API_KEY=""
# CLOUDFLARE_R2_ACCESS_KEY_ID=""
# CLOUDFLARE_R2_SECRET_ACCESS_KEY=""
# CLOUDFLARE_R2_BUCKET_NAME=""
# CLOUDFLARE_R2_ENDPOINT=""
# META_PAGE_ACCESS_TOKEN=""
# META_PAGE_ID=""
# CRON_SECRET=""
`;

  const envPath = path.join(process.cwd(), '.env');
  fs.writeFileSync(envPath, envContent);

  console.log('\n✓ Created .env file');
  console.log('\n=== Setup Complete! ===');
  console.log('\nNext steps:');
  console.log('1. Verify DATABASE_URL in .env is correct');
  console.log('2. Run: npm run db:migrate');
  console.log('3. Run: npm run dev');
  console.log('4. Open: http://localhost:3000');
  console.log(`5. Login with username: ${adminUsername}`);

  rl.close();
}

setup().catch((error) => {
  console.error('Error:', error);
  rl.close();
});
