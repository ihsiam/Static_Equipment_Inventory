import type { Equipment } from '../types/equipment.types';
import { getEquipmentValidationErrors, isEquipment } from '../types/equipment.types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasEquipmentArray(value: unknown): value is { equipment: unknown[] } {
  return isRecord(value) && Array.isArray(value['equipment']);
}

export async function fetchEquipment(): Promise<Equipment[]> {
  let response: Response;

  try {
    response = await fetch(`${import.meta.env.BASE_URL}equipment.json`);
  } catch (error) {
    throw new Error('Could not connect to load equipment data.', { cause: error });
  }

  if (!response.ok) {
    const statusText = response.statusText ? ` ${response.statusText}` : '';
    throw new Error(`Could not load equipment data (HTTP ${response.status}${statusText}).`);
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    throw new Error('The equipment data response is not valid JSON.', { cause: error });
  }

  if (!hasEquipmentArray(payload)) {
    throw new Error('The equipment data response has an unexpected format.');
  }

  const validEquipment: Equipment[] = [];
  const invalidRecords: Array<{ row: number; errors: string[] }> = [];

  payload.equipment.forEach((record, index) => {
    if (isEquipment(record)) {
      validEquipment.push(record);
    } else {
      invalidRecords.push({
        row: index + 1,
        errors: getEquipmentValidationErrors(record),
      });
    }
  });

  if (invalidRecords.length > 0) {
    console.warn(`Skipped ${invalidRecords.length} invalid equipment record(s):`, invalidRecords);
  }

  return validEquipment;
}
