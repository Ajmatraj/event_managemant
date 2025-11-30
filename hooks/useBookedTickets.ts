"use client"

import { useState, useEffect } from "react"

export interface Ticket {
  id: string
  event_id: string
  user_id: string
  type_id: string
  qr_code: string
  badge_url: string | null
  issue_date: string
  status: string
  isPurchased: boolean
  user: {
    id: string
    name: string
    email: string
    phone: string
    avatarUrl_Id: string
  }
  event: {
    id: string
    title: string
    description: string
    event_type: string
    location: string
    start_date: string
    end_date: string
    status: string
    capacity: number
  }
  type: {
    id: string
    name: string
    description: string
    price: number
  }
  payment: {
    id: string
    ticket_id: string
    amount: number
    payment_method: string
    payment_date: string
    payment_status: string
    transaction_uuid: string
  }
}

export function useBookedTickets(eventId: string | null) {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!eventId) return

    const fetchTickets = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch(`http://localhost:3000/api/ticket/bookedticketbyevent/${eventId}`)
        const data = await response.json()
        if (Array.isArray(data)) {
          setTickets(data)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch tickets")
      } finally {
        setLoading(false)
      }
    }
    fetchTickets()
  }, [eventId])

  return { tickets, loading, error }
}
