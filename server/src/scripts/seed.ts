import type { PoolClient } from 'pg';
import pool from '../config/database.js';
import { getErrorMessage } from '../utils/error-message.js';

const manufacturers = ['Dell', 'HPE', 'Cisco', 'Lenovo', 'Juniper'];

const locations = [
  'Data Center A',
  'Data Center B',
  'Server Room 1',
  'Server Room 2',
  'Network Room',
];

type EquipmentType = 'Server' | 'Switch';

type ManufacturerRow = { id: number };

type ModelRow = { id: number; manufacturer: string; model: string };

const models: Array<{ manufacturer: string; name: string; type: EquipmentType }> = [
  { manufacturer: 'Dell', name: 'PowerEdge R750', type: 'Server' },
  { manufacturer: 'Dell', name: 'PowerEdge R650', type: 'Server' },
  { manufacturer: 'HPE', name: 'ProLiant DL380', type: 'Server' },
  { manufacturer: 'HPE', name: 'ProLiant DL360', type: 'Server' },
  { manufacturer: 'Lenovo', name: 'ThinkSystem SR650', type: 'Server' },
  { manufacturer: 'Cisco', name: 'Nexus 9000', type: 'Switch' },
  { manufacturer: 'Cisco', name: 'Catalyst 9300', type: 'Switch' },
  { manufacturer: 'Juniper', name: 'EX Series', type: 'Switch' },
  { manufacturer: 'Juniper', name: 'QFX Series', type: 'Switch' },
];

const modelsByType = {
  Server: models.filter(({ type }) => type === 'Server'),
  Switch: models.filter(({ type }) => type === 'Switch'),
};

const statuses = ['Active', 'Maintenance', 'Retired'];

async function seedDatabase() {
  let client: PoolClient | undefined;
  let transactionStarted = false;
  let releaseError: Error | undefined;

  try {
    client = await pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;

    for (const name of manufacturers) {
      await client.query(
        `INSERT INTO manufacturers (name)
         VALUES ($1)
         ON CONFLICT (name) DO NOTHING`,
        [name],
      );
    }

    for (const model of models) {
      const manufacturerResult = await client.query<ManufacturerRow>(
        'SELECT id FROM manufacturers WHERE name = $1',
        [model.manufacturer],
      );
      const manufacturer = manufacturerResult.rows[0];

      if (manufacturer === undefined) {
        throw new Error(`Manufacturer not found: ${model.manufacturer}`);
      }

      await client.query(
        `INSERT INTO models (manufacturer_id, name)
         VALUES ($1, $2)
         ON CONFLICT (manufacturer_id, name) DO NOTHING`,
        [manufacturer.id, model.name],
      );
    }

    const modelResult = await client.query<ModelRow>(`
      SELECT models.id, manufacturers.name AS manufacturer, models.name AS model
      FROM models
      INNER JOIN manufacturers ON manufacturers.id = models.manufacturer_id
    `);
    const modelMap = new Map<string, number>(
      modelResult.rows.map((row) => [`${row.manufacturer}:${row.model}`, row.id]),
    );

    for (let i = 0; i < 50; i++) {
      const type = i % 2 === 0 ? 'Server' : 'Switch';
      const model = modelsByType[type][Math.floor(i / 2) % modelsByType[type].length];

      if (model === undefined) {
        throw new Error(`No models configured for equipment type: ${type}`);
      }

      const modelId = modelMap.get(`${model.manufacturer}:${model.name}`);

      if (modelId === undefined) {
        throw new Error(`Model not found: ${model.manufacturer} ${model.name}`);
      }

      const location = locations[i % locations.length];
      const status = statuses[i % statuses.length];

      if (location === undefined) {
        throw new Error('No locations configured for equipment.');
      }

      if (status === undefined) {
        throw new Error('No statuses configured for equipment.');
      }

      await client.query(
        `INSERT INTO equipment (
          name,
          type,
          model_id,
          tag,
          serial_number,
          location,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (tag) DO NOTHING`,
        [
          `${model.manufacturer} ${type} ${i + 1}`,
          type,
          modelId,
          `TAG-${String(i + 1).padStart(4, '0')}`,
          `SN-${String(i + 1).padStart(6, '0')}`,
          location,
          status,
        ],
      );
    }

    await client.query('COMMIT');
    transactionStarted = false;

    console.log('Database seeding completed successfully!');
    console.log('Manufacturers:', manufacturers.length);
    console.log('Models:', models.length);
    console.log('Equipment records processed: 50');
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        releaseError =
          rollbackError instanceof Error
            ? rollbackError
            : new Error('Database transaction rollback failed.');
        console.error('Database rollback failed:', getErrorMessage(rollbackError));
      }
    }

    console.error('Database seeding failed:', getErrorMessage(error));
    process.exitCode = 1;
  } finally {
    client?.release(releaseError);
    try {
      await pool.end();
    } catch (error) {
      console.error('Database connection pool shutdown failed:', getErrorMessage(error));
      process.exitCode = 1;
    }
  }
}

seedDatabase();
