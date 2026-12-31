import type { Equipment, EquipmentType } from '../types/equipment.types';

export interface EquipmentFilters {
  tagSearch: string;
  equipmentType: EquipmentType | '';
  manufacturer: string;
}

export function filterEquipment(items: Equipment[], filters: EquipmentFilters): Equipment[] {
  const normalizedTagSearch = filters.tagSearch.trim().toLowerCase();

  return items.filter(
    (item) =>
      (normalizedTagSearch === '' || item.tag.toLowerCase().includes(normalizedTagSearch)) &&
      (filters.equipmentType === '' || item.type === filters.equipmentType) &&
      (filters.manufacturer === '' || item.manufacturer === filters.manufacturer),
  );
}
