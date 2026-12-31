import { describe, expect, it } from 'vitest';
import type { Equipment } from '../types/equipment.types';
import { filterEquipment, type EquipmentFilters } from './filterEquipment';

const equipment: Equipment[] = [
  {
    id: 1,
    name: 'Dell Server 1',
    type: 'Server',
    manufacturer: 'Dell',
    model: 'PowerEdge R750',
    tag: 'TAG-0001',
    status: 'Active',
    created_at: '2026-12-21T11:14:59.652Z',
  },
  {
    id: 2,
    name: 'Cisco Switch 2',
    type: 'Switch',
    manufacturer: 'Cisco',
    model: 'Nexus 9000',
    tag: 'TAG-0002',
    status: 'Maintenance',
    created_at: '2026-12-21T11:14:59.652Z',
  },
  {
    id: 3,
    name: 'Cisco Server 3',
    type: 'Server',
    manufacturer: 'Cisco',
    model: 'UCS C220',
    tag: 'TAG-0003',
    status: 'Active',
    created_at: '2026-12-21T11:14:59.652Z',
  },
];

const noFilters: EquipmentFilters = {
  tagSearch: '',
  equipmentType: '',
  manufacturer: '',
};

describe('filterEquipment', () => {
  it('returns all items when no filters are selected', () => {
    expect(filterEquipment(equipment, noFilters)).toEqual(equipment);
  });

  it('combines type and manufacturer filters', () => {
    expect(
      filterEquipment(equipment, {
        ...noFilters,
        equipmentType: 'Server',
        manufacturer: 'Cisco',
      }).map((item) => item.id),
    ).toEqual([3]);
  });

  it('matches tags case-insensitively after trimming whitespace', () => {
    expect(
      filterEquipment(equipment, {
        ...noFilters,
        tagSearch: ' tag-0002 ',
      }).map((item) => item.id),
    ).toEqual([2]);
  });

  it('returns no items when no equipment matches the filters', () => {
    expect(
      filterEquipment(equipment, {
        ...noFilters,
        manufacturer: 'HPE',
      }),
    ).toEqual([]);
  });
});
