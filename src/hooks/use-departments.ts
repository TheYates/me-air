import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Department } from "@/types";

export function useDepartments() {
  return useQuery<Department[]>({
    queryKey: ['departments'],
    queryFn: () => api.departments.list()
  });
}
