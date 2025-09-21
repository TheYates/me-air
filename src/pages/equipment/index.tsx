import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { EquipmentList } from "./equipment-list";
import { EquipmentGrid } from "./equipment-grid";
import { ViewToggle } from "./view-toggle";
import { EquipmentForm } from "./equipment-form";
import { EquipmentFilters } from "./equipment-filters";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Equipment, EquipmentFilters as Filters } from "@/types/equipment";
import { useLocation } from "react-router-dom";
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
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ViewMode = "list" | "grid";

// Page size options
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const DEFAULT_PAGE_SIZE = 20;

export function EquipmentPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment>();
  const [filters, setFilters] = useState<Filters>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const location = useLocation();
  const [equipmentToDelete, setEquipmentToDelete] = useState<Equipment | null>(null);
  const queryClient = useQueryClient();

  // Reset to page 1 when page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [pageSize]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const newFilters: Filters = {};

    if (params.get('status')) {
      newFilters.status = params.get('status')!;
    }
    if (params.get('department')) {
      newFilters.department = Number(params.get('department'));
    }
    if (params.get('warranty') === 'expiring') {
      newFilters.warranty = 'expiring';
    }
    if (params.get('service') === 'due') {
      newFilters.service = 'due';
    }

    setFilters(newFilters);
  }, [location.search]);

  const { data: equipmentData, isLoading } = useQuery({
    queryKey: ['equipment', filters, currentPage, pageSize],
    queryFn: () => api.equipment.list({
      ...filters,
      page: currentPage,
      limit: pageSize
    })
  });

  const equipment = equipmentData?.data || [];
  const totalPages = Math.ceil((equipmentData?.total || 0) / pageSize);

  function handleEdit(equipment: Equipment) {
    setSelectedEquipment(equipment);
    setIsFormOpen(true);
  }

  async function handleDelete(equipment: Equipment) {
    try {
      await api.equipment.delete(equipment.id);
      toast.success("Equipment deleted successfully");
      queryClient.invalidateQueries({ queryKey: ['equipment', filters, currentPage] });
    } catch (error) {
      toast.error("Failed to delete equipment");
    }
  }

  function handleView(equipment: Equipment) {
    setSelectedEquipment(equipment);
    setIsFormOpen(true);
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Equipment</h1>
        <div className="flex items-center gap-4">
          <ViewToggle value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)} />
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Equipment
          </Button>
        </div>
      </div>

      <EquipmentFilters filters={filters} onFilterChange={setFilters} />

      {viewMode === "list" ? (
        <EquipmentList
          equipment={equipment}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      ) : (
        <EquipmentGrid
          equipment={equipment}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
        />
      )}

      {/* Pagination Controls */}
      <div className="flex flex-col items-center gap-2 mt-4">
        <div className="flex items-center gap-4 mb-2">
          <div className="text-sm text-muted-foreground">
            Total equipment: {equipmentData?.total || 0}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Show:</span>
            <Select 
              value={pageSize.toString()} 
              onValueChange={(value) => setPageSize(Number(value))}
            >
              <SelectTrigger className="w-[80px]">
                <SelectValue placeholder={DEFAULT_PAGE_SIZE} />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map(size => (
                  <SelectItem key={size} value={size.toString()}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages || 1}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </Button>
        </div>
      </div>

      <EquipmentForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        equipment={selectedEquipment}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['equipment', filters, currentPage, pageSize] });
          setSelectedEquipment(undefined);
        }}
      />

      <AlertDialog open={!!equipmentToDelete} onOpenChange={() => setEquipmentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the equipment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              if (equipmentToDelete) {
                handleDelete(equipmentToDelete);
                setEquipmentToDelete(null);
              }
            }}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
} 