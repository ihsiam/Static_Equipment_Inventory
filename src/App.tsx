import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import { EquipmentDetailPanel } from './features/equipment/components/EquipmentDetailPanel';
import { EquipmentFilterBar } from './features/equipment/components/EquipmentFilterBar';
import { EquipmentTable } from './features/equipment/components/EquipmentTable';
import { useEquipment } from './features/equipment/hooks/useEquipment';
import type { Equipment } from './features/equipment/types/equipment.types';
import { filterEquipment, type EquipmentFilters } from './features/equipment/utils/filterEquipment';

function App() {
  const { equipment, skippedCount, error, isLoading } = useEquipment();
  const [filters, setFilters] = useState<EquipmentFilters>({
    tagSearch: '',
    equipmentType: '',
    manufacturer: '',
  });
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const selectedEquipmentButton = useRef<HTMLButtonElement | null>(null);

  const closeDetailPanel = useCallback(() => {
    setSelectedEquipment(null);
    requestAnimationFrame(() => {
      if (selectedEquipmentButton.current?.isConnected) {
        selectedEquipmentButton.current.focus();
      }
    });
  }, []);

  useEffect(() => {
    if (selectedEquipment === null) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeDetailPanel();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEquipment, closeDetailPanel]);

  const manufacturers =
    equipment === null ? [] : Array.from(new Set(equipment.map((item) => item.manufacturer)));
  const visibleEquipment = useMemo(
    () => filterEquipment(equipment ?? [], filters),
    [equipment, filters],
  );

  return (
    <>
      <header className="app-header" inert={selectedEquipment !== null}>
        <div className="app-header__title">Equipment inventory</div>
      </header>

      <main className="page-content" inert={selectedEquipment !== null}>
        <h1 className="page-title">Equipment</h1>

        {error ? (
          <section className="state-message state-message--error" role="alert">
            <h2>Unable to load equipment</h2>
            <p>{error}</p>
          </section>
        ) : isLoading || equipment === null ? (
          <section className="state-message" role="status" aria-live="polite">
            Loading equipment…
          </section>
        ) : (
          <>
            {skippedCount > 0 && (
              <p className="validation-message" role="status" aria-live="polite">
                {skippedCount}{' '}
                {skippedCount === 1
                  ? 'record could not be shown because it contains invalid data.'
                  : 'records could not be shown because they contain invalid data.'}
              </p>
            )}
            <section className="equipment-panel" aria-label="Equipment inventory">
              <EquipmentFilterBar
                filters={filters}
                manufacturers={manufacturers}
                visibleCount={visibleEquipment.length}
                totalCount={equipment.length}
                onFiltersChange={setFilters}
              />

              <EquipmentTable
                equipment={visibleEquipment}
                emptyMessage={
                  equipment.length === 0
                    ? 'No equipment records available.'
                    : 'No equipment matches the selected filters.'
                }
                onSelectEquipment={(item, button) => {
                  selectedEquipmentButton.current = button;
                  setSelectedEquipment(item);
                }}
              />
            </section>
          </>
        )}
      </main>

      {selectedEquipment !== null && (
        <EquipmentDetailPanel equipment={selectedEquipment} onClose={closeDetailPanel} />
      )}
    </>
  );
}

export default App;
