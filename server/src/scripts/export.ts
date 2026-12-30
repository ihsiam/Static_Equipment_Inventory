import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from '../config/database.js';
import {
  equipmentExportEnvironmentSchema,
  loadEnvironment,
} from '../config/environment.validation.js';
import { getErrorMessage } from '../utils/error-message.js';

type EquipmentExportRow = {
  id: number;
  name: string;
  type: string;
  manufacturer: string;
  model: string;
  tag: string;
  status: string;
  created_at: Date;
};

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const serverDirectory = path.resolve(currentDirectory, '../..');
const exportEnvironment = loadEnvironment(
  equipmentExportEnvironmentSchema,
  'equipment export configuration',
);
const outputDirectory = path.resolve(serverDirectory, exportEnvironment.EQUIPMENT_OUTPUT_DIRECTORY);
const outputFile = path.join(outputDirectory, exportEnvironment.EQUIPMENT_OUTPUT_FILE);

function logExportError(context: string, error: unknown, fallbackMessage: string) {
  console.error(context);
  if (process.env.DEBUG_EXPORT_ERRORS === 'true') {
    console.error(getErrorMessage(error));
  } else {
    console.error(fallbackMessage);
  }
}

async function exportEquipment() {
  try {
    const result = await pool.query<EquipmentExportRow>(`
      SELECT
        e.id,
        e.name,
        e.type,
        manufacturers.name AS manufacturer,
        models.name AS model,
        e.tag,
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
    logExportError(
      'Equipment export failed.',
      error,
      'Check the database connection and export path configuration.',
    );
    process.exitCode = 1;
  } finally {
    try {
      await pool.end();
    } catch (error) {
      logExportError(
        'Database connection pool shutdown failed.',
        error,
        'Check that PostgreSQL is available and the connection settings are correct.',
      );
      process.exitCode = 1;
    }
  }
}

exportEquipment();
