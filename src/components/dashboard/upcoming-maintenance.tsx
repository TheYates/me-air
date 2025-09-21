import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"
import { format, parseISO, isValid, differenceInDays } from "date-fns"
import { CalendarDays } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface MaintenanceItem {
  id: number
  equipment_name: string
  due_date: string
  equipment_id: number
  type?: string
  tag_number?: string
  department?: string
}

export function UpcomingMaintenance() {
  const navigate = useNavigate()
  
  const { data: maintenance, isLoading } = useQuery({
    queryKey: ['upcoming-maintenance'],
    queryFn: () => api.maintenance.upcoming()
  })

  const getDaysUntil = (dateString: string) => {
    if (!dateString) return 0
    const date = parseISO(dateString)
    if (!isValid(date)) return 0
    return differenceInDays(date, new Date())
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-lg border p-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-[200px]" />
              <Skeleton className="h-3 w-[150px]" />
            </div>
            <div className="text-right">
              <Skeleton className="h-4 w-[100px]" />
              <Skeleton className="h-3 w-[80px] mt-1" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!maintenance || !Array.isArray(maintenance)) {
    return (
      <div className="text-center text-muted-foreground py-6">
        No upcoming maintenance scheduled
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {maintenance.map((item: MaintenanceItem) => {
        const date = item.due_date ? parseISO(item.due_date) : new Date();
        const formattedDate = isValid(date) 
          ? format(date, 'MMM d, yyyy')
          : 'Invalid date';

        return (
          <div
            key={item.id}
            className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50 cursor-pointer"
            onClick={() => navigate(`/maintenance/${item.id}`)}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full border bg-muted">
              <CalendarDays className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium leading-none">
                  <span
                    className="hover:underline cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/equipment/${item.equipment_id}`)
                    }}
                  >
                    {item.equipment_name}
                  </span>
                </p>
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                <p>
                  {item.tag_number} • {item.type}
                </p>
                <span className="mx-1">•</span>
                <p>{item.department}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">{formattedDate}</p>
              <p className="text-xs text-muted-foreground">
                In {getDaysUntil(item.due_date)} days
              </p>
            </div>
          </div>
        );
      })}
    </div>
  )
} 