import { describe, expect, it } from 'vitest';
import { frontendEnvironmentSchema } from './environment.validation';

describe('frontendEnvironmentSchema', () => {
  it('accepts a JSON path relative to the public base', () => {
    const result = frontendEnvironmentSchema.safeParse({
      BASE_URL: '/',
      VITE_EQUIPMENT_JSON_PATH: 'equipment.json',
    });

    expect(result.success).toBe(true);
  });

  it('accepts supported Vite base URL forms', () => {
    const validBaseUrls = ['', './', '/', '/inventory/', 'https://cdn.example.com/assets/'];

    for (const BASE_URL of validBaseUrls) {
      const result = frontendEnvironmentSchema.safeParse({
        BASE_URL,
        VITE_EQUIPMENT_JSON_PATH: 'equipment.json',
      });

      expect(result.success).toBe(true);
    }
  });

  it('rejects malformed or incomplete Vite base URLs', () => {
    const invalidBaseUrls = [
      'not-a-base',
      '/inventory',
      '//cdn.example.com/',
      'https://cdn.example.com',
    ];

    for (const BASE_URL of invalidBaseUrls) {
      const result = frontendEnvironmentSchema.safeParse({
        BASE_URL,
        VITE_EQUIPMENT_JSON_PATH: 'equipment.json',
      });

      expect(result.success).toBe(false);
    }
  });

  it('rejects empty, absolute, escaping, and non-JSON paths', () => {
    const invalidPaths = [
      '',
      '/equipment.json',
      '../equipment.json',
      'data\\equipment.json',
      'https://cdn.example.com/equipment.json',
      'equipment.csv',
    ];

    for (const filePath of invalidPaths) {
      const result = frontendEnvironmentSchema.safeParse({
        BASE_URL: '/',
        VITE_EQUIPMENT_JSON_PATH: filePath,
      });

      expect(result.success).toBe(false);
    }
  });
});
