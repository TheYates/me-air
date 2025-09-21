export type { Equipment } from './equipment';

export interface Department {
  id: number;
  name: string;
  description?: string;
  manager?: string;
  contact_number?: string;
  email?: string;
  sub_units?: string[];
}

export interface EquipmentFilters {
  search?: string;
  department?: number;
  unit?: number;
  status?: string;
  page?: number;
  limit?: number;
}

export interface MaintenanceRecord {
  id: number;
  equipment_id: number;
  type: 'preventive' | 'repair' | 'inspection';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  date: string;
  technician: string;
  notes: string;
  cost?: number;
}