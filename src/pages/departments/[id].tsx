import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Users, Grid2X2, Wrench, Eye } from "lucide-react";
import { DepartmentForm } from "./department-form";
import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Equipment } from "@/types";
import { Badge } from "@/components/ui/badge";

export function DepartmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  
  const { data: department, isLoading: isDepartmentLoading, refetch } = useQuery({
    queryKey: ['department', id],
    queryFn: () => api.departments.getById(Number(id)),
  });

  const { data: equipmentData, isLoading: isEquipmentLoading } = useQuery({
    queryKey: ['equipment', { department: Number(id) }],
    queryFn: () => api.equipment.list({ department: Number(id) }),
    enabled: !!id
  });

  // Debug logging
  console.log("Department ID:", id);
  console.log("Equipment data:", equipmentData);
  
  const equipment = equipmentData?.data || [];
  const isLoading = isDepartmentLoading || isEquipmentLoading;

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!department) {
    return <div>Department not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">{department.name}</h1>
        </div>
        <Button onClick={() => setIsEditFormOpen(true)}>
          <Edit className="h-4 w-4 mr-2" />
          Edit Department
        </Button>
      </div>

      <div className="grid grid-cols-[300px,1fr] gap-6">
        <div className="rounded-lg border bg-card p-6 text-card-foreground h-[300px]">
          <div className="flex flex-col items-center justify-center text-center">
            <Users className="h-20 w-20 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold">{department.manager || 'No Manager'}</h2>
            <p className="text-sm text-muted-foreground">Department Manager</p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{equipment.length}</div>
              <div className="text-xs text-muted-foreground">Equipment</div>
            </div>
            <div>
              <div className="text-2xl font-bold">18</div>
              <div className="text-xs text-muted-foreground">Staff</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{equipment.filter(item => item.status === 'maintenance').length}</div>
              <div className="text-xs text-muted-foreground">Maintenance</div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 h-[300px]">
          <div className="space-y-3">
            <div>
              <h2 className="text-lg font-semibold mb-1">About</h2>
              <p className="text-muted-foreground text-sm line-clamp-2">
                {department.description || 'No description provided'}
              </p>
            </div>

            <Separator />

            <div>
              <h2 className="text-lg font-semibold mb-1">Contact Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Contact Number</div>
                  <div className="text-sm">{department.contact_number || 'Not provided'}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Email</div>
                  <div className="text-sm">{department.email || 'Not provided'}</div>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="text-lg font-semibold mb-1">Sub Units</h2>
              {department.sub_units && department.sub_units.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {department.sub_units.map((unit, index) => (
                    <div 
                      key={index} 
                      className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded-md text-xs"
                    >
                      {unit}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No sub-units added</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Equipment</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Grid2X2 className="h-4 w-4 mr-2" />
                Grid View
              </Button>
              <Button variant="outline" size="sm">
                Filter
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Tag Number</TableHead>
                  <TableHead>Sub Unit</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {equipment && equipment.length > 0 ? (
                  equipment.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.tag_number}</TableCell>
                      <TableCell>{item.sub_unit || '-'}</TableCell>
                      <TableCell>{item.model || '-'}</TableCell>
                      <TableCell>
                        <Badge 
                          className={
                            item.status === 'operational' ? 'bg-green-100 text-green-800 hover:bg-green-100' :
                            item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' :
                            item.status === 'broken' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                            'bg-gray-100 text-gray-800 hover:bg-gray-100'
                          }
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => navigate(`/equipment/${item.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell className="text-muted-foreground">
                      No equipment found
                    </TableCell>
                    <TableCell />
                    <TableCell />
                    <TableCell />
                    <TableCell />
                    <TableCell />
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <DepartmentForm
        open={isEditFormOpen}
        onOpenChange={setIsEditFormOpen}
        department={department}
        onSuccess={() => {
          refetch();
          setIsEditFormOpen(false);
        }}
      />
    </div>
  );
} 