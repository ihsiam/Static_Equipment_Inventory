import type {
  Equipment,
  EquipmentPayload,
  EquipmentStatus,
  EquipmentType,
} from '../types/equipment.types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEquipmentType(value: unknown): value is EquipmentType {
  return value === 'Server' || value === 'Switch';
}

function isEquipmentStatus(value: unknown): value is EquipmentStatus {
  return value === 'Active' || value === 'Maintenance' || value === 'Retired';
}

function isEquipment(value: unknown): value is Equipment {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value['id'] === 'number' &&
    Number.isFinite(value['id']) &&
    typeof value['name'] === 'string' &&
    isEquipmentType(value['type']) &&
    typeof value['manufacturer'] === 'string' &&
    typeof value['model'] === 'string' &&
    typeof value['tag'] === 'string' &&
    typeof value['serial_number'] === 'string' &&
    typeof value['location'] === 'string' &&
    isEquipmentStatus(value['status']) &&
    typeof value['created_at'] === 'string'
  );
}

function isEquipmentPayload(value: unknown): value is EquipmentPayload {
  return (
    isRecord(value) && Array.isArray(value['equipment']) && value['equipment'].every(isEquipment)
  );
}

export async function fetchEquipment(): Promise<Equipment[]> {
  let response: Response;

  try {
    response = await fetch('/equipment.json');
  } catch (error) {
    throw new Error('Could not connect to load equipment data.', { cause: error });
  }

  if (!response.ok) {
    throw new Error(`Could not load equipment data (HTTP ${response.status}).`);
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    throw new Error('The equipment data response is not valid JSON.', { cause: error });
  }

  if (!isEquipmentPayload(payload)) {
    throw new Error('The equipment data response has an unexpected format.');
  }

  return payload.equipment;
}
