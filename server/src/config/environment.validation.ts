import { z } from 'zod';

export const databaseEnvironmentSchema = z.object({
  DB_HOST: z.string().min(1, 'is required.'),
  DB_PORT: z.coerce
    .number()
    .int('must be an integer.')
    .min(1, 'must be between 1 and 65535.')
    .max(65535, 'must be between 1 and 65535.'),
  DB_NAME: z.string().min(1, 'is required.'),
  DB_USER: z.string().min(1, 'is required.'),
  DB_PASSWORD: z.string().min(1, 'is required.'),
});

export const equipmentExportEnvironmentSchema = z.object({
  EQUIPMENT_OUTPUT_DIRECTORY: z.string().trim().min(1, 'is required.'),
  EQUIPMENT_OUTPUT_FILE: z
    .string()
    .trim()
    .min(1, 'is required.')
    .refine(
      (fileName) => !fileName.includes('/') && !fileName.includes('\\'),
      'must be a file name, not a path.',
    )
    .refine((fileName) => fileName.endsWith('.json'), 'must end with .json.'),
});

export function loadEnvironment<T extends z.ZodType>(
  schema: T,
  configurationName: string,
): z.output<T> {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const validationMessages = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    console.error(`Invalid ${configurationName}:\n${validationMessages}`);
    process.exit(1);
  }

  return result.data;
}
