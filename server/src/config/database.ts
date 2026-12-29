import dotenv from 'dotenv';
import { Pool } from 'pg';
import { databaseEnvironmentSchema, loadEnvironment } from './environment.validation.js';

dotenv.config();

const environment = loadEnvironment(databaseEnvironmentSchema, 'database configuration');

const pool = new Pool({
  host: environment.DB_HOST,
  port: environment.DB_PORT,
  database: environment.DB_NAME,
  user: environment.DB_USER,
  password: environment.DB_PASSWORD,
});

export default pool;
