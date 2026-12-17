const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

// Create connection pool for MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'manager',
  database: process.env.DB_NAME || 'online_voting_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test database connectivity
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Database connected successfully via pool.');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('💡 Hint: Ensure MySQL server is running and database "online_voting_db" is created.');
  }
};

testConnection();

module.exports = pool;
