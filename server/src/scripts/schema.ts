import { readFile } from 'node:fs/promises';
import pool from '../config/database.js';
import { getErrorMessage } from '../utils/error-message.js';

async function createSchema() {
  try {
    const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf-8');
    await pool.query(schema);
    console.log('Database schema is ready.');
  } catch (error) {
    console.error('Database schema setup failed:', getErrorMessage(error));
    process.exitCode = 1;
  } finally {
    try {
      await pool.end();
    } catch (error) {
      console.error('Database connection pool shutdown failed:', getErrorMessage(error));
      process.exitCode = 1;
    }
  }
}

void createSchema();
