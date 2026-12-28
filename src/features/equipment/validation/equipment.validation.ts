import { z } from 'zod';

export const equipmentTypes = ['Server', 'Switch'] as const;

export const equipmentStatuses = ['Active', 'Maintenance', 'Retired'] as const;

export const equipmentTypeSchema = z.enum(equipmentTypes);

export const equipmentStatusSchema = z.enum(equipmentStatuses);

export const equipmentSchema = z
  .object({
    id: z.number().int().positive(),
    name: z.string().min(1),
    type: equipmentTypeSchema,
    manufacturer: z.string(),
    model: z.string(),
    tag: z.string().refine((tag) => tag.trim().length > 0),
    serial_number: z.string(),
    location: z.string(),
    status: equipmentStatusSchema,
    created_at: z.iso.datetime(),
  })
  .passthrough();
