import { z } from 'zod';

export const equipmentTypes = ['Server', 'Switch'] as const;

export const equipmentStatuses = ['Active', 'Maintenance', 'Retired'] as const;

export const equipmentTypeSchema = z.enum(equipmentTypes);

export const equipmentStatusSchema = z.enum(equipmentStatuses);

const requiredTextSchema = z.string().refine((value) => value.trim().length > 0);

export const equipmentSchema = z.object({
  id: z.number().int().positive(),
  name: requiredTextSchema,
  type: equipmentTypeSchema,
  manufacturer: requiredTextSchema,
  model: requiredTextSchema,
  tag: requiredTextSchema,
  serial_number: requiredTextSchema,
  location: requiredTextSchema,
  status: equipmentStatusSchema,
  created_at: z.iso.datetime(),
});
