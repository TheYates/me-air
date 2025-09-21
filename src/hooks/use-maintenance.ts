import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { MaintenanceScheduleItem, MaintenanceRequest, MaintenanceType, MaintenanceStatus } from "@/types/maintenance";
import { format } from "date-fns";

// Maintenance Schedule Hooks
export function useMaintenanceList() {
  const currentDate = new Date();
  const monthStr = format(currentDate, 'yyyy-MM');
  
  return useQuery({
    queryKey: ['maintenance', monthStr],
    queryFn: () => api.maintenance.list({ month: monthStr })
  });
}

export function useMaintenanceById(id: string) {
  return useQuery({
    queryKey: ['maintenance', id],
    queryFn: () => api.maintenance.getById(id),
    enabled: !!id,
  });
}

export function useMaintenanceByEquipment(equipmentId: number) {
  return useQuery({
    queryKey: ['maintenance', 'equipment', equipmentId],
    queryFn: () => api.maintenance.listByEquipment(equipmentId),
    enabled: !!equipmentId,
  });
}

export function useCreateMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      date: string;
      status: MaintenanceStatus;
      duration: number;
      equipment_id: string;
      type: string;
      technician: string;
      notes?: string;
    }) => api.maintenance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
    },
  });
}

export function useUpdateMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof api.maintenance.update>[1] }) => 
      api.maintenance.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      queryClient.invalidateQueries({ queryKey: ['maintenance', id] });
    },
  });
}

export function useDeleteMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.maintenance.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
    },
  });
}

// Maintenance Requests Hooks
export function useMaintenanceRequestsList(filters?: { status?: string; department?: string }) {
  return useQuery({
    queryKey: ['maintenance-requests', filters],
    queryFn: () => api.maintenanceRequests.list(filters),
  });
}

export function useCreateMaintenanceRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Parameters<typeof api.maintenanceRequests.create>[0]) => 
      api.maintenanceRequests.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] });
    },
  });
}

export function useUpdateMaintenanceRequestStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, approvedBy }: { id: string; status: 'approved' | 'rejected'; approvedBy: string }) => 
      api.maintenanceRequests.updateStatus(id, status, approvedBy),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] });
    },
  });
}

export function useDeleteMaintenanceRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.maintenanceRequests.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] });
    },
  });
}

// Maintenance Types Hooks
export function useMaintenanceTypes() {
  return useQuery({
    queryKey: ['maintenance-types'],
    queryFn: () => api.maintenanceTypes.list(),
  });
}

export function useCreateMaintenanceType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<MaintenanceType, 'id'>) => 
      api.maintenanceTypes.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-types'] });
    },
  });
}

export function useUpdateMaintenanceType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<MaintenanceType, 'id'>> }) => 
      api.maintenanceTypes.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-types'] });
    },
  });
}

export function useDeleteMaintenanceType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.maintenanceTypes.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-types'] });
    },
  });
}

export function useMaintenanceHistory() {
  return useQuery({
    queryKey: ['maintenance', 'history'],
    queryFn: () => api.maintenance.listHistory()
  });
}

export function useMaintenanceRequests() {
  return useQuery({
    queryKey: ['maintenance', 'requests'],
    queryFn: () => api.maintenance.listRequests()
  });
} 