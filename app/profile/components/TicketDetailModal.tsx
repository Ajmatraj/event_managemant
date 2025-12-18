"use client";

import { useState } from "react";
import { X, Share2, Moon, Sun, CircleX, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import TicketDownload from "./TicketDownload";
import TicketPaymentSection from "./TicketPaymentSection";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";

interface TicketDetailModalProps {
  ticket: any;
  onClose: () => void;
  onTicketChange?: () => void;
}

export default function TicketDetailModal({ ticket, onClose, onTicketChange }: TicketDetailModalProps) {
  const [ticketData, setTicketData] = useState(ticket);
  const [darkMode, setDarkMode] = useState(true);
   const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: "",       // "cancel" | "delete"
    ticketId: "",
  })

  const openConfirm = (type: "cancel" | "delete", ticketId: string) => {
    setConfirmDialog({ open: true, type, ticketId });
  };

  // const closeConfirm = () => {
  //   setConfirmDialog({ open: false, type: "", ticketId: "" });
  // };

   const handleCancelTicket = async (ticketId: string) => {
      try {
        const res = await fetch(`/api/ticket/${ticketId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "CANCELED" }),
        })
  
        if (!res.ok) throw new Error("Failed to cancel ticket")
  
        toast.success("Ticket cancelled successfully")
        // update local UI
        updateStatus("CANCELED")
        // notify parent to refresh ticket list
        if (typeof onTicketChange === "function") onTicketChange()
        // close modal
        onClose()

      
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
        // notify parent to refresh ticket list and close modal
        if (typeof onTicketChange === "function") onTicketChange()
        onClose()
      } catch (error) {
        toast.error("Failed to delete ticket")
      }
    }

  const toggleDarkMode = () => setDarkMode((v) => !v)
  
    const runConfirmedAction = () => {
      if (confirmDialog.type === "cancel") {
        handleCancelTicket(confirmDialog.ticketId)
      }
      if (confirmDialog.type === "delete") {
        handleDeleteTicket(confirmDialog.ticketId)
      }
      setConfirmDialog({ open: false, type: "", ticketId: "" })
    }

  const formatDate = (date: string) => {
    if (!date) return "N/A";
    const d = new Date(date);
    if (isNaN(d.getTime())) return "Invalid Date";
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // -------------------------
  // STATUS HANDLERS
  // -------------------------
  const statusColors: Record<string, string> = {
    VALID: "bg-green-500/20 text-green-400",
    USED: "bg-blue-500/20 text-blue-400",
    EXPIRED: "bg-red-500/20 text-red-400",
    CANCELLED: "bg-gray-500/20 text-gray-300",
    CANCELED: "bg-gray-500/20 text-gray-300",
  };

  const updateStatus = (newStatus: string) => {
    setTicketData({ ...ticketData, status: newStatus });
  };

  const paymentStatus =
    ticketData.payment?.payment_status === "COMPLETED" ||
    ticketData.payment?.payment_status === "SUCCESS"
      ? { color: "bg-green-500/20 text-green-400", label: "PAID" }
      : { color: "bg-yellow-500/20 text-yellow-400", label: "PENDING" };

  return (
    <>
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
   
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card
        className={`max-w-3xl w-full max-h-[90vh] overflow-y-auto transition-all ${
          darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-gray-300"
        }`}
      >
        <div className="relative">
          {/* Close Button */}
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 p-2 rounded-full z-20 ${
              darkMode
                ? "bg-slate-700 hover:bg-slate-600 text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            <X size={20} />
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className={`absolute top-4 right-16 p-2 rounded-full z-20 ${
              darkMode ? "bg-slate-700 text-white" : "bg-gray-100 text-black"
            }`}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Banner */}
          <div className="w-full h-64 bg-gradient-to-br from-blue-600 to-blue-800 overflow-hidden">
            <Image
              src={ticketData.event?.bannerImage?.image_url || "/placeholder.svg"}
              alt={ticketData.event?.title}
              width={250}
              height={400}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content */}
          <div className="p-8 space-y-6">
            {/* Header */}
            <div>
              <h2
                className={`text-3xl font-bold mb-3 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                {ticketData.event?.title}
              </h2>

              <div className="flex flex-wrap gap-3">
                <Badge className={statusColors[ticketData.status] || ""}>
                  {ticketData.status}
                </Badge>

                <Badge className={paymentStatus.color}>{paymentStatus.label}</Badge>

                <Badge className="bg-blue-500/20 text-blue-400">
                  Issued on {formatDate(ticketData.issue_date)}
                </Badge>
              </div>
            </div>

            {/* QR Code */}
            <div
              className={`rounded-lg p-8 flex flex-col items-center ${
                darkMode ? "bg-slate-700" : "bg-gray-100"
              }`}
            >
              <p className={`${darkMode ? "text-slate-400" : "text-gray-600"} text-sm mb-4`}>
                Your Ticket QR Code
              </p>

              <div className="w-64 h-64 bg-white p-4 rounded-lg flex items-center justify-center">
                <Image
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${ticketData.qr_code}`}
                  alt="QR Code"
                  width={250}
                  height={250}
                  className="w-56 h-full"
                />
              </div>

              <p
                className={`text-xs mt-4 text-center ${
                  darkMode ? "text-slate-400" : "text-gray-500"
                }`}
              >
                Show this QR at event entrance
              </p>
            </div>

            {/* Event Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  label: "Event Date & Time",
                  value: formatDate(ticketData.event?.start_date),
                },
                {
                  label: "Location",
                  value: ticketData.event?.location,
                },
                {
                  label: "Ticket Type",
                  value: ticketData.type?.name,
                  desc: ticketData.type?.description,
                },
                {
                  label: "Price",
                  value: `₹${ticketData.type?.price || ticketData.payment?.amount || 0}`,
                  desc: `Payment: ${ticketData.payment?.payment_method || "N/A"}`,
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className={`rounded-lg p-6 ${
                    darkMode ? "bg-slate-700" : "bg-gray-100"
                  }`}
                >
                  <p
                    className={`text-sm mb-2 ${
                      darkMode ? "text-slate-400" : "text-gray-500"
                    }`}
                  >
                    {item.label}
                  </p>
                  <p
                    className={`font-semibold text-lg ${
                      darkMode ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {item.value}
                  </p>
                  {item.desc && (
                    <p
                      className={`text-sm mt-1 ${
                        darkMode ? "text-slate-300" : "text-gray-700"
                      }`}
                    >
                      {item.desc}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Ticket ID */}
            <div className={`rounded-lg p-4 ${darkMode ? "bg-slate-700" : "bg-gray-100"}`}>
              <p className={`${darkMode ? "text-slate-400" : "text-gray-500"} text-sm mb-2`}>
                Ticket ID
              </p>
              <p
                className={`font-mono text-sm break-all ${
                  darkMode ? "text-white" : "text-gray-800"
                }`}
              >
                {ticketData.id}
              </p>
            </div>

            {/* Payment Section */}
            <TicketPaymentSection
              ticket={ticketData}
              onPaymentComplete={() =>
                setTicketData({
                  ...ticketData,
                  payment: { ...ticketData.payment, payment_status: "COMPLETED" },
                })
              }
            />

            {/* Status Update Buttons */}
            <div className="flex gap-3 pt-4">
              
              {/* <Button onClick={() => updateStatus("CANCELLED")} variant="destructive">
                Cancel Ticket
              </Button> */}
              {ticketData.status === "VALID" && (
                <Button
                  onClick={() => openConfirm("cancel", ticketData.id)}
                  className="bg-red-600 text-white"
                  variant="outline"
                >
                  <CircleX size={16} className="mr-2" /> Cancel Ticket
                </Button>
              )}

              {/* Only show delete when CANCELED */}
              {(ticketData.status === "CANCELED" || ticketData.status === "CANCELLED") && (
                <Button
                  onClick={() => openConfirm("delete", ticketData.id)}
                  className="bg-red-800 text-white"
                  variant="outline"
                >
                  <Trash2 size={16} className="mr-2" /> Delete Ticket
                </Button>
              )}
            </div>

            {/* Download */}
            <div>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? "text-white" : ""}`}>
                Download Ticket
              </h3>
              <TicketDownload ticket={ticketData} />
            </div>

            {/* Share */}
            <div className="flex flex-col md:flex-row gap-4 pt-4">
              <Button
                variant="outline"
                className={`flex-1 ${
                  darkMode
                    ? "bg-slate-700 hover:bg-slate-600 border-slate-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                <Share2 size={18} className="mr-2" />
                Share Ticket
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
     </>
  );
}
