"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Ticket } from "@/hooks/useBookedTickets"
import { ScrollArea } from "@/components/ui/scroll-area"

interface TicketDetailsModalProps {
  ticket: Ticket | null
  isOpen: boolean
  onClose: () => void
  onStatusUpdate: (ticketId: string, newStatus: string) => Promise<void>
}

export function TicketDetailsModal({ ticket, isOpen, onClose, onStatusUpdate }: TicketDetailsModalProps) {
  const [newStatus, setNewStatus] = useState<string>("")
  const [updating, setUpdating] = useState(false)

  const handleStatusUpdate = async () => {
    if (!ticket || !newStatus) return

    try {
      setUpdating(true)
      await onStatusUpdate(ticket.id, newStatus)
      setNewStatus("")
      onClose()
    } catch (error) {
      console.error("Failed to update status:", error)
    } finally {
      setUpdating(false)
    }
  }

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

  if (!ticket) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl sm:mx-auto ">
        <ScrollArea className="max-w-2xl h-[80vh] pr-2">
        <DialogHeader>
          <DialogTitle>Ticket Details</DialogTitle>
          <DialogDescription>Ticket ID: {ticket.id.substring(0, 12)}...</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wide">Customer Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Name</p>
                <p className="font-medium">{ticket.user.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Email</p>
                <p className="font-medium">{ticket.user.email}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Phone</p>
                <p className="font-medium">{ticket.user.phone || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">User ID</p>
                <p className="font-mono text-xs">{ticket.user.id.substring(0, 12)}...</p>
              </div>
            </div>
          </div>

          {/* Event Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wide">Event Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Event Title</p>
                <p className="font-medium">{ticket.event.title}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Event Type</p>
                <p className="font-medium">{ticket.event.event_type}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Location</p>
                <p className="font-medium">{ticket.event.location}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Start Date</p>
                <p className="font-medium">{new Date(ticket.event.start_date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Ticket Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wide">Ticket Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Ticket Type</p>
                <p className="font-medium">{ticket.type.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Price</p>
                <p className="font-medium">Rs {ticket.type.price}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Issue Date</p>
                <p className="font-medium">{new Date(ticket.issue_date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wide">Payment Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Method</p>
                <p className="font-medium">{ticket.payment.payment_method}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <Badge variant="default">{ticket.payment.payment_status}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Transaction UUID</p>
                <p className="font-mono text-xs">{ticket.payment.transaction_uuid}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Payment Date</p>
                <p className="font-medium">{new Date(ticket.payment.payment_date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm uppercase tracking-wide">QR Code</h3>
            <p className="font-mono text-sm bg-muted p-3 rounded break-all">{ticket.qr_code}</p>
          </div>

          {/* Status Update */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="font-semibold text-sm uppercase tracking-wide">Update Ticket Status</h3>
            <div className="flex gap-3">
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select new status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VALID">Valid</SelectItem>
                  <SelectItem value="USED">Used</SelectItem>
                  <SelectItem value="CANCELED">Canceled</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleStatusUpdate} disabled={!newStatus || updating} className="whitespace-nowrap">
                {updating ? "Updating..." : "Update Status"}
              </Button>
            </div>
          </div>
        </div>
         </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
