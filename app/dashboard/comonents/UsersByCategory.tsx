"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { CombinedCategoryData } from "@/hooks/useDashboardData"

interface UsersCardProps {
  data: CombinedCategoryData[]
  loading: boolean
}

export function UsersByCategory({ data, loading }: UsersCardProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Users by Category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Categories</CardTitle>
        <CardDescription>Categories by ticket bookings and revenue</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.slice(0, 5).map((cat) => (
          <div key={cat.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">{cat.name}</span>
              <span className="text-sm text-muted-foreground">{cat.ticketCount} tickets</span>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500"
                    style={{ width: `${Math.min((cat.ticketCount / (data[0]?.ticketCount || 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-muted-foreground">${cat.revenue.toFixed(0)}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
