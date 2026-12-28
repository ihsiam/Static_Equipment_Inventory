import type { z } from 'zod';
import type {
  equipmentSchema,
  equipmentStatusSchema,
  equipmentTypeSchema,
} from '../validation/equipment.validation';

export type Equipment = z.infer<typeof equipmentSchema>;

export type EquipmentType = z.infer<typeof equipmentTypeSchema>;

export type EquipmentStatus = z.infer<typeof equipmentStatusSchema>;

export interface EquipmentLoadResult {
  equipment: Equipment[];
  skippedCount: number;
}
