"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, Plus } from "lucide-react"
import { MaintenanceDialog } from "./maintenance-dialog"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"
import { useMaintenanceRequestsList, useCreateMaintenanceRequest, useUpdateMaintenanceRequestStatus, useDeleteMaintenanceRequest } from "@/hooks/use-maintenance"

export function MaintenanceRequests() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showMaintenanceDialog, setShowMaintenanceDialog] = useState(false)

  const { data: requests = [], isLoading } = useMaintenanceRequestsList({
    status: statusFilter !== "all" ? statusFilter : undefined,
  })

  const updateStatus = useUpdateMaintenanceRequestStatus()
  const deleteRequest = useDeleteMaintenanceRequest()

  const filteredRequests = requests.filter((request) =>
    request.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.requestedBy.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-50 text-yellow-700"
      case "approved": return "bg-green-50 text-green-700"
      case "rejected": return "bg-red-50 text-red-700"
      default: return "bg-gray-50 text-gray-700"
    }
  }

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateStatus.mutateAsync({
        id,
        status,
        approvedBy: "Current User", // TODO: Get from auth context
      })
    } catch (error) {
      console.error('Failed to update request status:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteRequest.mutateAsync(id)
    } catch (error) {
      console.error('Failed to delete request:', error)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 w-24 bg-muted animate-pulse rounded"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-muted animate-pulse rounded-md"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle>Maintenance Requests</CardTitle>
            <CardDescription>View and manage maintenance requests</CardDescription>
          </div>
          <Button onClick={() => setShowMaintenanceDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Request
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search equipment or requester..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {filteredRequests.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No maintenance requests found
            </div>
          ) : (
            filteredRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <div className="font-medium">{request.equipmentName}</div>
                  <div className="text-sm text-muted-foreground">
                    Requested by {request.requestedBy} on {format(new Date(request.requestedDate), "MMM d, yyyy")}
                  </div>
                  <Badge variant="outline" className={getStatusColor(request.status)}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </Badge>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {request.status === "pending" && (
                      <>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(request.id, "approved")}>
                          Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(request.id, "rejected")}>
                          Reject
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuItem onClick={() => handleDelete(request.id)}>
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))
          )}
        </div>
      </CardContent>

      {showMaintenanceDialog && (
        <MaintenanceDialog
          initialDate={new Date()}
          open={showMaintenanceDialog}
          onOpenChange={setShowMaintenanceDialog}
        >
          <div></div>
        </MaintenanceDialog>
      )}
    </Card>
  )
} 