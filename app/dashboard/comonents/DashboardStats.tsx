"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, Ticket, TrendingUp, TrendingDown } from "lucide-react"
import type { DashboardMetrics } from "@/hooks/useDashboardData"

interface DashboardStatsProps {
  metrics: DashboardMetrics | null
  loading: boolean
}

export function DashboardStats({ metrics, loading }: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Users",
      value: metrics?.totalUsers || 0,
      icon: Users,
      change: metrics?.usersChange || 0,
      format: (val: number) => val.toLocaleString(),
    },
    {
      title: "Total Events",
      value: metrics?.totalEvents || 0,
      icon: Calendar,
      change: metrics?.eventsChange || 0,
      format: (val: number) => val.toLocaleString(),
    },
    {
      title: "Booked Tickets",
      value: metrics?.totalBookedTickets || 0,
      icon: Ticket,
      change: metrics?.ticketsChange || 0,
      format: (val: number) => val.toLocaleString(),
    },
    {
      title: "Total Revenue",
      value: metrics?.totalRevenue || 0,
      icon: TrendingUp,
      change: metrics?.revenueChange || 0,
      format: (val: number) => `$${(val / 1000).toFixed(1)}k`,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        const isPositive = stat.change >= 0

        return (
          <Card key={stat.title} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loading ? "..." : stat.format(stat.value)}</div>
              <div className="flex items-center gap-1 text-xs mt-2">
                {isPositive ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}
                <span className={isPositive ? "text-green-600" : "text-red-600"}>
                  {isPositive ? "+" : ""}
                  {stat.change}%
                </span>
                <span className="text-muted-foreground">from last month</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
