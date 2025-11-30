"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

interface LossSummaryProps {
  totalLoss: number
  loading: boolean
}

export function LossSummary({ totalLoss, loading }: LossSummaryProps) {
  const lossPercentage = 5.2 // Example percentage

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Total Loss</CardTitle>
        <AlertCircle className="h-5 w-5 text-red-600" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-red-600">{loading ? "..." : `$${(totalLoss / 1000).toFixed(1)}k`}</div>
        <p className="text-xs text-muted-foreground mt-2">Canceled/Expired tickets</p>
        <div className="mt-4 w-full bg-secondary rounded-full h-2">
          <div className="bg-red-600 h-2 rounded-full" style={{ width: `${lossPercentage}%` }} />
        </div>
        <p className="text-xs text-red-600 mt-2">{lossPercentage}% of total revenue</p>
      </CardContent>
    </Card>
  )
}
