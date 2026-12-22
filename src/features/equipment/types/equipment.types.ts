export const equipmentTypes = ['Server', 'Switch'] as const;

export type EquipmentType = (typeof equipmentTypes)[number];

export const equipmentStatuses = ['Active', 'Maintenance', 'Retired'] as const;

export type EquipmentStatus = (typeof equipmentStatuses)[number];

type FieldDefinition<Value> = {
  isValid: (value: unknown) => value is Value;
  expected: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

const equipmentFields = {
  id: {
    isValid: (value: unknown): value is number =>
      typeof value === 'number' && Number.isFinite(value),
    expected: 'a finite number',
  },
  name: { isValid: isString, expected: 'a string' },
  type: {
    isValid: (value: unknown): value is EquipmentType =>
      equipmentTypes.some((type) => type === value),
    expected: `one of ${equipmentTypes.join(', ')}`,
  },
  manufacturer: { isValid: isString, expected: 'a string' },
  model: { isValid: isString, expected: 'a string' },
  tag: { isValid: isString, expected: 'a string' },
  serial_number: { isValid: isString, expected: 'a string' },
  location: { isValid: isString, expected: 'a string' },
  status: {
    isValid: (value: unknown): value is EquipmentStatus =>
      equipmentStatuses.some((status) => status === value),
    expected: `one of ${equipmentStatuses.join(', ')}`,
  },
  created_at: { isValid: isString, expected: 'a string' },
} satisfies Record<string, FieldDefinition<unknown>>;

type FieldValue<Definition> = Definition extends FieldDefinition<infer Value> ? Value : never;

export type Equipment = {
  [Field in keyof typeof equipmentFields]: FieldValue<(typeof equipmentFields)[Field]>;
};

export function getEquipmentValidationErrors(value: unknown): string[] {
  if (!isRecord(value)) {
    return ['record must be an object'];
  }

  return Object.entries(equipmentFields).flatMap(([field, definition]) =>
    definition.isValid(value[field]) ? [] : [`${field} must be ${definition.expected}`],
  );
}

export function isEquipment(value: unknown): value is Equipment {
  return getEquipmentValidationErrors(value).length === 0;
}

export interface EquipmentPayload {
  equipment: Equipment[];
}
