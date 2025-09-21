import type {
  Equipment,
  Department,
  EquipmentFilters,
  MaintenanceRecord,
} from "@/types";
import type {
  MaintenanceScheduleItem,
  MaintenanceRequest,
  MaintenanceStatus,
  MaintenanceItem,
} from "@/types/maintenance";
import type { MaintenanceType } from "@/types/maintenance";
import type { DashboardStats } from "@/types/dashboard";
import type { EquipmentInventoryData } from "@/types/reports";
import type { MaintenanceHistoryData } from "@/types/reports";
import type { DepartmentSummaryData } from "@/types/reports";
import type { WarrantyStatusData } from "@/types/reports";
import type { ActivityLogData } from "@/types/reports";
import type { StatusAnalysisData } from "@/types/reports";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

// Configure axios with base URL
const axiosInstance = axios.create({
  baseURL: API_URL,
});

// Add a custom type for blob responses
interface BlobRequestInit extends RequestInit {
  responseType?: "blob";
}

// Update the fetchApi function to handle blobs
export async function fetchApi<T = any>(
  url: string,
  options?: BlobRequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (options?.responseType === "blob") {
    return response.blob() as Promise<T>;
  }

  // Check if the response is empty
  if (response.status === 204) {
    return {} as T; // Return an empty object for 204 responses
  }

  const data = await response.json().catch(() => {
    throw new Error("Failed to parse JSON response");
  });

  if (!response.ok) {
    throw new Error(data.error || "API Error");
  }

  return data;
}

// Add this helper at the top of the file
function createSearchParams(params?: Record<string, any>): string {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) searchParams.append(key, value.toString());
  });
  return searchParams.toString();
}

