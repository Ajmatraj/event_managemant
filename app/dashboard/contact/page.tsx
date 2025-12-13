"use client"

import { useState, useMemo, useEffect } from "react"
import { Mail, MessageSquare, Trash2, Eye, Filter, Search, Check, Loader, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast, ToastContainer } from "react-toastify"
import { NextResponse } from "next/server"

interface Contact {
  id: string
  firstname: string
  lastname: string
  email: string
  inquryType: string
  subject: string
  message: string
  isRead: boolean
  createdAt: string
}

type FilterType = "all" | "name" | "email" | "subject" | "inquryType"

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "name", label: "Name" },
  { value: "email", label: "Email" },
  { value: "subject", label: "Subject" },
  { value: "inquryType", label: "Type" },
]

export default function ContactManagement() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<FilterType>("all")
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchContacts()
  }, [])

  const fetchContacts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch("http://localhost:3000/api/contact/")
      if (!response.ok) {
        throw new Error("Failed to fetch contacts")
      }
      const data = await response.json()
      console.log(" Contacts fetched:", data)
      setContacts(data)
    } catch (err) {
      console.error(" Error fetching contacts:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch contacts")
    } finally {
      setLoading(false)
    }
  }

  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const searchLower = searchTerm.toLowerCase()

      if (filterType === "all") {
        return (
          contact.firstname.toLowerCase().includes(searchLower) ||
          contact.lastname.toLowerCase().includes(searchLower) ||
          contact.email.toLowerCase().includes(searchLower) ||
          contact.subject.toLowerCase().includes(searchLower) ||
          contact.inquryType.toLowerCase().includes(searchLower)
        )
      }

      if (filterType === "name") {
        return (
          contact.firstname.toLowerCase().includes(searchLower) || contact.lastname.toLowerCase().includes(searchLower)
        )
      }

      if (filterType === "email") {
        return contact.email.toLowerCase().includes(searchLower)
      }

      if (filterType === "subject") {
        return contact.subject.toLowerCase().includes(searchLower)
      }

      if (filterType === "inquryType") {
        return contact.inquryType.toLowerCase().includes(searchLower)
      }

      return true
    })
  }, [contacts, searchTerm, filterType])

  const handleViewDetails = (contact: Contact) => {
    setSelectedContact(contact)
    setIsDetailOpen(true)
    if (!contact.isRead) {
      handleMarkAsRead(contact.id)
    }
  }

