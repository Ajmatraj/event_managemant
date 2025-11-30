"use client"

import { useState } from "react"
import { useEvents } from "@/hooks/useEvents"
import { useBookedTickets } from "@/hooks/useBookedTickets"
import { EventsSidebar } from "./components/EventsSidebar"
import { TicketsTable } from "./components/TicketsTable" 
import { TicketDetailsModal } from "./components/TicketDetailsModal" 
import type { Ticket } from "@/hooks/useBookedTickets"

export default function TicketsManagementPage() {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const { events, loading: eventsLoading } = useEvents()
  const { tickets, loading: ticketsLoading } = useBookedTickets(selectedEventId)

  const handleViewDetails = (ticket: Ticket) => {
    setSelectedTicket(ticket)
    setIsModalOpen(true)
  }

  const handleStatusUpdate = async (ticketId: string, newStatus: string) => {
    try {
      const response = await fetch(`http://localhost:3000/api/ticket/${ticketId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        throw new Error("Failed to update ticket status")
      }

      // Refresh the tickets list
      setSelectedEventId(null)
      setTimeout(() => setSelectedEventId(selectedEventId), 100)
    } catch (error) {
      console.error("Error updating ticket status:", error)
      alert("Failed to update ticket status. Please try again.")
    }
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0">
        <EventsSidebar
          events={events}
          selectedEventId={selectedEventId}
          onSelectEvent={setSelectedEventId}
          loading={eventsLoading}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="border-b border-border bg-card p-4 sm:p-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Ticket Management</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {selectedEventId
                ? "Select and manage booked tickets for the event"
                : "Select an event from the left sidebar to view tickets"}
            </p>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {selectedEventId ? (
            <TicketsTable tickets={tickets} loading={ticketsLoading} onViewDetails={handleViewDetails} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-lg font-medium text-muted-foreground mb-2">No event selected</p>
                <p className="text-sm text-muted-foreground">
                  Choose an event from the sidebar to see its booked tickets
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ticket Details Modal */}
      <TicketDetailsModal
        ticket={selectedTicket}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedTicket(null)
        }}
        onStatusUpdate={handleStatusUpdate}
      />
    </div>
  )
}
