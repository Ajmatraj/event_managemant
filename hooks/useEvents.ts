"use client"

import { useState, useEffect } from "react"

export interface Event {
  id: string
  title: string
  description: string
  eventType: string
  location: string
  startDate: string
  endDate: string
  capacity: number
  status: string
  createdAt: string
  category?: {
    id: string
    name: string
    description: string
  }
  organizer?: {
    id: string
    name: string
    email: string
  }
  bannerImage?: string
}

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true)
        const response = await fetch("http://localhost:3000/api/events")
        const data = await response.json()
        if (data.events) {
          setEvents(data.events)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch events")
      } finally {
        setLoading(false)
      }
    }
    fetchEvents()
  }, [])

  return { events, loading, error }
}
