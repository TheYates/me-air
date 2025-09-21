"use client"

import { format } from "date-fns"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"
import { MaintenanceDialog } from "./maintenance-dialog"
import type { MaintenanceScheduleItem } from "@/types/maintenance"
import { useMaintenanceTypes } from "@/hooks/use-maintenance"

interface MaintenanceDetailsProps {
  maintenance: MaintenanceScheduleItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MaintenanceDetails({ maintenance, open, onOpenChange }: MaintenanceDetailsProps) {
  const { data: types = [] } = useMaintenanceTypes();

  const getTypeName = (typeId: string) => {
    const type = types.find(t => t.id === typeId);
    return type?.name || 'Unknown';
  }

  const getTypeColor = (typeId: string) => {
    const type = types.find(t => t.id === typeId);
    return type?.color || "bg-gray-500";
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Maintenance Details</DialogTitle>
          <DialogDescription>View details for scheduled maintenance</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Equipment</h4>
              <p className="text-sm font-medium">{maintenance.equipment_name}</p>
            </div>
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Tag Number</h4>
              <p className="text-sm font-medium">{maintenance.tag_number}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Department</h4>
              <p className="text-sm font-medium">{maintenance.department}</p>
            </div>
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Type</h4>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getTypeColor(maintenance.type)}`} />
                <span>{getTypeName(maintenance.type)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Date & Time</h4>
              <p className="text-sm font-medium">{format(maintenance.date, "PPP p")}</p>
            </div>
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Duration</h4>
              <p className="text-sm font-medium">{maintenance.duration} minutes</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Technician</h4>
              <p className="text-sm font-medium">{maintenance.technician}</p>
            </div>
            <div className="col-span-4 sm:col-span-2">
              <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
              <p className="text-sm font-medium">{maintenance.status}</p>
            </div>
          </div>

          {maintenance.notes && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Notes</h4>
              <p className="text-sm">{maintenance.notes}</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
          <div className="flex gap-2">
            <MaintenanceDialog 
              maintenance={maintenance}
              initialDate={new Date()}
              open={open}
              onOpenChange={onOpenChange}
            >
              <Button size="sm">Edit</Button>
            </MaintenanceDialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Mark as Completed</DropdownMenuItem>
                <DropdownMenuItem>Reschedule</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">Cancel Maintenance</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 