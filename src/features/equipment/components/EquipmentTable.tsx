import type { Equipment } from '../types/equipment.types';

interface EquipmentTableProps {
  equipment: Equipment[];
}

export function EquipmentTable({ equipment }: EquipmentTableProps) {
  return (
    <div className="table-scroll">
      <table className="equipment-table" aria-label="Equipment">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Type</th>
            <th scope="col">Manufacturer</th>
            <th scope="col">Model</th>
            <th scope="col">Serial number</th>
            <th scope="col">Tag</th>
            <th scope="col">Location</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {equipment.map((item) => (
            <tr key={item.id}>
              <td>
                <span className="equipment-name">{item.name}</span>
              </td>
              <td>{item.type}</td>
              <td>{item.manufacturer}</td>
              <td>{item.model}</td>
              <td>{item.serial_number}</td>
              <td>{item.tag}</td>
              <td>{item.location}</td>
              <td>
                <span className="equipment-status">
                  <span
                    className={`equipment-status__indicator equipment-status__indicator--${item.status.toLowerCase()}`}
                    aria-hidden="true"
                  />
                  {item.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
