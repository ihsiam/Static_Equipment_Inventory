export type EquipmentType = 'Server' | 'Switch';

export type EquipmentStatus = 'Active' | 'Maintenance' | 'Retired';

export interface Equipment {
  id: number;
  name: string;
  type: EquipmentType;
  manufacturer: string;
  model: string;
  tag: string;
  serial_number: string;
  location: string;
  status: EquipmentStatus;
  created_at: string;
}

export interface EquipmentPayload {
  equipment: Equipment[];
}
