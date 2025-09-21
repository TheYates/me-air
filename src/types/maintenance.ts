export type MaintenanceTypeValue = 'preventive' | 'repair' | 'calibration' | 'inspection'
export type MaintenanceStatus = 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
export type MaintenanceRequestStatus = 'pending' | 'approved' | 'rejected'

export interface MaintenanceScheduleItem {
  id: string
  equipment_id: string
  equipment_name: string
  tag_number: string
  department: string
  date: string | Date
  type: string
  technician: string
  duration: number
  status: MaintenanceStatus
  notes?: string
}

export interface MaintenanceRequest {
  id: string
  equipmentId: string
  equipmentName: string
  tagNumber: string
  department: string
  requestedBy: string
  requestedDate: Date
  type: string
  priority: 'low' | 'medium' | 'high'
  description: string
  status: MaintenanceRequestStatus
  approvedBy?: string
  approvedDate?: Date
  notes?: string
}

export interface MaintenanceFormValues {
  equipmentId: string
  type: string
  date: Date
  technician: string
  duration: number
  notes?: string
}

export interface MaintenanceType {
  id: string;
  name: string;
  color: string;
  created_at?: string;
  updated_at?: string;
}

export interface MaintenanceItem {
  id: number;
  equipment_name: string;
  due_date: string;
  equipment_id: number;
} 