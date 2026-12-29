import { describe, expect, it } from 'vitest';
import { parseEquipmentData } from './equipment.parser';
import { equipmentSchema } from './equipment.validation';

const validEquipment = {
  id: 1,
  name: 'Dell Server 1',
  type: 'Server',
  manufacturer: 'Dell',
  model: 'PowerEdge R750',
  tag: 'TAG-0001',
  serial_number: 'SN-000001',
  location: 'Data Center A',
  status: 'Active',
  created_at: '2026-12-21T11:14:59.652Z',
};

describe('parseEquipmentData', () => {
  it('returns valid equipment without skipping records', () => {
    const result = parseEquipmentData({ equipment: [validEquipment] });

    expect(result).toEqual({ equipment: [validEquipment], skippedCount: 0 });
  });

  it('skips invalid equipment records', () => {
    const result = parseEquipmentData({
      equipment: [{ ...validEquipment, status: 'Unknown' }],
    });

    expect(result).toEqual({ equipment: [], skippedCount: 1 });
  });

  it('keeps valid equipment and counts each invalid record', () => {
    const secondValidEquipment = { ...validEquipment, id: 2, tag: 'TAG-0002' };
    const result = parseEquipmentData({
      equipment: [validEquipment, { ...validEquipment, id: 0 }, secondValidEquipment, null],
    });

    expect(result).toEqual({
      equipment: [validEquipment, secondValidEquipment],
      skippedCount: 2,
    });
  });

  it('rejects required text fields that are empty or whitespace-only', () => {
    const requiredTextFields = [
      'name',
      'manufacturer',
      'model',
      'tag',
      'serial_number',
      'location',
    ] as const;

    for (const field of requiredTextFields) {
      for (const value of ['', '   ']) {
        const result = equipmentSchema.safeParse({ ...validEquipment, [field]: value });
        expect(result.success).toBe(false);
      }
    }
  });

  it('strips unknown properties from valid equipment records', () => {
    const result = parseEquipmentData({
      equipment: [{ ...validEquipment, unexpected: 'value' }],
    });

    expect(result).toEqual({ equipment: [validEquipment], skippedCount: 0 });
  });
});
