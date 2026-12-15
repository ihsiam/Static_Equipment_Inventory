import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import { EquipmentDetailPanel } from './features/equipment/components/EquipmentDetailPanel';
import { EquipmentTable } from './features/equipment/components/EquipmentTable';
import { fetchEquipment } from './features/equipment/services/equipment.service';
import type { Equipment, EquipmentType } from './features/equipment/types/equipment.types';

function App() {
  const [equipment, setEquipment] = useState<Equipment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tagSearch, setTagSearch] = useState('');
  const [selectedType, setSelectedType] = useState<EquipmentType | ''>('');
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const selectedEquipmentButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadEquipment() {
      try {
        const data = await fetchEquipment();
        if (isMounted) {
          setEquipment(data);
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
  const normalizedTagSearch = tagSearch.trim().toLowerCase();
  const visibleEquipment =
    equipment?.filter(
      (item) =>
        (normalizedTagSearch === '' || item.tag.toLowerCase().includes(normalizedTagSearch)) &&
        (selectedType === '' || item.type === selectedType) &&
        (selectedManufacturer === '' || item.manufacturer === selectedManufacturer),
    ) ?? [];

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
        ) : equipment === null ? (
          <section className="state-message" role="status" aria-live="polite">
            Loading equipment…
          </section>
        ) : (
          <section className="equipment-panel" aria-label="Equipment inventory">
            <div className="filter-bar" aria-label="Equipment filters">
              <label className="filter-control filter-control--tag">
                <span>Tag</span>
                <input
                  type="search"
                  value={tagSearch}
                  onChange={(event) => setTagSearch(event.currentTarget.value)}
                  placeholder="Search by tag, e.g. TAG-0001"
                />
              </label>

              <label className="filter-control filter-control--type">
                <span>Type</span>
                <select
                  value={selectedType}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    if (value === '' || value === 'Server' || value === 'Switch') {
                      setSelectedType(value);
                    }
                  }}
                >
                  <option value="">All types</option>
                  <option value="Server">Server</option>
                  <option value="Switch">Switch</option>
                </select>
              </label>

              <label className="filter-control filter-control--manufacturer">
                <span>Manufacturer</span>
                <select
                  value={selectedManufacturer}
                  onChange={(event) => setSelectedManufacturer(event.currentTarget.value)}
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
                {visibleEquipment.length} of {equipment.length} items shown
              </span>
            </div>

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
        )}
      </main>

      {selectedEquipment !== null && (
        <EquipmentDetailPanel equipment={selectedEquipment} onClose={closeDetailPanel} />
      )}
    </>
  );
}

export default App;
