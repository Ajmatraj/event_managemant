"use client"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Ticket } from "@/hooks/useBookedTickets"

interface TicketsTableProps {
  tickets: Ticket[]
  loading: boolean
  onViewDetails: (ticket: Ticket) => void
}

export function TicketsTable({ tickets, loading, onViewDetails }: TicketsTableProps) {
  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "VALID":
        return "bg-green-500/20 text-green-700 dark:text-green-400"
      case "CANCELED":
        return "bg-red-500/20 text-red-700 dark:text-red-400"
      case "USED":
        return "bg-blue-500/20 text-blue-700 dark:text-blue-400"
      default:
        return "bg-gray-500/20 text-gray-700 dark:text-gray-400"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Loading tickets...</p>
      </div>
    )
  }

  if (tickets.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">No tickets found for this event</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <Card key={ticket.id} className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Ticket ID</p>
                  <p className="font-mono text-sm font-medium truncate">{ticket.id.substring(0, 12)}...</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Customer</p>
                  <p className="text-sm font-medium">{ticket.user.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Ticket Type</p>
                  <p className="text-sm">{ticket.type.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Status</p>
                  <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <p className="text-muted-foreground">Price</p>
                  <p className="font-medium">Rs {ticket.type.price}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Payment</p>
                  <p className="font-medium">{ticket.payment?.payment_method || "N/A"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Issue Date</p>
                  <p className="font-medium">{new Date(ticket.issue_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">QR Code</p>
                  <p className="font-mono text-xs truncate">{ticket.qr_code?.substring(0, 10) || "N/A"}...</p>
                </div>
              </div>
            </div>
            <Button onClick={() => onViewDetails(ticket)} variant="outline" size="sm" className="whitespace-nowrap">
              View Details
            </Button>
          </div>
        </Card>
      ))}
    </div>
  )
}
