import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ArrowLeft, 
  Edit, 
  Wrench, 
  FileText, 
  Info, 
  Tag, 
  Calendar, 
  Shield,
  Clock,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Equipment, MaintenanceRecord } from "@/types";
import { MaintenanceDialog } from "@/components/maintenance/maintenance-dialog";
import { useState } from "react";
import { toast } from "sonner";
import { EquipmentForm } from "./equipment-form";

const maintenanceStatusColors = {
  scheduled: "bg-blue-50 text-blue-700",
  "in-progress": "bg-yellow-50 text-yellow-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-gray-50 text-gray-700",
} as const;

export default function EquipmentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false);
  const [equipmentFormOpen, setEquipmentFormOpen] = useState(false);

  const { data: equipment, isLoading } = useQuery<unknown, Error, Equipment>({
    queryKey: ['equipment', id],
    queryFn: () => api.equipment.getById(Number(id)),
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.departments.list(),
  });

  const { data: maintenanceRecords = [] } = useQuery<unknown, Error, MaintenanceRecord[]>({
    queryKey: ['maintenance', id],
    queryFn: () => api.maintenance.listByEquipment(Number(id)),
  });

  if (isLoading) {
    return <EquipmentDetailsSkeleton />;
  }

  if (!equipment) {
    return <div>Equipment not found</div>;
  }

  const department = departments?.find(d => d.id === equipment.department_id);

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0 mb-8">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => navigate('/equipment')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{equipment.name}</h1>
            <div className="flex items-center mt-1 text-muted-foreground">
              <Tag className="mr-2 h-4 w-4" />
              <span>{equipment.tag_number}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={() => setEquipmentFormOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <MaintenanceDialog 
            initialDate={new Date()}
            open={maintenanceDialogOpen} 
            onOpenChange={setMaintenanceDialogOpen}
            equipmentId={equipment.id.toString()}
          >
            <Button onClick={() => setMaintenanceDialogOpen(true)}>
              <Wrench className="mr-2 h-4 w-4" />
              Schedule Maintenance
            </Button>
          </MaintenanceDialog>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-grid">
          <TabsTrigger value="overview">
            <Info className="mr-2 h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="maintenance">
            <Wrench className="mr-2 h-4 w-4" />
            Maintenance
          </TabsTrigger>
          <TabsTrigger value="documents">
            <FileText className="mr-2 h-4 w-4" />
            Documents
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Status Card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center">
                  {equipment.photo_url && (
                    <div className="relative w-full h-48 mb-6">
                      <img
                        src={equipment.photo_url}
                        alt={equipment.name}
                        className="object-cover rounded-md w-full h-full"
                      />
                    </div>
                  )}

                  <div className="w-full space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-muted-foreground">Status</span>
                      <Badge variant="outline" className={cn({
                        "bg-green-50 text-green-700": equipment.status === "operational",
                        "bg-yellow-50 text-yellow-700": equipment.status === "maintenance",
                        "bg-red-50 text-red-700": equipment.status === "broken",
                        "bg-gray-50 text-gray-700": equipment.status === "retired",
                      })}>
                        {(equipment.status || 'unknown').charAt(0).toUpperCase() + (equipment.status || 'unknown').slice(1)}
                      </Badge>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-muted-foreground">Service Contract</span>
                      <Badge variant="outline" className={cn({
                        "bg-green-50 text-green-700": equipment.has_service_contract,
                        "bg-gray-50 text-gray-700": !equipment.has_service_contract,
                      })}>
                        {equipment.has_service_contract ? 'Active' : 'None'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Details Card */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Equipment Details</CardTitle>
                <CardDescription>Detailed information about this equipment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center">
                    <Info className="mr-2 h-5 w-5 text-muted-foreground" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <InfoItem label="Manufacturer" value={equipment.manufacturer} />
                    <InfoItem label="Model" value={equipment.model} />
                    <InfoItem label="Serial Number" value={equipment.serial_number} />
                    <InfoItem label="Tag Number" value={equipment.tag_number} />
                    <InfoItem 
                      label="Year Manufactured" 
                      value={equipment.year_of_manufacture || 'N/A'} 
                    />
                    <InfoItem 
                      label="Date of Installation" 
                      value={equipment.date_of_installation ? 
                        format(new Date(equipment.date_of_installation), "MMMM d, yyyy") : 
                        'N/A'
                      } 
                    />
                  </div>
                </div>

                <Separator />

                {/* Location Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center">
                    <Tag className="mr-2 h-5 w-5 text-muted-foreground" />
                    Location
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <InfoItem label="Department" value={department?.name} />
                    <InfoItem label="Sub Unit" value={equipment.sub_unit} />
                  </div>
                </div>

                <Separator />

                {/* Purchase Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center">
                    <Calendar className="mr-2 h-5 w-5 text-muted-foreground" />
                    Purchase Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <InfoItem 
                      label="Purchase Date" 
                      value={equipment.purchase_date ? 
                        format(new Date(equipment.purchase_date), "MMMM d, yyyy") : 
                        'N/A'
                      } 
                    />
                    <InfoItem 
                      label="Purchase Cost" 
                      value={equipment.purchase_cost ? 
                        new Intl.NumberFormat('en-GH', {
                          style: 'currency',
                          currency: 'GHS'
                        }).format(equipment.purchase_cost) : 
                        'N/A'
                      } 
                    />
                    <InfoItem label="Purchase Type" value={equipment.purchase_type} />
                    <InfoItem label="PO Number" value={equipment.purchase_order_number} />
                  </div>
                </div>

                <Separator />

                {/* Service Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center">
                    <Shield className="mr-2 h-5 w-5 text-muted-foreground" />
                    Service Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <InfoItem 
                      label="Service Contract" 
                      value={equipment.has_service_contract ? 'Yes' : 'No'} 
                    />
                    <InfoItem 
                      label="Service Organization" 
                      value={equipment.service_organization} 
                    />
                    <div className="col-span-2">
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Service Types
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {equipment.service_types?.map((type) => (
                          <Badge key={type} variant="secondary">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Maintenance History</CardTitle>
                  <CardDescription>Record of all maintenance activities</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {maintenanceRecords.length > 0 ? (
                <div className="space-y-4">
                  {maintenanceRecords.map((record) => (
                    <div key={record.id} className="flex items-start gap-4 p-4 border rounded-lg">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        {record.type === "preventive" ? (
                          <Clock className="h-5 w-5 text-muted-foreground" />
                        ) : record.type === "repair" ? (
                          <Wrench className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <Settings className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <div>
                            <h3 className="font-medium">
                              {record.type.charAt(0).toUpperCase() + record.type.slice(1)} Maintenance
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(record.date), "MMMM d, yyyy")} • Technician: {record.technician}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={maintenanceStatusColors[record.status]}
                          >
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm">{record.notes}</p>
                        {record.cost && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            Cost: {new Intl.NumberFormat('en-GH', {
                              style: 'currency',
                              currency: 'GHS'
                            }).format(record.cost)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="rounded-full bg-muted p-3 mb-4">
                    <Wrench className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium mb-1">No maintenance records</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    This equipment doesn't have any maintenance records yet. Schedule maintenance to keep track of its service history.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>Coming soon...</CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Equipment Form Dialog */}
      <EquipmentForm
        open={equipmentFormOpen}
        onOpenChange={setEquipmentFormOpen}
        equipment={equipment}
        onSuccess={() => {
          toast.success("Equipment updated successfully");
        }}
      />
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-sm font-medium text-muted-foreground">{label}</h4>
      <p className="mt-1">{value || 'N/A'}</p>
    </div>
  );
}

function EquipmentDetailsSkeleton() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-8" />
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              {[1, 2, 3, 4].map((j) => (
                <div key={j}>
                  <Skeleton className="h-4 w-24 mb-1" />
                  <Skeleton className="h-4 w-48" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
} 