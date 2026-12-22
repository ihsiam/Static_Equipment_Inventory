import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from '../config/database.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

const outputDirectory = path.resolve(currentDirectory, '../../../public');
const outputFile = path.join(outputDirectory, 'equipment.json');

async function exportEquipment() {
  try {
    const result = await pool.query(`
      SELECT
        e.id,
        e.name,
        e.type,
        manufacturers.name AS manufacturer,
        models.name AS model,
        e.tag,
        e.serial_number,
        e.location,
        e.status,
        e.created_at
      FROM equipment e
      INNER JOIN models ON e.model_id = models.id
      INNER JOIN manufacturers ON models.manufacturer_id = manufacturers.id
      ORDER BY e.id ASC
    `);

    await fs.mkdir(outputDirectory, { recursive: true });

    const exportData = {
      equipment: result.rows,
    };

    await fs.writeFile(outputFile, JSON.stringify(exportData, null, 2), 'utf-8');

    console.log('Equipment export completed successfully!');
    console.log(`Total equipment exported: ${result.rowCount}`);
    console.log(`Output file: ${outputFile}`);
  } catch (error) {
    console.error('Equipment export failed:', error);
    process.exitCode = 1;
  } finally {
    try {
      await pool.end();
    } catch (error) {
      console.error('Database connection pool shutdown failed:', error);
      process.exitCode = 1;
    }
  }
}

exportEquipment();
