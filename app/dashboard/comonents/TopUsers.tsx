"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import type { UserData } from "@/hooks/useDashboardData"

interface TopUsersProps {
  data: UserData[]
  loading: boolean
}

export function TopUsers({ data, loading }: TopUsersProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Users</CardTitle>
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
        <CardTitle>Top Users</CardTitle>
        <CardDescription>Users with most ticket bookings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.slice(0, 8).map((user, index) => (
          <div
            key={user.id}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-600">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="secondary" className="ml-2">
                {user.ticketCount} tickets
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
