"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts"

interface AllTicketsChartProps {
  data: Array<{ status: string; count: number }>
  loading: boolean
}

const STATUS_COLORS: { [key: string]: string } = {
  VALID: "#10b981",
  USED: "#3b82f6",
  CANCELED: "#ef4444",
  EXPIRED: "#a855f7",
  PENDING: "#f59e0b",
}

export function AllTicketsChart({ data, loading }: AllTicketsChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>All Tickets Status</CardTitle>
        <CardDescription>Distribution of all tickets by status</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-80 flex items-center justify-center text-muted-foreground">Loading chart data...</div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ status, count }) => `${status} (${count})`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="count"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || "#6b7280"} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => value.toLocaleString()} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