export const api = {
  equipment: {
    list: (filters?: EquipmentFilters) => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value.toString());
        });
      }

      return fetchApi<{ data: Equipment[]; total: number }>(
        `/equipment?${params.toString()}`
      );
    },
    create: async (data: FormData) => {
      const response = await fetch(`${API_URL}/equipment`, {
        method: "POST",
        body: data,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create equipment");
      }
      return response.json();
    },
    update: async (id: number, data: FormData) => {
      const response = await fetch(`${API_URL}/equipment/${id}`, {
        method: "PUT",
        body: data,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update equipment");
      }
      return response.json();
    },
    delete: (id: number) => {
      return fetchApi(`/equipment/${id}`, {
        method: "DELETE",
      });
    },
    updateStatus: (id: number, status: string) =>
      fetchApi(`/equipment/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
        headers: {
          "Content-Type": "application/json",
        },
      }),
    getById: (id: number) => fetchApi<Equipment>(`/equipment/${id}`),
  },

  departments: {
    list: (filters?: { search?: string }) => {
      const params = new URLSearchParams();
      if (filters?.search) {
        params.append("search", filters.search);
      }
      return fetchApi<Department[]>(`/departments?${params.toString()}`);
    },
    create: (data: Omit<Department, "id">) =>
      fetchApi<Department>("/departments", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<Omit<Department, "id">>) =>
      fetchApi<Department>(`/departments/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      fetchApi(`/departments/${id}`, {
        method: "DELETE",
      }),
    getById: (id: number) => fetchApi<Department>(`/departments/${id}`),
  },

  maintenance: {
    list: (filters?: { month?: string; department?: string }) => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value.toString());
        });
      }
      return fetchApi<MaintenanceScheduleItem[]>(
        `/maintenance?${params.toString()}`
      );
    },

    getById: (id: string) =>
      fetchApi<MaintenanceScheduleItem>(`/maintenance/${id}`),

    create: (data: {
      date: string;
      status: MaintenanceStatus;
      duration: number;
      equipment_id: string;
      type: string;
      technician: string;
      notes?: string;
    }) => axiosInstance.post("/maintenance", data).then((res) => res.data),

    update: (
      id: string,
      data: Partial<
        Omit<
          MaintenanceScheduleItem,
          "id" | "equipmentName" | "tagNumber" | "department"
        >
      >
    ) =>
      fetchApi<MaintenanceScheduleItem>(`/maintenance/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchApi(`/maintenance/${id}`, {
        method: "DELETE",
      }),

    listByEquipment: (equipmentId: number) =>
      fetchApi<MaintenanceScheduleItem[]>(
        `/maintenance/equipment/${equipmentId}`
      ),

    listHistory: () =>
      fetchApi<MaintenanceScheduleItem[]>("/maintenance/history"),

    listRequests: () =>
      fetchApi<MaintenanceScheduleItem[]>("/maintenance/requests"),

    upcoming: () => fetchApi<MaintenanceItem[]>("/maintenance?upcoming=true"),

    test: () => fetchApi("/maintenance/test"),
  },

  maintenanceRequests: {
    list: (filters?: { status?: string; department?: string }) => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value.toString());
        });
      }
      return fetchApi<MaintenanceRequest[]>(
        `/maintenance-requests?${params.toString()}`
      );
    },

    create: (
      data: Omit<
        MaintenanceRequest,
        | "id"
        | "equipmentName"
        | "tagNumber"
        | "department"
        | "requestedDate"
        | "status"
        | "approvedBy"
        | "approvedDate"
      >
    ) =>
      fetchApi<MaintenanceRequest>("/maintenance-requests", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    updateStatus: (
      id: string,
      status: "approved" | "rejected",
      approvedBy: string
    ) =>
      fetchApi<MaintenanceRequest>(`/maintenance-requests/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, approvedBy }),
      }),

    delete: (id: string) =>
      fetchApi(`/maintenance-requests/${id}`, {
        method: "DELETE",
      }),
  },

  maintenanceTypes: {
    list: () => fetchApi<MaintenanceType[]>("/maintenance-types"),

    create: (data: Omit<MaintenanceType, "id">) =>
      fetchApi<MaintenanceType>("/maintenance-types", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (id: string, data: Partial<Omit<MaintenanceType, "id">>) =>
      fetchApi<MaintenanceType>(`/maintenance-types/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchApi(`/maintenance-types/${id}`, {
        method: "DELETE",
      }),
  },

  dashboard: {
    getStats: () => fetchApi<DashboardStats>("/dashboard/stats"),
  },

  reports: {
    generateInventory: () =>
      fetchApi("/reports/inventory", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateInventoryCSV: () =>
      fetchApi("/reports/inventory/csv", {
        headers: {
          Accept: "text/csv",
        },
        responseType: "blob",
      }),

    generateInventoryExcel: () =>
      fetchApi("/reports/inventory/excel", {
        headers: {
          Accept:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
        responseType: "blob",
      }),

    generateMaintenance: () =>
      fetchApi("/reports/maintenance", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateDepartment: () =>
      fetchApi("/reports/department", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateWarranty: () =>
      fetchApi("/reports/warranty", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateActivities: () =>
      fetchApi("/reports/activities", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateStatusAnalysis: () =>
      fetchApi("/reports/status-analysis", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateStatusAnalysisCSV: () =>
      fetchApi("/reports/status-analysis/csv", {
        headers: {
          Accept: "text/csv",
        },
        responseType: "blob",
      }),

    generateStatusAnalysisExcel: () =>
      fetchApi("/reports/status-analysis/excel", {
        headers: {
          Accept:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
        responseType: "blob",
      }),

    generateDepartmentSummary: () =>
      fetchApi("/reports/department-summary", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateWarrantyStatus: () =>
      fetchApi("/reports/warranty-status", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    generateActivitiesLog: () =>
      fetchApi("/reports/activities-log", {
        headers: {
          Accept: "application/pdf",
        },
        responseType: "blob",
      }),

    preview: (
      reportType: string,
      params?: Record<string, any>
    ): Promise<any> => {
      switch (reportType) {
        case "equipment-inventory":
          return fetchApi<EquipmentInventoryData>(
            "/reports/equipment-inventory/preview"
          );
        case "maintenance-history":
          return fetchApi<MaintenanceHistoryData>(
            `/reports/maintenance-history/preview?${createSearchParams(params)}`
          );
        case "department-summary":
          return fetchApi<DepartmentSummaryData>(
            "/reports/department-summary/preview"
          );
        case "warranty-status":
          return fetchApi<WarrantyStatusData>(
            `/reports/warranty-status/preview?${createSearchParams(params)}`
          );
        case "activities-log":
          return fetchApi<ActivityLogData>(
            `/reports/activities-log/preview?${createSearchParams(params)}`
          );
        case "status-analysis":
          return fetchApi<StatusAnalysisData>(
            "/reports/status-analysis/preview"
          );
        default:
          throw new Error("Invalid report type");
      }
    },
  },
};
