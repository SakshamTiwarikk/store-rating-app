const bcrypt = require('bcryptjs');

// Generate hash for default admin password
const generateHash = async () => {
  const password = 'Admin@123';
  const hash = await bcrypt.hash(password, 10);
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('\nUpdate the SQL file with this hash!');
};

generateHash();