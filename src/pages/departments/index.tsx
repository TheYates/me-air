import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DepartmentForm } from "./department-form";
import { DepartmentList } from "./department-list";
import { DepartmentFilters } from "./department-filters";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { ViewToggle } from "@/pages/equipment/view-toggle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DepartmentFilters {
  search?: string;
}

export function DepartmentsPage() {
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<{ id: number; name: string }>();
  const [departmentToDelete, setDepartmentToDelete] = useState<{ id: number; name: string } | null>(null);
  const [filters, setFilters] = useState<DepartmentFilters>({});

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['departments', filters],
    queryFn: () => api.departments.list(filters),
  });

  function handleEdit(department: { id: number; name: string }) {
    setSelectedDepartment(department);
    setIsFormOpen(true);
  }

  async function handleDelete(id: number) {
    try {
      await api.departments.delete(id);
      toast.success("Department deleted successfully");
      refetch();
    } catch (error: any) {
      if (error?.response?.status === 500 && error?.response?.data?.includes('foreign key constraint')) {
        toast.error(
          "Cannot delete department because it has equipment assigned to it. Please reassign or remove the equipment first."
        );
      } else {
        toast.error("Failed to delete department");
      }
    } finally {
      setDepartmentToDelete(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Departments</h1>
        <div className="flex items-center gap-4">
          <ViewToggle value={viewMode} onValueChange={(v) => setViewMode(v as "list" | "grid")} />
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Department
          </Button>
        </div>
      </div>

      <DepartmentFilters 
        filters={filters}
        onFilterChange={setFilters}
      />

      <DepartmentList
        departments={data || []}
        isLoading={isLoading}
        viewMode={viewMode}
        onEdit={handleEdit}
        onDelete={(department) => setDepartmentToDelete(department)}
      />

      <DepartmentForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        department={selectedDepartment}
        onSuccess={() => {
          refetch();
          setSelectedDepartment(undefined);
        }}
      />

      <AlertDialog open={!!departmentToDelete} onOpenChange={() => setDepartmentToDelete(null)}>
        <AlertDialogContent> 
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              <div className="space-y-2">
                <p>
                  Are you sure you want to delete{" "}
                  <span className="font-semibold">{departmentToDelete?.name}</span>?
                </p>
                <p className="text-destructive">
                  Warning: This department cannot be deleted if it has any equipment assigned to it. 
                  Please reassign or remove all equipment from this department first.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => departmentToDelete && handleDelete(departmentToDelete.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
} 