import { z } from 'zod';

const viteBaseUrlSchema = z.string().refine((baseUrl) => {
  if (baseUrl === '' || baseUrl === './') {
    return true;
  }

  if (baseUrl.startsWith('/')) {
    return (
      !baseUrl.startsWith('//') &&
      baseUrl.endsWith('/') &&
      !baseUrl.includes('\\') &&
      !baseUrl.split('/').includes('..') &&
      !/[?#]/.test(baseUrl)
    );
  }

  try {
    const url = new URL(baseUrl);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      baseUrl.endsWith('/') &&
      url.pathname.endsWith('/') &&
      url.search === '' &&
      url.hash === '' &&
      url.username === '' &&
      url.password === ''
    );
  } catch {
    return false;
  }
}, 'must be /, ./, a root-relative path ending in /, or an absolute HTTP(S) URL ending in /.');

export const frontendEnvironmentSchema = z.object({
  BASE_URL: viteBaseUrlSchema,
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
