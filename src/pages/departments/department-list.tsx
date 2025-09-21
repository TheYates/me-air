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
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

interface Department {
  id: number;
  name: string;
  description?: string;
  manager?: string;
  contact_number?: string;
  email?: string;
  sub_units?: string[];
}

interface DepartmentListProps {
  departments: Department[];
  isLoading: boolean;
  viewMode: "list" | "grid";
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
}

export function DepartmentList({ departments, isLoading, viewMode, onEdit, onDelete }: DepartmentListProps) {
  const navigate = useNavigate();

  const handleRowClick = (id: number) => {
    navigate(`/departments/${id}`);
  };

  if (viewMode === "grid") {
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
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {departments.map((department) => (
          <Card key={department.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>{department.name}</span>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(department)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(department)}>
                    <Trash className="text-red-500 h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {department.manager && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Manager:</span>
                  <span>{department.manager}</span>
                </div>
              )}
              {department.sub_units && department.sub_units.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {department.sub_units.map((unit, index) => (
                    <span key={index} className="bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-xs">
                      {unit}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Sub Units</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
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
            <TableHead>Manager</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Sub Units</TableHead>
            <TableHead className="w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {departments.map((department) => (
            <TableRow 
              key={department.id} 
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleRowClick(department.id)}
            >
              <TableCell>{department.name}</TableCell>
              <TableCell>{department.manager}</TableCell>
              <TableCell>{department.contact_number}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {department.sub_units?.map((unit, index) => (
                    <span key={index} className="bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-xs">
                      {unit}
                    </span>
                  ))}
                </div>
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(department)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(department)}>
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