const handleMarkAsRead = async (contactId: string) => {
  try {
    const contact = contacts.find((c) => c.id === contactId)
    const newReadStatus = !contact?.isRead

    const response = await fetch(`http://localhost:3000/api/contact/${contactId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: newReadStatus }),
    })

    if (!response.ok) {
      toast.error("Failed to update status")
      return
    }

    setContacts(
      contacts.map((c) =>
        c.id === contactId ? { ...c, isRead: newReadStatus } : c
      )
    )

    if (selectedContact?.id === contactId) {
      setSelectedContact({ ...selectedContact, isRead: newReadStatus })
    }

    toast.success("Status updated successfully!")
  } catch (err) {
    console.error("Error updating contact status:", err)
    toast.error("Error updating contact status")
  }
}


  const handleDeleteContact = async (contactId: string) => {
  try {
    setDeleting(true)

    const response = await fetch(`http://localhost:3000/api/contact/${contactId}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      toast.error("Failed to delete contact")
      return
    }

    setContacts(contacts.filter((c) => c.id !== contactId))

    if (selectedContact?.id === contactId) {
      setIsDetailOpen(false)
      setSelectedContact(null)
    }

    setDeleteConfirmId(null)

    toast.success("Contact deleted successfully!")
  } catch (err) {
    console.error("Error deleting contact:", err)
    toast.error("Delete failed: " + err)
  } finally {
    setDeleting(false)
  }
}


  const unreadCount = contacts.filter((c) => !c.isRead).length

  return (

    <div className="w-full min-h-screen bg-background">
        <ToastContainer/>
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Contact Management</h1>
          <p className="text-muted-foreground mt-1">Manage and respond to user inquiries</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {unreadCount} unread message{unreadCount !== 1 ? "s" : ""}
            </span>
            {unreadCount > 0 && (
              <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-red-500 text-white text-xs font-bold">
                {unreadCount}
              </span>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 text-primary animate-spin mr-2" />
            <p className="text-muted-foreground">Loading contacts...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded-lg text-red-700">
            <p className="font-medium">Error: {error}</p>
            <button
              onClick={fetchContacts}
              className="mt-2 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
            >
              Retry
            </button>
          </div>
        )}

        {/* Search and Filter Section */}
        {!loading && (
          <>
            <div className="mb-6 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-card"
                />
              </div>

              {/* Desktop Filter Buttons */}
              <div className="hidden sm:flex flex-wrap gap-2">
                {FILTER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setFilterType(option.value)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      filterType === option.value
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-muted"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {/* Mobile Filter Dropdown */}
              <div className="sm:hidden">
                <button
                  onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                  className="w-full px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-muted font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Filter className="h-4 w-4" />
                  Filter ({FILTER_OPTIONS.find((o) => o.value === filterType)?.label})
                </button>

                {isMobileFilterOpen && (
                  <div className="mt-3 p-4 bg-card rounded-lg border border-border space-y-2">
                    {FILTER_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          setFilterType(option.value)
                          setIsMobileFilterOpen(false)
                        }}
                        className={`w-full px-4 py-2 rounded-lg font-medium transition-colors text-left ${
                          filterType === option.value
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground hover:bg-secondary"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Contacts Display */}
            {filteredContacts.length === 0 ? (
              <div className="text-center py-12">
                <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground">No contacts found</p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto border border-border rounded-lg">
                  <table className="w-full">
                    <thead className="bg-muted border-b border-border">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Type</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Subject</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredContacts.map((contact) => (
                        <tr key={contact.id} className="hover:bg-muted/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-medium text-foreground">
                              {contact.firstname} {contact.lastname}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">{contact.email}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-accent text-accent-foreground">
                              {contact.inquryType}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-foreground max-w-xs truncate">{contact.subject}</td>
                          <td className="px-6 py-4">
                            {contact.isRead ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600">
                                <Check className="h-4 w-4" />
                                Read
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-yellow-600">
                                <MessageSquare className="h-4 w-4" />
                                Unread
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleMarkAsRead(contact.id)}
                                className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                title={contact.isRead ? "Mark as unread" : "Mark as read"}
                              >
                                {contact.isRead ? (
                                  <Check className="h-4 w-4 text-green-600" />
                                ) : (
                                  <MessageSquare className="h-4 w-4 text-yellow-600" />
                                )}
                              </button>
                              <button
                                onClick={() => handleViewDetails(contact)}
                                className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                title="View details"
                              >
                                <Eye className="h-4 w-4 text-primary" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(contact.id)}
                                className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                title="Delete contact"
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-3">
                  {filteredContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="bg-card border border-border rounded-lg p-4 space-y-3 hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">
                            {contact.firstname} {contact.lastname}
                          </h3>
                          <p className="text-sm text-muted-foreground truncate">{contact.email}</p>
                        </div>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                            contact.isRead
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                          }`}
                        >
                          {contact.isRead ? "Read" : "Unread"}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Type</p>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-accent text-accent-foreground">
                          {contact.inquryType}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-foreground mb-1">Subject</p>
                        <p className="text-sm text-muted-foreground line-clamp-2">{contact.subject}</p>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleMarkAsRead(contact.id)}
                          className={`px-3 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                            contact.isRead
                              ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200 hover:opacity-90"
                              : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200 hover:opacity-90"
                          }`}
                          title={contact.isRead ? "Mark as unread" : "Mark as read"}
                        >
                          {contact.isRead ? (
                            <>
                              <Check className="h-4 w-4" />
                              Read
                            </>
                          ) : (
                            <>
                              <MessageSquare className="h-4 w-4" />
                              Unread
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleViewDetails(contact)}
                          className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity font-medium text-sm flex items-center justify-center gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(contact.id)}
                          className="px-3 py-2 rounded-lg bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200 hover:opacity-90 transition-opacity font-medium text-sm flex items-center justify-center"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      <Dialog open={deleteConfirmId !== null} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Contact</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this contact? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDeleteContact(deleteConfirmId)}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedContact && (
            <>
              <DialogHeader className="flex items-center justify-between">
                <DialogTitle>Contact Details</DialogTitle>
                <DialogDescription className="hidden">
                  Details for {selectedContact.firstname} {selectedContact.lastname}
                </DialogDescription>
                <button onClick={() => setIsDetailOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">First Name</p>
                    <p className="font-medium text-foreground">{selectedContact.firstname}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Last Name</p>
                    <p className="font-medium text-foreground">{selectedContact.lastname}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Email</p>
                    <p className="font-medium text-foreground flex items-center gap-2 break-all">
                      <Mail className="h-4 w-4 flex-shrink-0" />
                      {selectedContact.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Inquiry Type</p>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-accent text-accent-foreground">
                      {selectedContact.inquryType}
                    </span>
                  </div>
                </div>

                {/* Subject and Message */}
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Subject</p>
                    <p className="text-foreground font-medium">{selectedContact.subject}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Message</p>
                    <p className="text-foreground bg-muted p-4 rounded-lg whitespace-pre-wrap break-words">
                      {selectedContact.message}
                    </p>
                  </div>
                </div>

                {/* Metadata */}
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    Created: {new Date(selectedContact.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <DialogFooter className="flex gap-2 justify-between">
                <Button
                  variant="destructive"
                  onClick={() => {
                    setDeleteConfirmId(selectedContact.id)
                    setIsDetailOpen(false)
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
                <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
