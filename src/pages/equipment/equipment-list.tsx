import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Trash } from "lucide-react";
import { Equipment } from "@/types/equipment";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { Department } from "@/types";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EquipmentListProps {
  equipment: Equipment[];
  isLoading: boolean;
  onEdit: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
}

export function EquipmentList({ equipment, isLoading, onEdit, onDelete }: EquipmentListProps) {
  const { data: departments } = useQuery<Department[]>({
    queryKey: ['departments'],
    queryFn: () => api.departments.list()
  });
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const statusOptions = [
    { value: 'operational', label: 'Operational' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'broken', label: 'Broken' },
    { value: 'retired', label: 'Retired' },
  ];

  const getStatusStyles = (status: string) => {
    const styles = {
      operational: 'bg-green-50 text-green-700 ring-green-600/20 hover:bg-green-100',
      maintenance: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20 hover:bg-yellow-100',
      broken: 'bg-red-50 text-red-700 ring-red-600/20 hover:bg-red-100',
      retired: 'bg-gray-50 text-gray-700 ring-gray-600/20 hover:bg-gray-100'
    };
    return styles[status as keyof typeof styles] || styles.retired;
  };

  const handleStatusChange = async (equipment: Equipment, newStatus: string) => {
    try {
      await api.equipment.updateStatus(equipment.id, newStatus);
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (isLoading) {
    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Manufacturer</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Sub Unit</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Service</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Manufacturer</TableHead>
            <TableHead>Model</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Sub Unit</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Service</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {equipment.map((item) => (
            <TableRow 
              key={item.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={(e) => {
                if (
                  (e.target as HTMLElement).closest('.status-select') ||
                  (e.target as HTMLElement).closest('.action-buttons')
                ) {
                  return;
                }
                navigate(`/equipment/${item.id}`);
              }}
            >
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.manufacturer}</TableCell>
              <TableCell>{item.model}</TableCell>
              <TableCell>
                {departments?.find((d: Department) => d.id === item.department_id)?.name || 'N/A'}
              </TableCell>
              <TableCell>{item.sub_unit || 'N/A'}</TableCell>
              <TableCell>
                <div className="status-badge">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="focus:outline-none">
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
                </div>
              </TableCell>
              <TableCell>{item.last_service_date || 'N/A'}</TableCell>
              <TableCell className="text-right">
                <div className="action-buttons flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={(e) => {
                    e.stopPropagation();
                    onEdit(item);
                  }}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item);
                  }}>
                    <Trash className="text-red-500 h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
} 