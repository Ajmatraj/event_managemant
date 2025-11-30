"use client"

import { useState, useEffect } from "react"

export interface DashboardMetrics {
  totalUsers: number
  totalEvents: number
  totalBookedTickets: number
  totalRevenue: number
  totalLoss: number
  usersChange: number
  eventsChange: number
  ticketsChange: number
  revenueChange: number
}

export interface RevenueData {
  month: string
  revenue: number
  loss: number
}

export interface EventData {
  name: string
  bookings: number
  revenue: number
}

export interface CategoryData {
  category: string
  count: number
  percentage: number
}

export interface UserData {
  id: string
  name: string
  email: string
  role: string
  ticketCount: number
}

export interface CombinedCategoryData {
  id: string
  name: string
  description: string
  eventCount: number
  ticketCount: number
  revenue: number
}

export interface AllTicketsData {
  status: string
  count: number
}

export function useDashboardData() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [revenueData, setRevenueData] = useState<RevenueData[]>([])
  const [eventData, setEventData] = useState<EventData[]>([])
  const [categoryData, setCategoryData] = useState<CategoryData[]>([])
  const [userData, setUserData] = useState<UserData[]>([])
  const [categoryDetailData, setCategoryDetailData] = useState<CombinedCategoryData[]>([])
  const [allTicketsData, setAllTicketsData] = useState<AllTicketsData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)

        const [eventsRes, usersRes, categoriesRes, allTicketsRes] = await Promise.all([
          fetch("http://localhost:3000/api/events/"),
          fetch("http://localhost:3000/api/user/"),
          fetch("http://localhost:3000/api/category/"),
          fetch("http://localhost:3000/api/ticket/"),
        ])

        const eventsData = await eventsRes.json()
        const usersResponse = await usersRes.json()
        const categoriesResponse = await categoriesRes.json()
        const allTicketsResponse = await allTicketsRes.json()

        const events = eventsData.events || []
        const users = usersResponse.users || []
        const categories = categoriesResponse.categories || []
        const allTickets = allTicketsResponse.tickets || []

        const statusMap: { [key: string]: number } = {}
        allTickets.forEach((ticket: any) => {
          const status = ticket.status || "PENDING"
          statusMap[status] = (statusMap[status] || 0) + 1
        })

        const allTicketsStatusData = Object.entries(statusMap).map(([status, count]) => ({
          status,
          count: count as number,
        }))

        setAllTicketsData(allTicketsStatusData)

        const totalEvents = events.length
        const totalUsers = users.length

        let totalBookedTickets = 0
        let totalRevenue = 0
        let totalLoss = 0
        const eventMetrics: EventData[] = []
        const revenueByMonth: { [key: string]: { revenue: number; loss: number } } = {}
        const userTicketMap: { [key: string]: number } = {}
        const categoryMap: { [key: string]: { eventCount: number; ticketCount: number; revenue: number } } = {}

        categories.forEach((cat: any) => {
          categoryMap[cat.id] = { eventCount: 0, ticketCount: 0, revenue: 0 }
        })

        for (const event of events) {
          const ticketsRes = await fetch(`http://localhost:3000/api/ticket/bookedticketbyevent/${event.id}`)
          const ticketsData = await ticketsRes.json()
          const tickets = ticketsData.tickets || ticketsData || []

          totalBookedTickets += tickets.length

          let eventRevenue = 0
          let eventLoss = 0

          for (const ticket of tickets) {
            if (ticket.user_id) {
              userTicketMap[ticket.user_id] = (userTicketMap[ticket.user_id] || 0) + 1
            }

            if (ticket.payment?.amount) {
              eventRevenue += ticket.payment.amount
              totalRevenue += ticket.payment.amount
            }

            if (ticket.status === "CANCELED" || ticket.status === "EXPIRED") {
              const loss = ticket.payment?.amount || 0
              eventLoss += loss
              totalLoss += loss
            }
          }

          if (eventRevenue > 0) {
            eventMetrics.push({
              name: event.title || `Event ${event.id}`,
              bookings: tickets.length,
              revenue: eventRevenue,
            })
          }

          const eventDate = new Date(event.startDate || event.createdAt || Date.now())
          const monthKey = eventDate.toLocaleString("default", { month: "short", year: "numeric" })
          if (!revenueByMonth[monthKey]) {
            revenueByMonth[monthKey] = { revenue: 0, loss: 0 }
          }
          revenueByMonth[monthKey].revenue += eventRevenue
          revenueByMonth[monthKey].loss += eventLoss

          if (event.category?.id && categoryMap[event.category.id]) {
            categoryMap[event.category.id].eventCount += 1
            categoryMap[event.category.id].ticketCount += tickets.length
            categoryMap[event.category.id].revenue += eventRevenue
          }
        }

        const mappedUsers = users.map((user: any) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role?.role_name || "USER",
          ticketCount: userTicketMap[user.id] || 0,
        }))

        const mappedCategories = categories.map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          description: cat.description,
          ...categoryMap[cat.id],
        }))

        setMetrics({
          totalUsers,
          totalEvents,
          totalBookedTickets,
          totalRevenue,
          totalLoss,
          usersChange: 12,
          eventsChange: 8,
          ticketsChange: 23,
          revenueChange: 15,
        })

        setEventData(eventMetrics.slice(0, 5).sort((a, b) => b.revenue - a.revenue))
        setUserData(mappedUsers.slice(0, 10).sort((a:any, b:any) => b.ticketCount - a.ticketCount))
        setCategoryDetailData(mappedCategories.sort((a:any, b:any) => b.ticketCount - a.ticketCount))

        const revenueArray = Object.entries(revenueByMonth)
          .map(([month, data]) => ({
            month,
            revenue: data.revenue,
            loss: data.loss,
          }))
          .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
        setRevenueData(revenueArray)

        const totalTickets = totalBookedTickets || 1
        setCategoryData(
          mappedCategories.map((cat: any) => ({
            category: cat.name,
            count: cat.ticketCount,
            percentage: Math.round((cat.ticketCount / totalTickets) * 100),
          })),
        )

        setError(null)
      } catch (err) {
        console.error("[v0] Dashboard data fetch error:", err)
        setError("Failed to load dashboard data")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return {
    metrics,
    revenueData,
    eventData,
    categoryData,
    userData,
    categoryDetailData,
    allTicketsData,
    loading,
    error,
  }
}
