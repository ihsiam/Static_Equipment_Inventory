import { z } from 'zod';
import type { EquipmentLoadResult } from '../types/equipment.types';
import { equipmentSchema } from './equipment.validation';

const equipmentCollectionSchema = z.object({
  equipment: z.array(z.unknown()),
});

export function parseEquipmentData(payload: unknown): EquipmentLoadResult {
  const collectionResult = equipmentCollectionSchema.safeParse(payload);
  if (!collectionResult.success) {
    throw new Error('The equipment data response has an unexpected format.');
  }

  const equipment: EquipmentLoadResult['equipment'] = [];
  let skippedCount = 0;

  for (const record of collectionResult.data.equipment) {
    const result = equipmentSchema.safeParse(record);
    if (result.success) {
      equipment.push(result.data);
    } else {
      skippedCount += 1;
    }
  }

  return { equipment, skippedCount };
}
