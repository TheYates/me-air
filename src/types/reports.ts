export interface EquipmentInventoryData {
  total: number;
  equipment: {
    id: number;
    tag_number: string;
    name: string;
    department: string;
    status: string;
    manufacturer: string;
    purchase_date: string;
    purchase_cost: number;
  }[];
  statusDistribution: {
    name: string;
    value: number;
  }[];
  departmentDistribution: {
    name: string;
    value: number;
  }[];
}

// Add the maintenance history type
export interface MaintenanceHistoryData {
  total: number;
  records: {
    id: number;
    equipment_name: string;
    tag_number: string;
    type: string;
    status: string;
    date: string;
    technician: string;
    duration: number;
    notes?: string;
  }[];
  monthlyStats: {
    month: string;
    count: number;
    avgDuration: number;
  }[];
  typeDistribution: {
    type: string;
    count: number;
  }[];
}

// Add these types
export interface DepartmentSummaryData {
  departments: {
    id: number;
    name: string;
    total_equipment: number;
    operational_count: number;
    maintenance_count: number;
    value: number;
    equipment_age: number;
  }[];
  statusByDepartment: {
    department: string;
    operational: number;
    maintenance: number;
    broken: number;
  }[];
  valueDistribution: {
    name: string;
    value: number;
  }[];
}

export interface WarrantyStatusData {
  equipment: {
    id: number;
    name: string;
    tag_number: string;
    department: string;
    warranty_expiry: string;
    purchase_date: string;
    warranty_status: 'active' | 'expired' | 'expiring';
    days_remaining: number;
  }[];
  statusDistribution: {
    name: string;
    value: number;
  }[];
  expiringWarranties: {
    month: string;
    count: number;
  }[];
}

export interface ActivityLogData {
  id: number;
  action: string;
  timestamp: string;
  user: string;
  details: string;
}

export interface StatusAnalysisData {
  statusBreakdown: {
    name: string;
    value: number;
  }[];
  trends: {
    status: string;
    averageDuration: string;
  }[];
  statusChangeHistory: {
    month: string;
    count: number;
  }[];
  frequentChanges: {
    from: string;
    to: string;
    count: number;
  }[];
} 