import pool from '../config/database.js';

const manufacturers = ['Dell', 'HPE', 'Cisco', 'Lenovo', 'Juniper'];

const locations = [
  'Data Center A',
  'Data Center B',
  'Server Room 1',
  'Server Room 2',
  'Network Room',
];

const serverModels = [
  'PowerEdge R750',
  'ProLiant DL380',
  'ThinkSystem SR650',
  'PowerEdge R650',
  'ProLiant DL360',
];

const switchModels = ['Catalyst 9300', 'Nexus 9000', 'Aruba 2930F', 'EX4300', 'Catalyst 9200'];

const statuses = ['Active', 'Maintenance', 'Retired'];

async function seedDatabase() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert manufacturers without creating duplicates.
    for (const name of manufacturers) {
      await client.query(
        `INSERT INTO manufacturers (name)
         VALUES ($1)
         ON CONFLICT (name) DO NOTHING`,
        [name],
      );
    }

    // Get manufacturer IDs.
    const manufacturerResult = await client.query('SELECT id, name FROM manufacturers');

    const manufacturerMap = new Map<string, number>(
      manufacturerResult.rows.map((manufacturer: { id: number; name: string }) => [
        manufacturer.name,
        manufacturer.id,
      ]),
    );

    // Generate 50 equipment records.
    for (let i = 0; i < 50; i++) {
      const type = i % 2 === 0 ? 'Server' : 'Switch';
      const manufacturerName = manufacturers[i % manufacturers.length];

      const models = type === 'Server' ? serverModels : switchModels;

      const manufacturerId = manufacturerMap.get(manufacturerName);

      if (manufacturerId === undefined) {
        throw new Error(`Manufacturer not found: ${manufacturerName}`);
      }

      await client.query(
        `INSERT INTO equipment (
          name,
          type,
          manufacturer_id,
          model,
          tag,
          serial_number,
          location,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (tag) DO NOTHING`,
        [
          `${manufacturerName} ${type} ${i + 1}`,
          type,
          manufacturerId,
          models[i % models.length],
          `TAG-${String(i + 1).padStart(4, '0')}`,
          `SN-${String(i + 1).padStart(6, '0')}`,
          locations[i % locations.length],
          statuses[i % statuses.length],
        ],
      );
    }

    await client.query('COMMIT');

    console.log('Database seeding completed successfully!');
    console.log('Manufacturers:', manufacturers.length);
    console.log('Equipment records processed: 50');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();
