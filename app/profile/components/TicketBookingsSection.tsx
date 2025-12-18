'use client'

import { useState, useEffect } from 'react'
import { Calendar, MapPin, Ticket, Eye, CircleX, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast, ToastContainer } from 'react-toastify'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import Image from 'next/image'

export default function TicketBookingsSection({ onSelectTicket }: { onSelectTicket: (ticket: any) => void }) {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: "",       // "cancel" | "delete"
    ticketId: "",
  })

  useEffect(() => {
    fetchUserTickets()
  }, [])

  const fetchUserTickets = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/ticket/user')
      const data = await response.json()

      if (data.tickets) {
        setTickets(data.tickets)
      }
    } catch (err) {
      setError('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/ticket/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELED" }),
      })

      if (!res.ok) throw new Error("Failed to cancel ticket")

      toast.success("Ticket cancelled successfully")
      fetchUserTickets()
    } catch (error) {
      toast.error("Failed to cancel ticket")
    }
  }

  const handleDeleteTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/ticket/${ticketId}`, {
        method: "DELETE",
      })

      if (!res.ok) throw new Error("Failed to delete ticket")

      toast.success("Ticket deleted successfully")
      fetchUserTickets()
    } catch (error) {
      toast.error("Failed to delete ticket")
    }
  }

  const openConfirm = (type: "cancel" | "delete", ticketId: string) => {
    setConfirmDialog({ open: true, type, ticketId })
  }

  const runConfirmedAction = () => {
    if (confirmDialog.type === "cancel") {
      handleCancelTicket(confirmDialog.ticketId)
    }
    if (confirmDialog.type === "delete") {
      handleDeleteTicket(confirmDialog.ticketId)
    }
    setConfirmDialog({ open: false, type: "", ticketId: "" })
  }

  const getPaymentStatusBadge = (paymentStatus: string) => {
    if (paymentStatus === 'COMPLETED' || paymentStatus === 'SUCCESS') {
      return {
        variant: 'bg-green-500/20 text-green-400',
        label: 'Paid'
      }
    }
    return {
      variant: 'bg-yellow-500/20 text-yellow-400',
      label: 'Pending Payment'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "VALID":
        return "bg-green-500/20 text-green-400"
      case "CANCELED":
        return "bg-red-500/20 text-red-400"
      case "USED":
        return "bg-blue-500/20 text-blue-400"
      default:
        return "bg-slate-500/20 text-slate-300"
    }
  }

  const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (loading) return <p className="text-center text-slate-400 py-8">Loading tickets...</p>
  if (error) return <p className="text-center text-red-400 py-8">{error}</p>

  return (
    <>
      <ToastContainer />

      {/* CONFIRMATION DIALOG */}
      <Dialog open={confirmDialog.open} onOpenChange={(v) => setConfirmDialog({ ...confirmDialog, open: v })}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">
              {confirmDialog.type === "cancel" ? "Cancel Ticket?" : "Delete Ticket?"}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {confirmDialog.type === "cancel"
                ? "This ticket will be marked as canceled and will no longer be valid."
                : "This action will permanently delete the ticket. This cannot be undone."}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-3">
            <Button variant="outline" onClick={() => setConfirmDialog({ open: false, type: "", ticketId: "" })}>
              Close
            </Button>
            <Button
              className={confirmDialog.type === "cancel" ? "bg-red-600" : "bg-red-700"}
              onClick={runConfirmedAction}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* TICKETS LIST */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white">My Tickets</h2>
        <p className="text-slate-400">You have {tickets.length} ticket(s)</p>

        <div className="grid gap-4">
          {tickets.map((ticket) => {
            const paymentBadge = getPaymentStatusBadge(ticket.payment?.payment_status)

            return (
              <Card key={ticket.id} className="bg-slate-800 border-slate-700 p-6 hover:border-blue-500 transition">
                <div className="flex flex-col md:flex-row gap-4">

                  <Image
                    src={ticket.event?.bannerImage?.image_url || "/placeholder.svg"}
                    alt='banner image'
                    width={650}
                    height={400}
                    className="w-full md:w-48 h-40 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <h3 className="text-xl text-white font-bold">{ticket.event?.title}</h3>

                    <div className="space-y-2 text-slate-300 text-sm mt-2">
                      <div className="flex items-center gap-2"><Calendar size={16} /> {formatDate(ticket.event.start_date)}</div>
                      <div className="flex items-center gap-2"><MapPin size={16} /> {ticket.event.location}</div>
                      <div className="flex items-center gap-2"><Ticket size={16} /> {ticket.type.name} - ₹{ticket.type.price}</div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                      <Badge className={paymentBadge.variant}>{paymentBadge.label}</Badge>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex flex-col gap-2 w-full md:w-40">
                    <Button onClick={() => onSelectTicket(ticket)} className="bg-blue-600">
                      <Eye size={16} className="mr-2" /> View Details
                    </Button>

                    {/* Only show cancel when VALID */}
                    {ticket.status === "VALID" && (
                      <Button
                        onClick={() => openConfirm("cancel", ticket.id)}
                        className="bg-red-600 text-white"
                        variant="outline"
                      >
                        <CircleX size={16} className="mr-2" /> Cancel Ticket
                      </Button>
                    )}

                    {/* Only show delete when CANCELED */}
                    {ticket.status === "CANCELED" && (
                      <Button
                        onClick={() => openConfirm("delete", ticket.id)}
                        className="bg-red-800 text-white"
                        variant="outline"
                      >
                        <Trash2 size={16} className="mr-2" /> Delete Ticket
                      </Button>
                    )}
                  </div>

                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </>
  )
}
