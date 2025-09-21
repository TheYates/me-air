"use client"

import { useState, useEffect, useRef } from "react"
import { format, addDays, startOfWeek, addWeeks, subWeeks, isSameDay, isSameMonth, startOfMonth, endOfMonth, getDay, addMonths, subMonths, setHours } from "date-fns"
import { ChevronLeft, ChevronRight, Plus, Search, MoreHorizontal, Clock, Settings, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { MaintenanceScheduleItem } from "@/types/maintenance"
import { MaintenanceDetails } from "./maintenance-details"
import { MaintenanceDialog } from "./maintenance-dialog"
import { useMaintenanceList, useCreateMaintenance, useUpdateMaintenance, useDeleteMaintenance, useMaintenanceTypes } from "@/hooks/use-maintenance"
import { MaintenanceSettings } from "./maintenance-settings"

interface ContextMenuPosition {
  x: number
  y: number
  date: Date
}

export function MaintenanceSchedule() {
  // Filter state
  const [departmentFilter, setDepartmentFilter] = useState("all")
  
  // Calendar view state
  const [currentDate, setCurrentDate] = useState(new Date())
  const [currentView, setCurrentView] = useState<"month" | "week">("month")
  const [calendarDays, setCalendarDays] = useState<Date[]>([])
  
  // Context menu state
  const [contextMenu, setContextMenu] = useState<ContextMenuPosition | null>(null)
  
  // Dialog states
  const [showMaintenanceDialog, setShowMaintenanceDialog] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedMaintenance, setSelectedMaintenance] = useState<MaintenanceScheduleItem | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  
  // Ref for calendar container
  const calendarRef = useRef<HTMLDivElement>(null)

  const { data: maintenanceList = [], isLoading } = useMaintenanceList();


  const createMaintenance = useCreateMaintenance();
  const updateMaintenance = useUpdateMaintenance();
  const deleteMaintenance = useDeleteMaintenance();

  // First, add state for the settings dialog
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);

  const { data: types = [] } = useMaintenanceTypes();

  // Generate calendar days based on current view and date
  useEffect(() => {
    if (currentView === "month") {
      const monthStart = startOfMonth(currentDate)
      const monthEnd = endOfMonth(monthStart)
      const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }) // Start on Monday

      const days = []
      let day = startDate

      while (day <= monthEnd || getDay(day) !== 0) {
        days.push(day)
        day = addDays(day, 1)
      }

      setCalendarDays(days)
    } else {
      // Week view
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
      const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
      setCalendarDays(days)
    }
  }, [currentDate, currentView])

  // Update the useEffect for navigation
  useEffect(() => {
    if (maintenanceList.length > 0) {
      // Navigate to the month of the first maintenance item
      const firstDate = new Date(maintenanceList[0].date);
      setCurrentDate(firstDate);
      
    }
  }, [maintenanceList]);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null)
    document.addEventListener("click", handleClickOutside)
    return () => document.removeEventListener("click", handleClickOutside)
  }, [])

  // Helper functions
  const filteredSchedule = maintenanceList.filter((item) => {
    const matchesDepartment = departmentFilter === "all" || item.department === departmentFilter

    return matchesDepartment
  })

  const getMaintenanceForDay = (day: Date) => {
    return filteredSchedule.filter((item) => {
      const itemDate = new Date(item.date);
      return (
        itemDate.getFullYear() === day.getFullYear() &&
        itemDate.getMonth() === day.getMonth() &&
        itemDate.getDate() === day.getDate()
      );
    });
  }

  const getTypeColor = (typeId: string) => {
    const type = types.find(t => t.name.toLowerCase() === typeId.toLowerCase());
        return type?.color || "bg-gray-500";
  }

  // Navigation functions
  const previousPeriod = () => {
    if (currentView === "month") {
      setCurrentDate(subMonths(currentDate, 1))
    } else {
      setCurrentDate(subWeeks(currentDate, 1))
    }
  }

  const nextPeriod = () => {
    if (currentView === "month") {
      setCurrentDate(addMonths(currentDate, 1))
    } else {
      setCurrentDate(addWeeks(currentDate, 1))
    }
  }

  // Event Handlers
  const handleContextMenu = (e: React.MouseEvent, date: Date) => {
    e.preventDefault()
    const rect = calendarRef.current?.getBoundingClientRect()
    if (rect) {
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      setContextMenu({ x, y, date })
    }
  }

  const handleDayClick = (date: Date) => {
    const scheduledDate = setHours(date, 9) // Set default time to 9:00 AM
    setSelectedDate(scheduledDate)
    setShowMaintenanceDialog(true)
  }

  const handleMaintenanceClick = (e: React.MouseEvent, maintenance: MaintenanceScheduleItem) => {
    e.stopPropagation() // Prevent triggering the day click
    setSelectedMaintenance(maintenance)
    setShowDetailsDialog(true)
  }

  const handleDeleteMaintenance = async (id: string) => {
    try {
      await deleteMaintenance.mutateAsync(id)
      setShowDetailsDialog(false)
    } catch (error) {
      console.error('Failed to delete maintenance:', error)
      // You might want to show an error toast here
    }
  }

  // Start of render
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="h-6 w-24 bg-muted animate-pulse rounded"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted animate-pulse rounded-md"></div>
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
            <CardTitle>Maintenance Schedule</CardTitle>
            <CardDescription>View and manage upcoming maintenance activities</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentView(currentView === "month" ? "week" : "month")}
            >
              {currentView === "month" ? "Show Week" : "Show Month"}
            </Button>
            <Button variant="outline" size="icon" onClick={previousPeriod}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="min-w-[150px]">
                  {currentView === "month"
                    ? format(currentDate, "MMMM yyyy")
                    : `Week of ${format(startOfWeek(currentDate, { weekStartsOn: 1 }), "MMM d")}`}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="center">
                <div className="p-2">
                  <Button variant="ghost" onClick={() => setCurrentDate(new Date())}>
                    Today
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            <Button variant="outline" size="icon" onClick={nextPeriod}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button onClick={() => setShowMaintenanceDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Schedule
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setShowSettingsDialog(true)}
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        
      </CardHeader>

      <CardContent>
        {/* Calendar header - days of week */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div key={day} className="text-center p-2 font-medium text-sm">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1" ref={calendarRef}>
          {calendarDays.map((day, index) => {
            const isCurrentMonth = currentView === "week" || isSameMonth(day, currentDate)
            const isToday = isSameDay(day, new Date())
            const maintenanceItems = getMaintenanceForDay(day)

            return (
              <div
                key={index}
                className={`min-h-[100px] border rounded-md p-1 ${
                  isCurrentMonth ? "bg-card" : "bg-muted/30"
                } ${isToday ? "ring-2 ring-primary" : ""} cursor-pointer relative`}
                onClick={() => handleDayClick(day)}
                onContextMenu={(e) => handleContextMenu(e, day)}
              >
                <div className="text-right p-1">
                  <span className={`text-sm inline-block rounded-full w-7 h-7 leading-7 text-center
                    ${isToday ? "bg-primary text-primary-foreground" : ""}`}
                  >
                    {format(day, "d")}
                  </span>
                </div>

                <div className="space-y-1">
                  {maintenanceItems.map((item) => {
                    
                    return (
                      <div
                        key={item.id}
                        className={`p-1 rounded-sm text-xs cursor-pointer hover:opacity-80 
                          ${getTypeColor(item.type)} text-white`}
                        onClick={(e) => handleMaintenanceClick(e, item)}
                      >
                        <div className="flex items-center gap-1">
                          <div className="font-medium truncate flex-1">
                            {item.equipment_name}
                          </div>
                          <div className="whitespace-nowrap">
                            {format(new Date(item.date), "HH:mm")}
                          </div>
                        </div>
                        <div className="text-[10px] opacity-90 truncate">
                          {item.technician}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {/* Context Menu */}
        {contextMenu && (
          <div
            className="absolute bg-popover shadow-md rounded-md border z-50"
            style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-1">
              <button
                className="w-full text-left px-4 py-2 text-sm hover:bg-muted"
                onClick={() => {
                  setSelectedDate(contextMenu.date)
                  setShowMaintenanceDialog(true)
                  setContextMenu(null)
                }}
              >
                Add Maintenance
              </button>
              <button
                className="w-full text-left px-4 py-2 text-sm hover:bg-muted"
                onClick={() => setContextMenu(null)}
              >
                View All ({getMaintenanceForDay(contextMenu.date).length})
              </button>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="border-t px-6 py-4">
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {types.map((type) => (
            <div key={type.id} className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded-full ${type.color}`} />
              <span>{type.name}</span>
            </div>
          ))}
        </div>
      </CardFooter>

      {/* Add MaintenanceDetails dialog */}
      {selectedMaintenance && (
        <MaintenanceDetails
          maintenance={selectedMaintenance}
          open={showDetailsDialog}
          onOpenChange={setShowDetailsDialog}
        />
      )}

      {/* Add MaintenanceDialog for new maintenance */}
      {showMaintenanceDialog && selectedDate && (
        <MaintenanceDialog
          initialDate={selectedDate}
          open={showMaintenanceDialog}
          onOpenChange={setShowMaintenanceDialog}
        >
          <div></div>
        </MaintenanceDialog>
      )}

      {showSettingsDialog && (
        <MaintenanceSettings
          open={showSettingsDialog}
          onOpenChange={setShowSettingsDialog}
        />
      )}
    </Card>
  )
} 