"use client"

import { useEffect, useRef } from "react"
import { Chart, registerables } from "chart.js"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Skeleton } from "@/components/ui/skeleton"

Chart.register(...registerables)

const CHART_COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#6b7280", // gray
  "#0891b2", // cyan
  "#4f46e5", // indigo
  "#d946ef", // fuchsia
]

export function EquipmentByDepartmentChart() {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)

  const { data: departments, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.departments.list()
  })

  const { data: equipment } = useQuery({
    queryKey: ['equipment'],
    queryFn: () => api.equipment.list()
  })

  useEffect(() => {
    if (!chartRef.current || !departments || !equipment) return

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy()
    }

    // Process data
    const equipmentCounts = departments.reduce((acc: Record<string, number>, dept) => {
      acc[dept.name] = equipment.data.filter(eq => eq.department_id === dept.id).length
      return acc
    }, {})

    // Sort departments by equipment count and take top 9, combine rest into "Other"
    const sortedDepts = Object.entries(equipmentCounts)
      .sort(([, a], [, b]) => b - a)

    const labels = sortedDepts.slice(0, 9).map(([name]) => name)
    const data = sortedDepts.slice(0, 9).map(([, count]) => count)

    // Sum up the rest into "Other"
    const otherCount = sortedDepts.slice(9)
      .reduce((sum, [, count]) => sum + count, 0)

    if (otherCount > 0) {
      labels.push("Other")
      data.push(otherCount)
    }

    // Create new chart
    const ctx = chartRef.current.getContext("2d")
    if (!ctx) return

    chartInstance.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: CHART_COLORS.slice(0, labels.length),
            borderWidth: 1,
            borderColor: "#1e293b",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "right",
            labels: {
              boxWidth: 12,
              padding: 15,
              color: "#94a3b8",
            },
          },
          tooltip: {
            backgroundColor: "#1e293b",
            titleColor: "#f8fafc",
            bodyColor: "#f8fafc",
            borderColor: "#475569",
            borderWidth: 1,
            padding: 10,
            displayColors: true,
            usePointStyle: true,
            callbacks: {
              label: function(context) {
                const label = context.label || ''
                const value = context.raw as number
                const total = (context.dataset.data as number[]).reduce((a, b) => a + b, 0)
                const percentage = ((value / total) * 100).toFixed(1)
                return `${label}: ${value} (${percentage}%)`
              }
            }
          },
        },
        cutout: "65%",
      },
    })

    // Cleanup
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy()
      }
    }
  }, [departments, equipment])

  if (isLoading) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center">
        <Skeleton className="h-[300px] w-[300px] rounded-full" />
      </div>
    )
  }

  return (
    <div className="h-[300px] w-full">
      <canvas ref={chartRef} />
    </div>
  )
} 