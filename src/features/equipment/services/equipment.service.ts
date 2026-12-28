import type { EquipmentLoadResult } from '../types/equipment.types';
import { frontendEnvironmentSchema } from '../../../config/environment.validation';
import { parseEquipmentData } from '../validation/equipment.parser';

export async function fetchEquipment(): Promise<EquipmentLoadResult> {
  const environmentResult = frontendEnvironmentSchema.safeParse(import.meta.env);
  if (!environmentResult.success) {
    const validationMessages = environmentResult.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid frontend configuration:\n${validationMessages}`);
  }

  const { VITE_EQUIPMENT_JSON_PATH } = environmentResult.data;
  const equipmentPath = `${environmentResult.data.BASE_URL}${VITE_EQUIPMENT_JSON_PATH}`;
  let response: Response;

  try {
    response = await fetch(equipmentPath);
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

  return parseEquipmentData(payload);
}
