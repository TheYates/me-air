import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MaintenanceSchedule } from "@/components/maintenance/maintenance-schedule"
import { MaintenanceRequests } from "@/components/maintenance/maintenance-requests"
import { MaintenanceHistory } from "@/components/maintenance/maintenance-history"

export function MaintenancePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Maintenance</h1>
      </div>

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="requests">Requests</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <MaintenanceSchedule />
        </TabsContent>

        <TabsContent value="requests">
          <MaintenanceRequests />
        </TabsContent>

        <TabsContent value="history">
          <MaintenanceHistory />
        </TabsContent>
      </Tabs>
    </div>
  )
} 