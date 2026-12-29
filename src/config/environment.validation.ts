import { z } from 'zod';

export const frontendEnvironmentSchema = z.object({
  VITE_EQUIPMENT_JSON_PATH: z
    .string()
    .trim()
    .min(1, 'is required.')
    .refine(
      (filePath) =>
        !filePath.startsWith('/') &&
        !filePath.includes('\\') &&
        !/^[a-z][a-z\d+.-]*:/i.test(filePath) &&
        !filePath.split('/').includes('..'),
      'must be a relative path inside the public directory.',
    )
    .refine((filePath) => filePath.endsWith('.json'), 'must end with .json.'),
});
