import { useEffect, useState } from 'react';
import './App.css';
import { EquipmentTable } from './features/equipment/components/EquipmentTable';
import { fetchEquipment } from './features/equipment/services/equipment.service';
import type { Equipment } from './features/equipment/types/equipment.types';

function App() {
  const [equipment, setEquipment] = useState<Equipment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <>
      <header className="app-header">
        <div className="app-header__title">Equipment inventory</div>
      </header>

      <main className="page-content">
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
                <input type="search" placeholder="Search by tag, e.g. TAG-0001" disabled />
              </label>

              <label className="filter-control filter-control--type">
                <span>Type</span>
                <select defaultValue="" disabled>
                  <option value="">All types</option>
                  <option value="Server">Server</option>
                  <option value="Switch">Switch</option>
                </select>
              </label>

              <label className="filter-control filter-control--manufacturer">
                <span>Manufacturer</span>
                <select defaultValue="" disabled>
                  <option value="">All manufacturers</option>
                  {[...new Set(equipment.map((item) => item.manufacturer))].map((manufacturer) => (
                    <option key={manufacturer} value={manufacturer}>
                      {manufacturer}
                    </option>
                  ))}
                </select>
              </label>

              <span className="result-count">
                {equipment.length} {equipment.length === 1 ? 'result' : 'results'}
              </span>
            </div>

            <EquipmentTable equipment={equipment} />
          </section>
        )}
      </main>
    </>
  );
}

export default App;
