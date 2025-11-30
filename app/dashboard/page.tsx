"use client"

import { UsersByCategory } from "./comonents/UsersByCategory"
import { TopUsers } from "./comonents/TopUsers"
import { DashboardStats } from "./comonents/DashboardStats"
import { RevenueChart } from "./comonents/RevenueChart"
import { CategoryPieChart } from "./comonents/CategoryPieChart"
import { TopEventsChart } from "./comonents/TopEventsChart"
import { AllTicketsChart } from "./comonents/AllTicketsChart" 
import { LossSummary } from "./comonents/LossSummary"
import { useDashboardData } from "@/hooks/useDashboardData"

export default function AdminDashboard() {
  const { metrics, revenueData, eventData, categoryData, userData, categoryDetailData, allTicketsData, loading } =
    useDashboardData()

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Welcome to your admin dashboard. Here's an overview of your key metrics and analytics.
        </p>
      </div>

      {/* Stats Grid */}
      <DashboardStats metrics={metrics} loading={loading} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart data={revenueData} loading={loading} />
        </div>
        <CategoryPieChart data={categoryData} loading={loading} />
      </div>

      {/* Events and All Tickets Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TopEventsChart data={eventData} loading={loading} />
        </div>
        <AllTicketsChart data={allTicketsData} loading={loading} />
      </div>

      {/* Categories and Users Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <UsersByCategory data={categoryDetailData} loading={loading} />
        <TopUsers data={userData} loading={loading} />
      </div>

      {/* Loss Summary */}
      <LossSummary totalLoss={metrics?.totalLoss || 0} loading={loading} />
    </div>
  )
}
