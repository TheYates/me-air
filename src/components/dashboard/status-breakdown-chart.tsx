"use client"

import { useEffect, useRef } from "react"
import { Chart, registerables } from "chart.js"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Skeleton } from "@/components/ui/skeleton"

Chart.register(...registerables)

const STATUS_COLORS = {
  operational: "#10b981", // green
  maintenance: "#f59e0b", // amber
  broken: "#ef4444", // red
  retired: "#6b7280", // gray
}

export function StatusBreakdownChart() {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)

  const { data: equipment, isLoading } = useQuery({
    queryKey: ['equipment'],
    queryFn: () => api.equipment.list()
  })

  useEffect(() => {
    if (!chartRef.current || !equipment) return

    if (chartInstance.current) {
      chartInstance.current.destroy()
    }

    // Process data
    const statusCounts = equipment.data.reduce((acc: Record<string, number>, eq) => {
      const status = eq.status || 'unknown'
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})

    const labels = Object.keys(statusCounts).map(
      status => status.charAt(0).toUpperCase() + status.slice(1)
    )
    const data = Object.values(statusCounts)
    const colors = labels.map(label => 
      STATUS_COLORS[label.toLowerCase() as keyof typeof STATUS_COLORS] || "#6b7280"
    )

    const ctx = chartRef.current.getContext("2d")
    if (!ctx) return

    chartInstance.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 1,
          borderColor: "#1e293b",
        }],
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

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy()
      }
    }
  }, [equipment])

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