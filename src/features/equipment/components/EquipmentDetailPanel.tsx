import type { Equipment } from '../types/equipment.types';

interface EquipmentDetailPanelProps {
  equipment: Equipment;
  onClose: () => void;
}

const createdAtFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
  timeZoneName: 'short',
});

function formatCreatedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : createdAtFormatter.format(date);
}

export function EquipmentDetailPanel({ equipment, onClose }: EquipmentDetailPanelProps) {
  const statusClassName = equipment.status.toLowerCase();

  return (
    <div className="detail-layer">
      <div
        className="detail-overlay"
        role="presentation"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <aside
          className="detail-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="equipment-detail-title"
          onKeyDown={(event) => {
            if (event.key !== 'Tab') {
              return;
            }

            const focusableElements = event.currentTarget.querySelectorAll<HTMLElement>(
              'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (event.shiftKey && document.activeElement === firstElement) {
              event.preventDefault();
              lastElement?.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
              event.preventDefault();
              firstElement?.focus();
            }
          }}
        >
          <div className="detail-panel__header">
            <h2 id="equipment-detail-title">{equipment.name}</h2>
            <button className="detail-panel__close" type="button" onClick={onClose} autoFocus>
              Close
            </button>
          </div>

          <dl className="detail-list">
            <div className="detail-list__row">
              <dt>ID</dt>
              <dd>{equipment.id}</dd>
            </div>
            <div className="detail-list__row">
              <dt>Type</dt>
              <dd>{equipment.type}</dd>
            </div>
            <div className="detail-list__row">
              <dt>Status</dt>
              <dd>
                <span className="detail-status">
                  <span
                    className={`equipment-status__indicator equipment-status__indicator--${statusClassName}`}
                    aria-hidden="true"
                  />
                  {equipment.status}
                </span>
              </dd>
            </div>
            <div className="detail-list__row">
              <dt>Manufacturer</dt>
              <dd>{equipment.manufacturer}</dd>
            </div>
            <div className="detail-list__row">
              <dt>Model</dt>
              <dd>{equipment.model}</dd>
            </div>
            <div className="detail-list__row">
              <dt>Tag</dt>
              <dd>{equipment.tag}</dd>
            </div>
            <div className="detail-list__row">
              <dt>Serial number</dt>
              <dd>{equipment.serial_number}</dd>
            </div>
            <div className="detail-list__row">
              <dt>Location</dt>
              <dd>{equipment.location}</dd>
            </div>
            <div className="detail-list__row">
              <dt>Created at</dt>
              <dd>{formatCreatedAt(equipment.created_at)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
