import { useEffect, useState } from 'react';
import { fetchEquipment } from '../services/equipment.service';
import type { EquipmentLoadResult } from '../types/equipment.types';

export function useEquipment() {
  const [equipmentResult, setEquipmentResult] = useState<EquipmentLoadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadEquipment() {
      try {
        const result = await fetchEquipment();
        if (isMounted) {
          setEquipmentResult(result);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'An unexpected error occurred while loading equipment.',
          );
        }
      }
    }

    void loadEquipment();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    equipment: equipmentResult?.equipment ?? null,
    skippedCount: equipmentResult?.skippedCount ?? 0,
    error,
    isLoading: equipmentResult === null && error === null,
  };
}
