const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter password to hash: ', (password) => {
  if (!password) {
    console.log('Password cannot be empty');
    rl.close();
    return;
  }

  const hash = bcrypt.hashSync(password, 10);
  console.log('\nGenerated hash:');
  console.log(hash);
  console.log('\nAdd this to your .env file as ADMIN_PASSWORD_HASH');
  
  rl.close();
});
