import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

const requiredEnvVariables = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as const;

for (const variable of requiredEnvVariables) {
  if (process.env[variable] === undefined || process.env[variable] === '') {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}

const databasePort = Number(process.env['DB_PORT']);
if (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535) {
  throw new Error('DB_PORT must be an integer between 1 and 65535.');
}

const pool = new Pool({
  host: process.env['DB_HOST'],
  port: databasePort,
  database: process.env['DB_NAME'],
  user: process.env['DB_USER'],
  password: process.env['DB_PASSWORD'],
});

export default pool;
