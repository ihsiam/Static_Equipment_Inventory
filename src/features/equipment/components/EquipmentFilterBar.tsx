import type { EquipmentFilters } from '../utils/filterEquipment';
import { equipmentTypeSchema, equipmentTypes } from '../validation/equipment.validation';

interface EquipmentFilterBarProps {
  filters: EquipmentFilters;
  manufacturers: string[];
  visibleCount: number;
  totalCount: number;
  onFiltersChange: (filters: EquipmentFilters) => void;
}

export function EquipmentFilterBar({
  filters,
  manufacturers,
  visibleCount,
  totalCount,
  onFiltersChange,
}: EquipmentFilterBarProps) {
  return (
    <div className="filter-bar" aria-label="Equipment filters">
      <label className="filter-control filter-control--tag">
        <span>Tag</span>
        <input
          type="search"
          value={filters.tagSearch}
          onChange={(event) =>
            onFiltersChange({ ...filters, tagSearch: event.currentTarget.value })
          }
          placeholder="Search by tag, e.g. TAG-0001"
        />
      </label>

      <label className="filter-control filter-control--type">
        <span>Type</span>
        <select
          value={filters.equipmentType}
          onChange={(event) => {
            const result = equipmentTypeSchema.safeParse(event.currentTarget.value);
            onFiltersChange({
              ...filters,
              equipmentType: result.success ? result.data : '',
            });
          }}
        >
          <option value="">All types</option>
          {equipmentTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <label className="filter-control filter-control--manufacturer">
        <span>Manufacturer</span>
        <select
          value={filters.manufacturer}
          onChange={(event) =>
            onFiltersChange({ ...filters, manufacturer: event.currentTarget.value })
          }
        >
          <option value="">All manufacturers</option>
          {manufacturers.map((manufacturer) => (
            <option key={manufacturer} value={manufacturer}>
              {manufacturer}
            </option>
          ))}
        </select>
      </label>

      <span className="result-count">
        {visibleCount} of {totalCount} items shown
      </span>
    </div>
  );
}
