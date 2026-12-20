// Creates the inventory_db database if it does not exist yet.
// Usage: npm run db:create
require('dotenv').config();
const { Client } = require('pg');

(async () => {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres', // connect to the default DB first
  });

  try {
    await client.connect();
    const dbName = process.env.DB_NAME;
    const { rows } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
    if (rows.length) {
      console.log(`Database "${dbName}" already exists`);
    } else {
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`Database "${dbName}" created`);
    }
  } catch (err) {
    console.error('Could not create database:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
})();
