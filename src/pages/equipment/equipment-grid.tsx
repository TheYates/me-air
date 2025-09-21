import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash } from "lucide-react";
import { Equipment } from "@/types/equipment";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Department } from "@/types";
import { api } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface EquipmentGridProps {
  equipment: Equipment[];
  isLoading: boolean;
  onEdit: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
  onView: (equipment: Equipment) => void;
}

export function EquipmentGrid({ equipment, isLoading, onEdit, onDelete, onView }: EquipmentGridProps) {
  const { data: departments } = useQuery<Department[]>({
    queryKey: ['departments'],
    queryFn: () => api.departments.list()
  });

  const queryClient = useQueryClient();

  const statusOptions = [
    { value: 'operational', label: 'Operational' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'broken', label: 'Broken' },
    { value: 'retired', label: 'Retired' },
  ];

  const handleStatusChange = async (equipment: Equipment, newStatus: string) => {
    try {
      await api.equipment.updateStatus(equipment.id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusStyles = (status: string) => {
    const styles = {
      operational: 'bg-green-50 text-green-700 ring-green-600/20 hover:bg-green-100',
      maintenance: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20 hover:bg-yellow-100',
      broken: 'bg-red-50 text-red-700 ring-red-600/20 hover:bg-red-100',
      retired: 'bg-gray-50 text-gray-700 ring-gray-600/20 hover:bg-gray-100'
    };
    return styles[status as keyof typeof styles] || styles.retired;
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle><Skeleton className="h-6 w-[200px]" /></CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[100px]" />
              </div>
              <div className="flex justify-between">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[100px]" />
              </div>
              <div className="flex justify-between">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[100px]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {equipment.map((item) => (
        <Card 
          key={item.id} 
          className="cursor-pointer transition-shadow hover:shadow-md"
          onClick={(e) => {
            // Prevent click when clicking on buttons or status badge
            if ((e.target as HTMLElement).closest('button, .status-badge')) {
              return;
            }
            onView(item);
          }}
        >
          <CardHeader>
            <CardTitle className="flex justify-between">
              <span>{item.name}</span>
              <DropdownMenu>
                <DropdownMenuTrigger className="status-badge">
                  <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium
                    ${getStatusStyles(item.status || 'unknown')} ring-1 ring-inset cursor-pointer`}
                  >
                    {(item.status ?? 'unknown').charAt(0).toUpperCase() + (item.status ?? 'unknown').slice(1)}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {statusOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => handleStatusChange(item, option.value)}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tag Number:</span>
              <span>{item.tag_number}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Department:</span>
              <span>{departments?.find((d: Department) => d.id === item.department_id)?.name || 'N/A'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Sub Unit:</span>
              <span>{item.sub_unit || 'N/A'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Last Service:</span>
              <span>{item.last_service_date || 'N/A'}</span>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={(e) => {
                e.stopPropagation();
                onEdit(item);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
            >
              <Trash className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
} 