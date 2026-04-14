require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function fix() {
  const hash = await bcrypt.hash('password', 10);
  await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ('Admin', 'admin@canteen.com', $1, 'admin')
     ON CONFLICT (email) DO UPDATE SET password = $1`,
    [hash]
  );
  console.log('Admin password reset to: password');
  await pool.end();
}

fix().catch(e => { console.error(e.message); process.exit(1); });